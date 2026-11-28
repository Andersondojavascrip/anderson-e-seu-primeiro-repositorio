// Leitura ESTRUTURAL da geolocalização dos lotes.
// Aqui só transformamos texto em geometria GeoJSON. As regras da EUDR
// (ponto ≤ 4 ha, polígono > 4 ha, WGS84, 6 casas, polígono fechado) são
// verificadas por validarGeometria() no módulo dossie — de propósito:
// o leitor NÃO fecha polígonos nem arredonda coordenadas.

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { ErroCampo } from './conversores.js';
import { decodificarTexto } from './texto.js';

/**
 * Conta as casas decimais de um número escrito como texto.
 * "-49.100000" → 6 · "-49" → 0 · "1.5e-3" → 4
 * @param {string} txt
 * @returns {number}
 */
export function casasDecimais(txt) {
  const r = /^-?\d+(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/.exec(txt.trim());
  if (!r) return 0;
  const frac = r[1] ? r[1].length : 0;
  const exp = r[2] ? Number(r[2]) : 0;
  return Math.max(0, frac - exp);
}

/**
 * Coordenadas da planilha: pares "latitude, longitude" (como o Google Maps copia),
 * com PONTO decimal, separados por "|".
 *   ponto:    "-26.301234, -49.581234"
 *   polígono: "-26.1, -49.2 | -26.1, -49.3 | ... | -26.1, -49.2"  (repita o 1º no fim)
 * Devolve as posições já na ordem GeoJSON [lon, lat] + o mínimo de casas decimais.
 * @param {string} texto
 * @returns {{posicoes: [number, number][], casasDecimaisMin: number}}
 */
export function lerCoordenadasPlanilha(texto) {
  const pares = texto
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
  if (pares.length === 0) throw new ErroCampo('vazio');
  let casasMin = Infinity;
  const posicoes = pares.map((par, i) => {
    const partes = par.split(/\s*[,\s]\s*/).filter(Boolean);
    if (partes.length !== 2) {
      throw new ErroCampo(
        `ponto ${i + 1} ("${par}") deve ser "latitude, longitude" com ponto decimal, ex.: -26.301234, -49.581234`,
      );
    }
    const [latTxt, lonTxt] = partes;
    for (const p of partes) {
      if (!/^-?\d+(\.\d+)?$/.test(p)) {
        throw new ErroCampo(`ponto ${i + 1}: "${p}" não é uma coordenada decimal (use ponto como separador decimal)`);
      }
      casasMin = Math.min(casasMin, casasDecimais(p));
    }
    return /** @type {[number, number]} */ ([Number(lonTxt), Number(latTxt)]);
  });
  return { posicoes, casasDecimaisMin: casasMin };
}

/**
 * Monta a geometria a partir das posições da planilha e do tipo declarado.
 * 'ponto' exige exatamente 1 posição; 'poligono' vira Polygon com 1 anel (sem fechar).
 * @param {'ponto'|'poligono'} tipo
 * @param {[number, number][]} posicoes
 * @returns {import('../contratos.js').Geometria}
 */
export function geometriaDaPlanilha(tipo, posicoes) {
  if (tipo === 'ponto') {
    if (posicoes.length !== 1) {
      throw new ErroCampo(`tipo "ponto" precisa de exatamente 1 coordenada (vieram ${posicoes.length})`);
    }
    return { type: 'Point', coordinates: posicoes[0] };
  }
  if (posicoes.length < 3) {
    throw new ErroCampo(`tipo "poligono" precisa de pelo menos 3 vértices (vieram ${posicoes.length})`);
  }
  return { type: 'Polygon', coordinates: [posicoes] };
}

/** Menor nº de casas decimais nos números dentro de cada "coordinates" do texto JSON. */
function casasNoTextoGeojson(texto) {
  let min = Infinity;
  const re = /"coordinates"\s*:\s*\[/g;
  let m;
  while ((m = re.exec(texto))) {
    let i = m.index + m[0].length;
    let prof = 1;
    const ini = i;
    while (i < texto.length && prof > 0) {
      if (texto[i] === '[') prof++;
      else if (texto[i] === ']') prof--;
      i++;
    }
    const trecho = texto.slice(ini, i - 1);
    for (const num of trecho.match(/-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g) ?? []) {
      min = Math.min(min, casasDecimais(num));
    }
  }
  return min === Infinity ? null : min;
}

const TIPOS_ACEITOS = new Set(['Point', 'Polygon', 'MultiPolygon']);

/**
 * Lê um arquivo GeoJSON com UMA geometria: Geometry, Feature, ou
 * FeatureCollection com exatamente 1 Feature.
 * @param {string} caminhoAbsoluto
 * @param {string[]} [avisos]  recebe o aviso se o arquivo não estiver em UTF-8
 * @returns {{geometria: import('../contratos.js').Geometria, casasDecimaisMin: number|null}}
 */
export function lerArquivoGeojson(caminhoAbsoluto, avisos) {
  let texto;
  try {
    texto = decodificarTexto(readFileSync(caminhoAbsoluto), path.basename(caminhoAbsoluto), avisos);
  } catch {
    throw new ErroCampo(`arquivo GeoJSON não encontrado: ${caminhoAbsoluto}`);
  }
  let json;
  try {
    json = JSON.parse(texto);
  } catch (e) {
    throw new ErroCampo(`o arquivo GeoJSON não é um JSON válido (${e.message})`);
  }
  let geom = json;
  if (json?.type === 'FeatureCollection') {
    if (!Array.isArray(json.features) || json.features.length !== 1) {
      throw new ErroCampo('o GeoJSON deve ter exatamente 1 Feature por lote (FeatureCollection com 1 item)');
    }
    geom = json.features[0];
  }
  if (geom?.type === 'Feature') geom = geom.geometry;
  if (!geom || !TIPOS_ACEITOS.has(geom.type) || !Array.isArray(geom.coordinates)) {
    throw new ErroCampo(`geometria do GeoJSON deve ser Point, Polygon ou MultiPolygon (veio ${geom?.type ?? 'nada'})`);
  }
  return {
    geometria: { type: geom.type, coordinates: geom.coordinates },
    casasDecimaisMin: casasNoTextoGeojson(texto),
  };
}
