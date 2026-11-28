// MÓDULO dossie — dono: dev-dossie.
// Contrato: `ValidarGeometria` e `GerarDossie` em src/contratos.js e ARQUITETURA.md §5.4.
//
// Gera o dossiê de origem da madeira (apoio à EUDR) em INGLÊS, com títulos
// bilíngues PT/EN, seguindo as seções de
// missoes/2026-11-28-kit-europa-ready/03-modelo-dossie-eudr.md.
//
// Saídas (pasta `saida`):
//   dossie-eudr.html      imprimível, offline (ARQUIVOS_SAIDA.dossieHtml)
//   dossie-eudr.md        mesmo conteúdo em Markdown (ARQUIVOS_SAIDA.dossieMd)
//   geo/lotes.geojson     FeatureCollection só com lotes de geolocalização válida
//   geo/<lote>.geojson    um arquivo por lote válido (só as 4 propriedades do TRACES)
//   dossie-lacunas.csv    o que falta pedir, para a fábrica abrir no Excel (; e BOM)
//
// Nunca afirma conformidade nem certificação: o texto organiza o que a fábrica
// e os fornecedores declararam. Ninguém altera `dados` (somente leitura).

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { ARQUIVOS_SAIDA, AVISO_LIMITE_EN, AVISO_LIMITE_PT, MARCA } from '../contratos.js';
import { validarGeometria as validarGeometriaCompleta } from './geometria.js';
import { detectarLacunas, DATA_CORTE, RE_A_INFORMAR } from './lacunas.js';
import { CLAUSULA_LIMITE_PT, CLAUSULA_LIMITE_EN } from './clausula.js';
import { paraHtml, paraMarkdown } from './render.js';

export { areaGeometriaHa, areaAnelM2, LIMITE_PONTO_HA, CASAS_DECIMAIS_MIN, BBOX_BRASIL } from './geometria.js';
export { detectarLacunas, DATA_CORTE } from './lacunas.js';
export { CLAUSULA_LIMITE_PT, CLAUSULA_LIMITE_EN } from './clausula.js';

/** Nome do CSV de lacunas (contrato: ARQUIVOS_SAIDA.dossieLacunas). */
export const ARQUIVO_LACUNAS = ARQUIVOS_SAIDA.dossieLacunas;

/** Versão inicial do dossiê gerado automaticamente. */
export const VERSAO_DOSSIE = '1.0';

/**
 * Valida a geolocalização de um lote (regras EUDR). Pura e síncrona.
 * Devolve também `areaCalculadaHa` (extra; null para ponto/geometria inválida).
 * @param {import('../contratos.js').Lote} lote
 * @returns {{ok: boolean, erros: string[], avisos: string[], areaCalculadaHa: number|null}}
 */
export function validarGeometria(lote) {
  return validarGeometriaCompleta(lote);
}

// ---------------------------------------------------------------------------
// Utilidades de formatação (saída em inglês)
// ---------------------------------------------------------------------------

const PEND = '[__]'; // campo a preencher, como no modelo 03

const num = (v, casas = 2) =>
  v == null || !Number.isFinite(v) ? '—' : v.toLocaleString('en-GB', { maximumFractionDigits: casas, minimumFractionDigits: 0 });

/** Nome comum em inglês quando conhecido (o original PT fica entre parênteses). */
function nomeComumEn(pt) {
  const mapa = { pinus: 'pine', pinheiro: 'pine', eucalipto: 'eucalyptus', teca: 'teak', 'mogno africano': 'African mahogany', araucaria: 'Paraná pine', 'araucária': 'Paraná pine' };
  const en = mapa[String(pt).trim().toLowerCase()];
  return en ? `${en} (${pt})` : pt;
}

/** Número com casas FIXAS (colunas coerentes: 0.110 e 0.072). */
const numFix = (v, casas) =>
  v == null || !Number.isFinite(v) ? '—' : v.toLocaleString('en-GB', { maximumFractionDigits: casas, minimumFractionDigits: casas });

/** 'AAAA-MM-DD' → '1 Mar 2026' (inequívoco para leitor europeu). */
function dataEn(iso) {
  const [a, m, d] = String(iso).split('-').map(Number);
  if (!a || !m || !d) return String(iso ?? '—');
  const meses = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d} ${meses[m - 1]} ${a}`;
}

/** Glosa em inglês para tipos de documento brasileiros conhecidos (o original é mantido). */
function glosaDoc(tipo) {
  const t = String(tipo);
  const mapa = [
    [/^CAR$/i, 'Rural Environmental Registry'],
    [/NF-?e/i, 'electronic invoice'],
    [/declara[cç][aã]o de corte/i, 'harvest declaration'],
    [/cadastro de plantio/i, 'plantation registration'],
    [/licen[cç]a ambiental de opera/i, 'environmental operating licence'],
    [/certificado fsc/i, 'FSC certificate'],
    [/\bDOF/i, 'forest origin document'],
    [/sinaflor/i, 'federal forest-harvest system authorisation'],
    [/matr[ií]cula/i, 'land registry record'],
    [/arrendamento|contrato/i, 'lease / land-use contract'],
  ];
  const achado = mapa.find(([re]) => re.test(t));
  return achado ? `${t} (${achado[1]})` : t;
}

/** Identificador do documento para a tabela de legalidade ("a informar" vira MISSING). */
function idDoc(d) {
  const id = String(d.identificador ?? '').trim();
  if (id === '') return 'MISSING';
  return RE_A_INFORMAR.test(id) ? `MISSING (stated: "${id}")` : id;
}

const ROTULO_SEV = { bloqueia: 'BLOCKING / bloqueia', importante: 'IMPORTANT / importante', recomendado: 'Recommended / recomendado' };
const ROTULO_RESP = { Fornecedor: 'Supplier / Fornecedor', Fábrica: 'Factory / Fábrica', Importador: 'Importer / Importador' };
const ROTULO_ELO = { lote: 'Lot', fornecedor: 'Supplier', imovel: 'Property', produto: 'Product', fabrica: 'Factory' };

// ---------------------------------------------------------------------------
// GeoJSON — serialização que preserva as casas decimais
// ---------------------------------------------------------------------------

/**
 * JSON.stringify apaga zeros à direita (-49.429460 vira -49.42946, 5 casas no texto),
 * e o sistema da UE confere as casas no texto. Para lotes com ≥ 6 casas na origem,
 * escrevemos cada número com pelo menos 6 casas (sem inventar precisão: o original
 * já tinha 6). Lotes com menos casas saem como vieram, e ficam sinalizados.
 */
function numeroGeo(v, minCasas) {
  const s = String(v);
  if (minCasas <= 0 || /e/i.test(s)) return s;
  const casas = (s.split('.')[1] ?? '').length;
  return v.toFixed(Math.max(minCasas, casas));
}

function coordsTexto(c, minCasas) {
  if (typeof c === 'number') return numeroGeo(c, minCasas);
  // altitude (3º valor) é descartada: a EUDR usa só lon/lat
  if (c.length >= 2 && typeof c[0] === 'number') return `[${numeroGeo(c[0], minCasas)},${numeroGeo(c[1], minCasas)}]`;
  return `[${c.map((x) => coordsTexto(x, minCasas)).join(',')}]`;
}

/**
 * @param {{properties: object, geometria: any, minCasas: number}[]} features
 * @returns {string}
 */
function featureCollectionTexto(features) {
  const partes = features.map(
    (f) =>
      `    {"type":"Feature","properties":${JSON.stringify(f.properties)},"geometry":{"type":${JSON.stringify(f.geometria.type)},"coordinates":${coordsTexto(
        f.geometria.coordinates,
        f.minCasas,
      )}}}`,
  );
  return `{\n  "type": "FeatureCollection",\n  "features": [\n${partes.join(',\n')}\n  ]\n}\n`;
}

/** Nome de arquivo seguro para o id do lote. */
function nomeArquivoLote(id) {
  return `${String(id).replace(/[^A-Za-z0-9._-]+/g, '_')}.geojson`;
}

// ---------------------------------------------------------------------------
// CSV de lacunas (para a fábrica: Excel PT-BR → ; e UTF-8 com BOM)
// ---------------------------------------------------------------------------

/** CAR do lote: coluna car ou documento "CAR: ..." do próprio lote. */
function carDoLote(l) {
  if (l.car) return l.car;
  const d = (l.documentos ?? []).find((x) => /^CAR$/i.test(x.tipo) && String(x.identificador ?? '').trim());
  return d ? d.identificador : null;
}

/**
 * Campo de texto do CSV. Texto que começa com = + - @ TAB ou CR ganha um ' na frente
 * (OWASP CSV Injection), para o Excel não executar fórmula vinda da planilha.
 * Todos os campos deste CSV são texto (não há colunas numéricas).
 */
function csvCampo(v) {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[;"\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function lacunasCsv(lacunas) {
  const cab = ['severidade', 'elo', 'referencia', 'lacuna', 'acao', 'responsavel', 'prazo', 'gap_en', 'action_en'];
  const linhas = lacunas.map((l) =>
    [l.severidade, l.elo, l.referencia, l.lacunaPt, l.acaoPt, l.responsavel, '', l.lacunaEn, l.acaoEn].map(csvCampo).join(';'),
  );
  return `﻿${[cab.join(';'), ...linhas].join('\r\n')}\r\n`;
}

// ---------------------------------------------------------------------------
// Conteúdo do dossiê
// ---------------------------------------------------------------------------

/**
 * Monta as seções do dossiê (modelo neutro, renderizado em HTML e MD).
 * Exportado para testes.
 * @param {import('../contratos.js').Dados} dados
 * @param {Record<string, ReturnType<typeof validarGeometria>>} validacoes
 * @param {import('./lacunas.js').Lacuna[]} lacunas
 */
export function montarDossie(dados, validacoes, lacunas) {
  const { fabrica: fab, produtos, lotes, fornecedores } = dados;
  const lotesDoProduto = (cod) => lotes.filter((l) => l.produtos.includes(cod));
  const validos = lotes.filter((l) => validacoes[l.lote].ok);

  /** @type {any[]} */ const secoes = [];

  // 0. Capa -----------------------------------------------------------------
  secoes.push({
    id: 'capa', num: 0, pt: 'Capa', en: 'Cover',
    blocos: [
      { t: 'aviso', text: AVISO_LIMITE_EN },
      {
        t: 'kv',
        rows: [
          ['Factory / Fábrica', `${fab.razaoSocial} · CNPJ ${fab.cnpj}`],
          ['Address / Endereço', `${fab.endereco}, ${fab.cidade}/${fab.uf}, ${fab.pais}`],
          ['Responsible person / Responsável', `${fab.contato.nome}, ${fab.contato.cargo} · ${fab.contato.email} · ${fab.contato.telefone}`],
          ['Product line / Linha de produto', fab.linha],
          ['Dossier version / Versão do dossiê', VERSAO_DOSSIE],
          ['Date / Data', dataEn(dados.dataReferencia)],
          ['EU importer (recipient) / Importador destinatário', `${PEND} name, country, EORI (if provided)`],
          [
            'DDS reference number (EU information system, TRACES) / Nº de referência da DDS',
            `${PEND} to be completed by the importer after submitting its due diligence statement, then recorded here and in section 7 (one per shipment/order).`,
          ],
          ['Lots in this dossier / Lotes', `${lotes.length} (geolocation usable: ${validos.length}; see section 6 for gaps)`],
          ['Language / Idioma', 'English version for the importer, with bilingual PT/EN headings. Supplier statements are quoted in the original Portuguese.'],
          ['Prepared by / Preparado por', `${MARCA} — document organisation (see section 8, Scope and limitation).`],
        ],
      },
    ],
  });

  // 1. Ficha do produto -------------------------------------------------------
  const certs = fab.certificacoes.length
    ? fab.certificacoes.map((c) => `${c.tipo} ${c.codigo}${c.validade ? ` (valid until ${dataEn(c.validade)})` : ''}`).join('; ')
    : 'None stated by the factory';
  secoes.push({
    id: 'produto', num: 1, pt: 'Ficha do produto', en: 'Product sheet',
    blocos: [
      {
        t: 'table',
        head: ['Code', 'Trade name (PT)', 'HS code (indicative)', 'Species: common / scientific', 'Timber per unit (m³)', 'Net weight per unit (kg)', 'Linked lots'],
        rows: produtos.map((p) => {
          const ls = lotesDoProduto(p.codigo);
          const especies = [...new Set(ls.map((l) => `${nomeComumEn(l.nomeComum)} / ${l.especieCientifica}`))];
          return [
            p.codigo, p.nome, `${p.hs} — to be confirmed by the customs broker`,
            especies.join('; ') || 'MISSING — no lot linked', numFix(p.volumeMadeiraM3, 3), num(p.pesoLiquidoKg, 2), ls.map((l) => l.lote).join(', ') || '—',
          ];
        }),
      },
      { t: 'kv', rows: [
        ['Voluntary certification / Certificação voluntária', certs],
        ['Other wood-based materials (MDF/particleboard/plywood) / Outros materiais', `${PEND} not stated — wood-based panels are also in scope and their supplier must be traced.`],
        ['Wood moisture / Umidade da madeira', fab.umidadeMadeira ?? '—'],
      ] },
      { t: 'p', text: 'HS codes come from the factory spreadsheet and are indicative. The importer and its customs broker remain responsible for the classification.' },
    ],
  });

  // 2. Mapa da cadeia ---------------------------------------------------------
  const diagrama = [];
  const elos = [];
  for (const f of fornecedores) {
    const ls = lotes.filter((l) => l.fornecedorId === f.id);
    if (ls.length === 0) continue;
    const imoveis = new Map();
    for (const l of ls) {
      const k = `${l.imovel}|${l.municipio}|${l.uf}`;
      if (!imoveis.has(k)) imoveis.set(k, { l, lotes: [] });
      imoveis.get(k).lotes.push(l);
    }
    for (const { l, lotes: lsIm } of imoveis.values()) {
      // CAR POR TALHÃO: cada lote mostra o próprio CAR (nunca herda o de outro lote do imóvel)
      const talhoes = lsIm.map((x) => `plot ${x.talhao} (CAR ${carDoLote(x) ?? 'MISSING'})`).join(', ');
      diagrama.push(`[Forest / plantation: ${l.imovel}, ${l.municipio}/${l.uf}; ${talhoes}]`);
      elos.push([
        'Origin / Origem', l.imovel, '—', `${l.municipio}/${l.uf}`,
        [...new Set(lsIm.flatMap((x) => x.nfe))].join(', ') || 'MISSING — no NF-e', '—',
      ]);
    }
    const periodo = `${dataEn(ls.map((l) => l.colheitaInicio).sort()[0])} – ${dataEn(ls.map((l) => l.colheitaFim).sort().at(-1))}`;
    diagrama.push(`      → [Harvest and supply: ${f.razaoSocial}, CNPJ ${f.cnpj}, ${periodo}]`);
    diagrama.push(`      → [Factory: ${fab.razaoSocial}, CNPJ ${fab.cnpj}]`);
    diagrama.push(`      → [Export: ${fab.portosEmbarque.join(' / ')}, customs broker ${PEND}]`);
    diagrama.push(`      → [EU importer ${PEND}]`, '');
    elos.push([
      'Supplier / Fornecedor', f.razaoSocial, f.cnpj, `${f.municipio}/${f.uf}`,
      [...new Set(ls.flatMap((x) => x.nfe))].join(', ') || 'MISSING — no NF-e', f.email,
    ]);
  }
  elos.push(['Factory / Fábrica', fab.razaoSocial, fab.cnpj, `${fab.cidade}/${fab.uf}`, '—', fab.contato.email]);
  secoes.push({
    id: 'cadeia', num: 2, pt: 'Mapa da cadeia', en: 'Supply chain map',
    blocos: [
      { t: 'pre', text: diagrama.join('\n').trimEnd() },
      { t: 'table', head: ['Link', 'Company', 'CNPJ', 'Municipality/State', 'Document linking to next link (NF-e)', 'Contact (e-mail)'], rows: elos },
      { t: 'p', text: 'If a supplier is not the sawmill/processor, the sawmill must be added as a separate link with its own NF-e.' },
    ],
  });

  // 3. Tabela de lotes --------------------------------------------------------
  secoes.push({
    id: 'lotes', num: 3, pt: 'Tabela de lotes com geolocalização', en: 'Lots and geolocation',
    blocos: [
      { t: 'p', text: 'Rule applied: plot up to 4 ha may be a single point; above 4 ha requires a polygon of the perimeter. WGS84 (EPSG:4326), at least 6 decimal places, GeoJSON order [longitude, latitude].' },
      {
        t: 'table',
        head: ['Factory lot', 'Order/shipment', 'Plot', 'Area stated (ha)', 'Area computed (ha)', 'Type', 'Geolocation', 'GeoJSON file', 'Harvest period', 'Volume (m³)', 'Incoming NF-e', 'CAR of property', 'Products'],
        rows: lotes.map((l) => {
          const v = validacoes[l.lote];
          const g = l.geo.geometria;
          const tipo = g?.type === 'Point' ? `point (lat ${g.coordinates[1]}, lon ${g.coordinates[0]})` : (g?.type ?? '—').replace('Polygon', 'polygon');
          const estado = !v.ok ? 'INVALID — excluded from GeoJSON (see section 6)' : v.avisos.length ? 'Valid, flagged for review (see section 6)' : 'Valid';
          return [
            l.lote, PEND, l.talhao, num(l.areaHa), num(v.areaCalculadaHa), tipo, estado,
            v.ok ? `${ARQUIVOS_SAIDA.geoPasta}/${nomeArquivoLote(l.lote)}` : '—',
            `${dataEn(l.colheitaInicio)} – ${dataEn(l.colheitaFim)}`, numFix(l.volumeM3, 1),
            l.nfe.join(', ') || 'MISSING', l.car ?? 'MISSING', l.produtos.join(', '),
          ];
        }),
      },
      { t: 'p', text: `All usable plots are consolidated in ${ARQUIVOS_SAIDA.geojson} (properties ProducerName, ProducerCountry, ProductionPlace, Area, plus lot details). Per-lot files carry only the four TRACES properties.` },
    ],
  });

  // 4. Livre de desmatamento --------------------------------------------------
  secoes.push({
    id: 'desmatamento', num: 4, pt: 'Livre de desmatamento', en: 'Deforestation-free evidence (Art. 9(1)(g))',
    blocos: [
      { t: 'p', text: `Cut-off date: ${dataEn(DATA_CORTE)}. The information below is reproduced as stated by the supplier; it has not been verified in the field or by satellite analysis.` },
      {
        t: 'table',
        head: ['Lot', 'Plot', 'Planting year', 'Planting vs cut-off date', 'Harvest period', 'Evidence stated by supplier (original language)', 'Status'],
        rows: lotes.map((l) => [
          l.lote, l.talhao, l.anoPlantio ?? '—',
          l.anoPlantio == null ? 'Not stated' : l.anoPlantio <= 2020 ? `Planted in ${l.anoPlantio}, before the cut-off date (as stated)` : `Planted in ${l.anoPlantio}, AFTER the cut-off date — land use on ${dataEn(DATA_CORTE)} to be evidenced`,
          `${dataEn(l.colheitaInicio)} – ${dataEn(l.colheitaFim)}`,
          l.evidenciaLivreDesmatamento ?? '—',
          l.evidenciaLivreDesmatamento ? 'Provided — file to attach' : 'MISSING — see section 6',
        ]),
      },
      { t: 'p', text: `Plots overlapping native vegetation cleared after ${dataEn(DATA_CORTE)}: none stated by the suppliers. ${PEND} result of the importer's own risk assessment.` },
    ],
  });

  // 5. Legalidade -------------------------------------------------------------
  const blocosLegal = [];
  for (const f of fornecedores) {
    const ls = lotes.filter((l) => l.fornecedorId === f.id);
    const regime =
      f.tipoFloresta === 'nativa'
        ? 'Native forest: DOF+ (forest origin document) and the Sinaflor harvesting authorisation (IBAMA) are expected for each lot.'
        : `Planted forest (exotic species). ${f.uf === 'SC' ? 'In Santa Catarina, planted exotic species are exempt from the DOF forest transport document (SEF-SC tax consultation 58/2024) [to be confirmed]; ' : `Applicable state rules in ${f.uf} [to be confirmed]; `}legality is evidenced by NF-e + CAR + harvest/plantation declaration where required.`;
    blocosLegal.push({ t: 'p', text: `${f.id} — ${f.razaoSocial} (CNPJ ${f.cnpj}). ${regime}` });
    const linhas = [];
    for (const d of f.documentos) linhas.push([glosaDoc(d.tipo), idDoc(d), `Supplier ${f.id}`, PEND, PEND]);
    for (const l of ls) {
      if (l.car && !l.documentos.some((d) => /^CAR$/i.test(d.tipo))) linhas.push([glosaDoc('CAR'), l.car, `Lot ${l.lote}`, PEND, PEND]);
      for (const d of l.documentos) linhas.push([glosaDoc(d.tipo), idDoc(d), `Lot ${l.lote}`, PEND, PEND]);
      for (const n of l.nfe) linhas.push([glosaDoc('NF-e'), n, `Lot ${l.lote}`, PEND, PEND]);
      if (!l.car && !l.documentos.some((d) => /^CAR$/i.test(d.tipo))) linhas.push([glosaDoc('CAR'), 'MISSING', `Lot ${l.lote}`, '—', '—']);
      if (l.nfe.length === 0) linhas.push([glosaDoc('NF-e'), 'MISSING', `Lot ${l.lote}`, '—', '—']);
    }
    blocosLegal.push({ t: 'table', head: ['Document', 'Number / identifier', 'Linked to', 'File', 'Checked on'], rows: linhas, vazio: 'No documents stated' });
  }
  secoes.push({
    id: 'legalidade', num: 5, pt: 'Legalidade', en: 'Legality of production (Art. 9(1)(h))',
    blocos: [
      { t: 'p', text: 'Documents listed as stated in the factory spreadsheet. "File" and "Checked on" are completed when the copies are attached to the package.' },
      ...blocosLegal,
    ],
  });

  // 6. Lacunas ---------------------------------------------------------------
  const nBloq = lacunas.filter((l) => l.severidade === 'bloqueia').length;
  secoes.push({
    id: 'lacunas', num: 6, pt: 'Lacunas e riscos', en: 'Gaps & risks',
    blocos: [
      { t: 'p', text: `${lacunas.length} gap(s) detected automatically from empty or inconsistent fields, ${nBloq} of them blocking. Lots with blocking gaps should not be declared until the item is resolved.` },
      {
        t: 'table',
        head: ['Severity', 'Link', 'Reference', 'Gap', 'Action', 'Responsible', 'Deadline'],
        rows: lacunas.map((l) => [ROTULO_SEV[l.severidade], ROTULO_ELO[l.elo], l.referencia, l.lacunaEn, l.acaoEn, ROTULO_RESP[l.responsavel], PEND]),
        vazio: 'No gaps detected.',
      },
      { t: 'p', text: `The Portuguese list for the factory (what to request from each supplier) is in ${ARQUIVO_LACUNAS}.` },
    ],
  });

  // 7. Versões ----------------------------------------------------------------
  secoes.push({
    id: 'versoes', num: 7, pt: 'Registro de versões', en: 'Version log',
    blocos: [
      {
        t: 'table',
        head: ['Version', 'Date', 'What changed', 'By', 'Sent to importer on', 'Order/shipment', 'DDS reference number (TRACES), returned by the importer'],
        rows: [[VERSAO_DOSSIE, dataEn(dados.dataReferencia), 'Created from the factory spreadsheet', MARCA, PEND, PEND, PEND]],
      },
    ],
  });

  // 8. Escopo e limitação -----------------------------------------------------
  secoes.push({
    id: 'limites', num: 8, pt: 'Escopo e limitação de responsabilidade', en: 'Scope and limitation of liability',
    blocos: [
      { t: 'aviso', text: AVISO_LIMITE_EN },
      { t: 'p', text: 'This dossier is the standardised organisation of information and documents supplied by the factory and its suppliers, to support the due diligence that is the legal obligation of the EU operator (importer).' },
      { t: 'list', items: [
        'It is not a certification (not FSC, not PEFC, and there is no "EUDR label").',
        'It is not a legal opinion, an audit or a field verification.',
        'It does not guarantee acceptance of any lot by the importer, customs or EU authorities.',
        'It is not a due diligence statement: the importer submits that statement in the EU information system.',
        'It does not include its own risk or satellite analysis unless contracted separately.',
      ] },
      { t: 'quote', lang: 'pt-BR', rotulo: 'Texto contratual (PT) — prevalece / Contract wording (PT) — governing text', text: CLAUSULA_LIMITE_PT },
      { t: 'quote', lang: 'en', rotulo: 'Courtesy translation (EN)', text: CLAUSULA_LIMITE_EN },
      { t: 'p', text: `PT: ${AVISO_LIMITE_PT}` },
    ],
  });

  return {
    titulo: `Timber Origin Dossier — ${fab.linha}`,
    subtitulo: `Dossiê de rastreabilidade da madeira (apoio à EUDR) · ${fab.nome} · v${VERSAO_DOSSIE} · ${dataEn(dados.dataReferencia)}`,
    marca: MARCA,
    lang: 'en',
    secoes,
    rodape: `${MARCA} · ${AVISO_LIMITE_EN}`,
  };
}

// ---------------------------------------------------------------------------
// Gerador
// ---------------------------------------------------------------------------

/**
 * Gera o dossiê de origem EUDR.
 * @param {import('../contratos.js').Dados} dados
 * @param {{saida: string}} opcoes
 * @returns {Promise<{arquivos: string[], avisos: string[]}>}
 */
export async function gerarDossie(dados, opcoes) {
  if (!dados || !Array.isArray(dados.lotes) || !Array.isArray(dados.fornecedores) || !Array.isArray(dados.produtos) || !dados.fabrica) {
    throw new Error('gerarDossie: "dados" inválido (esperado o objeto devolvido por lerPastaFabrica).');
  }
  if (!opcoes || typeof opcoes.saida !== 'string' || !opcoes.saida) {
    throw new Error('gerarDossie: informe a pasta de saída em { saida }.');
  }
  const saida = path.resolve(opcoes.saida);
  const pastaGeo = path.join(saida, ARQUIVOS_SAIDA.geoPasta);
  await mkdir(pastaGeo, { recursive: true });

  /** @type {string[]} */ const avisos = [];
  /** @type {string[]} */ const arquivos = [];
  const fornPorId = new Map(dados.fornecedores.map((f) => [f.id, f]));

  // 1. Validar a geolocalização de cada lote
  /** @type {Record<string, ReturnType<typeof validarGeometria>>} */ const validacoes = {};
  for (const l of dados.lotes) {
    const v = validarGeometria(l);
    validacoes[l.lote] = v;
    for (const e of v.erros) avisos.push(`${e} (lote fora do GeoJSON; listado nas lacunas do dossiê)`);
    avisos.push(...v.avisos);
  }

  // 2. GeoJSON (só lotes válidos)
  const features = [];
  for (const l of dados.lotes) {
    if (!validacoes[l.lote].ok) continue;
    const f = fornPorId.get(l.fornecedorId);
    const base = {
      ProducerName: f?.razaoSocial ?? l.fornecedorId,
      ProducerCountry: l.pais ?? 'BR',
      ProductionPlace: `${l.imovel} – plot ${l.talhao}, ${l.municipio}/${l.uf}`,
      Area: l.areaHa,
    };
    const minCasas = (l.geo.casasDecimaisMin ?? 0) >= 6 ? 6 : 0;
    const geometria = l.geo.geometria;
    const individual = path.join(pastaGeo, nomeArquivoLote(l.lote));
    await writeFile(individual, featureCollectionTexto([{ properties: base, geometria, minCasas }]), 'utf8');
    arquivos.push(individual);
    features.push({
      properties: {
        ...base,
        LotId: l.lote,
        Plot: l.talhao,
        Species: l.especieCientifica,
        CommonName: l.nomeComum,
        HarvestStart: l.colheitaInicio,
        HarvestEnd: l.colheitaFim,
        CAR: l.car,
        Products: l.produtos,
      },
      geometria,
      minCasas,
    });
  }
  const consolidado = path.join(saida, ARQUIVOS_SAIDA.geojson);
  await mkdir(path.dirname(consolidado), { recursive: true });
  await writeFile(consolidado, featureCollectionTexto(features), 'utf8');
  arquivos.unshift(consolidado);
  if (features.length === 0) avisos.push('Dossiê: nenhum lote com geolocalização válida — o GeoJSON saiu vazio.');

  // 3. Lacunas
  const lacunas = detectarLacunas(dados, validacoes);
  const porRef = new Map();
  for (const l of lacunas) {
    if (l.elo !== 'lote') continue;
    if (!porRef.has(l.referencia)) porRef.set(l.referencia, []);
    porRef.get(l.referencia).push(l);
  }
  for (const [ref, ls] of porRef) {
    const bloq = ls.filter((l) => l.severidade === 'bloqueia').length;
    avisos.push(
      `Lote ${ref}: ${ls.length} lacuna(s) no dossiê${bloq ? ` (${bloq} bloqueia(m) a declaração)` : ''} — ${ls.map((l) => l.lacunaPt.replace(/\.$/, '')).join('; ')}. Ver ${ARQUIVO_LACUNAS}.`,
    );
  }
  const outras = lacunas.length - [...porRef.values()].reduce((s, ls) => s + ls.length, 0);
  if (outras > 0) avisos.push(`Dossiê: mais ${outras} lacuna(s) de fornecedor/imóvel/produto/fábrica — ver ${ARQUIVO_LACUNAS}.`);

  const caminhoCsv = path.join(saida, ARQUIVO_LACUNAS);
  await writeFile(caminhoCsv, lacunasCsv(lacunas), 'utf8');

  // 4. Dossiê HTML + MD
  const doc = montarDossie(dados, validacoes, lacunas);
  const caminhoHtml = path.join(saida, ARQUIVOS_SAIDA.dossieHtml);
  const caminhoMd = path.join(saida, ARQUIVOS_SAIDA.dossieMd);
  await writeFile(caminhoHtml, paraHtml(doc), 'utf8');
  await writeFile(caminhoMd, paraMarkdown(doc), 'utf8');

  return { arquivos: [caminhoHtml, caminhoMd, ...arquivos, caminhoCsv], avisos };
}
