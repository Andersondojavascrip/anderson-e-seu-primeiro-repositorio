// MÓDULO catalogo — dono: dev-catalogo.
// Contrato: ver `GerarCatalogo` em src/contratos.js e ARQUITETURA.md §5.2.
// STUB: substituir pela implementação real (template-base: demo/catalogo-demo.html do kit).

/**
 * @param {import('../contratos.js').Dados} dados
 * @param {{traducoes: import('../contratos.js').Traducoes, naoTraduzidas?: Record<import('../contratos.js').Idioma, string[]>, cargas: import('../contratos.js').Cargas, saida: string}} opcoes
 * @returns {Promise<{arquivos: string[], avisos: string[]}>}
 */
export async function gerarCatalogo(dados, opcoes) {
  throw new Error('não implementado: catalogo.gerarCatalogo (módulo do dev-catalogo)');
}
