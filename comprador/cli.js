#!/usr/bin/env node
// Comprador Assistente — Sem Filtro Export.
//
// Uso:
//   node cli.js rodar <pastaEmpresa> [--saida <pasta>] [--hoje AAAA-MM-DD]
//
// Fluxo: ler planilha → ler XMLs de NF-e → conferir pedido × nota → classificar
// prazos + mensagens de cobrança → painel/CSVs → resumo em português.
// As etapas são encadeadas: se uma falha, as que dependem dela são puladas
// (com o motivo) e o código de saída é 1.

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdirSync, existsSync } from 'node:fs';
import { parseArgs } from 'node:util';

import { lerPastaFabrica, ErroEntrada } from './src/entrada/index.js';
import { lerPastaNfe } from './src/nfe/index.js';
import { conferir } from './src/conferencia/index.js';
import { classificarPedidos, gerarMensagens } from './src/cobranca/index.js';
import { gerarSaidas } from './src/painel/index.js';
import { MARCA, PRODUTO, SEVERIDADES, ROTULO_SEVERIDADE } from './src/contratos.js';
import { hojeLocal, dataIsoValida, formatarDataBr } from './src/comum/datas.js';

const PASTA_COMPRADOR = path.dirname(fileURLToPath(import.meta.url));

const AJUDA = `
${PRODUTO} (${MARCA}) — confere pedido × NF-e, lista cobranças e gera um painel

Uso:
  node cli.js rodar <pastaEmpresa> [--saida <pasta>] [--hoje AAAA-MM-DD]

Opções:
  --saida <pasta>     onde gravar (padrão: comprador/saida/<nome-da-empresa>/)
  --hoje AAAA-MM-DD   data de referência para prazos (padrão: hoje no relógio do computador)
  --ajuda             mostra esta ajuda

A pasta da empresa precisa ter: fabrica.json, pedidos.csv, fornecedores.csv,
xml/ (XMLs das notas) e, se quiser, recebimentos.csv (contagem física).

Exemplo:
  node cli.js rodar exemplos/fabrica-exemplo --hoje 2026-11-29
`;

/**
 * Executa o comando. Exportado para testes; devolve o código de saída
 * (0 = tudo gerado, 1 = planilha com erro ou etapa falhou, 2 = uso errado).
 * @param {string[]} argv  Argumentos (sem "node" e "cli.js").
 * @param {{log?: (s: string) => void, erro?: (s: string) => void}} [io]
 * @returns {Promise<number>}
 */
export async function executar(argv, io = {}) {
  const log = io.log ?? ((s) => console.log(s));
  const erro = io.erro ?? ((s) => console.error(s));

  let args;
  try {
    args = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        saida: { type: 'string' },
        hoje: { type: 'string' },
        ajuda: { type: 'boolean', default: false },
        help: { type: 'boolean', short: 'h', default: false },
      },
    });
  } catch (e) {
    erro(`Opção inválida: ${e.message}\n${AJUDA}`);
    return 2;
  }
  const [comando, pastaEmpresa] = args.positionals;
  if (args.values.ajuda || args.values.help || !comando) {
    log(AJUDA);
    return comando || args.values.ajuda || args.values.help ? 0 : 2;
  }
  if (comando !== 'rodar') {
    erro(`Comando desconhecido: "${comando}". O único comando é "rodar".\n${AJUDA}`);
    return 2;
  }
  if (!pastaEmpresa) {
    erro(`Falta a pasta da empresa.\n${AJUDA}`);
    return 2;
  }
  const hoje = args.values.hoje ?? hojeLocal();
  if (!dataIsoValida(hoje)) {
    erro(`--hoje "${hoje}" inválido: use AAAA-MM-DD (ex.: 2026-11-29).`);
    return 2;
  }

  // 1. Planilha --------------------------------------------------------------
  log(`\n[1/5] Lendo a planilha em ${path.resolve(pastaEmpresa)} ...`);
  let dados;
  try {
    dados = lerPastaFabrica(pastaEmpresa);
  } catch (e) {
    if (e instanceof ErroEntrada) {
      erro(`\n${e.message}\n\nCorrija a planilha e rode de novo.`);
      return 1;
    }
    throw e;
  }
  const nItens = dados.pedidos.reduce((s, p) => s + p.itens.length, 0);
  log(
    `      ${dados.fabrica.nome}: ${dados.pedidos.length} pedido(s) (${nItens} item(ns)), ` +
      `${dados.fornecedores.length} fornecedor(es), ${dados.recebimentos.length} linha(s) de recebimento. ` +
      `Data de referência: ${formatarDataBr(hoje)}.`,
  );

  const saida = args.values.saida ? path.resolve(args.values.saida) : path.join(PASTA_COMPRADOR, 'saida', dados.slug);

  /** @type {Record<string, string[]>} */ const avisosPor = { leitura: [...dados.avisos] };
  /** @type {{etapa: string, mensagem: string}[]} */ const falhas = [];

  /** Roda uma etapa; em erro, registra e devolve undefined. */
  async function etapa(rotulo, fn) {
    try {
      const r = await fn();
      if (r?.avisos) avisosPor[rotulo] = [...r.avisos];
      return r;
    } catch (e) {
      falhas.push({ etapa: rotulo, mensagem: e?.message ?? String(e) });
      erro(`      FALHOU: ${e?.message ?? e}`);
      return undefined;
    }
  }
  /** Registra etapa pulada por dependência. */
  function pular(rotulo, faltou) {
    const motivo = `pulado porque ${faltou.join(' e ')} falhou`;
    falhas.push({ etapa: rotulo, mensagem: motivo });
    erro(`      PULADO: ${motivo}`);
  }

  // 2. XMLs ------------------------------------------------------------------
  log(`\n[2/5] Lendo XMLs de NF-e em ${dados.pastaXml} ...`);
  if (!existsSync(dados.pastaXml)) log('      (pasta xml/ não existe — seguindo sem notas)');
  const leitura = await etapa('leitura das NF-e', () => lerPastaNfe(dados.pastaXml));
  if (leitura) {
    log(`      ${leitura.notas.length} nota(s) lida(s), ${leitura.erros.length} arquivo(s) com erro.`);
    for (const e of leitura.erros) erro(`      - ${e.arquivo}: ${e.mensagem}`);
  }

  // 3. Conferência -----------------------------------------------------------
  log('\n[3/5] Conferindo pedido × nota × recebimento ...');
  let conferencia;
  if (leitura) conferencia = await etapa('conferência', () => conferir(dados, leitura.notas, { hoje }));
  else pular('conferência', ['a leitura das NF-e']);

  // 4. Cobrança --------------------------------------------------------------
  log('\n[4/5] Classificando prazos e montando mensagens de cobrança ...');
  let classificacao;
  let mensagens;
  if (conferencia) {
    classificacao = await etapa('classificação de prazos', () => classificarPedidos(dados, conferencia, { hoje }));
    if (classificacao) mensagens = await etapa('mensagens de cobrança', () => gerarMensagens(dados, classificacao));
    else pular('mensagens de cobrança', ['a classificação de prazos']);
  } else {
    pular('classificação de prazos', ['a conferência']);
    pular('mensagens de cobrança', ['a conferência']);
  }

  // 5. Saídas ----------------------------------------------------------------
  log('\n[5/5] Gerando painel e planilhas de saída ...');
  let saidas;
  if (conferencia && classificacao && mensagens) {
    mkdirSync(saida, { recursive: true });
    saidas = await etapa('painel', () =>
      gerarSaidas(dados, conferencia, { pedidos: classificacao.pedidos, mensagens: mensagens.mensagens }, { saida, hoje }),
    );
  } else {
    pular('painel', [!conferencia ? 'a conferência' : !classificacao ? 'a classificação de prazos' : 'as mensagens de cobrança']);
  }

  // Resumo -------------------------------------------------------------------
  const avisos = [...new Set(Object.values(avisosPor).flat())];
  log('\n================ RESUMO ================');
  if (leitura) log(`Notas lidas: ${leitura.notas.length}${leitura.erros.length ? ` (${leitura.erros.length} XML com erro)` : ''}`);
  if (conferencia) {
    const cont = Object.fromEntries(SEVERIDADES.map((s) => [s, 0]));
    for (const d of conferencia.divergencias) cont[d.severidade]++;
    log(
      `Divergências: ${conferencia.divergencias.length} — ` +
        SEVERIDADES.map((s) => `${ROTULO_SEVERIDADE[s]}: ${cont[s]}`).join(' · '),
    );
  }
  if (classificacao) {
    const n = (st) => classificacao.pedidos.filter((p) => p.status === st).length;
    log(`Pedidos: ${n('atrasado')} atrasado(s) · ${n('vence_em_breve')} vencendo em breve · ${n('entregue_parcial')} parcial(is) · ${n('em_dia')} em dia · ${n('entregue')} entregue(s)`);
  }
  if (mensagens) log(`Mensagens de cobrança prontas: ${mensagens.mensagens.length} (nada foi enviado — você revisa e clica)`);
  if (saidas) {
    log(`\nPasta de saída: ${saida}`);
    log(`Arquivos gerados (${saidas.arquivos.length}):`);
    for (const a of saidas.arquivos) log(`  - ${path.relative(saida, a) || a}`);
  }
  if (avisos.length > 0) {
    log(`\nAvisos (${avisos.length}):`);
    for (const a of avisos) log(`  - ${a}`);
  }
  if (falhas.length > 0) {
    log(`\nEtapas com problema (${falhas.length}):`);
    for (const f of falhas) log(`  - ${f.etapa}: ${f.mensagem}`);
    return 1;
  }
  log('\nTudo gerado. Abra o painel.html no navegador.');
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
