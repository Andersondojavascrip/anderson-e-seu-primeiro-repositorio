// MÓDULO painel — painel.html + divergencias.csv + cobrancas.csv + mensagens.md.
// Contrato: src/contratos.js (GerarSaidas) + ARQUITETURA.md §7.
// Dono: dev-painel. Único módulo que grava arquivos.
//
// Peças (todas puras, sem I/O, exportadas para teste):
//   html.js    montarPainelHtml, calcularNumeros
//   textos.js  csvDivergencias, csvCobrancas, markdownMensagens
//   formatos.js helpers (R$, %, dias, ação sugerida, valor em divergência)

import { writeFile } from 'node:fs/promises';
import path from 'node:path';

import { ARQUIVOS_SAIDA } from '../contratos.js';
import { linkEmailSeguro, linkWhatsappSeguro } from './formatos.js';
import { montarPainelHtml } from './html.js';
import { csvDivergencias, csvCobrancas, markdownMensagens } from './textos.js';

export { montarPainelHtml, calcularNumeros } from './html.js';
export { csvDivergencias, csvCobrancas, markdownMensagens, COLUNAS_DIVERGENCIAS, COLUNAS_COBRANCAS } from './textos.js';

/**
 * Grava os 4 arquivos de ARQUIVOS_SAIDA em `opcoes.saida`.
 * @param {import('../contratos.js').Dados} dados
 * @param {import('../contratos.js').ResultadoConferencia} conferencia
 * @param {import('../contratos.js').ResultadoCobranca} cobranca
 * @param {{saida: string, hoje: string, geradoEm?: Date, avisos?: string[], errosXml?: {arquivo: string, mensagem: string}[]}} opcoes
 *   avisos/errosXml vão para a seção "Avisos da leitura" do painel (contrato GerarSaidas).
 * @returns {Promise<{arquivos: string[], avisos: string[]}>}
 */
export async function gerarSaidas(dados, conferencia, cobranca, opcoes) {
  if (!opcoes?.saida) throw new Error('gerarSaidas: falta a pasta de saída (opcoes.saida).');
  if (!opcoes?.hoje) throw new Error('gerarSaidas: falta a data de referência (opcoes.hoje).');
  const saida = path.resolve(opcoes.saida);

  /** @type {string[]} */ const avisos = [];
  for (const m of cobranca.mensagens ?? []) {
    if (m.linkWhatsapp && !linkWhatsappSeguro(m.linkWhatsapp)) {
      avisos.push(`Link de WhatsApp de ${m.fornecedorNome} não parece um link wa.me válido: o botão foi omitido (a mensagem pode ser copiada).`);
    }
    if (m.linkEmail && !linkEmailSeguro(m.linkEmail)) {
      avisos.push(`Link de e-mail de ${m.fornecedorNome} não parece um mailto válido: o botão foi omitido.`);
    }
  }

  const conteudos = {
    painel: montarPainelHtml(dados, conferencia, cobranca, opcoes),
    divergencias: csvDivergencias(conferencia),
    cobrancas: csvCobrancas(dados, cobranca, conferencia),
    mensagens: markdownMensagens(dados, cobranca, opcoes),
  };

  const arquivos = [];
  for (const [chave, nome] of Object.entries(ARQUIVOS_SAIDA)) {
    const destino = path.join(saida, nome);
    await writeFile(destino, conteudos[chave], 'utf8');
    arquivos.push(destino);
  }
  return { arquivos, avisos };
}
