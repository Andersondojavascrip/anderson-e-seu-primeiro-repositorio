// MÓDULO cotacao — dono: dev-cotacao.
// Contrato: ver `CalcularContainer` e `GerarCotacao` em src/contratos.js e ARQUITETURA.md §5.3.
// STUB: substituir pela implementação real.

/**
 * @param {import('../contratos.js').Produto} produto
 * @param {import('../contratos.js').TipoContainer} tipoContainer
 * @returns {import('../contratos.js').ResultadoContainer}
 */
export function calcularContainer(produto, tipoContainer) {
  throw new Error('não implementado: cotacao.calcularContainer (módulo do dev-cotacao)');
}

/**
 * @param {import('../contratos.js').Dados} dados
 * @param {{saida: string}} opcoes
 * @returns {Promise<{arquivos: string[], avisos: string[]}>}
 */
export async function gerarCotacao(dados, opcoes) {
  throw new Error('não implementado: cotacao.gerarCotacao (módulo do dev-cotacao)');
}
