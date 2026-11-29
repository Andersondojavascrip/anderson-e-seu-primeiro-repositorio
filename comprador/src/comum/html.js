// Escape de HTML (todo texto vindo de planilha ou XML é NÃO confiável).

/**
 * Escapa & < > " ' para uso em conteúdo E em atributos HTML.
 * @param {unknown} s  null/undefined → "".
 * @returns {string}
 */
export function escaparHtml(s) {
  if (s == null) return '';
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
