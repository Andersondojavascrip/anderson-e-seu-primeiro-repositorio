// Testes do leitor de entrada (CSV + fabrica.json + GeoJSON).
// Rodar: npm test   (node:test, sem rede, sem API)

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, mkdirSync, cpSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { lerCsv, detectarSeparador, normalizarColuna, ErroCsv } from '../src/entrada/csv.js';
import * as conv from '../src/entrada/conversores.js';
import { casasDecimais, lerCoordenadasPlanilha } from '../src/entrada/geo.js';
import { lerPastaFabrica, ErroEntrada, slugificar, loteDoAvisoDeLacuna } from '../src/entrada/index.js';
import { consolidarAvisos } from '../cli.js';
import { coletarTextos } from '../src/textos.js';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const EXEMPLO = path.join(AQUI, '..', 'exemplos', 'fabrica-exemplo');
const MODELOS = path.join(AQUI, '..', 'modelos');

/** Copia a fábrica-exemplo para uma pasta temporária e aplica mudanças em arquivos. */
function copiaDoExemplo(mudancas = {}) {
  const dir = mkdtempSync(path.join(tmpdir(), 'motor-entrada-'));
  cpSync(EXEMPLO, dir, { recursive: true });
  for (const [arquivo, fn] of Object.entries(mudancas)) {
    const p = path.join(dir, arquivo);
    writeFileSync(p, fn(readFileSync(p, 'utf8')));
  }
  return dir;
}

/** Roda o leitor esperando ErroEntrada e devolve os problemas. */
function problemasDe(dir) {
  try {
    lerPastaFabrica(dir);
  } catch (e) {
    assert.ok(e instanceof ErroEntrada, `esperava ErroEntrada, veio ${e}`);
    return e.problemas;
  }
  assert.fail('esperava erro de entrada, mas a leitura passou');
}

describe('lerCsv', () => {
  test('detecta ";" (Excel BR) e ","', () => {
    assert.equal(detectarSeparador('a;b;c\n1;2;3'), ';');
    assert.equal(detectarSeparador('a,b,c\n1,2,3'), ',');
    assert.equal(detectarSeparador('"x;y",b,c\n'), ','); // ";" dentro de aspas não conta
  });

  test('remove BOM, aceita \\r\\n, aspas, aspas escapadas e quebra de linha dentro de aspas', () => {
    const texto = '﻿Código;Descrição PT\r\nA1;"Mesa ""Serra""; 6 lugares"\r\nA2;"linha 1\r\nlinha 2"\r\n';
    const r = lerCsv(texto, { arquivo: 't.csv' });
    assert.equal(r.separador, ';');
    assert.deepEqual(r.colunas, ['codigo', 'descricao_pt']);
    assert.equal(r.linhas.length, 2);
    assert.equal(r.linhas[0].valores.descricao_pt, 'Mesa "Serra"; 6 lugares');
    assert.equal(r.linhas[1].valores.descricao_pt, 'linha 1\r\nlinha 2');
    assert.equal(r.linhas[0].numero, 2);
    assert.equal(r.linhas[1].numero, 3);
  });

  test('separador vírgula com campo entre aspas contendo vírgula', () => {
    const r = lerCsv('lote,coordenadas\nL1,"-26.284517, -49.553862"\n');
    assert.equal(r.linhas[0].valores.coordenadas, '-26.284517, -49.553862');
  });

  test('ignora linhas vazias e comentários (#) e conta linhas físicas', () => {
    const r = lerCsv('a;b\n\n# exemplo;x\n1;2\n;\n3;4');
    assert.deepEqual(r.linhas.map((l) => [l.numero, l.valores.a]), [[4, '1'], [6, '3']]);
  });

  test('células faltando no fim viram ""', () => {
    const r = lerCsv('a;b;c\n1;2');
    assert.deepEqual(r.linhas[0].valores, { a: '1', b: '2', c: '' });
  });

  test('erros citam arquivo e linha', () => {
    assert.throws(() => lerCsv('a;b\n1;2;3', { arquivo: 'x.csv' }), (e) => e instanceof ErroCsv && e.linha === 2 && /x\.csv, linha 2/.test(e.message));
    assert.throws(() => lerCsv('a;b\n1;"aberta', { arquivo: 'x.csv' }), /aspas abertas/);
    assert.throws(() => lerCsv('a;A\n1;2', { arquivo: 'x.csv' }), /aparece duas vezes/);
    assert.throws(() => lerCsv('', { arquivo: 'x.csv' }), /vazio/);
  });

  test('normaliza nomes de coluna', () => {
    assert.equal(normalizarColuna(' Peso líquido (kg) '), 'peso_liquido_kg');
    assert.equal(normalizarColuna('Preço FOB'), 'preco_fob');
  });
});

describe('conversores', () => {
  test('números BR e internacionais', () => {
    assert.equal(conv.numero('3,2'), 3.2);
    assert.equal(conv.numero('1.234,5'), 1234.5);
    assert.equal(conv.numero('1,234.5'), 1234.5);
    assert.equal(conv.numero('8.5'), 8.5);
    assert.equal(conv.numero('US$ 120'), 120);
    assert.throws(() => conv.numero('abc'), conv.ErroCampo);
    assert.throws(() => conv.positivo('0'), /maior que zero/);
    assert.throws(() => conv.inteiroPositivo('2,5'), /inteiro/);
  });

  test('datas', () => {
    assert.equal(conv.data('04/05/2026'), '2026-05-04');
    assert.equal(conv.data('2026-05-04'), '2026-05-04');
    assert.equal(conv.data('02/2026'), '2026-02-01');
    assert.equal(conv.data('02/2026', { fimDoMes: true }), '2026-02-28');
    assert.throws(() => conv.data('31/02/2026'), /não é uma data que exista/);
    assert.throws(() => conv.data('ontem'), /dd\/mm\/aaaa/);
  });

  test('caixas e documentos', () => {
    assert.deepEqual(conv.caixas('176x12x106 | 208 × 30 × 18'), [
      { comprimento: 176, largura: 12, altura: 106 },
      { comprimento: 208, largura: 30, altura: 18 },
    ]);
    assert.throws(() => conv.caixas('186x96'), /3 medidas/);
    assert.deepEqual(conv.documentos('CAR: SC-1 | Licença'), [
      { tipo: 'CAR', identificador: 'SC-1' },
      { tipo: 'Licença', identificador: '' },
    ]);
  });
});

describe('geolocalização (leitura estrutural)', () => {
  test('conta casas decimais no texto', () => {
    assert.equal(casasDecimais('-49.100000'), 6);
    assert.equal(casasDecimais('-49.1'), 1);
    assert.equal(casasDecimais('-49'), 0);
  });

  test('planilha "lat, lon" vira GeoJSON [lon, lat]', () => {
    const r = lerCoordenadasPlanilha('-26.284517, -49.553862 | -26.2845, -49.5538');
    assert.deepEqual(r.posicoes[0], [-49.553862, -26.284517]);
    assert.equal(r.casasDecimaisMin, 4);
    assert.throws(() => lerCoordenadasPlanilha('-26,28; -49,55'), conv.ErroCampo);
  });
});

describe('lerPastaFabrica — fábrica-exemplo', () => {
  const dados = lerPastaFabrica(EXEMPLO, { hoje: '2026-11-28' });

  test('fábrica, contagens e slug', () => {
    assert.equal(dados.fabrica.nome, 'Fábrica Exemplo');
    assert.equal(dados.fabrica.linha, 'Linha Serra');
    assert.equal(dados.fabrica.uf, 'SC');
    assert.deepEqual(dados.fabrica.leadTimeDias, { min: 60, max: 75 });
    assert.equal(dados.produtos.length, 6);
    assert.equal(dados.lotes.length, 4);
    assert.equal(dados.fornecedores.length, 2);
    assert.equal(dados.slug, 'fabrica-exemplo');
    assert.equal(dados.dataReferencia, '2026-11-28');
    assert.equal(dados.pasta, path.resolve(EXEMPLO));
  });

  test('produtos iguais à demo (caixas, peças por caixa, pesos)', () => {
    const p = Object.fromEntries(dados.produtos.map((x) => [x.codigo, x]));
    assert.deepEqual(Object.keys(p), ['SR-T180', 'SR-C10', 'SR-S160', 'SR-B160', 'SR-N50', 'SR-BN140']);
    assert.deepEqual(p['SR-T180'].caixas, [{ comprimento: 186, largura: 96, altura: 14 }]);
    assert.equal(p['SR-C10'].pecasPorCaixa, 2);
    assert.equal(p['SR-C10'].pesoBrutoKg, 8.5);
    assert.equal(p['SR-B160'].caixas.length, 2);
    assert.equal(p['SR-S160'].montagem, 'montado');
    assert.equal(p['SR-T180'].montagem, 'KD');
    assert.equal(p['SR-N50'].icone, 'criado-mudo');
    assert.equal(p['SR-T180'].precoFob, null);
    assert.deepEqual(p['SR-T180'].dimensoesCm, { largura: 180, profundidade: 90, altura: 76 });
    assert.equal(p['SR-T180'].linhaOrigem, 2);
    assert.equal(p['SR-T180'].foto, null);
  });

  test('coluna opcional foto: caminho relativo, como escrito', () => {
    const dir = copiaDoExemplo({ 'produtos.csv': (t) => t.replace(';0,072;mesa;', ';0,072;mesa;fotos/SR-T180.jpg') });
    const d = lerPastaFabrica(dir);
    assert.equal(d.produtos[0].foto, 'fotos/SR-T180.jpg');
    assert.equal(d.produtos[1].foto, null);
  });

  test('lotes: ponto ≤ 4 ha, polígonos > 4 ha (planilha e arquivo), datas ISO', () => {
    const l = Object.fromEntries(dados.lotes.map((x) => [x.lote, x]));
    assert.equal(l['L-2026-01'].geo.geometria.type, 'Point');
    assert.ok(l['L-2026-01'].areaHa <= 4);
    assert.deepEqual(l['L-2026-01'].geo.geometria.coordinates, [-49.553862, -26.284517]);
    assert.equal(l['L-2026-02'].geo.geometria.type, 'Polygon');
    assert.equal(l['L-2026-02'].geo.origem, 'planilha');
    const anel = l['L-2026-02'].geo.geometria.coordinates[0];
    assert.deepEqual(anel[0], anel[anel.length - 1], 'exemplo deve vir com polígono fechado');
    assert.equal(l['L-2026-03'].geo.origem, 'arquivo');
    assert.equal(l['L-2026-03'].geo.arquivoRelativo, 'geo/L-2026-03.geojson');
    assert.ok(path.isAbsolute(l['L-2026-03'].geo.arquivo));
    assert.equal(l['L-2026-03'].geo.geometria.type, 'Polygon');
    for (const lote of dados.lotes) assert.equal(lote.geo.casasDecimaisMin, 6, lote.lote);
    assert.equal(l['L-2026-01'].colheitaInicio, '2026-03-01');
    assert.equal(l['L-2026-01'].colheitaFim, '2026-04-30');
    assert.deepEqual(l['L-2026-01'].produtos, ['SR-T180', 'SR-BN140']);
    assert.equal(l['L-2026-04'].car, null);
    assert.deepEqual(l['L-2026-04'].nfe, []);
  });

  test('avisos não fatais (sem preço, lacunas do lote 04)', () => {
    assert.ok(dados.avisos.some((a) => a.includes('SR-T180') && a.includes('preço FOB')));
    assert.ok(dados.avisos.some((a) => a.includes('L-2026-04') && a.includes('CAR')));
  });

  test('coletarTextos gera chaves estáveis para a tradução', () => {
    const t = coletarTextos(dados);
    const chaves = t.map((x) => x.chave);
    assert.ok(chaves.includes('fabrica.descricaoLinha'));
    assert.ok(chaves.includes('produto.SR-T180.nome'));
    assert.ok(chaves.includes('produto.SR-BN140.acabamento'));
    assert.equal(t.length, 1 + 6 * 5);
    assert.equal(new Set(chaves).size, chaves.length);
  });
});

describe('lerPastaFabrica — erros em português com arquivo/linha/coluna', () => {
  test('pasta inexistente', () => {
    assert.throws(() => lerPastaFabrica('/nao/existe/mesmo'), (e) => e instanceof ErroEntrada && /pasta da fábrica não encontrada/.test(e.message));
  });

  test('célula obrigatória vazia e número inválido', () => {
    const dir = copiaDoExemplo({
      'produtos.csv': (t) => t.replace(';38;44;KD;', ';abc;;KD;'),
    });
    const ps = problemasDe(dir);
    assert.ok(ps.some((p) => p.arquivo === 'produtos.csv' && p.linha === 2 && p.coluna === 'peso_liquido_kg' && /não é um número/.test(p.mensagem)));
    assert.ok(ps.some((p) => p.arquivo === 'produtos.csv' && p.linha === 2 && p.coluna === 'peso_bruto_kg' && /vazia/.test(p.mensagem)));
  });

  test('junta problemas de vários arquivos numa só mensagem', () => {
    const dir = copiaDoExemplo({
      'lotes.csv': (t) => t.replace('L-2026-02;SR-C10 | SR-S160;', 'L-2026-02;SR-XXX;').replace(';FORN-02;Sítio', ';FORN-99;Sítio'),
      'fabrica.json': (t) => t.replace('"uf": "SC"', '"uf": "Santa Catarina"'),
    });
    let erro;
    try {
      lerPastaFabrica(dir);
    } catch (e) {
      erro = e;
    }
    assert.ok(erro instanceof ErroEntrada);
    assert.match(erro.message, /lotes\.csv, linha 3, coluna produtos: produto "SR-XXX" não existe/);
    assert.match(erro.message, /coluna fornecedor_id: fornecedor "FORN-99" não existe/);
    assert.match(erro.message, /fabrica\.json, coluna uf: UF deve ter 2 letras/);
  });

  test('coluna obrigatória ausente no cabeçalho', () => {
    const dir = copiaDoExemplo({ 'fornecedores.csv': (t) => t.replace(';email;', ';e_mail;') });
    const ps = problemasDe(dir);
    assert.ok(ps.some((p) => p.arquivo === 'fornecedores.csv' && p.linha === 1 && /faltam colunas obrigatórias.*email/.test(p.mensagem)));
  });

  test('código de produto repetido', () => {
    const dir = copiaDoExemplo({ 'produtos.csv': (t) => t.replace('SR-BN140;', 'SR-T180;') });
    const ps = problemasDe(dir);
    assert.ok(ps.some((p) => p.coluna === 'codigo' && /"SR-T180" repetido \(já aparece na linha 2\)/.test(p.mensagem)));
  });

  test('cama em 2 caixas não pode ter 2 peças por caixa', () => {
    const dir = copiaDoExemplo({ 'produtos.csv': (t) => t.replace(';KD;1;176x12x106', ';KD;2;176x12x106') });
    const ps = problemasDe(dir);
    assert.ok(ps.some((p) => p.coluna === 'pecas_por_caixa' && /2 caixas/.test(p.mensagem)));
  });

  test('geolocalização: nenhuma, as duas, ponto com 2 coordenadas, GeoJSON inexistente', () => {
    const dir = copiaDoExemplo({
      'lotes.csv': (t) =>
        t
          .replace(';ponto;-26.284517, -49.553862;;', ';ponto;;;')
          .replace(';ponto;-26.297841, -49.418273;;', ';ponto;-26.297841, -49.418273 | -26.1, -49.1;;')
          .replace(';geo/L-2026-03.geojson;', ';geo/nao-existe.geojson;'),
    });
    const ps = problemasDe(dir);
    assert.ok(ps.some((p) => p.linha === 2 && p.coluna === 'coordenadas' && /sem geolocalização/.test(p.mensagem)));
    assert.ok(ps.some((p) => p.linha === 5 && /exatamente 1 coordenada/.test(p.mensagem)));
    assert.ok(ps.some((p) => p.linha === 4 && p.coluna === 'arquivo_geojson' && /não encontrado/.test(p.mensagem)));
  });

  test('fim da colheita antes do início', () => {
    const dir = copiaDoExemplo({ 'lotes.csv': (t) => t.replace(';2026-05-04;2026-06-20;', ';2026-06-20;2026-05-04;') });
    const ps = problemasDe(dir);
    assert.ok(ps.some((p) => p.coluna === 'colheita_fim' && /antes do início/.test(p.mensagem)));
  });

  test('CSV quebrado informa a linha', () => {
    const dir = copiaDoExemplo({ 'fornecedores.csv': (t) => t + 'FORN-03;"aberta\n' });
    const ps = problemasDe(dir);
    assert.ok(ps.some((p) => p.arquivo === 'fornecedores.csv' && p.linha === 4 && /aspas abertas/.test(p.mensagem)));
  });

  test('aceita CSV com vírgula e BOM (salvo pelo Google Planilhas)', () => {
    const dir = copiaDoExemplo();
    const comVirgula = [
      'id,razao_social,cnpj,endereco,municipio,uf,email,telefone,tipo_floresta,documentos',
      'FORN-01,"Reflorestadora Exemplo Alfa Ltda., fictícia",11.111.111/0001-11,"Estrada Geral, s/n",Rio Negrinho,SC,a@b.invalid,,Floresta plantada,',
      'FORN-02,Florestal Exemplo Beta,22.222.222/0001-22,Rodovia,São Bento do Sul,sc,c@d.invalid,,plantada,"CAR: X | NF-e: 1"',
    ].join('\r\n');
    writeFileSync(path.join(dir, 'fornecedores.csv'), '﻿' + comVirgula);
    const d = lerPastaFabrica(dir);
    assert.equal(d.fornecedores[0].razaoSocial, 'Reflorestadora Exemplo Alfa Ltda., fictícia');
    assert.equal(d.fornecedores[0].tipoFloresta, 'plantada');
    assert.equal(d.fornecedores[0].telefone, null);
    assert.equal(d.fornecedores[1].uf, 'SC');
    assert.deepEqual(d.fornecedores[1].documentos, [{ tipo: 'CAR', identificador: 'X' }, { tipo: 'NF-e', identificador: '1' }]);
  });
});

describe('planilha-modelo (modelos/)', () => {
  test('cabeçalhos dos modelos = cabeçalhos do exemplo', () => {
    for (const f of ['produtos.csv', 'lotes.csv', 'fornecedores.csv']) {
      const modelo = lerCsv(readFileSync(path.join(MODELOS, f), 'utf8'));
      const exemplo = lerCsv(readFileSync(path.join(EXEMPLO, f), 'utf8'));
      assert.deepEqual(modelo.colunas, exemplo.colunas, f);
      assert.equal(modelo.linhas.length, 0, `${f}: a linha de exemplo deve estar comentada`);
    }
  });

  test('modelo vazio dá erro claro de "nenhum produto"', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'motor-modelo-'));
    cpSync(MODELOS, dir, { recursive: true });
    const ps = problemasDe(dir);
    assert.ok(ps.some((p) => p.arquivo === 'produtos.csv' && /nenhum produto/.test(p.mensagem)));
  });
});

test('slugificar', () => {
  assert.equal(slugificar('Fábrica Exemplo Móveis Ltda.'), 'fabrica-exemplo-moveis-ltda');
});

describe('cli.consolidarAvisos — sem repetição no resumo', () => {
  const por = {
    leitura: [
      'Produto SR-T180: sem preço FOB — sai como "sob consulta / on request".',
      'Lote L-2026-04: sem nº do CAR do imóvel — o dossiê vai listar como lacuna.',
      'Lote L-2026-04: sem NF-e informada — o dossiê vai listar como lacuna.',
      'Lote L-9: sem NF-e informada — o dossiê vai listar como lacuna.',
    ],
    'tradução': ['Tradução EN/DE/ES: 13 texto(s) ficaram em português, marcados como "pendente de tradução" (...).'],
    'catálogo': ['Catálogo: há textos em português marcados como "pendente de tradução" (EN: 13).', 'Catálogo: nenhuma certificação informada.'],
    'dossiê': ['Lote L-2026-04: 4 lacuna(s) no dossiê — Sem nº do CAR; Sem NF-e.'],
  };

  test('identifica os avisos de lacuna do leitor', () => {
    assert.equal(loteDoAvisoDeLacuna(por.leitura[1]), 'L-2026-04');
    assert.equal(loteDoAvisoDeLacuna(por.leitura[0]), null);
  });

  test('pendência de tradução 1 vez (com motivo) e lacunas do leitor só quando o dossiê não cita o lote', () => {
    const a = consolidarAvisos(por, { motivoSemIa: 'Tradução por IA desligada (--sem-ia).', temPendencia: true, dossieGerado: true });
    assert.equal(a.filter((x) => /pendente de tradução/.test(x)).length, 1);
    assert.ok(a.some((x) => x.startsWith('Tradução por IA desligada (--sem-ia). Tradução EN/DE/ES: 13')));
    assert.ok(a.includes('Catálogo: nenhuma certificação informada.'));
    assert.ok(!a.some((x) => x.startsWith('Lote L-2026-04: sem')));
    assert.ok(a.some((x) => x.startsWith('Lote L-9: sem NF-e'))); // dossiê não citou L-9
    assert.ok(a.some((x) => x.startsWith('Lote L-2026-04: 4 lacuna(s)')));
  });

  test('sem dossiê gerado, os avisos do leitor ficam', () => {
    const a = consolidarAvisos({ leitura: por.leitura }, { motivoSemIa: null, temPendencia: false, dossieGerado: false });
    assert.equal(a.length, 4);
  });
});

describe('codificação ANSI/Windows-1252 (CSV comum do Excel PT-BR)', () => {
  test('decodificarTexto: UTF-8 passa direto; bytes 1252 viram texto certo + aviso', async () => {
    const { decodificarTexto } = await import('../src/entrada/texto.js');
    // "maciço" em Windows-1252: m a c i ç(0xE7) o
    const bytes1252 = Uint8Array.from([0x6d, 0x61, 0x63, 0x69, 0xe7, 0x6f]);
    const avisos = [];
    assert.equal(decodificarTexto(bytes1252, 'x.csv', avisos), 'maciço');
    assert.equal(avisos.length, 1);
    assert.match(avisos[0], /x\.csv estava em ANSI.*CSV UTF-8/);
    const av2 = [];
    assert.equal(decodificarTexto(new TextEncoder().encode('\uFEFFmaciço'), 'y.csv', av2), 'maciço');
    assert.equal(av2.length, 0);
  });

  test('produtos.csv salvo em 1252 é lido com acentos corretos e gera aviso', () => {
    const dir = copiaDoExemplo();
    const utf8 = readFileSync(path.join(dir, 'produtos.csv'), 'utf8').replace(/[–×]/g, '-'); // fora do 1252 simples
    const bytes = Buffer.from(utf8, 'latin1'); // ç, ã, é… → 1 byte cada (= Windows-1252 nessa faixa)
    assert.ok(bytes.includes(0xe7), 'fixture deve conter ç em 1 byte');
    writeFileSync(path.join(dir, 'produtos.csv'), bytes);
    const d = lerPastaFabrica(dir);
    assert.equal(d.produtos[0].madeira, 'Pinus maciço de reflorestamento, seco em estufa (8-12 %)');
    assert.equal(d.produtos[0].nome, 'Mesa de jantar Serra 180');
    assert.equal(d.produtos[4].nome, 'Criado-mudo Serra');
    assert.ok(d.avisos.some((a) => /produtos\.csv estava em ANSI/.test(a)));
  });
});

describe('caminhos dentro da pasta da fábrica e erro sem cascata', () => {
  test('foto e arquivo_geojson com ".." ou absoluto são recusados com erro claro', () => {
    const dir = copiaDoExemplo({
      'produtos.csv': (t) => t.replace(';0,072;mesa;', ';0,072;mesa;../fora.jpg').replace(';0,013;cadeira;', ';0,013;cadeira;/etc/passwd'),
      'lotes.csv': (t) => t.replace(';geo/L-2026-03.geojson;', ';../../segredo.geojson;'),
    });
    const ps = problemasDe(dir);
    assert.ok(ps.some((p) => p.arquivo === 'produtos.csv' && p.linha === 2 && p.coluna === 'foto' && /fora da pasta/.test(p.mensagem)));
    assert.ok(ps.some((p) => p.arquivo === 'produtos.csv' && p.linha === 3 && p.coluna === 'foto' && /caminho absoluto/.test(p.mensagem)));
    assert.ok(ps.some((p) => p.arquivo === 'lotes.csv' && p.linha === 4 && p.coluna === 'arquivo_geojson' && /fora da pasta/.test(p.mensagem)));
    // Os produtos rejeitados por foto NÃO geram "não existe" nos lotes que os citam:
    assert.ok(!ps.some((p) => /não existe em produtos\.csv/.test(p.mensagem)));
  });

  test('produto com erro: 1 mensagem só (sem "produto não existe" nos lotes)', () => {
    const dir = copiaDoExemplo({ 'produtos.csv': (t) => t.replace(';38;44;KD;', ';abc;44;KD;') });
    const ps = problemasDe(dir);
    assert.equal(ps.length, 1);
    assert.equal(ps[0].coluna, 'peso_liquido_kg');
  });

  test('fornecedor com erro: 1 mensagem só', () => {
    const dir = copiaDoExemplo({ 'fornecedores.csv': (t) => t.replace('origem@florestal-beta.invalid', 'email-invalido') });
    const ps = problemasDe(dir);
    assert.equal(ps.length, 1);
    assert.equal(ps[0].coluna, 'email');
  });
});
