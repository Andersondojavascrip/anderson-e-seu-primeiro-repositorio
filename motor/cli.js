#!/usr/bin/env node
// Motor de entrega do Pacote Europa-Ready — Sem Filtro Export.
//
// Uso:
//   node cli.js gerar <pastaFabrica> [--saida <pasta>] [--sem-ia]
//
// Fluxo: ler planilha → traduzir → calcular contêineres → catálogo → cotação → dossiê → resumo.
// Cada etapa que falha é registrada; as etapas que não dependem dela seguem
// (ex.: se a tradução falhar, cotação e dossiê ainda são gerados).

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';
import { parseArgs } from 'node:util';

import { lerPastaFabrica, ErroEntrada } from './src/entrada/index.js';
import { coletarTextos } from './src/textos.js';
import { IDIOMAS, TIPOS_CONTAINER, MARCA, AVISO_LIMITE_PT } from './src/contratos.js';
import { traduzir } from './src/traducao/index.js';
import { gerarCatalogo } from './src/catalogo/index.js';
import { calcularContainer, gerarCotacao } from './src/cotacao/index.js';
import { gerarDossie } from './src/dossie/index.js';

const PASTA_MOTOR = path.dirname(fileURLToPath(import.meta.url));

const AJUDA = `
${MARCA} — motor de entrega (catálogo EN/DE/ES, cotação de contêiner, dossiê EUDR)

Uso:
  node cli.js gerar <pastaFabrica> [--saida <pasta>] [--sem-ia]

Opções:
  --saida <pasta>  onde gravar (padrão: motor/saida/<nome-da-fabrica>/)
  --sem-ia         não usa a API do Claude mesmo com ANTHROPIC_API_KEY definida
  --ajuda          mostra esta ajuda

Exemplo:
  node cli.js gerar exemplos/fabrica-exemplo
`;

/**
 * Executa o comando. Exportado para testes; devolve o código de saída.
 * @param {string[]} argv  Argumentos (sem "node" e "cli.js").
 * @param {{log?: (s: string) => void, erro?: (s: string) => void, env?: NodeJS.ProcessEnv}} [io]
 * @returns {Promise<number>}
 */
export async function executar(argv, io = {}) {
  const log = io.log ?? ((s) => console.log(s));
  const erro = io.erro ?? ((s) => console.error(s));
  const env = io.env ?? process.env;

  let args;
  try {
    args = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        saida: { type: 'string' },
        'sem-ia': { type: 'boolean', default: false },
        ajuda: { type: 'boolean', default: false },
        help: { type: 'boolean', short: 'h', default: false },
      },
    });
  } catch (e) {
    erro(`Opção inválida: ${e.message}\n${AJUDA}`);
    return 2;
  }
  const [comando, pastaFabrica] = args.positionals;
  if (args.values.ajuda || args.values.help || !comando) {
    log(AJUDA);
    return comando || args.values.ajuda || args.values.help ? 0 : 2;
  }
  if (comando !== 'gerar') {
    erro(`Comando desconhecido: "${comando}". O único comando é "gerar".\n${AJUDA}`);
    return 2;
  }
  if (!pastaFabrica) {
    erro(`Falta a pasta da fábrica.\n${AJUDA}`);
    return 2;
  }

  // 1. Ler -------------------------------------------------------------------
  log(`\n[1/6] Lendo a planilha em ${path.resolve(pastaFabrica)} ...`);
  let dados;
  try {
    dados = lerPastaFabrica(pastaFabrica);
  } catch (e) {
    if (e instanceof ErroEntrada) {
      erro(`\n${e.message}\n\nCorrija a planilha e rode de novo.`);
      return 1;
    }
    throw e;
  }
  log(`      ${dados.fabrica.nome} · ${dados.fabrica.linha}: ${dados.produtos.length} produto(s), ${dados.lotes.length} lote(s), ${dados.fornecedores.length} fornecedor(es).`);

  const saida = args.values.saida ? path.resolve(args.values.saida) : path.join(PASTA_MOTOR, 'saida', dados.slug);
  mkdirSync(saida, { recursive: true });

  /** @type {string[]} */ const arquivos = [];
  /** @type {string[]} */ const avisos = [...dados.avisos];
  /** @type {{etapa: string, mensagem: string}[]} */ const falhas = [];

  /** Roda uma etapa; em erro, registra e devolve undefined. */
  async function etapa(rotulo, fn) {
    try {
      const r = await fn();
      if (r?.arquivos) arquivos.push(...r.arquivos);
      if (r?.avisos) avisos.push(...r.avisos);
      return r;
    } catch (e) {
      falhas.push({ etapa: rotulo, mensagem: e?.message ?? String(e) });
      erro(`      FALHOU: ${e?.message ?? e}`);
      return undefined;
    }
  }

  // 2. Traduzir --------------------------------------------------------------
  const usarIa = !args.values['sem-ia'] && Boolean(env.ANTHROPIC_API_KEY);
  log(`\n[2/6] Traduzindo para ${IDIOMAS.join('/').toUpperCase()} ${usarIa ? 'com IA (Claude)' : 'SEM IA (glossário + texto original)'} ...`);
  if (!usarIa) {
    avisos.push(
      args.values['sem-ia']
        ? 'Tradução por IA desligada (--sem-ia): textos sem glossário ficaram em português no catálogo.'
        : 'ANTHROPIC_API_KEY não definida: tradução por IA desligada; textos sem glossário ficaram em português no catálogo.',
    );
  }
  let cliente = null;
  if (usarIa) {
    const { default: Anthropic } = await import('@anthropic-ai/sdk');
    cliente = new Anthropic(); // lê ANTHROPIC_API_KEY do ambiente
  }
  const textos = coletarTextos(dados);
  const traducao = await etapa('tradução', () => traduzir(textos, { idiomas: [...IDIOMAS], cliente }));

  // 3. Contêineres -----------------------------------------------------------
  log('\n[3/6] Calculando ocupação de contêiner (20\' / 40\' / 40\' HC) ...');
  const cargas = await etapa('cálculo de contêiner', () => {
    /** @type {import('./src/contratos.js').Cargas} */
    const c = {};
    for (const p of dados.produtos) {
      c[p.codigo] = /** @type {any} */ ({});
      for (const t of TIPOS_CONTAINER) c[p.codigo][t] = calcularContainer(p, t);
    }
    return c;
  });

  // 4. Catálogo --------------------------------------------------------------
  log('\n[4/6] Gerando catálogo trilíngue ...');
  if (traducao && cargas) {
    await etapa('catálogo', () =>
      gerarCatalogo(dados, { traducoes: traducao.traducoes, naoTraduzidas: traducao.naoTraduzidas, cargas, saida }),
    );
  } else {
    const faltou = [!traducao && 'a tradução', !cargas && 'o cálculo de contêiner'].filter(Boolean);
    const motivo = `pulado porque ${faltou.join(' e ')} ${faltou.length > 1 ? 'falharam' : 'falhou'}`;
    falhas.push({ etapa: 'catálogo', mensagem: motivo });
    erro(`      PULADO: ${motivo}`);
  }

  // 5. Cotação ---------------------------------------------------------------
  log('\n[5/6] Gerando ficha de contêiner / cotação ...');
  await etapa('cotação', () => gerarCotacao(dados, { saida }));

  // 6. Dossiê ----------------------------------------------------------------
  log('\n[6/6] Gerando dossiê de origem da madeira (EUDR) ...');
  await etapa('dossiê', () => gerarDossie(dados, { saida }));

  // Resumo -------------------------------------------------------------------
  log('\n================ RESUMO ================');
  log(`Pasta de saída: ${saida}`);
  log(`\nArquivos gerados (${arquivos.length}):`);
  for (const a of arquivos) log(`  - ${path.relative(saida, a) || a}`);
  if (arquivos.length === 0) log('  (nenhum)');
  if (avisos.length > 0) {
    log(`\nAvisos (${avisos.length}) — revise antes de enviar ao comprador:`);
    for (const a of avisos) log(`  - ${a}`);
  }
  log('\nO que revisar sempre:');
  log('  - Códigos HS: confirmar com o despachante.');
  log('  - Traduções DE/ES: termos técnicos e revisão de nativo antes de comprador real.');
  log('  - Contêiner: números teóricos; o plano de estufagem real costuma render menos.');
  log(`  - Dossiê: ${AVISO_LIMITE_PT}`);
  if (falhas.length > 0) {
    log(`\nEtapas com problema (${falhas.length}):`);
    for (const f of falhas) log(`  - ${f.etapa}: ${f.mensagem}`);
    return 1;
  }
  log('\nTudo gerado.');
  return 0;
}

// Executa só quando chamado diretamente (não quando importado por testes).
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  executar(process.argv.slice(2)).then(
    (codigo) => process.exit(codigo),
    (e) => {
      console.error(`Erro inesperado: ${e?.stack ?? e}`);
      process.exit(1);
    },
  );
}
