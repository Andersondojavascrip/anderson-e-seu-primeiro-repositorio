// MÓDULO conferencia — pedido × nota × recebimento.
// Contrato: src/contratos.js (Conferir) + ARQUITETURA.md §5.2–5.4.
// Dono: dev-conferencia.

import { ErroNaoImplementado } from '../comum/erros.js';

/**
 * @param {import('../contratos.js').Dados} dados
 * @param {import('../contratos.js').NotaFiscal[]} notas
 * @param {{hoje: string}} opcoes
 * @returns {import('../contratos.js').ResultadoConferencia}
 */
// eslint-disable-next-line no-unused-vars
export function conferir(dados, notas, opcoes) {
  throw new ErroNaoImplementado('conferencia.conferir');
}
