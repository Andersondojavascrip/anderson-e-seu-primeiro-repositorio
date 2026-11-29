// MÓDULO painel — painel.html + divergencias.csv + cobrancas.csv + mensagens.md.
// Contrato: src/contratos.js (GerarSaidas) + ARQUITETURA.md §7.
// Dono: dev-painel. Use src/comum/html.js (escaparHtml) e src/comum/csv-seguro.js (montarCsv).

import { ErroNaoImplementado } from '../comum/erros.js';

/**
 * @param {import('../contratos.js').Dados} dados
 * @param {import('../contratos.js').ResultadoConferencia} conferencia
 * @param {import('../contratos.js').ResultadoCobranca} cobranca
 * @param {{saida: string, hoje: string}} opcoes
 * @returns {Promise<{arquivos: string[], avisos: string[]}>}
 */
// eslint-disable-next-line no-unused-vars
export async function gerarSaidas(dados, conferencia, cobranca, opcoes) {
  throw new ErroNaoImplementado('painel.gerarSaidas');
}
