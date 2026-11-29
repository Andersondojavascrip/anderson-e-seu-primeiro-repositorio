// Datas como texto 'AAAA-MM-DD' (sem fuso: tudo é data civil local da fábrica).

/** Hoje no relógio local, 'AAAA-MM-DD'. */
export function hojeLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** É 'AAAA-MM-DD' de uma data que existe? */
export function dataIsoValida(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [a, m, d] = s.split('-').map(Number);
  const dt = new Date(Date.UTC(a, m - 1, d));
  return dt.getUTCFullYear() === a && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

/**
 * Dias corridos de `de` até `ate` (ate − de). Positivo = `ate` é depois.
 * diasEntre('2026-11-29', '2026-12-01') → 2 · diasEntre('2026-11-29', '2026-11-20') → −9.
 * @param {string} de  'AAAA-MM-DD'
 * @param {string} ate 'AAAA-MM-DD'
 * @returns {number}
 */
export function diasEntre(de, ate) {
  const ms = (s) => {
    const [a, m, d] = s.split('-').map(Number);
    return Date.UTC(a, m - 1, d);
  };
  return Math.round((ms(ate) - ms(de)) / 86400000);
}

/** '2026-11-29' → '29/11/2026'. Texto inválido volta como veio. */
export function formatarDataBr(s) {
  const r = /^(\d{4})-(\d{2})-(\d{2})/.exec(s ?? '');
  return r ? `${r[3]}/${r[2]}/${r[1]}` : String(s ?? '');
}
