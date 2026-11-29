// Formatação e arredondamento usados nas mensagens da conferência.
// Dinheiro sempre arredondado em CENTAVOS (meio para cima) e quantidades em
// até 6 casas, limpando o "lixo" de ponto flutuante (0,1 + 0,2 = 0,30000000000000004).

/**
 * Arredonda `x` em `casas` decimais sem o erro clássico de ponto flutuante
 * (1,005 → 1,01; 349,99999999999994 → 350). Usa toPrecision(15) para
 * descartar o ruído binário antes do Math.round.
 * @param {number} x
 * @param {number} casas
 */
export function arredondar(x, casas) {
  if (!Number.isFinite(x)) return x;
  const f = 10 ** casas;
  const escalado = Number((Math.abs(x) * f).toPrecision(15));
  const r = (Math.sign(x) * Math.round(escalado)) / f;
  return Object.is(r, -0) ? 0 : r;
}

/** Arredonda em centavos. */
export const centavos = (x) => arredondar(x, 2);

/** Arredonda quantidade (6 casas: a NF-e usa até 4 em qCom). */
export const qtd = (x) => arredondar(x, 6);

const NBSP = /[  ]/g;

/** R$ 1.234,56 (espaço comum, não o NBSP do Intl). */
export function reais(x) {
  return centavos(x).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }).replace(NBSP, ' ');
}

/** Quantidade à brasileira, até 4 casas, sem zeros à direita: 1000 → "1.000"; 2.5 → "2,5". */
export function numeroBr(x) {
  return arredondar(x, 4).toLocaleString('pt-BR', { maximumFractionDigits: 4 }).replace(NBSP, ' ');
}

/** "+4,70%" / "-10,00%". */
export function pct(x) {
  const v = arredondar(x, 2);
  const s = Math.abs(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${v > 0 ? '+' : v < 0 ? '-' : ''}${s}%`;
}

/** Tolerância como texto: 2 → "2%"; 2.5 → "2,5%". */
export function tolerancia(x) {
  return `${x.toLocaleString('pt-BR', { maximumFractionDigits: 4 })}%`;
}

/** Lista "a, b e c". */
export function listaPt(itens) {
  if (itens.length <= 1) return itens.join('');
  return `${itens.slice(0, -1).join(', ')} e ${itens[itens.length - 1]}`;
}
