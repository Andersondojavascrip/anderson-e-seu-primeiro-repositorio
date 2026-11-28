// Coleta, a partir de `dados`, os textos em português que precisam ir para
// EN/DE/ES. As chaves são CONTRATO (ver src/contratos.js, TextoParaTraduzir):
// o catálogo procura exatamente estas chaves em `traducoes[idioma]`.

/** Campos de produto traduzidos, com a dica de contexto enviada ao tradutor. */
export const CAMPOS_PRODUTO_TRADUZIVEIS = /** @type {const} */ ({
  nome: 'nome comercial de móvel (curto)',
  descricao: 'descrição de móvel para catálogo B2B (1–2 frases)',
  categoria: 'categoria/ambiente de móvel',
  madeira: 'tipo de madeira (termo técnico)',
  acabamento: 'acabamento de móvel de madeira (termo técnico)',
});

/** Chave de tradução de um campo de produto: 'produto.SR-T180.nome'. */
export function chaveProduto(codigo, campo) {
  return `produto.${codigo}.${campo}`;
}

/**
 * @param {import('./contratos.js').Dados} dados
 * @returns {import('./contratos.js').TextoParaTraduzir[]}
 */
export function coletarTextos(dados) {
  /** @type {import('./contratos.js').TextoParaTraduzir[]} */
  const textos = [];
  if (dados.fabrica.descricaoLinha) {
    textos.push({
      chave: 'fabrica.descricaoLinha',
      texto: dados.fabrica.descricaoLinha,
      contexto: 'texto de abertura do catálogo de uma linha de móveis',
    });
  }
  for (const p of dados.produtos) {
    for (const [campo, contexto] of Object.entries(CAMPOS_PRODUTO_TRADUZIVEIS)) {
      textos.push({ chave: chaveProduto(p.codigo, campo), texto: p[campo], contexto });
    }
  }
  return textos;
}
