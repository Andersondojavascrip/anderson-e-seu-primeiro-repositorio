// Escrita de CSV para o Excel PT-BR, à prova de "CSV injection".
// COPIADO e adaptado de motor/src/cotacao/formatos.js (não importe do motor).
//
// Padrão de TODO CSV de saída do comprador: separador ';', decimal ',',
// BOM UTF-8, finais de linha CRLF (abre certo com duplo clique no Excel BR).

/**
 * Neutraliza CSV injection (padrão OWASP): texto que começa com = + - @,
 * tab ou CR ganha um apóstrofo na frente, para o Excel não tratar como fórmula.
 * Só para campos de TEXTO; números passam por formatarNumeroCsv.
 * @param {string} s
 * @returns {string}
 */
export function neutralizarFormula(s) {
  return /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
}

/**
 * Escapa 1 campo conforme RFC 4180: aspas se tiver separador, aspas, CR ou LF;
 * aspas internas viram "".
 * @param {string} s @param {string} sep
 * @returns {string}
 */
export function campoCsv(s, sep) {
  const precisa = s.includes(sep) || s.includes('"') || s.includes('\n') || s.includes('\r');
  return precisa ? `"${s.replace(/"/g, '""')}"` : s;
}

/**
 * Número → texto com vírgula decimal, sem separador de milhar (o Excel BR lê como número).
 * Sem arredondamento além de `casas` (padrão: até 4 casas, zeros à direita removidos).
 * 1234.5 → "1234,5" · -3 → "-3" · null → "".
 * @param {number|null|undefined} n
 * @param {number} [casas]
 * @returns {string}
 */
export function formatarNumeroCsv(n, casas = 4) {
  if (n == null || !Number.isFinite(n)) return '';
  const t = Number(n.toFixed(casas)).toString();
  return t.replace('.', ',');
}

/**
 * Monta o texto completo de um CSV (BOM + cabeçalho + linhas, ';', CRLF).
 * Valor de célula: string → neutralizada + escapada; number → formatarNumeroCsv;
 * null/undefined → ""; boolean → "sim"/"não".
 * @param {string[]} colunas  Ordem e nome das colunas (cabeçalho).
 * @param {Array<Record<string, string|number|boolean|null|undefined>>} linhas
 * @returns {string}
 */
export function montarCsv(colunas, linhas) {
  const sep = ';';
  const cel = (v) => {
    if (v == null) return '';
    if (typeof v === 'number') return formatarNumeroCsv(v);
    if (typeof v === 'boolean') return v ? 'sim' : 'não';
    return campoCsv(neutralizarFormula(String(v)), sep);
  };
  const out = [colunas.map((c) => campoCsv(c, sep)).join(sep)];
  for (const l of linhas) out.push(colunas.map((c) => cel(l[c])).join(sep));
  return '﻿' + out.join('\r\n') + '\r\n';
}
