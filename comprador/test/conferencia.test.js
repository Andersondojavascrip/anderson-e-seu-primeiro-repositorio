// Testes do módulo conferencia (conferir). node:test, sem rede.
// 1) gabarito completo do exemplo (ARQUITETURA.md §8); 2) 1 caso por tipo de
// divergência com dados mínimos; 3) arredondamento de dinheiro e quantidade.
// Rodar: npm test

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { conferir, similaridadeDescricao } from '../src/conferencia/index.js';
import { arredondar, centavos, qtd, reais, numeroBr, pct } from '../src/conferencia/formatar.js';
import { lerNfe, lerPastaNfe } from '../src/nfe/index.js';
import { lerPastaFabrica } from '../src/entrada/index.js';
import { chavePedido, completarCnpj, completarChaveNfe, normalizarUnidade } from '../src/comum/normalizar.js';
import { SEVERIDADE_POR_TIPO, PADROES_FABRICA } from '../src/contratos.js';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const EXEMPLO = path.join(AQUI, '..', 'exemplos', 'fabrica-exemplo');
const HOJE = '2026-11-29';

// ============================================================================
// Ajudantes: dados mínimos (tipos de contratos.js) + XML mínimo lido por lerNfe
// ============================================================================

const FAB = completarCnpj('990000000001');
const F1 = completarCnpj('991111110001'); // fornecedor 1 (matriz)
const F1_FILIAL = completarCnpj('991111110002');
const F2 = completarCnpj('992222220001'); // fornecedor 2
const F3 = completarCnpj('993333330001'); // fornecedor sem pedidos

function fabrica(extra = {}) {
  return {
    nome: 'Empresa Teste', cidade: 'Cidade', uf: 'SC', cnpj: FAB,
    comprador: { nome: 'Comprador', cargo: 'Compras', email: null, telefone: null },
    assinatura: '{comprador}', ...PADROES_FABRICA, ...extra,
  };
}

/** item de pedido: [itemSeq, codigoItem, codigoFornecedor, descricao, unidade, quantidade, preco, prazo, statusManual] */
function pedido(numero, cnpj, itens, dataPedido = '2026-11-01') {
  const its = itens.map(([itemSeq, codigoItem, codigoFornecedor, descricao, unidade, quantidade, precoUnitario, prazoEntrega, statusManual = null]) => ({
    numeroPedido: numero, itemSeq, codigoItem, codigoFornecedor, descricao,
    unidade: normalizarUnidade(unidade), unidadeOriginal: unidade, quantidade, precoUnitario,
    valorTotal: quantidade * precoUnitario, prazoEntrega, statusManual, observacao: null, linhaOrigem: 2,
  }));
  const ativos = its.filter((i) => i.statusManual !== 'cancelado');
  return {
    numero, chave: chavePedido(numero), dataPedido, fornecedorCnpj: cnpj, fornecedorNome: `Fornecedor ${cnpj.slice(0, 4)}`,
    itens: its, prazoEntrega: (ativos.length ? ativos : its).map((i) => i.prazoEntrega).sort()[0],
    cancelado: its.every((i) => i.statusManual === 'cancelado'),
    valorTotal: its.reduce((s, i) => s + i.valorTotal, 0), linhas: [2],
  };
}

function dados(pedidos, { recebimentos = [], fab = {} } = {}) {
  return {
    fabrica: fabrica(fab), pedidos,
    fornecedores: [
      { cnpj: F1, nome: 'Fornecedor Um', contatoNome: null, celular: null, whatsapp: null, email: null, observacao: null, linhaOrigem: 2 },
      { cnpj: F2, nome: 'Fornecedor Dois', contatoNome: null, celular: null, whatsapp: null, email: null, observacao: null, linhaOrigem: 3 },
    ],
    recebimentos, pasta: '/x', pastaXml: '/x/xml', slug: 'empresa-teste', avisos: [],
  };
}

/** NotaFiscal real, via lerNfe de um XML mínimo. itens: {cProd, xProd, uCom, qCom, vUnCom, xPed?, nItemPed?} */
function nota({ cnpj = F1, nNF = 100, serie = 1, dhEmi = '2026-11-20T10:00:00-03:00', dest = FAB, cNF = '12345678', xPedCab, itens }) {
  const ch = completarChaveNfe(`422611${cnpj}55${String(serie).padStart(3, '0')}${String(nNF).padStart(9, '0')}1${cNF}`);
  const t = (n, v) => (v == null ? '' : `<${n}>${v}</${n}>`);
  const dets = itens
    .map((it, i) => `<det nItem="${i + 1}"><prod>${t('cProd', it.cProd)}${t('cEAN', 'SEM GTIN')}${t('xProd', it.xProd)}${t('uCom', it.uCom ?? 'UN')}${t('qCom', it.qCom)}${t('vUnCom', it.vUnCom)}${t('vProd', (Number(it.qCom) * Number(it.vUnCom)).toFixed(2))}${t('xPed', it.xPed)}${t('nItemPed', it.nItemPed)}</prod></det>`)
    .join('');
  const xml =
    `<?xml version="1.0" encoding="UTF-8"?><nfeProc xmlns="http://www.portalfiscal.inf.br/nfe" versao="4.00"><NFe><infNFe versao="4.00" Id="NFe${ch}">` +
    `<ide><natOp>VENDA</natOp><mod>55</mod><serie>${serie}</serie><nNF>${nNF}</nNF><dhEmi>${dhEmi}</dhEmi><tpNF>1</tpNF><tpAmb>1</tpAmb></ide>` +
    `<emit><CNPJ>${cnpj}</CNPJ><xNome>EMITENTE ${cnpj.slice(0, 4)} LTDA</xNome></emit><dest><CNPJ>${dest}</CNPJ><xNome>EMPRESA TESTE</xNome></dest>` +
    `${dets}<total><ICMSTot><vProd>1.00</vProd><vNF>1.00</vNF></ICMSTot></total>${xPedCab ? `<compra><xPed>${xPedCab}</xPed></compra>` : ''}` +
    `</infNFe></NFe><protNFe versao="4.00"><infProt><cStat>100</cStat></infProt></protNFe></nfeProc>`;
  return lerNfe(xml, `nf-${nNF}-s${serie}-${cNF}.xml`).nota;
}

const tipos = (r) => r.divergencias.map((d) => d.tipo);
const doTipo = (r, t) => r.divergencias.filter((d) => d.tipo === t);

// Pedido-base: F1, 2 itens.
const PED = () =>
  pedido('PC-1', F1, [
    [1, 'INT-01', 'FOR-01', 'Parafuso sextavado 8 mm', 'un', 100, 2.5, '2026-11-25'],
    [2, 'INT-02', 'FOR-02', 'Arruela lisa 8 mm', 'un', 200, 0.1, '2026-11-25'],
  ]);
const ITEM1 = { cProd: 'FOR-01', xProd: 'PARAFUSO SEXTAVADO 8MM', qCom: '100', vUnCom: '2.50', xPed: 'PC-1', nItemPed: '1' };
const ITEM2 = { cProd: 'FOR-02', xProd: 'ARRUELA LISA 8MM', qCom: '200', vUnCom: '0.10', xPed: 'PC-1', nItemPed: '2' };

// ============================================================================
// 1. Gabarito do exemplo
// ============================================================================

describe('gabarito do exemplo (ARQUITETURA.md §8, --hoje 2026-11-29)', () => {
  const d = lerPastaFabrica(EXEMPLO);
  const { notas } = lerPastaNfe(d.pastaXml);
  const r = conferir(d, notas, { hoje: HOJE });

  test('10 divergências, na ordem e com os campos do gabarito', () => {
    const esperado = [
      ['D001', 'alta', 'Embalagens Caixa Forte (fictícia)', 'NOTA_DUPLICADA', 'PC-2026-104', null, '3301', null],
      ['D002', 'alta', 'Ferragens Modelo (fictícia)', 'RECEBIDO_MENOR', 'PC-2026-102', 1, '5530', 1],
      ['D003', 'alta', 'Ferragens Modelo (fictícia)', 'PRECO_ACIMA', 'PC-2026-102', 2, '5530', 2],
      ['D004', 'alta', 'Ferragens Modelo (fictícia)', 'ITEM_NAO_PEDIDO', 'PC-2026-102', null, '5530', 4],
      ['D005', 'alta', 'Ferragens Modelo (fictícia)', 'FORNECEDOR_DIFERENTE', 'PC-2026-106', null, '77', 1],
      ['D006', 'alta', 'Serraria Pinheiro Alto (fictícia)', 'PEDIDO_SEM_NOTA_VENCIDO', 'PC-2026-105', 1, null, null],
      ['D007', 'media', 'Embalagens Caixa Forte (fictícia)', 'QUANTIDADE_MENOR', 'PC-2026-104', 1, null, null],
      ['D008', 'media', 'Química Verniz Bom (fictícia)', 'QUANTIDADE_MENOR', 'PC-2026-103', 2, null, null],
      ['D009', 'info', 'Química Verniz Bom (fictícia)', 'VINCULO_PROVAVEL', 'PC-2026-103', 1, '880', 1],
      ['D010', 'info', 'Química Verniz Bom (fictícia)', 'VINCULO_PROVAVEL', 'PC-2026-103', 2, '880', 2],
    ];
    assert.deepEqual(
      r.divergencias.map((x) => [x.id, x.severidade, x.fornecedorNome, x.tipo, x.numeroPedido, x.itemSeq, x.numeroNota, x.nItemNota]),
      esperado,
    );
    for (const x of r.divergencias) assert.equal(x.severidade, SEVERIDADE_POR_TIPO[x.tipo]);
  });

  test('por severidade: alta 6, média 2, baixa 0, info 2; sem NOTA_SEM_PEDIDO/DESTINATARIO_DIFERENTE/UNIDADE_DIFERENTE', () => {
    const cont = (s) => r.divergencias.filter((x) => x.severidade === s).length;
    assert.deepEqual([cont('alta'), cont('media'), cont('baixa'), cont('info')], [6, 2, 0, 2]);
    for (const t of ['NOTA_SEM_PEDIDO', 'DESTINATARIO_DIFERENTE', 'UNIDADE_DIFERENTE']) assert.equal(doTipo(r, t).length, 0, t);
  });

  test('detalhes: duplicada aponta a cópia; preço com números e crédito; contagem física; filial', () => {
    const [dup, rec, preco, inp, forn, venc, qm104, qm103] = r.divergencias;
    assert.equal(dup.arquivo, 'reenvio-email/nf-3301-embalagens-caixa-forte.xml');
    assert.match(dup.mensagem, /do arquivo nf-3301-embalagens-caixa-forte\.xml/);
    assert.equal(dup.fornecedorCnpj, '99400004000124');

    assert.equal(rec.esperado, 2000);
    assert.equal(rec.encontrado, 1950);
    assert.equal(rec.diferencaPct, -2.5);
    assert.match(rec.mensagem, /2\.000 UN.*1\.950 UN.*faltam 50 UN.*almoxarifado.*crédito de R\$ 92,50/);

    assert.equal(preco.esperado, 14.9);
    assert.equal(preco.encontrado, 15.6);
    assert.ok(Math.abs(preco.diferencaPct - 4.697986577) < 1e-6);
    assert.match(preco.mensagem, /^NF 5530 \(Ferragens Modelo \(fictícia\)\): Corrediça telescópica 450 mm a R\$ 15,60; no pedido PC-2026-102 item 2 é R\$ 14,90 \(\+4,70%, tolerância 2%\)\./);
    assert.match(preco.mensagem, /[Cc]obrar crédito de R\$ 350,00 do fornecedor/);

    assert.equal(inp.codigoItem, 'PUX-ALC');
    assert.equal(inp.fornecedorCnpj, '99200002000191');

    assert.equal(forn.fornecedorCnpj, '99200002000191', 'fornecedor do PEDIDO, não do emitente');
    assert.match(forn.mensagem, /^NF 77 emitida por 99\.200\.002\/0002-72 \(.*\) cita o pedido PC-2026-106, que é de 99\.200\.002\/0001-91 \(Ferragens Modelo \(fictícia\)\)\. Confirme antes de lançar/);

    for (const agg of [venc, qm104, qm103]) {
      assert.equal(agg.chaveNfe, null);
      assert.equal(agg.numeroNota, null);
      assert.equal(agg.arquivo, null);
      assert.equal(agg.nItemNota, null);
    }
    assert.match(venc.mensagem, /venceu há 6 dias/);
    assert.deepEqual([qm104.esperado, qm104.encontrado, qm104.diferencaPct], [1000, 600, -40]);
    assert.match(qm104.mensagem, /600 de 1\.000 UN.*entrega parcial.*saldo de 400 UN/);
    assert.deepEqual([qm103.esperado, qm103.encontrado], [200, 180]);
  });

  test('situação das notas e itens vinculados', () => {
    assert.deepEqual(
      r.notas.map((n) => [n.arquivo, n.situacao, n.itensVinculados, n.itens, n.pedidos]),
      [
        ['nf-1201-serraria-pinheiro-alto.xml', 'ok', 2, 2, ['PC-2026-101']],
        ['nf-3301-embalagens-caixa-forte.xml', 'ok', 2, 2, ['PC-2026-104']],
        ['nf-5530-ferragens-modelo.xml', 'com_divergencia', 3, 4, ['PC-2026-102']],
        ['nf-77-ferragens-modelo-filial.xml', 'com_divergencia', 0, 1, []],
        ['nf-880-quimica-verniz-bom.xml', 'ok', 2, 2, ['PC-2026-103']],
        ['reenvio-email/nf-3301-embalagens-caixa-forte.xml', 'duplicada', 0, 2, []],
      ],
    );
  });

  test('nota que bate 100% (NF 1201 / PC-2026-101): nenhuma divergência; contagem pelo código interno', () => {
    assert.equal(r.divergencias.filter((x) => x.numeroPedido === 'PC-2026-101' || x.numeroNota === '1201').length, 0);
    const it1 = r.resultados.find((x) => x.numeroPedido === 'PC-2026-101' && x.itemSeq === 1);
    assert.equal(it1.entregas[0].quantidadeRecebida, 12, 'recebimentos.csv usa MP-0101 (código interno), não o cProd');
    assert.equal(it1.entregas[0].vinculo, 'pedido');
  });

  test('resultados: faturado/saldo por item, duplicada não soma, cancelado presente', () => {
    const m = Object.fromEntries(r.resultados.map((x) => [`${x.numeroPedido}/${x.itemSeq}`, [x.quantidadeFaturada, x.saldo]]));
    assert.deepEqual(m, {
      'PC-2026-101/1': [12, 0], 'PC-2026-101/2': [8, 0],
      'PC-2026-102/1': [2000, 0], 'PC-2026-102/2': [500, 0], 'PC-2026-102/3': [100, 0],
      'PC-2026-103/1': [400, 0], 'PC-2026-103/2': [180, 20],
      'PC-2026-104/1': [600, 400], 'PC-2026-104/2': [500, 0],
      'PC-2026-105/1': [0, 6], 'PC-2026-106/1': [0, 800], 'PC-2026-107/1': [0, 100], 'PC-2026-108/1': [0, 2000],
    });
    const v103 = r.resultados.filter((x) => x.numeroPedido === 'PC-2026-103');
    assert.ok(v103.every((x) => x.entregas[0].vinculo === 'provavel'));
    assert.equal(r.resultados.find((x) => x.numeroPedido === 'PC-2026-102' && x.itemSeq === 1).entregas[0].quantidadeRecebida, 1950);
  });

  test('pura: não altera dados nem notas', () => {
    const d2 = structuredClone(d);
    const n2 = structuredClone(notas);
    conferir(d2, n2, { hoje: HOJE });
    assert.deepEqual(d2, d);
    assert.deepEqual(n2, notas);
  });
});

// ============================================================================
// 2. Um caso por tipo
// ============================================================================

describe('conferir — cada tipo de divergência', () => {
  test('nota que bate 100% → zero divergências', () => {
    const r = conferir(dados([PED()]), [nota({ itens: [ITEM1, ITEM2] })], { hoje: '2026-11-21' });
    assert.deepEqual(r.divergencias, []);
    assert.equal(r.notas[0].situacao, 'ok');
  });

  test('NOTA_DUPLICADA: mesma chave e mesmo nº+série+CNPJ com chave diferente; a cópia não soma', () => {
    const a = nota({ itens: [ITEM1] });
    const copia = { ...nota({ itens: [ITEM1] }), arquivo: 'copia/a.xml' };
    const outraChave = nota({ itens: [ITEM1], cNF: '87654321' });
    assert.notEqual(outraChave.chave, a.chave);
    const r = conferir(dados([PED()]), [a, copia, outraChave], { hoje: '2026-11-21' });
    const dups = doTipo(r, 'NOTA_DUPLICADA');
    assert.equal(dups.length, 2);
    assert.match(dups.find((x) => x.arquivo === 'copia/a.xml').mensagem, /mesma chave de acesso/);
    assert.match(dups.find((x) => x.arquivo === outraChave.arquivo).mensagem, /chave de acesso diferente/);
    assert.equal(dups[0].numeroPedido, 'PC-1');
    assert.equal(r.resultados[0].quantidadeFaturada, 100, 'cópias não somam');
    assert.equal(doTipo(r, 'QUANTIDADE_MAIOR').length, 0);
    assert.deepEqual(r.notas.map((n) => n.situacao), ['ok', 'duplicada', 'duplicada']);
  });

  test('NOTA_SEM_PEDIDO: emitente sem pedido em aberto → 1 por nota, no lugar dos ITEM_NAO_PEDIDO', () => {
    const r = conferir(dados([PED()]), [nota({ cnpj: F3, itens: [{ cProd: 'Z1', xProd: 'Coisa', qCom: '1', vUnCom: '1' }, { cProd: 'Z2', xProd: 'Outra', qCom: '1', vUnCom: '1' }] })], { hoje: '2026-11-21' });
    assert.deepEqual(tipos(r), ['NOTA_SEM_PEDIDO']);
    assert.equal(r.divergencias[0].fornecedorCnpj, F3);
    assert.equal(r.divergencias[0].fornecedorNome, `EMITENTE ${F3.slice(0, 4)} LTDA`);
  });

  test('FORNECEDOR_DIFERENTE: filial fatura pedido da matriz; item não vinculado e sem ITEM_NAO_PEDIDO/NOTA_SEM_PEDIDO', () => {
    const r = conferir(dados([PED()]), [nota({ cnpj: F1_FILIAL, itens: [ITEM1] })], { hoje: '2026-11-21' });
    assert.deepEqual(tipos(r), ['FORNECEDOR_DIFERENTE']);
    const x = r.divergencias[0];
    assert.equal(x.numeroPedido, 'PC-1');
    assert.equal(x.fornecedorCnpj, F1);
    assert.equal(x.fornecedorNome, 'Fornecedor Um');
    assert.equal(r.resultados[0].quantidadeFaturada, 0);
  });

  test('PEDIDO_CANCELADO: nota para item cancelado entra nas entregas e é sinalizada', () => {
    const p = pedido('PC-9', F1, [[1, 'I', 'C9', 'Item cancelado', 'un', 10, 1, '2026-11-10', 'cancelado']]);
    const r = conferir(dados([p]), [nota({ itens: [{ cProd: 'C9', xProd: 'Item cancelado', qCom: '10', vUnCom: '1', xPed: 'PC-9', nItemPed: '1' }] })], { hoje: HOJE });
    assert.deepEqual(tipos(r), ['PEDIDO_CANCELADO']);
    assert.equal(r.resultados[0].entregas.length, 1);
    assert.equal(doTipo(r, 'PEDIDO_SEM_NOTA_VENCIDO').length, 0);
  });

  test('ITEM_NAO_PEDIDO: com xPed (item fora do pedido) e sem xPed (nada parecido)', () => {
    const r = conferir(
      dados([PED()]),
      [nota({ itens: [ITEM1, ITEM2, { cProd: 'X9', xProd: 'Puxador cromado', qCom: '5', vUnCom: '3', xPed: 'PC-1' }, { cProd: 'Y9', xProd: 'Cola branca', qCom: '1', vUnCom: '3' }] })],
      { hoje: '2026-11-21' },
    );
    const inp = doTipo(r, 'ITEM_NAO_PEDIDO');
    assert.deepEqual(inp.map((x) => [x.nItemNota, x.numeroPedido, x.codigoItem]), [[3, 'PC-1', 'X9'], [4, null, 'Y9']]);
    assert.match(inp[0].mensagem, /não está no pedido PC-1/);
    assert.equal(tipos(r).length, 2);
  });

  test('PRECO_ACIMA: limite exato da tolerância não dispara; 1 centavo acima dispara; crédito em centavos', () => {
    // 2,50 × 1,02 = 2,55 → 2,55 ok; 2,56 dispara
    const limite = conferir(dados([PED()]), [nota({ itens: [{ ...ITEM1, vUnCom: '2.55' }, ITEM2] })], { hoje: '2026-11-21' });
    assert.deepEqual(tipos(limite), []);
    const acima = conferir(dados([PED()]), [nota({ itens: [{ ...ITEM1, vUnCom: '2.56' }, ITEM2] })], { hoje: '2026-11-21' });
    assert.deepEqual(tipos(acima), ['PRECO_ACIMA']);
    const x = acima.divergencias[0];
    assert.equal(x.esperado, 2.5);
    assert.equal(x.encontrado, 2.56);
    assert.match(x.mensagem, /\+2,40%, tolerância 2%/);
    assert.match(x.mensagem, /crédito de R\$ 6,00 do fornecedor/); // 100 × 0,06
    // tolerância configurável
    const tol5 = conferir(dados([PED()], { fab: { toleranciaPrecoPct: 5 } }), [nota({ itens: [{ ...ITEM1, vUnCom: '2.60' }, ITEM2] })], { hoje: '2026-11-21' });
    assert.deepEqual(tipos(tol5), []);
    // preço abaixo nunca é divergência
    assert.deepEqual(tipos(conferir(dados([PED()]), [nota({ itens: [{ ...ITEM1, vUnCom: '2.00' }, ITEM2] })], { hoje: '2026-11-21' })), []);
  });

  test('QUANTIDADE_MAIOR e QUANTIDADE_MENOR (agregados; tolerância de quantidade)', () => {
    const maior = conferir(dados([PED()]), [nota({ itens: [{ ...ITEM1, qCom: '120' }, ITEM2] })], { hoje: '2026-11-21' });
    assert.deepEqual(tipos(maior), ['QUANTIDADE_MAIOR']);
    assert.deepEqual([maior.divergencias[0].esperado, maior.divergencias[0].encontrado, maior.divergencias[0].diferencaPct], [100, 120, 20]);
    assert.equal(maior.divergencias[0].chaveNfe, null);
    assert.match(maior.divergencias[0].mensagem, /20 UN a mais.*crédito de R\$ 50,00/);

    const menor = conferir(dados([PED()]), [nota({ itens: [{ ...ITEM1, qCom: '60' }, ITEM2] })], { hoje: '2026-11-21' });
    assert.deepEqual(tipos(menor), ['QUANTIDADE_MENOR']);
    assert.match(menor.divergencias[0].mensagem, /60 de 100 UN.*entrega parcial.*saldo de 40 UN/);
    assert.equal(menor.resultados[0].saldo, 40);

    const tol = conferir(dados([PED()], { fab: { toleranciaQuantidadePct: 10 } }), [nota({ itens: [{ ...ITEM1, qCom: '109' }, { ...ITEM2, qCom: '181' }] })], { hoje: '2026-11-21' });
    assert.deepEqual(tipos(tol), [], 'dentro de ±10% não acusa');
  });

  test('entrega parcial em várias notas soma (e cópia não soma)', () => {
    const n1 = nota({ nNF: 101, dhEmi: '2026-11-22T10:00:00-03:00', itens: [{ ...ITEM1, qCom: '40' }] });
    const n2 = nota({ nNF: 100, dhEmi: '2026-11-20T10:00:00-03:00', itens: [{ ...ITEM1, qCom: '60' }, ITEM2] });
    const r = conferir(dados([PED()]), [n1, n2], { hoje: '2026-11-23' });
    assert.deepEqual(tipos(r), []);
    assert.equal(r.resultados[0].quantidadeFaturada, 100);
    assert.deepEqual(r.resultados[0].entregas.map((e) => e.numeroNota), ['100', '101'], 'entregas por data de emissão');
    const parcial = conferir(dados([PED()]), [n1], { hoje: '2026-11-23' });
    const qm = doTipo(parcial, 'QUANTIDADE_MENOR')[0];
    assert.match(qm.mensagem, /NF 101/);
  });

  test('PEDIDO_NAO_ENCONTRADO: 1 por nota+número; item ainda tenta vínculo provável', () => {
    const r = conferir(dados([PED()]), [nota({ itens: [{ ...ITEM1, xPed: 'PC-999', nItemPed: null }, { ...ITEM2, xPed: 'PC-999', nItemPed: null }] })], { hoje: '2026-11-21' });
    assert.deepEqual(tipos(r).sort(), ['PEDIDO_NAO_ENCONTRADO', 'VINCULO_PROVAVEL', 'VINCULO_PROVAVEL']);
    assert.match(doTipo(r, 'PEDIDO_NAO_ENCONTRADO')[0].mensagem, /"PC-999"/);
    assert.equal(r.resultados[0].quantidadeFaturada, 100);
  });

  test('DESTINATARIO_DIFERENTE: só com fabrica.cnpj preenchido', () => {
    const outro = completarCnpj('998888880001');
    const r = conferir(dados([PED()]), [nota({ dest: outro, itens: [ITEM1, ITEM2] })], { hoje: '2026-11-21' });
    assert.deepEqual(tipos(r), ['DESTINATARIO_DIFERENTE']);
    assert.equal(r.notas[0].situacao, 'com_divergencia');
    const semCnpj = conferir(dados([PED()], { fab: { cnpj: null } }), [nota({ dest: outro, itens: [ITEM1, ITEM2] })], { hoje: '2026-11-21' });
    assert.deepEqual(tipos(semCnpj), []);
  });

  test('RECEBIDO_MENOR, RECEBIDO_MAIOR (soma de várias contagens) e RECEBIMENTO_SEM_NOTA', () => {
    const n = nota({ itens: [ITEM1, ITEM2] });
    const rec = (o) => ({ chaveNfe: null, numeroNf: null, fornecedorCnpj: null, codigoItem: '', quantidadeRecebida: 0, dataRecebimento: '2026-11-21', observacao: null, linhaOrigem: 2, ...o });
    const r = conferir(
      dados([PED()], {
        recebimentos: [
          rec({ chaveNfe: n.chave, codigoItem: 'FOR-01', quantidadeRecebida: 90, linhaOrigem: 2 }), // cProd
          rec({ numeroNf: '100', fornecedorCnpj: F1, codigoItem: 'INT-02', quantidadeRecebida: 150, linhaOrigem: 3 }), // código interno
          rec({ numeroNf: '100', fornecedorCnpj: F1, codigoItem: 'INT-02', quantidadeRecebida: 60, linhaOrigem: 4 }),
          rec({ numeroNf: '999', fornecedorCnpj: F1, codigoItem: 'FOR-01', quantidadeRecebida: 5, linhaOrigem: 5 }),
          rec({ chaveNfe: n.chave, codigoItem: 'NADA', quantidadeRecebida: 5, linhaOrigem: 6 }),
        ],
      }),
      [n],
      { hoje: '2026-11-21' },
    );
    const menor = doTipo(r, 'RECEBIDO_MENOR')[0];
    assert.deepEqual([menor.esperado, menor.encontrado, menor.diferencaPct, menor.itemSeq], [100, 90, -10, 1]);
    assert.match(menor.mensagem, /faltam 10 UN.*almoxarifado.*crédito de R\$ 25,00/);
    const maior = doTipo(r, 'RECEBIDO_MAIOR')[0];
    assert.deepEqual([maior.esperado, maior.encontrado, maior.itemSeq], [200, 210, 2]);
    assert.match(maior.mensagem, /linhas 3 e 4/);
    const sem = doTipo(r, 'RECEBIMENTO_SEM_NOTA');
    assert.equal(sem.length, 2);
    assert.match(sem[0].mensagem + sem[1].mensagem, /linha 5/);
    assert.match(sem[0].mensagem + sem[1].mensagem, /linha 6/);
    assert.equal(r.resultados[0].entregas[0].quantidadeRecebida, 90);
    assert.equal(r.resultados[1].entregas[0].quantidadeRecebida, 210);
  });

  test('UNIDADE_DIFERENTE (CX × UN) e sinônimos não disparam (LT = L, Unid. = UN)', () => {
    const r = conferir(dados([PED()]), [nota({ itens: [{ ...ITEM1, uCom: 'CX' }, { ...ITEM2, uCom: 'Unid.' }] })], { hoje: '2026-11-21' });
    assert.deepEqual(tipos(r), ['UNIDADE_DIFERENTE']);
    assert.match(r.divergencias[0].mensagem, /veio em CX.*está em un.*almoxarifado/);
  });

  test('PEDIDO_SEM_NOTA_VENCIDO: só prazo < hoje, sem nada faturado, não cancelado e não entregue manualmente', () => {
    const p = pedido('PC-7', F2, [
      [1, 'A', null, 'Item vencido', 'un', 5, 1, '2026-11-28'],
      [2, 'B', null, 'Vence hoje', 'un', 5, 1, '2026-11-29'],
      [3, 'C', null, 'Entregue na mão', 'un', 5, 1, '2026-11-01', 'entregue'],
      [4, 'D', null, 'Cancelado', 'un', 5, 1, '2026-11-01', 'cancelado'],
    ]);
    const r = conferir(dados([p]), [], { hoje: HOJE });
    assert.deepEqual(r.divergencias.map((x) => [x.tipo, x.itemSeq]), [['PEDIDO_SEM_NOTA_VENCIDO', 1]]);
    assert.match(r.divergencias[0].mensagem, /venceu há 1 dia e/);
    assert.equal(r.divergencias[0].fornecedorNome, 'Fornecedor Dois');
  });

  test('VINCULO_PROVAVEL: por código do fornecedor, por código interno, por descrição igual e por descrição parecida', () => {
    const p = pedido('PC-5', F2, [
      [1, 'INT-A', 'FA', 'Cola PVA extra 1 kg', 'kg', 10, 5, '2026-12-10'],
      [2, 'INT-B', null, 'Lixa grão 120', 'un', 10, 1, '2026-12-10'],
      [3, 'INT-C', null, 'Verniz PU fosco', 'L', 10, 30, '2026-12-10'],
      [4, 'INT-D', null, 'Selador nitrocelulose incolor 3,6 L', 'L', 10, 30, '2026-12-10'],
    ]);
    const n = nota({
      cnpj: F2,
      itens: [
        { cProd: 'fa', xProd: 'QUALQUER', uCom: 'KG', qCom: '10', vUnCom: '5' },
        { cProd: 'int-b', xProd: 'LIXA', qCom: '10', vUnCom: '1' },
        { cProd: 'V-1', xProd: 'VERNIZ PÚ FOSCO', uCom: 'LT', qCom: '10', vUnCom: '30' },
        { cProd: 'S-1', xProd: 'SELADOR NITROCELULOSE 3,6 L', uCom: 'L', qCom: '10', vUnCom: '30' },
      ],
    });
    const r = conferir(dados([p]), [n], { hoje: '2026-11-21' });
    assert.deepEqual(r.divergencias.map((x) => [x.tipo, x.nItemNota, x.itemSeq, x.severidade]), [
      ['VINCULO_PROVAVEL', 1, 1, 'info'], ['VINCULO_PROVAVEL', 2, 2, 'info'], ['VINCULO_PROVAVEL', 3, 3, 'info'], ['VINCULO_PROVAVEL', 4, 4, 'info'],
    ]);
    assert.match(r.divergencias[3].mensagem, /descrição parecida/);
    assert.ok(r.resultados.every((x) => x.entregas[0].vinculo === 'provavel'));
    assert.equal(r.notas[0].situacao, 'ok', 'só info não deixa a nota com divergência');
  });

  test('vínculo provável com vários candidatos: prefere quem tem saldo, depois menor prazo', () => {
    const pa = pedido('PC-A', F2, [[1, 'X', 'COD', 'Item', 'un', 10, 1, '2026-12-20']]);
    const pb = pedido('PC-B', F2, [[1, 'X', 'COD', 'Item', 'un', 10, 1, '2026-12-05']]);
    const n1 = nota({ cnpj: F2, nNF: 1, itens: [{ cProd: 'COD', xProd: 'Item', qCom: '10', vUnCom: '1' }] });
    const n2 = nota({ cnpj: F2, nNF: 2, itens: [{ cProd: 'COD', xProd: 'Item', qCom: '10', vUnCom: '1' }] });
    const r = conferir(dados([pa, pb]), [n1, n2], { hoje: '2026-11-21' });
    assert.deepEqual(r.resultados.map((x) => [x.numeroPedido, x.entregas.map((e) => e.numeroNota)]), [['PC-A', ['2']], ['PC-B', ['1']]]);
  });

  test('similaridade de descrição: acento/caixa não importam; medida diferente nunca casa', () => {
    assert.equal(similaridadeDescricao('Corrediça telescópica 450 mm', 'CORREDICA TELESCOPICA 450 MM'), 1);
    assert.equal(similaridadeDescricao('Corrediça telescópica 450 mm', 'Corrediça telescópica 350 mm'), 0);
    assert.ok(similaridadeDescricao('Selador nitrocelulose incolor 3,6 L', 'SELADOR NITROCELULOSE 3,6 L') >= 0.75);
    assert.ok(similaridadeDescricao('Verniz PU fosco', 'Seladora nitrocelulose') < 0.75);
    // item sem nada parecido continua ITEM_NAO_PEDIDO
    const p = pedido('PC-5', F2, [[1, 'I', null, 'Corrediça telescópica 450 mm', 'par', 10, 5, '2026-12-10']]);
    const r = conferir(dados([p]), [nota({ cnpj: F2, itens: [{ cProd: 'K', xProd: 'Corrediça telescópica 350 mm', uCom: 'PAR', qCom: '10', vUnCom: '5' }] })], { hoje: '2026-11-21' });
    assert.deepEqual(tipos(r), ['ITEM_NAO_PEDIDO']);
  });

  test('nItemPed errado: item apontado não bate (código nem descrição) mas outro do pedido bate → vínculo provável com aviso, sem cascata', () => {
    // corrediça (FOR-02/arruela no PED) — aqui: item 2 da nota aponta nItemPed=1 por engano
    const r = conferir(dados([PED()]), [nota({ itens: [{ ...ITEM1 }, { ...ITEM2, nItemPed: '1' }] })], { hoje: '2026-11-21' });
    assert.deepEqual(tipos(r), ['VINCULO_PROVAVEL']);
    const v = r.divergencias[0];
    assert.deepEqual([v.nItemNota, v.itemSeq, v.numeroPedido], [2, 2, 'PC-1']);
    assert.match(v.mensagem, /nItemPed=1\) parece errado/);
    assert.deepEqual(r.resultados.map((x) => [x.quantidadeFaturada, x.entregas[0].vinculo]), [[100, 'pedido'], [200, 'provavel']]);
  });

  test('nItemPed sem conferência possível (nenhum outro item bate) continua valendo o nItemPed', () => {
    const r = conferir(dados([PED()]), [nota({ itens: [{ ...ITEM1, cProd: 'OUTRO', xProd: 'Nome diferente' }, ITEM2] })], { hoje: '2026-11-21' });
    assert.deepEqual(tipos(r), []);
    assert.equal(r.resultados[0].entregas[0].vinculo, 'pedido');
  });

  test('xPed sem hífen / com zeros casa com o pedido da planilha (chavePedido)', () => {
    const r = conferir(dados([PED()]), [nota({ xPedCab: 'pc 1', itens: [{ ...ITEM1, xPed: null }, { ...ITEM2, xPed: null }] })], { hoje: '2026-11-21' });
    assert.deepEqual(tipos(r), []);
    assert.equal(r.resultados[0].entregas[0].vinculo, 'pedido');
  });
});

// ============================================================================
// 3. Ordenação, numeração e arredondamento
// ============================================================================

describe('ordenação e números', () => {
  test('ordem: severidade → fornecedor → pedido → nota → nItem → tipo; ids D001.. depois de ordenar', () => {
    const p1 = pedido('PC-2', F1, [[1, 'A', 'FA', 'Item A', 'un', 10, 1, '2026-11-10']]);
    const p2 = pedido('PC-10', F1, [[1, 'B', 'FB', 'Item B', 'un', 10, 1, '2026-11-10']]);
    const p3 = pedido('PC-3', F2, [[1, 'C', 'FC', 'Item C', 'un', 10, 1, '2026-11-10']]);
    const r = conferir(dados([p3, p2, p1]), [], { hoje: HOJE });
    assert.deepEqual(r.divergencias.map((x) => [x.id, x.fornecedorNome, x.numeroPedido]), [
      ['D001', 'Fornecedor Dois', 'PC-3'],
      ['D002', 'Fornecedor Um', 'PC-2'],
      ['D003', 'Fornecedor Um', 'PC-10'],
    ]);
  });

  test('resultados: 1 por item de pedido, na ordem de dados.pedidos', () => {
    const r = conferir(dados([PED()]), [], { hoje: '2026-11-01' });
    assert.deepEqual(r.resultados.map((x) => [x.numeroPedido, x.itemSeq, x.quantidadeFaturada, x.saldo, x.entregas.length]), [
      ['PC-1', 1, 0, 100, 0], ['PC-1', 2, 0, 200, 0],
    ]);
  });

  test('hoje inválido → erro claro', () => {
    assert.throws(() => conferir(dados([PED()]), [], {}), /hoje/);
  });

  test('arredondamento em centavos sem erro de ponto flutuante', () => {
    assert.equal(0.1 + 0.2 === 0.3, false); // o problema existe...
    assert.equal(centavos(0.1 + 0.2), 0.3); // ...e é resolvido
    assert.equal(centavos(1.005), 1.01);
    assert.equal(centavos(2.675), 2.68);
    assert.equal(centavos((15.6 - 14.9) * 500), 350);
    assert.equal(centavos(-1.005), -1.01);
    assert.equal(centavos(-0.001), 0);
    assert.equal(arredondar(1.23456789, 4), 1.2346);
    assert.equal(reais(15770), 'R$ 15.770,00');
    assert.equal(reais(0.1 + 0.2), 'R$ 0,30');
    assert.equal(pct(4.697986577), '+4,70%');
    assert.equal(pct(-40), '-40,00%');
  });

  test('quantidades: soma de decimais não gera divergência falsa; formato BR', () => {
    assert.equal(qtd(0.1 + 0.2), 0.3);
    assert.equal(numeroBr(1000), '1.000');
    assert.equal(numeroBr(2.5), '2,5');
    assert.equal(numeroBr(0.33333), '0,3333');
    const p = pedido('PC-Q', F1, [[1, 'Q', 'Q1', 'Granel', 'kg', 0.3, 10, '2026-12-10']]);
    const n1 = nota({ nNF: 1, itens: [{ cProd: 'Q1', xProd: 'Granel', uCom: 'KG', qCom: '0.1', vUnCom: '10', xPed: 'PC-Q', nItemPed: '1' }] });
    const n2 = nota({ nNF: 2, itens: [{ cProd: 'Q1', xProd: 'Granel', uCom: 'KG', qCom: '0.2', vUnCom: '10', xPed: 'PC-Q', nItemPed: '1' }] });
    const r = conferir(dados([p]), [n1, n2], { hoje: '2026-11-21' });
    assert.deepEqual(tipos(r), []);
    assert.equal(r.resultados[0].quantidadeFaturada, 0.3);
    assert.equal(r.resultados[0].saldo, 0);
  });

  test('preço com muitas casas decimais (vUnCom até 10 casas) no limite da tolerância', () => {
    const p = pedido('PC-P', F1, [[1, 'P', 'P1', 'Peça', 'un', 1000, 0.3333, '2026-12-10']]);
    const mk = (v) => nota({ itens: [{ cProd: 'P1', xProd: 'Peça', qCom: '1000', vUnCom: v, xPed: 'PC-P', nItemPed: '1' }] });
    // limite = 0,3333 × 1,02 + 0,005 = 0,344966
    assert.deepEqual(tipos(conferir(dados([p]), [mk('0.3449660000')], { hoje: '2026-11-21' })), []);
    const r = conferir(dados([p]), [mk('0.3450000000')], { hoje: '2026-11-21' });
    assert.deepEqual(tipos(r), ['PRECO_ACIMA']);
    assert.match(r.divergencias[0].mensagem, /crédito de R\$ 11,70/); // (0,345 − 0,3333) × 1000 = 11,70
  });
});
