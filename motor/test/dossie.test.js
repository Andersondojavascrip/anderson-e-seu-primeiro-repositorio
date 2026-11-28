// Testes do módulo dossie (dev-dossie): validarGeometria + gerarDossie.
// Sem rede. Gravações só em diretório temporário.

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { lerPastaFabrica } from '../src/entrada/index.js';
import { AVISO_LIMITE_EN, ARQUIVOS_SAIDA } from '../src/contratos.js';
import {
  validarGeometria,
  gerarDossie,
  areaGeometriaHa,
  detectarLacunas,
  CLAUSULA_LIMITE_PT,
  ARQUIVO_LACUNAS,
} from '../src/dossie/index.js';

const MOTOR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EXEMPLO = path.join(MOTOR, 'exemplos', 'fabrica-exemplo');
const MODELO_03 = path.resolve(MOTOR, '..', 'missoes', '2026-11-28-kit-europa-ready', '03-modelo-dossie-eudr.md');

const lerExemplo = () => lerPastaFabrica(EXEMPLO, { hoje: '2026-11-28' });
const tmp = () => mkdtempSync(path.join(os.tmpdir(), 'dossie-'));

// Quadrado de ~0,01° (≈ 111 ha perto de −26°), fechado, 6 casas.
const QUADRADO = [
  [-49.100000, -26.100000],
  [-49.090000, -26.100000],
  [-49.090000, -26.110000],
  [-49.100000, -26.110000],
  [-49.100000, -26.100000],
];

/** Lote mínimo segundo o typedef Lote. */
function lote(over = {}) {
  const { geo, ...resto } = over;
  return {
    lote: 'L-TESTE',
    produtos: ['P1'],
    especieCientifica: 'Pinus taeda',
    nomeComum: 'pinus',
    fornecedorId: 'F1',
    imovel: 'Fazenda Teste (fictícia)',
    municipio: 'Rio Negrinho',
    uf: 'SC',
    pais: 'BR',
    car: 'SC-FICTICIO-1',
    talhao: 'T-01',
    areaHa: 3,
    colheitaInicio: '2026-01-01',
    colheitaFim: '2026-02-28',
    anoPlantio: 2008,
    volumeM3: 10,
    nfe: ['NF-e 1'],
    documentos: [{ tipo: 'CAR', identificador: 'SC-FICTICIO-1' }],
    evidenciaLivreDesmatamento: 'Imagem 2020',
    linhaOrigem: 7,
    ...resto,
    geo: {
      tipoDeclarado: 'ponto',
      origem: 'planilha',
      geometria: { type: 'Point', coordinates: [-49.553862, -26.284517] },
      casasDecimaisMin: 6,
      arquivo: null,
      arquivoRelativo: null,
      ...(geo ?? {}),
    },
  };
}

const poligono = (coords, over = {}) =>
  lote({ areaHa: 111, ...over, geo: { tipoDeclarado: 'poligono', geometria: { type: 'Polygon', coordinates: [coords] }, ...(over.geo ?? {}) } });

describe('validarGeometria', () => {
  test('ponto válido em área ≤ 4 ha: ok, sem erros nem avisos', () => {
    const r = validarGeometria(lote({ areaHa: 3.2 }));
    assert.equal(r.ok, true);
    assert.deepEqual(r.erros, []);
    assert.deepEqual(r.avisos, []);
  });

  test('ponto em área > 4 ha: erro citando o lote, a linha e a regra dos 4 ha', () => {
    const r = validarGeometria(lote({ areaHa: 18.5 }));
    assert.equal(r.ok, false);
    assert.equal(r.erros.length, 1);
    assert.match(r.erros[0], /^Lote L-TESTE \(lotes\.csv, linha 7\)/);
    assert.match(r.erros[0], /4 ha/);
    assert.match(r.erros[0], /polígono/);
  });

  test('ponto em exatamente 4 ha: aceito, com aviso recomendando polígono', () => {
    const r = validarGeometria(lote({ areaHa: 4 }));
    assert.equal(r.ok, true);
    assert.match(r.avisos.join(), /exatamente 4 ha/);
  });

  test('polígono fechado em área > 4 ha: ok e área calculada coerente', () => {
    const r = validarGeometria(poligono(QUADRADO, { areaHa: 111.0 }));
    assert.equal(r.ok, true, r.erros.join('\n'));
    // 0,01° lon × 0,01° lat em −26,1°: ≈ 1.000 m × 1.113 m ≈ 111 ha
    assert.ok(r.areaCalculadaHa > 105 && r.areaCalculadaHa < 115, `área ${r.areaCalculadaHa}`);
  });

  test('polígono ABERTO: erro claro mandando repetir o primeiro ponto (o leitor não fecha)', () => {
    const aberto = QUADRADO.slice(0, -1);
    const r = validarGeometria(poligono(aberto));
    assert.equal(r.ok, false);
    const msg = r.erros.join('\n');
    assert.match(msg, /não está fechado/);
    assert.match(msg, /[Rr]epita o primeiro ponto no final/);
    assert.match(msg, /-26\.1, -49\.1/, 'mostra o primeiro ponto no formato lat, lon da planilha');
    assert.equal(r.areaCalculadaHa, null);
  });

  test('polígono aberto vindo do leitor (planilha) é erro, não é fechado em silêncio', () => {
    const dados = lerExemplo();
    const l2 = dados.lotes.find((l) => l.lote === 'L-2026-02');
    const anel = l2.geo.geometria.coordinates[0];
    const semFecho = structuredClone(l2);
    semFecho.geo.geometria.coordinates[0] = anel.slice(0, -1);
    const r = validarGeometria(semFecho);
    assert.equal(r.ok, false);
    assert.match(r.erros[0], /Lote L-2026-02 \(lotes\.csv, linha 3\): o polígono não está fechado/);
  });

  test('polígono com menos de 4 posições: erro', () => {
    const r = validarGeometria(poligono([QUADRADO[0], QUADRADO[1], QUADRADO[0]]));
    assert.equal(r.ok, false);
    assert.match(r.erros.join(), /pelo menos 4/);
  });

  test('polígono que se cruza (gravata-borboleta): erro de auto-interseção', () => {
    const borboleta = [QUADRADO[0], QUADRADO[2], QUADRADO[1], QUADRADO[3], QUADRADO[0]];
    const r = validarGeometria(poligono(borboleta));
    assert.equal(r.ok, false);
    assert.match(r.erros.join(), /se cruza/);
  });

  test('menos de 6 casas decimais: AVISO (não erro), sem sugerir completar com zeros', () => {
    const r = validarGeometria(lote({ geo: { casasDecimaisMin: 4, geometria: { type: 'Point', coordinates: [-49.5538, -26.2845] } } }));
    assert.equal(r.ok, true);
    assert.equal(r.erros.length, 0);
    assert.match(r.avisos.join(), /4 casa\(s\) decimal\(is\).*pelo menos 6/);
    assert.match(r.avisos.join(), /não complete com zeros/);
  });

  test('lote BR com coordenada fora do Brasil: ERRO (Lisboa e o caso do crítico na Ásia)', () => {
    for (const c of [[-9.139337, 38.722252], [49.418273, 26.297841]]) {
      const r = validarGeometria(lote({ geo: { geometria: { type: 'Point', coordinates: c } } }));
      assert.equal(r.ok, false, String(c));
      assert.match(r.erros.join(), /fora do território brasileiro/);
    }
  });

  test('lat/lon trocadas para o Brasil: ERRO específico', () => {
    const r = validarGeometria(lote({ geo: { geometria: { type: 'Point', coordinates: [-26.284517, -49.553862] } } }));
    assert.equal(r.ok, false);
    assert.match(r.erros.join(), /latitude e longitude trocadas/);
  });

  test('lote de fora do Brasil (pais != BR) não é checado contra a caixa do Brasil', () => {
    const r = validarGeometria(lote({ pais: 'PY', geo: { geometria: { type: 'Point', coordinates: [-57.575926, -25.263740] } } }));
    assert.equal(r.ok, true);
  });

  test('fora da faixa WGS84: erro', () => {
    const r = validarGeometria(lote({ geo: { geometria: { type: 'Point', coordinates: [-4955.3862, -26.284517] } } }));
    assert.equal(r.ok, false);
    assert.match(r.erros.join(), /faixa WGS84/);
  });

  test('tipo declarado incoerente com a geometria: erro', () => {
    const r = validarGeometria(lote({ geo: { tipoDeclarado: 'poligono' } }));
    assert.equal(r.ok, false);
    assert.match(r.erros.join(), /tipo_geometria diz "poligono"/);
  });

  test('geometria null: ok=false', () => {
    const r = validarGeometria(lote({ geo: { geometria: null } }));
    assert.equal(r.ok, false);
    assert.match(r.erros[0], /sem geolocalização/);
  });

  test('área calculada diverge > 10 % da informada: aviso', () => {
    const r = validarGeometria(poligono(QUADRADO, { areaHa: 50 }));
    assert.equal(r.ok, true);
    assert.match(r.avisos.join(), /difere \d+ % da área informada/);
  });

  test('MultiPolygon fechado é aceito e a área soma as partes', () => {
    const outro = QUADRADO.map(([x, y]) => [x - 0.05, y]);
    const g = { type: 'MultiPolygon', coordinates: [[QUADRADO], [outro]] };
    const r = validarGeometria(lote({ areaHa: 222, geo: { tipoDeclarado: 'poligono', geometria: g } }));
    assert.equal(r.ok, true, r.erros.join());
    assert.ok(Math.abs(areaGeometriaHa(g) - 2 * areaGeometriaHa({ type: 'Polygon', coordinates: [QUADRADO] })) < 1e-6);
  });

  test('é pura: não altera o lote', () => {
    const l = poligono(QUADRADO.slice(0, -1));
    const antes = structuredClone(l);
    validarGeometria(l);
    assert.deepEqual(l, antes);
  });

  test('lotes do exemplo: todos válidos; áreas dos polígonos batem com a planilha (±1 %)', () => {
    const dados = lerExemplo();
    for (const l of dados.lotes) {
      const r = validarGeometria(l);
      assert.equal(r.ok, true, `${l.lote}: ${r.erros.join(' | ')}`);
      assert.deepEqual(r.avisos, [], `${l.lote}: ${r.avisos.join(' | ')}`);
      if (r.areaCalculadaHa != null) assert.ok(Math.abs(r.areaCalculadaHa - l.areaHa) / l.areaHa < 0.01);
    }
  });
});

describe('gerarDossie', () => {
  test('gera HTML, MD, GeoJSON e CSV de lacunas com o exemplo', async () => {
    const saida = tmp();
    const r = await gerarDossie(lerExemplo(), { saida });
    for (const rel of [ARQUIVOS_SAIDA.dossieHtml, ARQUIVOS_SAIDA.dossieMd, ARQUIVOS_SAIDA.geojson, ARQUIVO_LACUNAS]) {
      const abs = path.join(saida, rel);
      assert.ok(existsSync(abs), `faltou ${rel}`);
      assert.ok(r.arquivos.includes(abs), `${rel} não está em arquivos`);
    }
    assert.ok(r.arquivos.every((a) => path.isAbsolute(a)));
  });

  test('GeoJSON de saída: FeatureCollection válida, [lon, lat], propriedades do TRACES e 6 casas no texto', async () => {
    const saida = tmp();
    const dados = lerExemplo();
    await gerarDossie(dados, { saida });
    const texto = readFileSync(path.join(saida, ARQUIVOS_SAIDA.geojson), 'utf8');
    const fc = JSON.parse(texto);
    assert.equal(fc.type, 'FeatureCollection');
    assert.equal(fc.features.length, dados.lotes.length);
    for (const f of fc.features) {
      assert.equal(f.type, 'Feature');
      for (const k of ['ProducerName', 'ProducerCountry', 'ProductionPlace', 'Area']) assert.ok(k in f.properties, `falta ${k}`);
      assert.equal(f.properties.ProducerCountry, 'BR');
      assert.ok(['Point', 'Polygon'].includes(f.geometry.type));
      const pos = f.geometry.type === 'Point' ? [f.geometry.coordinates] : f.geometry.coordinates[0];
      for (const [lon, lat] of pos) {
        assert.ok(lon < -40 && lon > -60 && lat < -20 && lat > -30, 'ordem [lon, lat] em SC');
      }
      if (f.geometry.type === 'Polygon') assert.deepEqual(pos[0], pos.at(-1), 'anel fechado');
      // o lote vale para a declaração: precisa das propriedades do lote
      assert.ok(f.properties.LotId);
    }
    // -49.429460 (L-2026-03) não pode virar -49.42946 (5 casas)
    assert.match(texto, /-49\.429460/);
    const coordsTxt = texto.split('"coordinates":').slice(1).map((s) => s.split('}')[0]).join(' ');
    for (const n of coordsTxt.match(/-?\d+(\.\d+)?/g)) assert.ok((n.split(".")[1] ?? "").length >= 6, `número com < 6 casas: ${n}`);
    // arquivo por lote só com as 4 propriedades do TRACES
    const um = JSON.parse(readFileSync(path.join(saida, 'geo', 'L-2026-03.geojson'), 'utf8'));
    assert.deepEqual(Object.keys(um.features[0].properties), ['ProducerName', 'ProducerCountry', 'ProductionPlace', 'Area']);
  });

  test('lote com geometria inválida fica fora do GeoJSON e vai para lacunas + avisos', async () => {
    const saida = tmp();
    const dados = structuredClone(lerExemplo());
    const l2 = dados.lotes.find((l) => l.lote === 'L-2026-02');
    l2.geo.geometria.coordinates[0].pop(); // abre o polígono
    const r = await gerarDossie(dados, { saida });
    const fc = JSON.parse(readFileSync(path.join(saida, ARQUIVOS_SAIDA.geojson), 'utf8'));
    assert.ok(!fc.features.some((f) => f.properties.LotId === 'L-2026-02'));
    assert.ok(r.avisos.some((a) => /L-2026-02.*não está fechado/.test(a)));
    const md = readFileSync(path.join(saida, ARQUIVOS_SAIDA.dossieMd), 'utf8');
    assert.match(md, /\| L-2026-02 \|[^\n]*INVALID — excluded from GeoJSON/);
    const csv = readFileSync(path.join(saida, ARQUIVO_LACUNAS), 'utf8');
    assert.match(csv, /bloqueia;lote;L-2026-02;"?Geolocalização inválida/);
  });

  test('lacunas: L-2026-04 do exemplo (sem CAR e sem NF-e) aparece no CSV, no dossiê e nos avisos', async () => {
    const saida = tmp();
    const r = await gerarDossie(lerExemplo(), { saida });
    const csv = readFileSync(path.join(saida, ARQUIVO_LACUNAS), 'utf8');
    assert.equal(csv.charCodeAt(0), 0xfeff, 'CSV com BOM para o Excel PT-BR');
    assert.match(csv, /bloqueia;lote;L-2026-04;"Sem nº do CAR/);
    assert.match(csv, /bloqueia;lote;L-2026-04;Sem NF-e/);
    const md = readFileSync(path.join(saida, ARQUIVOS_SAIDA.dossieMd), 'utf8');
    const gaps = md.slice(md.indexOf('Gaps & risks'));
    assert.match(gaps, /L-2026-04 \| No CAR/);
    assert.match(gaps, /L-2026-04 \| No NF-e/);
    assert.ok(r.avisos.some((a) => a.startsWith('Lote L-2026-04:') && /CAR/.test(a) && /NF-e/.test(a)));
    // L-2026-01 tem CAR e NF-e: não pode aparecer com essas lacunas
    assert.doesNotMatch(csv, /L-2026-01;"?Sem nº do CAR/);
  });

  test('detectarLacunas: falta de documento vira lacuna (DOF para nativa, licença do fornecedor)', () => {
    const dados = structuredClone(lerExemplo());
    dados.fornecedores[0].tipoFloresta = 'nativa';
    dados.fornecedores[0].documentos = [];
    const validacoes = Object.fromEntries(dados.lotes.map((l) => [l.lote, validarGeometria(l)]));
    const lac = detectarLacunas(dados, validacoes);
    assert.ok(lac.some((x) => x.referencia === 'L-2026-01' && x.severidade === 'bloqueia' && /DOF\+/.test(x.lacunaPt)));
    assert.ok(lac.some((x) => x.referencia === 'FORN-01' && /licença ambiental/.test(x.lacunaPt)));
    // FSC "a informar pela empresa" = documento sem número
    assert.ok(lac.some((x) => x.referencia === 'FORN-02' && /Certificado FSC.*sem número/.test(x.lacunaPt)));
  });

  test('cláusula de limite idêntica à do 03 e presente no HTML e no MD; aviso de limite visível', async () => {
    const linha = readFileSync(MODELO_03, 'utf8')
      .split('\n')
      .find((l) => l.includes('Escopo e limitação de responsabilidade.'));
    assert.ok(linha, 'cláusula não encontrada no 03');
    const doModelo = linha.replace(/^>\s*/, '').replace(/\*\*/g, '').trim();
    assert.equal(CLAUSULA_LIMITE_PT, doModelo);

    const saida = tmp();
    await gerarDossie(lerExemplo(), { saida });
    const md = readFileSync(path.join(saida, ARQUIVOS_SAIDA.dossieMd), 'utf8');
    const html = readFileSync(path.join(saida, ARQUIVOS_SAIDA.dossieHtml), 'utf8');
    assert.ok(md.includes(doModelo));
    const textoHtml = html.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
    assert.ok(textoHtml.includes(doModelo));
    assert.ok(md.includes(AVISO_LIMITE_EN));
    assert.match(html, /class="aviso"[^>]*>This file organises supplier documentation/);
  });

  test('nenhuma promessa de conformidade/certificação no texto gerado', async () => {
    const saida = tmp();
    const dados = lerExemplo();
    await gerarDossie(dados, { saida });
    // nomes de documento vindos da planilha (ex.: "Certificado FSC") são dado, não promessa
    const tiposDoc = [...dados.fornecedores, ...dados.lotes].flatMap((x) => x.documentos.map((d) => d.tipo));
    for (const rel of [ARQUIVOS_SAIDA.dossieMd, ARQUIVOS_SAIDA.dossieHtml]) {
      let t = readFileSync(path.join(saida, rel), 'utf8');
      for (const tipo of tiposDoc) t = t.split(tipo).join('');
      for (const re of [/compliant/i, /in compliance/i, /\bcomplies\b/i, /\bcertified\b/i, /\bcertif(y|ies)\b/i, /em conformidade/i, /\bcertifica(?=[\s.,;])/i, /certificamos/i, /certificad[oa]/i, /\bconforme a EUDR/i, /garant(o|imos) que/i]) {
        assert.doesNotMatch(t, re, `${rel} contém ${re}`);
      }
    }
  });

  test('HTML: escapa dados interpolados e é um documento único offline', async () => {
    const saida = tmp();
    const dados = structuredClone(lerExemplo());
    dados.lotes[0].evidenciaLivreDesmatamento = '<script>alert(1)</script>';
    await gerarDossie(dados, { saida });
    const html = readFileSync(path.join(saida, ARQUIVOS_SAIDA.dossieHtml), 'utf8');
    assert.ok(!html.includes('<script>alert(1)</script>'));
    assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
    assert.doesNotMatch(html, /<(script|link)\b[^>]*(src|href)=["']https?:/i, 'sem recurso externo');
    assert.match(html, /@media print/);
    for (const t of ['Capa / ', 'Ficha do produto / ', 'Mapa da cadeia / ', 'Tabela de lotes', 'Livre de desmatamento', 'Legalidade', 'Lacunas e riscos', 'Registro de versões', 'DDS reference number']) {
      assert.ok(html.includes(t), `faltou seção/campo: ${t}`);
    }
  });

  test('lat/lon trocadas e ponto fora do Brasil: fora do GeoJSON (consolidado e por lote) e bloqueante nas lacunas', async () => {
    const saida = tmp();
    const dados = structuredClone(lerExemplo());
    dados.lotes.find((l) => l.lote === 'L-2026-01').geo.geometria.coordinates = [-26.284517, -49.553862]; // trocadas
    dados.lotes.find((l) => l.lote === 'L-2026-04').geo.geometria.coordinates = [49.418273, 26.297841]; // Ásia
    await gerarDossie(dados, { saida });
    const fc = JSON.parse(readFileSync(path.join(saida, ARQUIVOS_SAIDA.geojson), 'utf8'));
    const ids = fc.features.map((f) => f.properties.LotId);
    assert.deepEqual(ids, ['L-2026-02', 'L-2026-03']);
    assert.ok(!existsSync(path.join(saida, 'geo', 'L-2026-01.geojson')));
    assert.ok(!existsSync(path.join(saida, 'geo', 'L-2026-04.geojson')));
    const csv = readFileSync(path.join(saida, ARQUIVO_LACUNAS), 'utf8');
    assert.match(csv, /bloqueia;lote;L-2026-01;"?Geolocalização inválida: as coordenadas parecem com latitude e longitude trocadas/);
    assert.match(csv, /bloqueia;lote;L-2026-04;"?Geolocalização inválida:[^\n]*fora do território brasileiro/);
    const md = readFileSync(path.join(saida, ARQUIVOS_SAIDA.dossieMd), 'utf8');
    for (const id of ['L-2026-01', 'L-2026-04']) {
      const linha = md.split('\n').find((x) => x.startsWith(`| ${id} | [__] |`));
      assert.match(linha, /INVALID — excluded from GeoJSON/);
      assert.doesNotMatch(linha, /Valid, flagged/);
    }
  });

  test('mapa da cadeia: CAR por talhão, sem herdar o CAR de outro lote do imóvel', async () => {
    const saida = tmp();
    await gerarDossie(lerExemplo(), { saida });
    const md = readFileSync(path.join(saida, ARQUIVOS_SAIDA.dossieMd), 'utf8');
    const mapa = md.slice(md.indexOf('```text'), md.indexOf('```', md.indexOf('```text') + 7));
    const beta = mapa.split('\n').find((x) => x.includes('Sítio Exemplo Beta'));
    assert.match(beta, /plot T-12 \(CAR SC-FICTICIO-0000003\)/);
    assert.match(beta, /plot T-15 \(CAR MISSING\)/);
    assert.doesNotMatch(beta, /T-15 \(CAR SC-FICTICIO/);
    // ordem invertida dos lotes: o CAR existente não pode virar MISSING
    const dados = structuredClone(lerExemplo());
    dados.lotes.reverse();
    const s2 = tmp();
    await gerarDossie(dados, { saida: s2 });
    const md2 = readFileSync(path.join(s2, ARQUIVOS_SAIDA.dossieMd), 'utf8');
    assert.match(md2, /plot T-12 \(CAR SC-FICTICIO-0000003\)/);
  });

  test('CSV de lacunas: texto que começa com = + - @ recebe apóstrofo (injeção de fórmula)', async () => {
    const saida = tmp();
    const dados = structuredClone(lerExemplo());
    dados.lotes[3].imovel = '=HYPERLINK("http://x.invalid","x")';
    dados.fornecedores[0].documentos = [{ tipo: '@SUM(1+1)', identificador: '' }, ...dados.fornecedores[0].documentos];
    dados.lotes[3].lote = '-L4'; // L-2026-04 tem lacunas, então a referência aparece no CSV
    await gerarDossie(dados, { saida });
    const csv = readFileSync(path.join(saida, ARQUIVO_LACUNAS), 'utf8');
    const campos = csv.split(/\r\n/).flatMap((linha) => linha.split(';'));
    for (const c of campos) {
      const nu = c.replace(/^"/, '');
      assert.doesNotMatch(nu, /^[=+@\t\r]/, `campo perigoso: ${c}`);
      assert.doesNotMatch(nu, /^-/, `campo perigoso: ${c}`);
    }
    assert.match(csv, /;lote;'-L4;/);
    assert.match(csv, /;imovel;"'=HYPERLINK\(""http/);
    assert.match(csv, /;fornecedor;FORN-01;[^\n]*@SUM/); // no meio do texto não é perigoso: fica como está
  });

  test('Markdown: HTML vindo da planilha sai escapado; ponto rotulado lat/lon; m³ com casas fixas', async () => {
    const saida = tmp();
    const dados = structuredClone(lerExemplo());
    dados.lotes[0].evidenciaLivreDesmatamento = '<script>alert(1)</script>';
    await gerarDossie(dados, { saida });
    const md = readFileSync(path.join(saida, ARQUIVOS_SAIDA.dossieMd), 'utf8');
    assert.ok(!md.includes('<script>'));
    assert.ok(md.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
    assert.match(md, /point \(lat -26\.284517, lon -49\.553862\)/);
    assert.match(md, /\| SR-B160 \|[^\n]*\| 0\.110 \|/);
    assert.match(md, /pine \(pinus\) \/ Pinus taeda/);
  });

  test('não altera dados e rejeita argumentos inválidos', async () => {
    const dados = lerExemplo();
    const antes = structuredClone(dados);
    await gerarDossie(dados, { saida: tmp() });
    assert.deepEqual(dados, antes);
    await assert.rejects(() => gerarDossie(dados, {}), /saída/);
    await assert.rejects(() => gerarDossie(null, { saida: tmp() }), /dados/);
  });
});
