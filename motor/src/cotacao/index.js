// MÓDULO cotacao — dono: dev-cotacao.
// Contrato: `CalcularContainer` e `GerarCotacao` em src/contratos.js e ARQUITETURA.md §5.3.
//
//   calcularContainer(produto, tipo[, premissas])  → ResultadoContainer (puro, síncrono)
//   gerarCotacao(dados, {saida[, traducoes, naoTraduzidas, containers]}) → {arquivos, avisos}
//     grava cotacao.html (EN), cotacao.csv (RFC 4180, ",", ponto decimal, BOM)
//     e cotacao-br.csv (";", vírgula decimal, BOM — Excel PT-BR).

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { ARQUIVOS_SAIDA, TIPOS_CONTAINER } from '../contratos.js';
import { calcularContainer, PREMISSAS_CONTAINER } from './calculo.js';
import { linhaCsv, montarCsv } from './formatos.js';
import { montarHtml } from './html.js';
import { chaveProduto } from '../textos.js';

export { calcularContainer, PREMISSAS_CONTAINER };

/**
 * Gera a ficha de contêiner/cotação.
 * @param {import('../contratos.js').Dados} dados
 * @param {{saida: string, traducoes?: import('../contratos.js').Traducoes, naoTraduzidas?: Record<import('../contratos.js').Idioma, string[]>,
 *          containers?: Record<string, {nome: string, volumeUtilM3: number, cargaUtilKg: number}>}} opcoes
 *   traducoes/naoTraduzidas: saída de traduzir(); o nome do produto sai em EN quando
 *     `traducoes.en['produto.<codigo>.nome']` existe e não está em `naoTraduzidas.en`; senão, PT.
 *   containers: premissas alternativas (mesmo formato de CONTAINERS). Padrão: CONTAINERS.
 * @returns {Promise<{arquivos: string[], avisos: string[]}>}
 */
export async function gerarCotacao(dados, opcoes) {
  if (!dados || !dados.fabrica || !Array.isArray(dados.produtos)) {
    throw new Error('Cotação: "dados" inválido (faltam fabrica ou produtos).');
  }
  if (!opcoes || typeof opcoes.saida !== 'string' || !path.isAbsolute(opcoes.saida)) {
    throw new Error('Cotação: informe a pasta de saída como caminho absoluto em {saida}.');
  }
  const premissas = opcoes.containers ?? PREMISSAS_CONTAINER;
  const tipos = TIPOS_CONTAINER.filter((t) => premissas[t]);
  if (tipos.length === 0) throw new Error('Cotação: nenhuma premissa de contêiner válida.');

  /** @type {string[]} */ const avisos = [];
  const moeda = dados.fabrica.moeda;
  const nomeDe = criarNomeComprador(opcoes);

  /** @type {Record<string, Record<string, ReturnType<typeof calcularContainer>>>} */
  const resultados = {};
  for (const p of dados.produtos) {
    resultados[p.codigo] = {};
    for (const t of tipos) resultados[p.codigo][t] = calcularContainer(p, t, premissas);
  }

  // Avisos de dado (permitem continuar).
  for (const p of dados.produtos) {
    // Preço FOB vazio: o leitor (entrada) já avisa; não repetimos aqui.
    for (const t of tipos) {
      const r = resultados[p.codigo][t];
      if (r.pecas === 0) {
        avisos.push(`Produto ${p.codigo}: não cabe nenhuma peça no contêiner ${t} (caixa grande ou pesada demais). Confira medidas e peso.`);
      } else if (r.limitante === 'peso') {
        avisos.push(`Produto ${p.codigo}: no contêiner ${t} quem limita é o peso (${r.pecas} peças), não o volume. Confirme a carga útil com o despachante.`);
      }
      if (r.pecas > 0 && r.pecas < p.moq) {
        avisos.push(`Produto ${p.codigo}: o contêiner ${t} cheio leva ${r.pecas} peças, menos que o MOQ (${p.moq}). Revise o MOQ.`);
      }
    }
  }
  avisos.push('Cotação: frete e seguro (CFR/CIF) ficaram em branco de propósito — preencher com o despachante.');

  const linhas = [];
  for (const p of dados.produtos) for (const t of tipos) linhas.push(linhaCsv(p, resultados[p.codigo][t], moeda, nomeDe(p)));

  await mkdir(opcoes.saida, { recursive: true });
  const arqHtml = path.join(opcoes.saida, ARQUIVOS_SAIDA.cotacaoHtml);
  const arqCsv = path.join(opcoes.saida, ARQUIVOS_SAIDA.cotacaoCsv);
  const arqCsvBr = path.join(opcoes.saida, ARQUIVOS_SAIDA.cotacaoCsvBr);

  await writeFile(arqHtml, montarHtml(dados, { tipos, premissas, resultados, nomeDe }), 'utf8');
  await writeFile(arqCsv, montarCsv(linhas, { separador: ',', decimal: '.' }), 'utf8');
  await writeFile(arqCsvBr, montarCsv(linhas, { separador: ';', decimal: ',' }), 'utf8');

  return { arquivos: [arqHtml, arqCsv, arqCsvBr], avisos };
}

/**
 * Nome do produto para o comprador: EN traduzido (e não pendente) ou, na falta, o PT.
 * @param {{traducoes?: import('../contratos.js').Traducoes, naoTraduzidas?: Record<string, string[]>}} opcoes
 * @returns {(p: import('../contratos.js').Produto) => string}
 */
export function criarNomeComprador(opcoes) {
  const en = opcoes.traducoes?.en ?? {};
  const pendentes = new Set(opcoes.naoTraduzidas?.en ?? []);
  return (p) => {
    const chave = chaveProduto(p.codigo, 'nome');
    const v = en[chave];
    return typeof v === 'string' && v.trim() !== '' && !pendentes.has(chave) ? v : p.nome;
  };
}
