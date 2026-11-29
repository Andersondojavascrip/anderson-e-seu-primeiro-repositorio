// MÓDULO nfe — leitura de XML de NF-e 4.00 (nfeProc / NFe / infNFe).
// Contrato: src/contratos.js (LerNfe, LerPastaNfe) + ARQUITETURA.md §5.1.
// Dono: dev-conferencia. Dependência prevista: fast-xml-parser (já instalada).

import { ErroNaoImplementado } from '../comum/erros.js';

/**
 * @param {string} xmlTexto
 * @param {string} nomeArquivo
 * @returns {{nota: import('../contratos.js').NotaFiscal, avisos: string[]}}
 */
// eslint-disable-next-line no-unused-vars
export function lerNfe(xmlTexto, nomeArquivo) {
  throw new ErroNaoImplementado('nfe.lerNfe');
}

/**
 * @param {string} pasta
 * @returns {{notas: import('../contratos.js').NotaFiscal[], erros: {arquivo: string, mensagem: string}[], avisos: string[]}}
 */
// eslint-disable-next-line no-unused-vars
export function lerPastaNfe(pasta) {
  throw new ErroNaoImplementado('nfe.lerPastaNfe');
}
