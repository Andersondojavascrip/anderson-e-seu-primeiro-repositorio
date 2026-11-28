// Formatação de números e montagem dos CSV da cotação.
// Aqui (e só aqui) acontecem os arredondamentos de exibição.

/** Casas decimais de cada coluna numérica (arredondamento só na saída). */
export const CASAS = Object.freeze({
  cbm_per_unit: 6, // cm³/1e6 tem no máximo 6 casas: valor exato
  cbm_used: 3,
  gross_kg_total: 1,
  fob_price: 2,
  fob_value_container: 2,
  fill_volume_pct: 1,
  container_cbm_assumed: 1,
  container_payload_kg_assumed: 0,
});

/** Colunas do CSV: as 13 mínimas do contrato + 5 extras no fim. */
export const COLUNAS_CSV = Object.freeze([
  'code',
  'name_pt',
  'container',
  'units',
  'cartons',
  'cbm_per_unit',
  'cbm_used',
  'gross_kg_total',
  'limited_by',
  'moq',
  'hs_indicative',
  'fob_price',
  'currency',
  // extras
  'name', // nome para o comprador: EN quando traduzido, senão PT
  'fob_value_container',
  'fill_volume_pct',
  'container_cbm_assumed',
  'container_payload_kg_assumed',
  'freight_insurance',
]);

/** Texto fixo da coluna de frete/seguro: nunca inventamos frete. */
export const TEXTO_FRETE_CSV = 'to be filled with freight forwarder';

/**
 * Arredonda para `casas` decimais e devolve texto com ponto decimal, sem
 * separador de milhar. toFixed já corrige o ruído de ponto flutuante.
 * @param {number} n @param {number} casas
 */
export function fixo(n, casas) {
  return Number(n).toFixed(casas);
}

/**
 * Monta as linhas (valores já em texto com ponto decimal) de 1 produto × 1 contêiner.
 * @param {import('../contratos.js').Produto} p
 * @param {ReturnType<typeof import('./calculo.js').calcularContainer>} r
 * @param {string} moeda
 * @param {string} [nome]  Nome para o comprador (EN ou PT). Padrão: p.nome.
 * @returns {Record<string, {texto: string, numero: boolean}>}
 */
export function linhaCsv(p, r, moeda, nome = p.nome) {
  const num = (v, col) => ({ texto: fixo(v, CASAS[col]), numero: true });
  const txt = (v) => ({ texto: String(v ?? ''), numero: false });
  const int = (v) => ({ texto: String(v), numero: false }); // inteiro: igual nos dois CSV
  return {
    code: txt(p.codigo),
    name_pt: txt(p.nome),
    container: txt(r.tipo),
    units: int(r.pecas),
    cartons: int(r.caixas),
    cbm_per_unit: num(r.m3PorPeca, 'cbm_per_unit'),
    cbm_used: num(r.volumeUsadoM3, 'cbm_used'),
    gross_kg_total: num(r.pesoBrutoTotalKg, 'gross_kg_total'),
    limited_by: txt(r.limitante === 'peso' ? 'weight' : 'volume'),
    moq: int(p.moq),
    hs_indicative: txt(p.hs),
    fob_price: p.precoFob == null ? txt('') : num(p.precoFob, 'fob_price'),
    currency: txt(moeda),
    name: txt(nome),
    fob_value_container: p.precoFob == null ? txt('') : num(p.precoFob * r.pecas, 'fob_value_container'),
    fill_volume_pct: num(r.ocupacaoVolumePct, 'fill_volume_pct'),
    container_cbm_assumed: num(r.volumeUtilM3, 'container_cbm_assumed'),
    container_payload_kg_assumed: num(r.cargaUtilKg, 'container_payload_kg_assumed'),
    freight_insurance: txt(TEXTO_FRETE_CSV),
  };
}

/**
 * Neutraliza CSV injection (padrão OWASP): texto que começa com = + - @,
 * tab ou CR ganha um apóstrofo na frente, para o Excel não tratar como fórmula.
 * Só para campos de TEXTO; números (sempre >= 0) passam intactos.
 * @param {string} s
 */
export function neutralizarFormula(s) {
  return /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
}

/**
 * Escapa 1 campo conforme RFC 4180: aspas se tiver separador, aspas, CR ou LF;
 * aspas internas viram "".
 * @param {string} s @param {string} sep
 */
export function campoCsv(s, sep) {
  const precisa = s.includes(sep) || s.includes('"') || s.includes('\n') || s.includes('\r');
  return precisa ? `"${s.replace(/"/g, '""')}"` : s;
}

/**
 * Gera o texto do CSV (com BOM, CRLF).
 * @param {Array<Record<string, {texto: string, numero: boolean}>>} linhas
 * @param {{separador: ',' | ';', decimal: '.' | ','}} formato
 */
export function montarCsv(linhas, { separador, decimal }) {
  const out = [COLUNAS_CSV.join(separador)];
  for (const l of linhas) {
    out.push(
      COLUNAS_CSV.map((c) => {
        const { texto, numero } = l[c];
        const valor = numero ? (decimal === ',' ? texto.replace('.', ',') : texto) : neutralizarFormula(texto);
        return campoCsv(valor, separador);
      }).join(separador),
    );
  }
  return '﻿' + out.join('\r\n') + '\r\n';
}
