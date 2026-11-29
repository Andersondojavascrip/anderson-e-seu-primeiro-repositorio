// Testes dos leitores de entrada e utilitários comuns.
// Rodar: npm test   (node:test, sem rede)

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, cpSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { lerCsv, detectarSeparador, normalizarColuna, ErroCsv } from '../src/comum/csv.js';
import * as conv from '../src/comum/conversores.js';
import { decodificarTexto } from '../src/comum/texto.js';
import { neutralizarFormula, montarCsv, formatarNumeroCsv } from '../src/comum/csv-seguro.js';
import { escaparHtml } from '../src/comum/html.js';
import { diasEntre, dataIsoValida, formatarDataBr } from '../src/comum/datas.js';
import * as norm from '../src/comum/normalizar.js';
import { lerPastaFabrica, ErroEntrada, slugificar } from '../src/entrada/index.js';
import { validarFabrica } from '../src/entrada/fabrica.js';
import { SEVERIDADE_POR_TIPO, TIPOS_DIVERGENCIA, ROTULO_DIVERGENCIA, SEVERIDADES, STATUS_COBRANCA, ROTULO_STATUS, NAMESPACE_NFE } from '../src/contratos.js';
import { executar } from '../cli.js';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const EXEMPLO = path.join(AQUI, '..', 'exemplos', 'fabrica-exemplo');
const MODELOS = path.join(AQUI, '..', 'modelos');

/** Copia o exemplo para uma pasta temporária e aplica mudanças (arquivo → fn(texto) | null para apagar). */
function copiaDoExemplo(mudancas = {}) {
  const dir = mkdtempSync(path.join(tmpdir(), 'comprador-entrada-'));
  cpSync(EXEMPLO, dir, { recursive: true });
  for (const [arquivo, fn] of Object.entries(mudancas)) {
    const p = path.join(dir, arquivo);
    if (fn === null) rmSync(p);
    else writeFileSync(p, fn(readFileSync(p, 'utf8')));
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

describe('lerCsv (copiado do motor)', () => {
  test('detecta ";" e ","', () => {
    assert.equal(detectarSeparador('a;b;c\n1;2;3'), ';');
    assert.equal(detectarSeparador('a,b,c\n1,2,3'), ',');
    assert.equal(detectarSeparador('"x;y",b,c\n'), ',');
  });

  test('BOM, \\r\\n, aspas escapadas, quebra de linha dentro de aspas', () => {
    const r = lerCsv('﻿Código;Descrição\r\nA1;"Caixa ""A""; 60x40"\r\nA2;"l1\r\nl2"\r\n', { arquivo: 't.csv' });
    assert.deepEqual(r.colunas, ['codigo', 'descricao']);
    assert.equal(r.linhas[0].valores.descricao, 'Caixa "A"; 60x40');
    assert.equal(r.linhas[1].valores.descricao, 'l1\r\nl2');
    assert.deepEqual(r.linhas.map((l) => l.numero), [2, 3]);
  });

  test('comentários (#), linhas vazias e erros com arquivo/linha', () => {
    const r = lerCsv('a;b\n\n# x;y\n1;2\n;\n3;4');
    assert.deepEqual(r.linhas.map((l) => [l.numero, l.valores.a]), [[4, '1'], [6, '3']]);
    assert.throws(() => lerCsv('a;b\n1;2;3', { arquivo: 'x.csv' }), (e) => e instanceof ErroCsv && e.linha === 2 && /x\.csv, linha 2/.test(e.message));
    assert.throws(() => lerCsv('a;b\n1;"aberta', { arquivo: 'x.csv' }), /aspas abertas/);
    assert.throws(() => lerCsv('a;A\n1;2'), /aparece duas vezes/);
    assert.throws(() => lerCsv(''), /vazio/);
  });

  test('normaliza nomes de coluna', () => {
    assert.equal(normalizarColuna(' Preço Unitário '), 'preco_unitario');
    assert.equal(normalizarColuna('Número-Pedido'), 'numero_pedido');
  });
});

describe('texto UTF-8 / ANSI', () => {
  test('UTF-8 passa sem aviso; Windows-1252 é convertido com aviso', () => {
    const avisos = [];
    assert.equal(decodificarTexto(Buffer.from('﻿Marçal', 'utf8'), 'a.csv', avisos), 'Marçal');
    assert.equal(avisos.length, 0);
    const ansi = Uint8Array.from([0x4d, 0x61, 0x72, 0xe7, 0x61, 0x6c]); // "Marçal" em 1252
    assert.equal(decodificarTexto(ansi, 'b.csv', avisos), 'Marçal');
    assert.match(avisos[0], /b\.csv.*ANSI/);
  });
});

describe('conversores', () => {
  test('números BR e internacionais', () => {
    assert.equal(conv.numero('1.450,00'), 1450);
    assert.equal(conv.numero('R$ 9,80'), 9.8);
    assert.equal(conv.numero('1450.5'), 1450.5);
    assert.equal(conv.numero('1,234.5'), 1234.5);
    assert.throws(() => conv.numero('abc'), conv.ErroCampo);
    assert.throws(() => conv.positivo('0'), /maior que zero/);
    assert.equal(conv.naoNegativo('0'), 0);
    assert.throws(() => conv.naoNegativo('-1'), /negativo/);
    assert.throws(() => conv.inteiroPositivo('1,5'), /inteiro/);
  });

  test('datas dd/mm/aaaa e AAAA-MM-DD', () => {
    assert.equal(conv.data('04/05/2026'), '2026-05-04');
    assert.equal(conv.data('2026-05-04'), '2026-05-04');
    assert.equal(conv.data('04/05/2026 14:30'), '2026-05-04');
    assert.throws(() => conv.data('31/02/2026'), /não é uma data que exista/);
    assert.throws(() => conv.data('04/05/26'), /4 dígitos|2 dígitos/);
    assert.throws(() => conv.data('ontem'), /dd\/mm\/aaaa/);
  });

  test('datas utilitárias', () => {
    assert.equal(diasEntre('2026-11-29', '2026-12-01'), 2);
    assert.equal(diasEntre('2026-11-29', '2026-11-20'), -9);
    assert.equal(diasEntre('2026-02-28', '2026-03-01'), 1);
    assert.ok(dataIsoValida('2026-11-29'));
    assert.ok(!dataIsoValida('2026-02-30'));
    assert.equal(formatarDataBr('2026-11-29'), '29/11/2026');
  });
});

describe('normalizações (CNPJ, chave, pedido, unidade, celular)', () => {
  test('CNPJ numérico: pontuação, zeros comidos pelo Excel, DV', () => {
    assert.equal(norm.normalizarCnpj('99.100.001/0001-75'), '99100001000175');
    assert.ok(norm.cnpjDvValido('99100001000175'));
    assert.ok(!norm.cnpjDvValido('99100001000176'));
    assert.ok(!norm.cnpjDvValido('11111111111111'));
    const avisos = [];
    assert.equal(norm.normalizarCnpj('1234567000192', { avisos, onde: 'x.csv, linha 2' }), '01234567000192');
    assert.match(avisos[0], /x\.csv, linha 2.*zeros à esquerda/);
    assert.throws(() => norm.normalizarCnpj('1,23457E+13'), /notação científica/);
    assert.throws(() => norm.normalizarCnpj('123'), /14 caracteres/);
    assert.equal(norm.formatarCnpj('99100001000175'), '99.100.001/0001-75');
  });

  test('CNPJ alfanumérico (exemplo oficial da Receita: 12.ABC.345/01DE-35)', () => {
    const c = norm.normalizarCnpj('12.abc.345/01de-35');
    assert.equal(c, '12ABC34501DE35');
    assert.ok(norm.cnpjDvValido(c));
    assert.equal(norm.completarCnpj('12ABC34501DE'), '12ABC34501DE35');
  });

  test('chave de acesso NF-e: formato e DV', () => {
    const ch = '42261199200002000191550010000055301100000020';
    assert.equal(norm.normalizarChaveNfe(`NFe${ch}`), ch);
    assert.equal(norm.normalizarChaveNfe(ch.replace(/(\d{4})/g, '$1 ')), ch);
    assert.throws(() => norm.normalizarChaveNfe(ch.slice(0, 43) + '9'), /dígito verificador/);
    assert.throws(() => norm.normalizarChaveNfe('123'), /44 caracteres/);
    assert.equal(norm.completarChaveNfe(ch.slice(0, 43)), ch);
  });

  test('número de pedido, NF, código e texto', () => {
    assert.equal(norm.chavePedido('PC-2026-0101'), 'PC20260101');
    assert.equal(norm.chavePedido(' pc 2026/0101 '), 'PC20260101');
    assert.equal(norm.chavePedido('000450'), '450');
    assert.equal(norm.chavePedido(null), '');
    assert.equal(norm.normalizarNumeroNf('000001201'), '1201');
    assert.throws(() => norm.normalizarNumeroNf('12A'), /só dígitos/);
    assert.equal(norm.normalizarCodigo('dob-35'), 'DOB35');
    assert.equal(norm.normalizarTexto('Dobradiça  35mm C/ Amortecedor'), 'dobradica 35mm c amortecedor');
  });

  test('unidade e celular', () => {
    assert.equal(norm.normalizarUnidade('m³'), 'M3');
    assert.equal(norm.normalizarUnidade('Unid.'), 'UN');
    assert.equal(norm.normalizarUnidade('LT'), 'L');
    assert.equal(norm.normalizarUnidade('pç'), 'PC');
    assert.equal(norm.normalizarUnidade('TB'), 'TB');
    assert.equal(norm.celularWhatsapp('(47) 90000-0001'), '5547900000001');
    assert.equal(norm.celularWhatsapp('+55 47 90000-0001'), '5547900000001');
    assert.equal(norm.celularWhatsapp('047 3000-0000'), '554730000000');
    assert.throws(() => norm.celularWhatsapp('90000-0001'), /DDD/);
  });
});

describe('saída segura (CSV e HTML)', () => {
  test('neutraliza fórmulas e monta CSV com BOM, ";" e vírgula decimal', () => {
    assert.equal(neutralizarFormula('=HYPERLINK("x")'), `'=HYPERLINK("x")`);
    assert.equal(neutralizarFormula('-5'), `'-5`);
    assert.equal(neutralizarFormula('Caixa'), 'Caixa');
    assert.equal(formatarNumeroCsv(1234.5), '1234,5');
    assert.equal(formatarNumeroCsv(null), '');
    const csv = montarCsv(['a', 'b', 'c'], [{ a: '=1+1', b: 4.7, c: 'x;y' }, { a: null, b: true }]);
    assert.equal(csv, `﻿a;b;c\r\n'=1+1;4,7;"x;y"\r\n;sim;\r\n`);
  });

  test('escapa HTML', () => {
    assert.equal(escaparHtml(`<b a="1">'&'</b>`), '&lt;b a=&quot;1&quot;&gt;&#39;&amp;&#39;&lt;/b&gt;');
    assert.equal(escaparHtml(null), '');
  });
});

describe('contratos (enums coerentes)', () => {
  test('todo tipo de divergência tem severidade válida e rótulo', () => {
    for (const t of TIPOS_DIVERGENCIA) {
      assert.ok(SEVERIDADES.includes(SEVERIDADE_POR_TIPO[t]), t);
      assert.ok(ROTULO_DIVERGENCIA[t], t);
    }
    for (const s of STATUS_COBRANCA) assert.ok(ROTULO_STATUS[s], s);
  });
});

describe('fabrica.json', () => {
  test('padrões aplicados e CNPJ normalizado', () => {
    const r = validarFabrica({ nome: 'X', cidade: 'Y', comprador: { nome: 'A', cargo: 'B' }, assinatura: '{comprador}', cnpj: '99.000.000/0001-59' });
    assert.ok(r.ok);
    assert.equal(r.fabrica.toleranciaPrecoPct, 2);
    assert.equal(r.fabrica.toleranciaQuantidadePct, 0);
    assert.equal(r.fabrica.diasVenceEmBreve, 3);
    assert.equal(r.fabrica.saudacao, 'Olá, {contato}, tudo bem?');
    assert.equal(r.fabrica.cnpj, '99000000000159');
    assert.equal(r.fabrica.uf, null);
    assert.equal(r.fabrica.comprador.email, null);
  });

  test('erros em português com o campo', () => {
    const r = validarFabrica({ nome: '', cidade: 'Y', comprador: { nome: 'A' }, assinatura: 'x', toleranciaPrecoPct: -1, campoErrado: 1 });
    assert.ok(!r.ok);
    const campos = r.problemas.map((p) => p.campo);
    assert.ok(campos.includes('nome'));
    assert.ok(campos.includes('comprador.cargo'));
    assert.ok(campos.includes('toleranciaPrecoPct'));
    assert.ok(r.problemas.some((p) => /desconhecido.*campoErrado/.test(p.mensagem)));
  });

  test('o modelo em branco é um fabrica.json válido', () => {
    const r = validarFabrica(JSON.parse(readFileSync(path.join(MODELOS, 'fabrica.json'), 'utf8')));
    assert.ok(r.ok, JSON.stringify(r.problemas));
    assert.equal(r.fabrica.cnpj, null);
  });
});

describe('lerPastaFabrica — exemplo', () => {
  const dados = lerPastaFabrica(EXEMPLO);

  test('lê tudo sem avisos', () => {
    assert.equal(dados.fabrica.nome, 'Fábrica Exemplo Móveis');
    assert.equal(dados.slug, 'fabrica-exemplo-moveis');
    assert.equal(dados.pedidos.length, 8);
    assert.equal(dados.pedidos.reduce((s, p) => s + p.itens.length, 0), 13);
    assert.equal(dados.fornecedores.length, 4);
    assert.equal(dados.recebimentos.length, 2);
    assert.equal(dados.pastaXml, path.join(EXEMPLO, 'xml'));
    assert.deepEqual(dados.avisos, []);
  });

  test('pedido agrupado e normalizado', () => {
    const p = dados.pedidos.find((x) => x.numero === 'PC-2026-102');
    assert.equal(p.chave, 'PC2026102');
    assert.equal(p.fornecedorCnpj, '99200002000191');
    assert.deepEqual(p.itens.map((i) => i.itemSeq), [1, 2, 3]);
    assert.equal(p.itens[1].precoUnitario, 14.9);
    assert.equal(p.itens[1].unidade, 'PAR');
    assert.equal(p.prazoEntrega, '2026-11-25');
    assert.ok(Math.abs(p.valorTotal - (2000 * 1.85 + 500 * 14.9 + 100 * 22)) < 1e-9);
    const madeira = dados.pedidos[0].itens[0];
    assert.equal(madeira.unidade, 'M3');
    assert.equal(madeira.unidadeOriginal, 'm³');
    assert.equal(madeira.precoUnitario, 1450);
    const verniz = dados.pedidos.find((x) => x.numero === 'PC-2026-103').itens[1];
    assert.equal(verniz.codigoFornecedor, null);
    const cancelado = dados.pedidos.find((x) => x.numero === 'PC-2026-108');
    assert.ok(cancelado.cancelado);
    assert.equal(cancelado.itens[0].statusManual, 'cancelado');
  });

  test('fornecedores com whatsapp pronto e recebimentos identificados', () => {
    const f = dados.fornecedores.find((x) => x.nome.startsWith('Embalagens'));
    assert.equal(f.whatsapp, null);
    assert.equal(f.email, 'pedidos@caixa-forte.example');
    assert.equal(dados.fornecedores[0].whatsapp, '5547900000001');
    assert.equal(dados.recebimentos[0].chaveNfe, '42261199200002000191550010000055301100000020');
    assert.equal(dados.recebimentos[1].numeroNf, '1201');
    assert.equal(dados.recebimentos[1].fornecedorCnpj, '99100001000175');
  });

  test('XMLs do exemplo: namespace NF-e 4.00, chave com DV válido, emitentes fictícios', () => {
    const arquivos = readdirSync(path.join(EXEMPLO, 'xml'), { recursive: true }).filter((a) => a.endsWith('.xml'));
    assert.equal(arquivos.length, 6);
    for (const a of arquivos) {
      const x = readFileSync(path.join(EXEMPLO, 'xml', a), 'utf8');
      assert.ok(x.includes(`xmlns="${NAMESPACE_NFE}"`), a);
      assert.match(x, /<infNFe versao="4.00" Id="NFe\d{44}">/, a);
      const chave = /Id="NFe(\d{44})"/.exec(x)[1];
      assert.ok(norm.chaveNfeDvValido(chave), `${a}: DV da chave`);
      assert.match(x, /<tpAmb>2<\/tpAmb>/, `${a}: homologação`);
      assert.match(x, /FICTICIA/, a);
      const cnpjEmit = /<emit>\s*<CNPJ>(\d{14})<\/CNPJ>/.exec(x)[1];
      assert.equal(chave.slice(6, 20), cnpjEmit, `${a}: CNPJ na chave`);
      assert.ok(norm.cnpjDvValido(cnpjEmit), `${a}: DV do CNPJ`);
    }
  });
});

describe('lerPastaFabrica — erros e avisos', () => {
  test('pasta inexistente', () => {
    assert.throws(() => lerPastaFabrica('/nao/existe/xyz'), (e) => e instanceof ErroEntrada && /pasta não encontrada/.test(e.message));
  });

  test('junta TODOS os problemas com arquivo/linha/coluna', () => {
    const dir = copiaDoExemplo({
      'pedidos.csv': (t) =>
        t
          .replace('PC-2026-101;03/11/2026;99.100.001/0001-75;Serraria Pinheiro Alto (fictícia);1;MP-0101;PIN-2510;Pinus serrado seco 2,5x10x300 cm;m³;12;', 'PC-2026-101;03/11/2026;99.100.001/0001-75;Serraria Pinheiro Alto (fictícia);1;MP-0101;PIN-2510;Pinus serrado seco 2,5x10x300 cm;m³;doze;')
          .replace(';01/12/2026;;', ';31/11/2026;;'),
      'fabrica.json': (t) => t.replace('"diasVenceEmBreve": 3', '"diasVenceEmBreve": "três"'),
    });
    const ps = problemasDe(dir);
    assert.ok(ps.some((p) => p.arquivo === 'pedidos.csv' && p.linha === 2 && p.coluna === 'quantidade' && /não é um número/.test(p.mensagem)));
    assert.ok(ps.some((p) => p.arquivo === 'pedidos.csv' && p.linha === 12 && p.coluna === 'prazo_entrega' && /não é uma data que exista/.test(p.mensagem)));
    assert.ok(ps.some((p) => p.arquivo === 'fabrica.json' && p.coluna === 'diasVenceEmBreve'));
  });

  test('pedido incoerente: CNPJ diferente, item repetido, prazo antes da data, status inválido', () => {
    const extra =
      'PC-2026-101;03/11/2026;99.200.002/0001-91;Outro;3;X;;x;un;1;1;20/11/2026;;\n' +
      'PC-2026-102;05/11/2026;99.200.002/0001-91;Ferragens Modelo (fictícia);1;Y;;y;un;1;1;25/11/2026;;\n' +
      'PC-2026-200;05/11/2026;99.200.002/0001-91;Ferragens Modelo (fictícia);1;Z;;z;un;1;1;01/11/2026;;\n' +
      'PC-2026-201;05/11/2026;99.200.002/0001-91;Ferragens Modelo (fictícia);1;W;;w;un;1;1;25/11/2026;talvez;\n';
    const dir = copiaDoExemplo({ 'pedidos.csv': (t) => t + extra });
    const ps = problemasDe(dir);
    assert.ok(ps.some((p) => p.linha === 15 && p.coluna === 'fornecedor_cnpj' && /um fornecedor só/.test(p.mensagem)));
    assert.ok(ps.some((p) => p.linha === 16 && p.coluna === 'item_seq' && /repetido/.test(p.mensagem)));
    assert.ok(ps.some((p) => p.linha === 17 && p.coluna === 'prazo_entrega' && /antes da data do pedido/.test(p.mensagem)));
    assert.ok(ps.some((p) => p.linha === 18 && p.coluna === 'status_manual' && /cancelado/.test(p.mensagem)));
  });

  test('colunas obrigatórias faltando e arquivo ausente', () => {
    const dir = copiaDoExemplo({
      'fornecedores.csv': (t) => t.replace('cnpj;nome;', 'cnpj;razao;'),
      'pedidos.csv': null,
    });
    const ps = problemasDe(dir);
    assert.ok(ps.some((p) => p.arquivo === 'fornecedores.csv' && p.linha === 1 && /faltam colunas obrigatórias.*nome/.test(p.mensagem)));
    assert.ok(ps.some((p) => p.arquivo === 'pedidos.csv' && /não encontrado/.test(p.mensagem)));
  });

  test('recebimento sem identificação da nota e chave com DV errado', () => {
    const dir = copiaDoExemplo({
      'recebimentos.csv': (t) =>
        t + ';1201;;MP-0101;1;19/11/2026;\n42261199200002000191550010000055301100000021;;;DOB-35;1;22/11/2026;\n',
    });
    const ps = problemasDe(dir);
    assert.ok(ps.some((p) => p.arquivo === 'recebimentos.csv' && p.linha === 4 && /chave_nfe OU/.test(p.mensagem)));
    assert.ok(ps.some((p) => p.arquivo === 'recebimentos.csv' && p.linha === 5 && p.coluna === 'chave_nfe' && /dígito verificador/.test(p.mensagem)));
  });

  test('recebimentos.csv é opcional', () => {
    const dados = lerPastaFabrica(copiaDoExemplo({ 'recebimentos.csv': null }));
    assert.deepEqual(dados.recebimentos, []);
  });

  test('avisos: fornecedor sem cadastro, DV de CNPJ, celular inválido, coluna extra, arquivo ANSI', () => {
    const dir = copiaDoExemplo({
      'fornecedores.csv': (t) =>
        t
          .replace(/^99\.400\.004.*\n/m, '')
          .replace('(47) 90000-0003', '90000-0003')
          .replace('cnpj;nome;contato_nome;celular;email;observacao', 'cnpj;nome;contato_nome;celular;email;observacao;extra') +
        '99.999.999/0001-00;Sem DV;;;;;\n',
    });
    // pedidos.csv em ANSI (Windows-1252)
    const pPed = path.join(dir, 'pedidos.csv');
    writeFileSync(pPed, Buffer.from(readFileSync(pPed, 'utf8'), 'latin1'));
    const { avisos } = lerPastaFabrica(dir);
    const tem = (re) => assert.ok(avisos.some((a) => re.test(a)), `faltou aviso ${re}\n${avisos.join('\n')}`);
    tem(/pedidos\.csv estava em ANSI/);
    tem(/Embalagens Caixa Forte.*não está em fornecedores\.csv.*PC-2026-104, PC-2026-108/);
    tem(/dígito verificador inválido/);
    tem(/celular "90000-0003".*sem link de WhatsApp/);
    tem(/coluna\(s\) ignorada\(s\).*extra/);
    tem(/Sem DV: sem celular e sem e-mail/);
  });

  test('slug', () => {
    assert.equal(slugificar('Construtora Ação & Cia.'), 'construtora-acao-cia');
  });
});

describe('cli', () => {
  test('uso errado → código 2 com mensagem em PT', async () => {
    const saida = [];
    const io = { log: (s) => saida.push(s), erro: (s) => saida.push(s) };
    assert.equal(await executar([], io), 2);
    assert.equal(await executar(['gerar', EXEMPLO], io), 2);
    assert.equal(await executar(['rodar', EXEMPLO, '--hoje', '29/11/2026'], io), 2);
    assert.ok(saida.some((s) => /--hoje "29\/11\/2026" inválido/.test(s)));
  });

  test('planilha com erro → código 1 e lista de problemas', async () => {
    const dir = copiaDoExemplo({ 'fabrica.json': () => '{ quebrado' });
    const erros = [];
    assert.equal(await executar(['rodar', dir], { log: () => {}, erro: (s) => erros.push(s) }), 1);
    assert.ok(erros.some((s) => /fabrica\.json: JSON inválido/.test(s)));
  });
});
