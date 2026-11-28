// Testes do módulo cotacao (calculadora de contêiner + ficha de cotação).
// Rodar: npm test   (node:test, sem rede, sem API)

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { lerPastaFabrica } from '../src/entrada/index.js';
import { CONTAINERS, ARQUIVOS_SAIDA, TIPOS_CONTAINER } from '../src/contratos.js';
import { calcularContainer, gerarCotacao, PREMISSAS_CONTAINER } from '../src/cotacao/index.js';
import { COLUNAS_CSV, campoCsv, neutralizarFormula } from '../src/cotacao/formatos.js';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const EXEMPLO = path.join(AQUI, '..', 'exemplos', 'fabrica-exemplo');
const dados = lerPastaFabrica(EXEMPLO, { hoje: '2026-11-28' });
const porCodigo = (c) => dados.produtos.find((p) => p.codigo === c);

/** Produto mínimo montado à mão (só os campos que o cálculo usa). */
function produto(over = {}) {
  return {
    codigo: 'X-1', nome: 'Teste', pesoBrutoKg: 10, pecasPorCaixa: 1, moq: 1, hs: '9403.60', precoFob: null,
    caixas: [{ comprimento: 100, largura: 100, altura: 10 }],
    ...over,
  };
}

/** Parser RFC 4180 mínimo, só para conferir a saída nos testes. */
function parseCsv(txt, sep) {
  const linhas = []; let campo = ''; let linha = []; let aspas = false;
  for (let i = 0; i < txt.length; i++) {
    const ch = txt[i];
    if (aspas) {
      if (ch === '"' && txt[i + 1] === '"') { campo += '"'; i++; } else if (ch === '"') aspas = false; else campo += ch;
    } else if (ch === '"') aspas = true;
    else if (ch === sep) { linha.push(campo); campo = ''; }
    else if (ch === '\r' && txt[i + 1] === '\n') { linha.push(campo); linhas.push(linha); linha = []; campo = ''; i++; }
    else campo += ch;
  }
  if (campo || linha.length) { linha.push(campo); linhas.push(linha); }
  return linhas;
}

describe('premissas de contêiner', () => {
  test('usa CONTAINERS do contrato (40HC = 68 m³)', () => {
    assert.equal(PREMISSAS_CONTAINER, CONTAINERS);
    assert.equal(CONTAINERS['40HC'].volumeUtilM3, 68);
  });
});

describe('calcularContainer — referência obrigatória 40HC (demo)', () => {
  const ref = [
    ['SR-T180', 0.249984, 272, 11968],
    ['SR-C10', 0.2548, 532, 4522],
    ['SR-S160', 0.745008, 91, 6370],
    ['SR-B160', 0.336192, 202, 13332],
    ['SR-N50', 0.157136, 432, 7344],
    ['SR-BN140', 0.083804, 811, 11759.5],
  ];
  for (const [codigo, m3Jogo, pecas, peso] of ref) {
    test(`${codigo}: ${pecas} peças, ${peso} kg`, () => {
      const r = calcularContainer(porCodigo(codigo), '40HC');
      assert.equal(r.tipo, '40HC');
      assert.ok(Math.abs(r.m3PorJogo - m3Jogo) < 1e-12, `m3PorJogo ${r.m3PorJogo}`);
      assert.equal(r.pecas, pecas);
      assert.ok(Math.abs(r.pesoBrutoTotalKg - peso) < 1e-9, `peso ${r.pesoBrutoTotalKg}`);
      assert.equal(r.limitante, 'volume');
      assert.ok(r.volumeUsadoM3 <= 68);
    });
  }

  test('SR-C10 (2 peças por caixa): 266 caixas, m³/peça = metade do jogo', () => {
    const r = calcularContainer(porCodigo('SR-C10'), '40HC');
    assert.equal(r.jogosPorVolume, 266);
    assert.equal(r.caixas, 266);
    assert.ok(Math.abs(r.m3PorPeca - 0.1274) < 1e-12);
    assert.equal(r.pecas % 2, 0);
  });

  test('SR-B160 (1 peça em 2 volumes): soma dos volumes, 2 caixas por peça', () => {
    const r = calcularContainer(porCodigo('SR-B160'), '40HC');
    assert.equal(r.m3PorCaixa.length, 2);
    assert.ok(Math.abs(r.m3PorCaixa[0] - 0.223872) < 1e-12);
    assert.ok(Math.abs(r.m3PorCaixa[1] - 0.11232) < 1e-12);
    assert.equal(r.caixas, 404);
    assert.ok(Math.abs(r.volumeUsadoM3 - 202 * 0.336192) < 1e-9);
  });
});

describe('calcularContainer — outros tipos (conta à mão)', () => {
  // SR-T180 no 20DV (28 m³): 28 / 0,249984 = 112,007 → 112. No 40DV (58 m³): 232,01 → 232.
  test('SR-T180: 112 no 20DV e 232 no 40DV', () => {
    assert.equal(calcularContainer(porCodigo('SR-T180'), '20DV').pecas, 112);
    assert.equal(calcularContainer(porCodigo('SR-T180'), '40DV').pecas, 232);
  });
  // SR-C10 no 20DV: 28 / 0,2548 = 109,89 → 109 caixas → 218 peças.
  test('SR-C10: 218 no 20DV (109 caixas × 2)', () => {
    const r = calcularContainer(porCodigo('SR-C10'), '20DV');
    assert.equal(r.caixas, 109);
    assert.equal(r.pecas, 218);
  });
});

describe('calcularContainer — limite de peso', () => {
  test('caixa pequena e pesada: quem limita é o peso', () => {
    // 0,1 m³ por peça → 680 por volume no 40HC; 100 kg → floor(26000/100) = 260 por peso.
    const r = calcularContainer(produto({ pesoBrutoKg: 100 }), '40HC');
    assert.equal(r.pecasPorVolume, 680);
    assert.equal(r.pecasPorPeso, 260);
    assert.equal(r.pecas, 260);
    assert.equal(r.limitante, 'peso');
    assert.equal(r.pesoBrutoTotalKg, 26000);
    assert.ok(Math.abs(r.ocupacaoPesoPct - 100) < 1e-9);
    assert.ok(Math.abs(r.ocupacaoVolumePct - (26 / 68) * 100) < 1e-9);
  });

  test('peso com várias peças por caixa: só caixas completas', () => {
    // 3 por caixa, 70 kg/peça → floor(26000/70)=371 peças → floor(371/3)=123 caixas → 369 peças.
    const r = calcularContainer(produto({ pesoBrutoKg: 70, pecasPorCaixa: 3 }), '40HC');
    assert.equal(r.pecasPorPeso, 369);
    assert.equal(r.pecas, 369);
    assert.equal(r.caixas, 123);
    assert.equal(r.limitante, 'peso');
  });

  test('empate volume = peso conta como "volume"', () => {
    // 10 m³ / 0,1 m³ = 100 por volume; 1000 kg / 10 kg = 100 por peso.
    const premissas = { '40HC': { nome: 'teste', volumeUtilM3: 10, cargaUtilKg: 1000 } };
    const r = calcularContainer(produto(), '40HC', premissas);
    assert.equal(r.pecasPorVolume, 100);
    assert.equal(r.pecasPorPeso, 100);
    assert.equal(r.limitante, 'volume');
  });

  test('peça mais pesada que a carga útil: 0 peças', () => {
    const r = calcularContainer(produto({ pesoBrutoKg: 30000 }), '40HC');
    assert.equal(r.pecas, 0);
    assert.equal(r.caixas, 0);
    assert.equal(r.limitante, 'peso');
  });

  test('folga de ponto flutuante: 68 / 0,17 = 400 jogos (não 399)', () => {
    const r = calcularContainer(produto({ caixas: [{ comprimento: 100, largura: 17, altura: 100 }], pesoBrutoKg: 1 }), '40HC');
    assert.equal(r.jogosPorVolume, 400);
  });

  test('premissas alternativas (3º argumento)', () => {
    const premissas = { '40HC': { nome: 'teste', volumeUtilM3: 10, cargaUtilKg: 1000 } };
    const r = calcularContainer(produto(), '40HC', premissas);
    assert.equal(r.pecasPorVolume, 100);
    assert.equal(r.pecas, 100);
  });

  test('é pura: não altera o produto', () => {
    const p = porCodigo('SR-B160');
    const antes = JSON.stringify(p);
    calcularContainer(p, '40HC');
    assert.equal(JSON.stringify(p), antes);
  });
});

describe('calcularContainer — entrada inválida', () => {
  test('dimensão zero gera erro claro', () => {
    assert.throws(
      () => calcularContainer(produto({ caixas: [{ comprimento: 100, largura: 0, altura: 10 }] }), '40HC'),
      /Produto X-1: caixa 1 com largura inválido \(0\).*maiores que zero/,
    );
  });
  test('dimensão negativa na 2ª caixa gera erro claro', () => {
    const caixas = [{ comprimento: 100, largura: 10, altura: 10 }, { comprimento: 50, largura: 10, altura: -5 }];
    assert.throws(() => calcularContainer(produto({ caixas }), '40HC'), /caixa 2 com altura inválido \(-5\)/);
  });
  test('peso bruto zero, peças por caixa 0 e sem caixas', () => {
    assert.throws(() => calcularContainer(produto({ pesoBrutoKg: 0 }), '40HC'), /peso bruto inválido/);
    assert.throws(() => calcularContainer(produto({ pecasPorCaixa: 0 }), '40HC'), /peças por caixa inválido/);
    assert.throws(() => calcularContainer(produto({ pecasPorCaixa: 1.5 }), '40HC'), /peças por caixa inválido/);
    assert.throws(() => calcularContainer(produto({ caixas: [] }), '40HC'), /sem caixas/);
    assert.throws(() => calcularContainer(produto({ caixas: [{ comprimento: NaN, largura: 1, altura: 1 }] }), '40HC'), /comprimento inválido/);
  });
  test('tipo de contêiner desconhecido', () => {
    assert.throws(() => calcularContainer(produto(), '45HC'), /Tipo de contêiner desconhecido: "45HC".*20DV, 40DV, 40HC/);
  });
});

describe('gerarCotacao', async () => {
  const saida = mkdtempSync(path.join(tmpdir(), 'motor-cotacao-'));
  const r = await gerarCotacao(dados, { saida });

  test('grava os 3 arquivos com caminhos absolutos', () => {
    assert.deepEqual(r.arquivos, [
      path.join(saida, ARQUIVOS_SAIDA.cotacaoHtml),
      path.join(saida, ARQUIVOS_SAIDA.cotacaoCsv),
      path.join(saida, ARQUIVOS_SAIDA.cotacaoCsvBr),
    ]);
    for (const a of r.arquivos) assert.ok(path.isAbsolute(a));
  });

  test('avisos: frete em branco, em português; sem repetir o aviso de preço do leitor', () => {
    assert.ok(!r.avisos.some((a) => /preço FOB/.test(a)));
    assert.ok(r.avisos.some((a) => /frete e seguro .* despachante/.test(a)));
  });

  test('cotacao.csv: RFC 4180, BOM, vírgula, ponto decimal, 1 linha por produto × contêiner', () => {
    const txt = readFileSync(r.arquivos[1], 'utf8');
    assert.ok(txt.startsWith('﻿'));
    assert.ok(txt.includes('\r\n'));
    const linhas = parseCsv(txt.slice(1), ',');
    const cab = linhas[0];
    assert.deepEqual(cab.slice(0, 13), [
      'code', 'name_pt', 'container', 'units', 'cartons', 'cbm_per_unit', 'cbm_used',
      'gross_kg_total', 'limited_by', 'moq', 'hs_indicative', 'fob_price', 'currency',
    ]);
    assert.deepEqual(cab, [...COLUNAS_CSV]);
    assert.equal(linhas.length, 1 + dados.produtos.length * TIPOS_CONTAINER.length);
    for (const l of linhas) assert.equal(l.length, cab.length);
    const obj = (l) => Object.fromEntries(cab.map((c, i) => [c, l[i]]));
    const bn = obj(linhas.find((l) => l[0] === 'SR-BN140' && l[2] === '40HC'));
    assert.equal(bn.units, '811');
    assert.equal(bn.gross_kg_total, '11759.5');
    assert.equal(bn.cbm_per_unit, '0.083804');
    assert.equal(bn.limited_by, 'volume');
    assert.equal(bn.fob_price, '');
    assert.equal(bn.currency, 'USD');
    assert.equal(bn.hs_indicative, '9401.69');
    // Unidades 40HC na ordem da planilha:
    const u = linhas.filter((l) => l[2] === '40HC').map((l) => Number(l[3]));
    assert.deepEqual(u, [272, 532, 91, 202, 432, 811]);
  });

  test('cotacao-br.csv: mesmas colunas, ";", vírgula decimal, BOM', () => {
    const txt = readFileSync(r.arquivos[2], 'utf8');
    assert.ok(txt.startsWith('﻿'));
    const linhas = parseCsv(txt.slice(1), ';');
    assert.deepEqual(linhas[0], [...COLUNAS_CSV]);
    const cab = linhas[0];
    const bn = Object.fromEntries(cab.map((c, i) => [c, linhas.find((l) => l[0] === 'SR-BN140' && l[2] === '40HC')[i]]));
    assert.equal(bn.gross_kg_total, '11759,5');
    assert.equal(bn.cbm_per_unit, '0,083804');
    assert.equal(bn.units, '811');
    assert.equal(bn.hs_indicative, '9401.69'); // texto: não é número, não troca o ponto
  });

  test('cotacao.html: inglês, marca, nota teórica, on request, sem frete inventado', () => {
    const html = readFileSync(r.arquivos[0], 'utf8');
    assert.match(html, /<html lang="en">/);
    assert.match(html, /Sem Filtro Export/);
    assert.match(html, /Theoretical figures; final quantities depend on the stuffing plan\./);
    assert.match(html, /on request/);
    assert.match(html, /to be filled with freight forwarder/);
    assert.match(html, /FOB, CFR, CIF/);
    assert.match(html, /Itajaí, São Francisco do Sul/);
    for (const n of ['272', '532', '91', '202', '432', '811']) assert.match(html, new RegExp(`>${n}<`));
    assert.doesNotMatch(html, /compliant|certifie/i);
    assert.doesNotMatch(html, /<script/i);
  });

  test('com preço FOB: valor FOB do contêiner cheio e escape de HTML', async () => {
    const d2 = {
      ...dados,
      produtos: [{ ...porCodigo('SR-T180'), nome: 'Mesa <b>"A"</b>, 1;2', precoFob: 120 }],
    };
    const s2 = mkdtempSync(path.join(tmpdir(), 'motor-cotacao-'));
    const r2 = await gerarCotacao(d2, { saida: s2 });
    const html = readFileSync(r2.arquivos[0], 'utf8');
    assert.match(html, /USD 32,640\.00/); // 272 × 120
    assert.match(html, /Mesa &lt;b&gt;&quot;A&quot;&lt;\/b&gt;/);
    assert.doesNotMatch(html, /<b>"A"<\/b>/);
    const csv = parseCsv(readFileSync(r2.arquivos[1], 'utf8').slice(1), ',');
    const cab = csv[0];
    const l = Object.fromEntries(cab.map((c, i) => [c, csv.find((x) => x[2] === '40HC')[i]]));
    assert.equal(l.name_pt, 'Mesa <b>"A"</b>, 1;2');
    assert.equal(l.fob_price, '120.00');
    assert.equal(l.fob_value_container, '32640.00');
    const br = readFileSync(r2.arquivos[2], 'utf8');
    assert.ok(br.includes('"Mesa <b>""A""</b>, 1;2"'));
    assert.ok(br.includes(';32640,00;'));
  });

  test('aviso quando o peso limita', async () => {
    const d3 = { ...dados, produtos: [produto({ pesoBrutoKg: 100 })] };
    const r3 = await gerarCotacao(d3, { saida: mkdtempSync(path.join(tmpdir(), 'motor-cotacao-')) });
    assert.ok(r3.avisos.some((a) => /X-1: no contêiner 40HC quem limita é o peso \(260 peças\)/.test(a)));
  });

  test('argumentos inválidos', async () => {
    await assert.rejects(() => gerarCotacao(dados, {}), /caminho absoluto/);
    await assert.rejects(() => gerarCotacao(dados, { saida: 'relativo/x' }), /caminho absoluto/);
    await assert.rejects(() => gerarCotacao(null, { saida }), /dados/);
  });

  test('CSV injection: texto com =HYPERLINK ganha apóstrofo nos dois CSV; números intactos', async () => {
    const nome = '=HYPERLINK("http://x","clique")';
    const d4 = { ...dados, produtos: [{ ...porCodigo('SR-T180'), nome, hs: '+9403', precoFob: 120 }] };
    const r4 = await gerarCotacao(d4, { saida: mkdtempSync(path.join(tmpdir(), 'motor-cotacao-')) });
    for (const [arq, sep] of [[r4.arquivos[1], ','], [r4.arquivos[2], ';']]) {
      const csv = parseCsv(readFileSync(arq, 'utf8').slice(1), sep);
      const l = Object.fromEntries(csv[0].map((c, i) => [c, csv[1][i]]));
      assert.equal(l.name_pt, `'${nome}`);
      assert.equal(l.hs_indicative, "'+9403");
      assert.equal(l.units, '112');
      assert.equal(l.fob_price, sep === ',' ? '120.00' : '120,00');
    }
    assert.equal(neutralizarFormula('-1'), "'-1");
    assert.equal(neutralizarFormula('@x'), "'@x");
    assert.equal(neutralizarFormula('\tx'), "'\tx");
    assert.equal(neutralizarFormula('\rx'), "'\rx");
    assert.equal(neutralizarFormula('Mesa'), 'Mesa');
  });

  test('campoCsv escapa separador, aspas e quebra de linha', () => {
    assert.equal(campoCsv('a,b', ','), '"a,b"');
    assert.equal(campoCsv('a;b', ','), 'a;b');
    assert.equal(campoCsv('diz "oi"', ','), '"diz ""oi"""');
    assert.equal(campoCsv('l1\nl2', ';'), '"l1\nl2"');
  });
});

describe('gerarCotacao — nome do produto em inglês', () => {
  test('usa EN traduzido; pendente ou ausente cai no PT', async () => {
    const saida = mkdtempSync(path.join(tmpdir(), 'motor-cotacao-'));
    const traducoes = {
      en: { 'produto.SR-T180.nome': 'Serra Dining Table 180', 'produto.SR-C10.nome': 'Cadeira de jantar Serra' },
      de: {},
      es: {},
    };
    const naoTraduzidas = { en: ['produto.SR-C10.nome'], de: [], es: [] };
    const r = await gerarCotacao(dados, { saida, traducoes, naoTraduzidas });
    const linhas = parseCsv(readFileSync(r.arquivos[1], 'utf8').slice(1), ',');
    const cab = linhas[0];
    const nome = (codigo) => linhas.find((l) => l[0] === codigo)[cab.indexOf('name')];
    assert.equal(nome('SR-T180'), 'Serra Dining Table 180');
    assert.equal(nome('SR-C10'), 'Cadeira de jantar Serra'); // pendente → PT
    assert.equal(nome('SR-N50'), 'Criado-mudo Serra'); // sem tradução → PT
    assert.equal(linhas.find((l) => l[0] === 'SR-T180')[cab.indexOf('name_pt')], 'Mesa de jantar Serra 180');
    const html = readFileSync(r.arquivos[0], 'utf8');
    assert.match(html, /Serra Dining Table 180/);
  });
});
