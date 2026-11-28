// MÓDULO dossie — dono: dev-dossie.
// Contrato: ver `ValidarGeometria` e `GerarDossie` em src/contratos.js e ARQUITETURA.md §5.4.
// STUB: substituir pela implementação real.

/**
 * @param {import('../contratos.js').Lote} lote
 * @returns {{ok: boolean, erros: string[], avisos: string[]}}
 */
export function validarGeometria(lote) {
  throw new Error('não implementado: dossie.validarGeometria (módulo do dev-dossie)');
}

/**
 * @param {import('../contratos.js').Dados} dados
 * @param {{saida: string}} opcoes
 * @returns {Promise<{arquivos: string[], avisos: string[]}>}
 */
export async function gerarDossie(dados, opcoes) {
  throw new Error('não implementado: dossie.gerarDossie (módulo do dev-dossie)');
}
