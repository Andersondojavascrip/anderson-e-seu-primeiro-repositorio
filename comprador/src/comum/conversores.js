// Conversores de célula → valor tipado. Cada um lança ErroCampo com uma
// mensagem curta em português; quem chama acrescenta arquivo/linha/coluna.
// COPIADO e adaptado de motor/src/entrada/conversores.js (não importe do motor).

export class ErroCampo extends Error {}

/**
 * Número no formato brasileiro ou internacional.
 * "3,2" → 3.2 · "1.234,5" → 1234.5 · "1234.5" → 1234.5 · "1,234.5" → 1234.5 · "R$ 9,80" → 9.8
 * Atenção: "1.234" (só ponto, 3 casas) é lido como 1.234 (decimal), como no motor.
 * @param {string} texto
 * @returns {number}
 */
export function numero(texto) {
  let t = texto.replace(/\s/g, '').replace(/^R\$|^US\$|^\$|^€/, '');
  if (t === '') throw new ErroCampo('vazio');
  const temVirgula = t.includes(',');
  const temPonto = t.includes('.');
  if (temVirgula && temPonto) {
    // O separador que aparece por último é o decimal.
    if (t.lastIndexOf(',') > t.lastIndexOf('.')) t = t.replace(/\./g, '').replace(',', '.');
    else t = t.replace(/,/g, '');
  } else if (temVirgula) {
    if ((t.match(/,/g) ?? []).length > 1) throw new ErroCampo(`"${texto}" não é um número válido`);
    t = t.replace(',', '.');
  }
  if (!/^-?\d+(\.\d+)?$/.test(t)) throw new ErroCampo(`"${texto}" não é um número válido`);
  return Number(t);
}

/** Número > 0. */
export function positivo(texto) {
  const n = numero(texto);
  if (!(n > 0)) throw new ErroCampo(`deve ser maior que zero (veio "${texto}")`);
  return n;
}

/** Número >= 0. */
export function naoNegativo(texto) {
  const n = numero(texto);
  if (!(n >= 0)) throw new ErroCampo(`não pode ser negativo (veio "${texto}")`);
  return n;
}

/** Inteiro >= 1. */
export function inteiroPositivo(texto) {
  const n = numero(texto);
  if (!Number.isInteger(n) || n < 1) throw new ErroCampo(`deve ser um número inteiro ≥ 1 (veio "${texto}")`);
  return n;
}

/**
 * Data. Aceita "dd/mm/aaaa" e "aaaa-mm-dd" (também "dd/mm/aaaa hh:mm", a hora é ignorada).
 * @param {string} texto
 * @returns {string} 'AAAA-MM-DD'
 */
export function data(texto) {
  const t = texto.trim().replace(/[ T]\d{1,2}:\d{2}(:\d{2})?$/, '');
  let a, m, d;
  let r;
  if ((r = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(t))) [, d, m, a] = r.map(Number);
  else if ((r = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t))) [, a, m, d] = r.map(Number);
  else if (/^\d{1,2}\/\d{1,2}\/\d{2}$/.test(t)) throw new ErroCampo(`"${texto}" tem ano com 2 dígitos; use dd/mm/aaaa (ex.: 25/11/2026)`);
  else throw new ErroCampo(`"${texto}" não é uma data válida (use dd/mm/aaaa ou aaaa-mm-dd)`);
  const dt = new Date(Date.UTC(a, m - 1, d));
  if (dt.getUTCFullYear() !== a || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    throw new ErroCampo(`"${texto}" não é uma data que exista`);
  }
  return `${String(a).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

/**
 * Valor de um conjunto fechado, sem diferenciar maiúsculas/acentos.
 * @param {string} texto
 * @param {Record<string, string>} mapa  forma normalizada aceita → valor canônico
 * @param {string} descricao  Ex.: '"cancelado" ou "entregue"'
 */
export function enumerado(texto, mapa, descricao) {
  const chave = texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
  if (!(chave in mapa)) throw new ErroCampo(`"${texto}" não é válido; use ${descricao}`);
  return mapa[chave];
}
