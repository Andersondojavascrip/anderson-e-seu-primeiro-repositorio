// Conversores de célula → valor tipado. Cada um lança ErroCampo com uma
// mensagem curta em português; quem chama acrescenta arquivo/linha/coluna.

export class ErroCampo extends Error {}

/**
 * Número no formato brasileiro ou internacional.
 * "3,2" → 3.2 · "1.234,5" → 1234.5 · "1234.5" → 1234.5 · "1,234.5" → 1234.5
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

/** Inteiro >= 1. */
export function inteiroPositivo(texto) {
  const n = numero(texto);
  if (!Number.isInteger(n) || n < 1) throw new ErroCampo(`deve ser um número inteiro ≥ 1 (veio "${texto}")`);
  return n;
}

/**
 * Data. Aceita "dd/mm/aaaa", "aaaa-mm-dd" e "mm/aaaa".
 * Para "mm/aaaa", `fimDoMes=true` devolve o último dia do mês (útil em "colheita_fim").
 * @param {string} texto
 * @param {{fimDoMes?: boolean}} [op]
 * @returns {string} 'AAAA-MM-DD'
 */
export function data(texto, op = {}) {
  const t = texto.trim();
  let a, m, d;
  let r;
  if ((r = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(t))) [, d, m, a] = r.map(Number);
  else if ((r = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t))) [, a, m, d] = r.map(Number);
  else if ((r = /^(\d{1,2})\/(\d{4})$/.exec(t))) {
    [, m, a] = r.map(Number);
    d = op.fimDoMes ? new Date(Date.UTC(a, m, 0)).getUTCDate() : 1;
  } else throw new ErroCampo(`"${texto}" não é uma data válida (use dd/mm/aaaa, aaaa-mm-dd ou mm/aaaa)`);
  const dt = new Date(Date.UTC(a, m - 1, d));
  if (dt.getUTCFullYear() !== a || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    throw new ErroCampo(`"${texto}" não é uma data que exista`);
  }
  return `${String(a).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

/**
 * Lista separada por "|". Itens vazios são descartados.
 * @param {string} texto
 * @returns {string[]}
 */
export function lista(texto) {
  return texto
    .split('|')
    .map((s) => s.trim())
    .filter((s) => s !== '');
}

/**
 * Valor de um conjunto fechado, sem diferenciar maiúsculas/acentos.
 * @param {string} texto
 * @param {Record<string, string>} mapa  forma normalizada aceita → valor canônico
 * @param {string} descricao  Ex.: '"KD" ou "montado"'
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

/**
 * Caixas de embalagem: "186x96x14" (C×L×A em cm). Várias caixas separadas por "|".
 * Aceita "x", "X" ou "×" e vírgula decimal.
 * @param {string} texto
 * @returns {{comprimento:number, largura:number, altura:number}[]}
 */
export function caixas(texto) {
  const itens = lista(texto);
  if (itens.length === 0) throw new ErroCampo('vazio');
  return itens.map((item) => {
    const partes = item.split(/\s*[xX×]\s*/);
    if (partes.length !== 3) throw new ErroCampo(`"${item}" deve ter 3 medidas no formato CxLxA, ex.: 186x96x14`);
    const [comprimento, largura, altura] = partes.map((p) => {
      try {
        return positivo(p);
      } catch {
        throw new ErroCampo(`"${item}": a medida "${p}" não é um número positivo`);
      }
    });
    return { comprimento, largura, altura };
  });
}

/**
 * Documentos: "CAR: SC-123 | NF-e: 4567 | Licença de operação". Sem ":" → identificador vazio.
 * @param {string} texto
 * @returns {{tipo: string, identificador: string}[]}
 */
export function documentos(texto) {
  return lista(texto).map((item) => {
    const i = item.indexOf(':');
    if (i === -1) return { tipo: item, identificador: '' };
    return { tipo: item.slice(0, i).trim(), identificador: item.slice(i + 1).trim() };
  });
}

/** Texto opcional: '' → null. */
export function opcional(texto) {
  return texto === '' ? null : texto;
}
