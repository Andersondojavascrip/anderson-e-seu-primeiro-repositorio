// MÓDULO traducao — dono: dev-catalogo.
// Contrato: ver `Traduzir` em src/contratos.js e ARQUITETURA.md §5.1.
// STUB: substituir pela implementação real (SDK @anthropic-ai/sdk + zod + glossário).

/**
 * @param {import('../contratos.js').TextoParaTraduzir[]} textos
 * @param {{idiomas: import('../contratos.js').Idioma[], cliente?: import('../contratos.js').AnthropicLike|null, glossario?: Record<string, Partial<Record<import('../contratos.js').Idioma,string>>>}} opcoes
 * @returns {Promise<import('../contratos.js').ResultadoTraducao>}
 */
export async function traduzir(textos, opcoes) {
  throw new Error('não implementado: traducao.traduzir (módulo do dev-catalogo)');
}
