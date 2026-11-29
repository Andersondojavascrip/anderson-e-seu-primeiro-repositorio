// MÓDULO cobranca — classificação de prazos + mensagens por fornecedor.
// Contrato: src/contratos.js (ClassificarPedidos, GerarMensagens) + ARQUITETURA.md §6.
// Dono: dev-cobranca. NUNCA envia nada: só monta texto e links.

import { ErroNaoImplementado } from '../comum/erros.js';

/**
 * @param {import('../contratos.js').Dados} dados
 * @param {import('../contratos.js').ResultadoConferencia} conferencia
 * @param {{hoje: string}} opcoes
 * @returns {import('../contratos.js').ResultadoClassificacao}
 */
// eslint-disable-next-line no-unused-vars
export function classificarPedidos(dados, conferencia, opcoes) {
  throw new ErroNaoImplementado('cobranca.classificarPedidos');
}

/**
 * @param {import('../contratos.js').Dados} dados
 * @param {import('../contratos.js').ResultadoClassificacao} classificacao
 * @returns {{mensagens: import('../contratos.js').MensagemCobranca[], avisos: string[]}}
 */
// eslint-disable-next-line no-unused-vars
export function gerarMensagens(dados, classificacao) {
  throw new ErroNaoImplementado('cobranca.gerarMensagens');
}
