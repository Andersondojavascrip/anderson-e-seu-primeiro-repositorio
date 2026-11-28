// Validação da geolocalização de um lote segundo as regras de formato da EUDR
// (Reg. UE 2023/1115, art. 9(1)(d), e a descrição do GeoJSON do TRACES):
//   - GeoJSON RFC 7946, WGS84 (EPSG:4326), posição = [longitude, latitude];
//   - parcela ≤ 4 ha: basta um ponto; > 4 ha: polígono do perímetro;
//   - pelo menos 6 casas decimais;
//   - anel de polígono fechado (1ª posição = última) e com ≥ 4 posições.
//
// O leitor (src/entrada/geo.js) só faz a leitura estrutural: ele NÃO fecha
// polígonos de propósito. Polígono aberto é ERRO aqui, com instrução de correção.
//
// Função pura e síncrona: não lê arquivo, não altera o lote.

/** Raio equatorial do WGS84, em metros (o mesmo usado por Turf/d3-geo para área). */
const RAIO_TERRA_M = 6378137;

/** Limite da EUDR para aceitar um único ponto em vez de polígono. */
export const LIMITE_PONTO_HA = 4;

/** Mínimo de casas decimais pedido pelo sistema de informação da UE. */
export const CASAS_DECIMAIS_MIN = 6;

/** Divergência tolerada entre área calculada e área informada (fração). */
export const TOLERANCIA_AREA = 0.1;

/**
 * Caixa aproximada do território brasileiro (inclui ilhas oceânicas como
 * Trindade e Fernando de Noronha). Serve só para sanidade, não para fronteira.
 */
export const BBOX_BRASIL = Object.freeze({ latMin: -34.0, latMax: 5.5, lonMin: -74.1, lonMax: -28.5 });

const rad = (g) => (g * Math.PI) / 180;

/** Formata uma posição [lon, lat] como "lat, lon", que é como a fábrica digita na planilha. */
export function posicaoTexto(p) {
  return `${p[1]}, ${p[0]}`;
}

/**
 * Área de um anel (em m²) sobre a esfera, pela fórmula de Chamberlain & Duquette
 * (2007, "Some algorithms for polygons on a sphere", JPL), a mesma de Turf/d3-geo.
 * Para talhões de poucos km² o erro frente ao elipsoide é bem menor que 1 %.
 * @param {Array<[number, number]>} anel  Fechado ou não (a aresta de fecho é considerada).
 * @returns {number} área em m² (sempre ≥ 0)
 */
export function areaAnelM2(anel) {
  const n = anel.length;
  if (n < 3) return 0;
  let soma = 0;
  for (let i = 0; i < n; i++) {
    const [lon1, lat1] = anel[i];
    const [lon2, lat2] = anel[(i + 1) % n];
    soma += rad(lon2 - lon1) * (2 + Math.sin(rad(lat1)) + Math.sin(rad(lat2)));
  }
  return Math.abs((soma * RAIO_TERRA_M * RAIO_TERRA_M) / 2);
}

/**
 * Área de Polygon/MultiPolygon em hectares (anel externo menos furos). Point → 0.
 * @param {import('../contratos.js').Geometria} geometria
 * @returns {number}
 */
export function areaGeometriaHa(geometria) {
  const poligonos =
    geometria.type === 'Polygon' ? [geometria.coordinates] : geometria.type === 'MultiPolygon' ? geometria.coordinates : [];
  let m2 = 0;
  for (const aneis of poligonos) {
    aneis.forEach((anel, i) => {
      m2 += (i === 0 ? 1 : -1) * areaAnelM2(anel);
    });
  }
  return Math.max(0, m2) / 1e4;
}

/** Orientação do trio (p, q, r): >0 anti-horário, <0 horário, 0 colinear. */
function orientacao(p, q, r) {
  return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
}

function noSegmento(p, q, r) {
  return (
    Math.min(p[0], r[0]) <= q[0] && q[0] <= Math.max(p[0], r[0]) && Math.min(p[1], r[1]) <= q[1] && q[1] <= Math.max(p[1], r[1])
  );
}

/** Os segmentos [a,b] e [c,d] se tocam ou se cruzam? (plano lon/lat; basta para talhões) */
function segmentosSeCruzam(a, b, c, d) {
  const o1 = orientacao(a, b, c);
  const o2 = orientacao(a, b, d);
  const o3 = orientacao(c, d, a);
  const o4 = orientacao(c, d, b);
  if (((o1 > 0 && o2 < 0) || (o1 < 0 && o2 > 0)) && ((o3 > 0 && o4 < 0) || (o3 < 0 && o4 > 0))) return true;
  if (o1 === 0 && noSegmento(a, c, b)) return true;
  if (o2 === 0 && noSegmento(a, d, b)) return true;
  if (o3 === 0 && noSegmento(c, a, d)) return true;
  if (o4 === 0 && noSegmento(c, b, d)) return true;
  return false;
}

/**
 * Checagem básica de auto-interseção de um anel FECHADO: compara cada par de
 * arestas não vizinhas. O(n²) — talhões têm poucas dezenas de vértices.
 * @param {Array<[number, number]>} anel
 * @returns {[number, number] | null} índices (base 1) das arestas que se cruzam, ou null
 */
export function primeiraAutoIntersecao(anel) {
  const arestas = anel.length - 1;
  for (let i = 0; i < arestas; i++) {
    for (let j = i + 1; j < arestas; j++) {
      // arestas vizinhas compartilham um vértice (inclusive a última com a primeira)
      if (j === i + 1 || (i === 0 && j === arestas - 1)) continue;
      if (segmentosSeCruzam(anel[i], anel[i + 1], anel[j], anel[j + 1])) return [i + 1, j + 1];
    }
  }
  return null;
}

function ehPosicao(p) {
  return Array.isArray(p) && (p.length === 2 || p.length === 3) && p.every((v) => typeof v === 'number' && Number.isFinite(v));
}

/**
 * Valida a geolocalização de um lote.
 *
 * @param {import('../contratos.js').Lote} lote
 * @returns {{ok: boolean, erros: string[], avisos: string[], areaCalculadaHa: number|null}}
 *   `ok` = sem erros (avisos não reprovam). `areaCalculadaHa` é extra (null para Point
 *   ou quando a geometria não pôde ser medida) e alimenta a tabela de lotes do dossiê.
 */
export function validarGeometria(lote) {
  if (!lote || typeof lote !== 'object') throw new Error('validarGeometria: lote inválido (esperado um objeto Lote).');

  /** @type {string[]} */ const erros = [];
  /** @type {string[]} */ const avisos = [];
  const geo = lote.geo ?? /** @type {any} */ ({});
  const geom = geo.geometria;
  const origemTxt =
    geo.origem === 'arquivo' && geo.arquivoRelativo ? `lotes.csv, linha ${lote.linhaOrigem}, arquivo ${geo.arquivoRelativo}` : `lotes.csv, linha ${lote.linhaOrigem}`;
  const pre = `Lote ${lote.lote} (${origemTxt})`;
  const erro = (m) => erros.push(`${pre}: ${m}`);
  const aviso = (m) => avisos.push(`${pre}: ${m}`);
  const fim = (areaCalculadaHa = null) => ({ ok: erros.length === 0, erros, avisos, areaCalculadaHa });

  if (!geom || typeof geom !== 'object') {
    erro('sem geolocalização. Preencha a coluna "coordenadas" (lat, lon) ou "arquivo_geojson".');
    return fim();
  }

  // --- 1. Estrutura GeoJSON ------------------------------------------------
  /** @type {Array<Array<[number, number]>>} */ let aneis = [];
  /** @type {Array<[number, number]>} */ let posicoes = [];
  if (geom.type === 'Point') {
    if (!ehPosicao(geom.coordinates)) {
      erro('o ponto não tem coordenadas válidas. Use "latitude, longitude" com ponto decimal, ex.: -26.284517, -49.553862.');
      return fim();
    }
    posicoes = [geom.coordinates];
  } else if (geom.type === 'Polygon' || geom.type === 'MultiPolygon') {
    const poligonos = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
    if (!Array.isArray(poligonos) || poligonos.length === 0 || poligonos.some((pg) => !Array.isArray(pg) || pg.length === 0)) {
      erro(`a geometria ${geom.type} está vazia ou mal formada (esperado: lista de anéis, cada anel uma lista de [lon, lat]).`);
      return fim();
    }
    for (const pg of poligonos) {
      for (const anel of pg) {
        if (!Array.isArray(anel) || !anel.every(ehPosicao)) {
          erro('há vértice que não é um par de números [longitude, latitude]. Confira o arquivo/coluna de coordenadas.');
          return fim();
        }
        aneis.push(anel);
        posicoes.push(...anel);
      }
    }
  } else {
    erro(`tipo de geometria "${geom.type}" não aceito. Use Point (ponto) ou Polygon/MultiPolygon (polígono).`);
    return fim();
  }

  if (posicoes.some((p) => p.length === 3)) {
    aviso('há coordenadas com 3 valores (altitude). A EUDR usa só longitude e latitude; a altitude será ignorada no GeoJSON do dossiê.');
  }

  // --- 2. Tipo declarado × tipo real × regra dos 4 ha ----------------------
  const ehPonto = geom.type === 'Point';
  if (geo.tipoDeclarado === 'ponto' && !ehPonto) {
    erro(`a coluna tipo_geometria diz "ponto", mas a geometria é ${geom.type}. Corrija a coluna para "poligono" ou informe um único ponto.`);
  } else if (geo.tipoDeclarado === 'poligono' && ehPonto) {
    erro('a coluna tipo_geometria diz "poligono", mas veio um único ponto. Informe os vértices do contorno do talhão ou corrija a coluna para "ponto".');
  }
  const areaHa = Number(lote.areaHa);
  if (ehPonto && areaHa > LIMITE_PONTO_HA) {
    erro(
      `o talhão tem ${fmtHa(areaHa)} ha e foi informado só com um ponto. Pela EUDR, área acima de 4 ha exige polígono com o contorno completo. ` +
        'Peça ao fornecedor o polígono do talhão (KML/SHP/GeoJSON, ou o perímetro do CAR) e informe os vértices.',
    );
  } else if (ehPonto && areaHa === LIMITE_PONTO_HA) {
    aviso('o talhão tem exatamente 4 ha e foi informado com um ponto. É aceito, mas o polígono é a opção mais segura.');
  }

  // --- 3. Faixa WGS84 e Brasil (lote BR com posição fora da caixa do Brasil = ERRO) ---
  const foraFaixa = posicoes.filter(([lon, lat]) => lon < -180 || lon > 180 || lat < -90 || lat > 90);
  if (foraFaixa.length > 0) {
    erro(
      `${foraFaixa.length} coordenada(s) fora da faixa WGS84 (latitude de −90 a 90, longitude de −180 a 180), ex.: "${posicaoTexto(foraFaixa[0])}". ` +
        'Confira se o número não perdeu o ponto decimal ou se está em outro sistema (UTM, SIRGAS em metros).',
    );
  } else if ((lote.pais ?? 'BR') === 'BR') {
    const b = BBOX_BRASIL;
    const noBrasil = ([lon, lat]) => lat >= b.latMin && lat <= b.latMax && lon >= b.lonMin && lon <= b.lonMax;
    const fora = posicoes.filter((p) => !noBrasil(p));
    if (fora.length > 0) {
      const trocadas = fora.every(([lon, lat]) => noBrasil([lat, lon]));
      if (trocadas) {
        erro(
          `as coordenadas parecem com latitude e longitude trocadas (ex.: "${posicaoTexto(fora[0])}"). ` +
            'Na planilha a ordem é "latitude, longitude" (como o Google Maps copia); no arquivo GeoJSON é [longitude, latitude]. ' +
            'O lote fica fora do GeoJSON até ser corrigido, para não subir um ponto errado no sistema da UE.',
        );
      } else {
        erro(
          `${fora.length} coordenada(s) fora do território brasileiro (ex.: "${posicaoTexto(fora[0])}"), mas o lote é do Brasil. ` +
            'Confira o sinal (−) e a ordem lat/lon. O lote fica fora do GeoJSON até ser corrigido.',
        );
      }
    }
  }

  // --- 4. Casas decimais ----------------------------------------------------
  if (geo.casasDecimaisMin == null) {
    aviso('não foi possível conferir as casas decimais das coordenadas. A EUDR pede pelo menos 6.');
  } else if (geo.casasDecimaisMin < CASAS_DECIMAIS_MIN) {
    aviso(
      `há coordenada com só ${geo.casasDecimaisMin} casa(s) decimal(is). O sistema da UE pede pelo menos 6 (ex.: -26.284517). ` +
        'Peça ao fornecedor a coordenada com mais precisão; não complete com zeros.',
    );
  }

  // --- 5. Anéis do polígono -------------------------------------------------
  let aneisOk = !ehPonto;
  aneis.forEach((anel, i) => {
    const qual = aneis.length > 1 ? ` (anel ${i + 1})` : '';
    const primeiro = anel[0];
    const ultimo = anel[anel.length - 1];
    const fechado = anel.length > 1 && primeiro[0] === ultimo[0] && primeiro[1] === ultimo[1];
    if (!fechado) {
      aneisOk = false;
      erro(
        `o polígono${qual} não está fechado: o último ponto ("${posicaoTexto(ultimo)}") é diferente do primeiro ("${posicaoTexto(primeiro)}"). ` +
          `Repita o primeiro ponto no final: na planilha, acrescente "| ${posicaoTexto(primeiro)}" ao fim da coluna "coordenadas"; ` +
          'no arquivo GeoJSON, repita a primeira posição no fim do anel. O motor não fecha o polígono sozinho para não esconder um vértice faltando.',
      );
    }
    if (anel.length < 4) {
      aneisOk = false;
      erro(`o polígono${qual} tem ${anel.length} posição(ões); precisa de pelo menos 4 (3 vértices diferentes + o primeiro repetido no final).`);
    } else if (fechado) {
      const distintos = new Set(anel.slice(0, -1).map((p) => `${p[0]},${p[1]}`)).size;
      if (distintos < 3) {
        aneisOk = false;
        erro(`o polígono${qual} tem só ${distintos} vértice(s) diferente(s); precisa de pelo menos 3 para formar uma área.`);
      } else {
        const x = primeiraAutoIntersecao(anel);
        if (x) {
          aneisOk = false;
          erro(
            `o contorno do polígono${qual} se cruza (lados ${x[0]} e ${x[1]}). Os vértices devem seguir a ordem do perímetro, ` +
              'sem pular de um lado para o outro do talhão.',
          );
        }
      }
    }
  });

  // --- 6. Área calculada × informada ---------------------------------------
  let areaCalculadaHa = null;
  if (aneisOk) {
    areaCalculadaHa = areaGeometriaHa(/** @type {any} */ (geom));
    if (areaHa > 0) {
      const diff = Math.abs(areaCalculadaHa - areaHa) / areaHa;
      if (diff > TOLERANCIA_AREA) {
        aviso(
          `a área calculada do polígono (${fmtHa(areaCalculadaHa)} ha) difere ${Math.round(diff * 100)} % da área informada (${fmtHa(areaHa)} ha). ` +
            'Confira a coluna area_ha e os vértices do contorno.',
        );
      }
    }
    if (areaCalculadaHa > LIMITE_PONTO_HA && areaHa <= LIMITE_PONTO_HA && areaHa > 0) {
      aviso(`o polígono mede ${fmtHa(areaCalculadaHa)} ha (acima de 4 ha), mas a área informada é ${fmtHa(areaHa)} ha.`);
    }
  }

  return fim(areaCalculadaHa);
}

/** Hectares com vírgula decimal (mensagens em português). */
function fmtHa(v) {
  return v.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
}
