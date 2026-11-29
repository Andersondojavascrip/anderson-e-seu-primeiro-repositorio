// Testes do módulo painel (painel.html, divergencias.csv, cobrancas.csv, mensagens.md).
// Rodar: npm test   (node:test, sem rede)
//
// Os objetos `conferencia` e `cobranca` são montados À MÃO a partir dos tipos de
// src/contratos.js (espelhando o gabarito de ARQUITETURA.md §8), para não depender
// dos módulos conferencia/cobranca, que são feitos em paralelo.

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { gerarSaidas, montarPainelHtml, calcularNumeros, csvDivergencias, csvCobrancas, markdownMensagens } from '../src/painel/index.js';
import { cercaPara } from '../src/painel/textos.js';
import { valorDaDivergencia, ordenarPorSeveridade, ACAO_SUGERIDA, textoDias } from '../src/painel/formatos.js';
import { ARQUIVOS_SAIDA, TIPOS_DIVERGENCIA, SEVERIDADE_POR_TIPO } from '../src/contratos.js';

const HOJE = '2026-11-29';
const GERADO = new Date(2026, 10, 29, 8, 30);

// ---------------------------------------------------------------------------
// Fixtures (fictícias) no formato do contrato
// ---------------------------------------------------------------------------

const CNPJ = {
  serraria: '99100001000175',
  ferragens: '99200002000191',
  ferragensFilial: '99200002000272',
  quimica: '99300003000108',
  embalagens: '99400004000124',
};
const CHAVE = {
  n1201: '42261199100001000175550010000012011000000010',
  n5530: '42261199200002000191550010000055301100000020',
  n880: '42261199300003000108550010000008801000000030',
  n3301: '42261199400004000124550010000033011000000040',
  n77: '42261199200002000272550020000000771000000050',
};

function itemPedido(numero, itemSeq, codigoItem, descricao, unidade, quantidade, precoUnitario, prazoEntrega, statusManual = null) {
  return {
    numeroPedido: numero, itemSeq, codigoItem, codigoFornecedor: null, descricao, unidade, unidadeOriginal: unidade,
    quantidade, precoUnitario, valorTotal: quantidade * precoUnitario, prazoEntrega, statusManual, observacao: null, linhaOrigem: 2,
  };
}
function pedido(numero, dataPedido, cnpj, nome, itens) {
  return {
    numero, chave: numero.replace(/-/g, ''), dataPedido, fornecedorCnpj: cnpj, fornecedorNome: nome, itens,
    prazoEntrega: itens[0].prazoEntrega, cancelado: itens.every((i) => i.statusManual === 'cancelado'),
    valorTotal: itens.reduce((s, i) => s + i.valorTotal, 0), linhas: [2],
  };
}

function montarDados() {
  return {
    fabrica: {
      nome: 'Fábrica Exemplo Móveis', cidade: 'São Bento do Sul', uf: 'SC', cnpj: '99000000000159',
      comprador: { nome: 'Marta Exemplo', cargo: 'Compradora', email: null, telefone: null },
      assinatura: '{comprador}', toleranciaPrecoPct: 2, toleranciaQuantidadePct: 0, diasVenceEmBreve: 3, saudacao: 'Olá, {contato}, tudo bem?',
    },
    pedidos: [
      pedido('PC-2026-101', '2026-11-03', CNPJ.serraria, 'Serraria Pinheiro Alto (fictícia)', [
        itemPedido('PC-2026-101', 1, 'MP-0101', 'Pinus serrado seco', 'M3', 12, 1450, '2026-11-20'),
      ]),
      pedido('PC-2026-102', '2026-11-05', CNPJ.ferragens, 'Ferragens Modelo (fictícia)', [
        itemPedido('PC-2026-102', 1, 'FE-0035', 'Dobradiça caneca 35 mm', 'UN', 2000, 1.85, '2026-11-25'),
        itemPedido('PC-2026-102', 2, 'FE-0450', 'Corrediça telescópica 450 mm', 'PAR', 500, 14.9, '2026-11-25'),
      ]),
      pedido('PC-2026-103', '2026-11-10', CNPJ.quimica, 'Química Verniz Bom (fictícia)', [
        itemPedido('PC-2026-103', 1, 'QU-0020', 'Cola PVA', 'KG', 400, 9.8, '2026-11-24'),
        itemPedido('PC-2026-103', 2, 'QU-0031', 'Verniz PU fosco', 'L', 200, 38.5, '2026-11-24'),
      ]),
      pedido('PC-2026-104', '2026-11-12', CNPJ.embalagens, 'Embalagens Caixa Forte (fictícia)', [
        itemPedido('PC-2026-104', 1, 'EM-1206', 'Caixa onda dupla', 'UN', 1000, 6.4, '2026-12-10'),
        itemPedido('PC-2026-104', 2, 'EM-0604', 'Caixa onda simples', 'UN', 500, 4.1, '2026-12-10'),
      ]),
      pedido('PC-2026-105', '2026-11-10', CNPJ.serraria, 'Serraria Pinheiro Alto (fictícia)', [
        itemPedido('PC-2026-105', 1, 'MP-0110', 'Tábua de pinus aparelhada', 'M3', 6, 1650, '2026-11-23'),
      ]),
      pedido('PC-2026-106', '2026-11-18', CNPJ.ferragens, 'Ferragens Modelo (fictícia)', [
        itemPedido('PC-2026-106', 1, 'FE-0128', 'Puxador alumínio 128 mm', 'UN', 800, 7.2, '2026-12-01'),
      ]),
    ],
    fornecedores: [
      { cnpj: CNPJ.serraria, nome: 'Serraria Pinheiro Alto (fictícia)', contatoNome: 'Seu Arno', celular: '(47) 90000-0001', whatsapp: '5547900000001', email: 'vendas@serraria.example', observacao: null, linhaOrigem: 2 },
      { cnpj: CNPJ.ferragens, nome: 'Ferragens Modelo (fictícia)', contatoNome: 'Juliana', celular: '(47) 90000-0002', whatsapp: '5547900000002', email: 'comercial@ferragens.example', observacao: null, linhaOrigem: 3 },
      { cnpj: CNPJ.quimica, nome: 'Química Verniz Bom (fictícia)', contatoNome: 'Roberto', celular: '(47) 90000-0003', whatsapp: '5547900000003', email: null, observacao: null, linhaOrigem: 4 },
      { cnpj: CNPJ.embalagens, nome: 'Embalagens Caixa Forte (fictícia)', contatoNome: 'Patrícia', celular: null, whatsapp: null, email: 'pedidos@caixa.example', observacao: null, linhaOrigem: 5 },
    ],
    recebimentos: [],
    pasta: '/tmp/fabrica',
    pastaXml: '/tmp/fabrica/xml',
    slug: 'fabrica-exemplo-moveis',
    avisos: [],
  };
}

function div(id, tipo, campos) {
  return {
    id, tipo, severidade: SEVERIDADE_POR_TIPO[tipo], mensagem: `Mensagem de ${tipo}`,
    fornecedorCnpj: null, fornecedorNome: null, numeroPedido: null, itemSeq: null, chaveNfe: null, numeroNota: null,
    arquivo: null, nItemNota: null, codigoItem: null, descricao: null, esperado: null, encontrado: null, diferencaPct: null,
    ...campos,
  };
}

function montarConferencia() {
  const fer = { fornecedorCnpj: CNPJ.ferragens, fornecedorNome: 'Ferragens Modelo (fictícia)' };
  const emb = { fornecedorCnpj: CNPJ.embalagens, fornecedorNome: 'Embalagens Caixa Forte (fictícia)' };
  const qui = { fornecedorCnpj: CNPJ.quimica, fornecedorNome: 'Química Verniz Bom (fictícia)' };
  const ser = { fornecedorCnpj: CNPJ.serraria, fornecedorNome: 'Serraria Pinheiro Alto (fictícia)' };
  const nf5530 = { chaveNfe: CHAVE.n5530, numeroNota: '5530', arquivo: 'nf-5530-ferragens-modelo.xml' };
  const divergencias = [
    div('D001', 'NOTA_DUPLICADA', { ...emb, numeroPedido: 'PC-2026-104', chaveNfe: CHAVE.n3301, numeroNota: '3301', arquivo: 'reenvio-email/nf-3301-embalagens-caixa-forte.xml' }),
    div('D002', 'RECEBIDO_MENOR', { ...fer, ...nf5530, numeroPedido: 'PC-2026-102', itemSeq: 1, nItemNota: 1, codigoItem: 'FE-0035', esperado: 2000, encontrado: 1950, diferencaPct: -2.5 }),
    div('D003', 'PRECO_ACIMA', { ...fer, ...nf5530, numeroPedido: 'PC-2026-102', itemSeq: 2, nItemNota: 2, codigoItem: 'FE-0450', esperado: 14.9, encontrado: 15.6, diferencaPct: ((15.6 - 14.9) / 14.9) * 100, mensagem: 'NF 5530 (Ferragens Modelo): Corrediça 450 mm a R$ 15,60; pedido PC-2026-102 item 2 é R$ 14,90 (+4,70%, tolerância 2%).' }),
    div('D004', 'ITEM_NAO_PEDIDO', { ...fer, ...nf5530, numeroPedido: 'PC-2026-102', nItemNota: 4, codigoItem: 'PUX-ALCA', descricao: 'Puxador alça' }),
    div('D005', 'FORNECEDOR_DIFERENTE', { ...fer, numeroPedido: 'PC-2026-106', chaveNfe: CHAVE.n77, numeroNota: '77', arquivo: 'nf-77-ferragens-modelo-filial.xml', nItemNota: 1 }),
    div('D006', 'PEDIDO_SEM_NOTA_VENCIDO', { ...ser, numeroPedido: 'PC-2026-105', itemSeq: 1, codigoItem: 'MP-0110' }),
    div('D007', 'QUANTIDADE_MENOR', { ...emb, numeroPedido: 'PC-2026-104', itemSeq: 1, esperado: 1000, encontrado: 600, diferencaPct: -40 }),
    div('D008', 'QUANTIDADE_MENOR', { ...qui, numeroPedido: 'PC-2026-103', itemSeq: 2, esperado: 200, encontrado: 180, diferencaPct: -10 }),
    div('D009', 'VINCULO_PROVAVEL', { ...qui, numeroPedido: 'PC-2026-103', itemSeq: 1, chaveNfe: CHAVE.n880, numeroNota: '880', arquivo: 'nf-880-quimica-verniz-bom.xml', nItemNota: 1 }),
    div('D010', 'VINCULO_PROVAVEL', { ...qui, numeroPedido: 'PC-2026-103', itemSeq: 2, chaveNfe: CHAVE.n880, numeroNota: '880', arquivo: 'nf-880-quimica-verniz-bom.xml', nItemNota: 2 }),
  ];
  const entrega = (chaveNfe, numeroNota, nItem, quantidade, valorUnitario, vinculo = 'pedido', quantidadeRecebida = null) => ({
    chaveNfe, numeroNota, dataEmissao: '2026-11-18', nItem, quantidade, valorUnitario, vinculo, quantidadeRecebida,
  });
  const res = (numeroPedido, itemSeq, fornecedorCnpj, descricao, unidade, quantidadePedida, precoPedido, prazoEntrega, entregas) => {
    const quantidadeFaturada = entregas.reduce((s, x) => s + x.quantidade, 0);
    return {
      numeroPedido, chavePedido: numeroPedido.replace(/-/g, ''), itemSeq, fornecedorCnpj, codigoItem: `C${itemSeq}`, descricao, unidade,
      quantidadePedida, precoPedido, prazoEntrega, statusManual: null, quantidadeFaturada,
      saldo: Math.max(0, quantidadePedida - quantidadeFaturada), entregas,
    };
  };
  const resultados = [
    res('PC-2026-101', 1, CNPJ.serraria, 'Pinus serrado seco', 'M3', 12, 1450, '2026-11-20', [entrega(CHAVE.n1201, '1201', 1, 12, 1450, 'pedido', 12)]),
    res('PC-2026-102', 1, CNPJ.ferragens, 'Dobradiça caneca 35 mm', 'UN', 2000, 1.85, '2026-11-25', [entrega(CHAVE.n5530, '5530', 1, 2000, 1.85, 'pedido', 1950)]),
    res('PC-2026-102', 2, CNPJ.ferragens, 'Corrediça telescópica 450 mm', 'PAR', 500, 14.9, '2026-11-25', [entrega(CHAVE.n5530, '5530', 2, 500, 15.6)]),
    res('PC-2026-103', 1, CNPJ.quimica, 'Cola PVA', 'KG', 400, 9.8, '2026-11-24', [entrega(CHAVE.n880, '880', 1, 400, 9.8, 'provavel')]),
    res('PC-2026-103', 2, CNPJ.quimica, 'Verniz PU fosco', 'L', 200, 38.5, '2026-11-24', [entrega(CHAVE.n880, '880', 2, 180, 38.5, 'provavel')]),
    res('PC-2026-104', 1, CNPJ.embalagens, 'Caixa onda dupla', 'UN', 1000, 6.4, '2026-12-10', [entrega(CHAVE.n3301, '3301', 1, 600, 6.4)]),
    res('PC-2026-104', 2, CNPJ.embalagens, 'Caixa onda simples', 'UN', 500, 4.1, '2026-12-10', []),
    res('PC-2026-105', 1, CNPJ.serraria, 'Tábua de pinus aparelhada', 'M3', 6, 1650, '2026-11-23', []),
    res('PC-2026-106', 1, CNPJ.ferragens, 'Puxador alumínio 128 mm', 'UN', 800, 7.2, '2026-12-01', []),
  ];
  const nota = (chave, numero, serie, arquivo, emitenteCnpj, emitenteNome, valorTotal, itens, itensVinculados, pedidos, situacao) => ({
    chave, numero, serie, arquivo, dataEmissao: '2026-11-18', emitenteCnpj, emitenteNome, valorTotal, itens, itensVinculados, pedidos, situacao,
  });
  const notas = [
    nota(CHAVE.n1201, '1201', '1', 'nf-1201-serraria-pinheiro-alto.xml', CNPJ.serraria, 'Serraria Pinheiro Alto (fictícia)', 17400, 1, 1, ['PC-2026-101'], 'ok'),
    nota(CHAVE.n3301, '3301', '1', 'nf-3301-embalagens-caixa-forte.xml', CNPJ.embalagens, 'Embalagens Caixa Forte (fictícia)', 3840, 1, 1, ['PC-2026-104'], 'ok'),
    nota(CHAVE.n5530, '5530', '1', 'nf-5530-ferragens-modelo.xml', CNPJ.ferragens, 'Ferragens Modelo (fictícia)', 12100, 4, 3, ['PC-2026-102'], 'com_divergencia'),
    nota(CHAVE.n77, '77', '2', 'nf-77-ferragens-modelo-filial.xml', CNPJ.ferragensFilial, 'Ferragens Modelo Filial (fictícia)', 5760, 1, 0, [], 'com_divergencia'),
    nota(CHAVE.n880, '880', '1', 'nf-880-quimica-verniz-bom.xml', CNPJ.quimica, 'Química Verniz Bom (fictícia)', 10850, 2, 2, ['PC-2026-103'], 'ok'),
    nota(CHAVE.n3301, '3301', '1', 'reenvio-email/nf-3301-embalagens-caixa-forte.xml', CNPJ.embalagens, 'Embalagens Caixa Forte (fictícia)', 3840, 1, 0, [], 'duplicada'),
  ];
  return { resultados, notas, divergencias, avisos: [] };
}

function itemCl(itemSeq, codigoItem, descricao, unidade, quantidadePedida, quantidadeFaturada, prazoEntrega, diasParaPrazo, status) {
  return { itemSeq, codigoItem, descricao, unidade, quantidadePedida, quantidadeFaturada, saldo: Math.max(0, quantidadePedida - quantidadeFaturada), prazoEntrega, diasParaPrazo, status };
}
function pedCl(numero, dataPedido, cnpj, nome, status, parcial, prazoReferencia, diasParaPrazo, valorPendente, itens) {
  return { numero, dataPedido, fornecedorCnpj: cnpj, fornecedorNome: nome, status, parcial, cobrar: status === 'atrasado' || status === 'vence_em_breve', prazoReferencia, diasParaPrazo, valorPendente, itens };
}

function montarCobranca() {
  const pedidos = [
    pedCl('PC-2026-105', '2026-11-10', CNPJ.serraria, 'Serraria Pinheiro Alto (fictícia)', 'atrasado', false, '2026-11-23', -6, 9900, [
      itemCl(1, 'MP-0110', 'Tábua de pinus aparelhada', 'M3', 6, 0, '2026-11-23', -6, 'atrasado'),
    ]),
    pedCl('PC-2026-103', '2026-11-10', CNPJ.quimica, 'Química Verniz Bom (fictícia)', 'atrasado', true, '2026-11-24', -5, 770, [
      itemCl(1, 'QU-0020', 'Cola PVA', 'KG', 400, 400, '2026-11-24', -5, 'entregue'),
      itemCl(2, 'QU-0031', 'Verniz PU fosco', 'L', 200, 180, '2026-11-24', -5, 'atrasado'),
    ]),
    pedCl('PC-2026-106', '2026-11-18', CNPJ.ferragens, 'Ferragens Modelo (fictícia)', 'vence_em_breve', false, '2026-12-01', 2, 5760, [
      itemCl(1, 'FE-0128', 'Puxador alumínio 128 mm', 'UN', 800, 0, '2026-12-01', 2, 'vence_em_breve'),
    ]),
    pedCl('PC-2026-104', '2026-11-12', CNPJ.embalagens, 'Embalagens Caixa Forte (fictícia)', 'entregue_parcial', true, '2026-12-10', 11, 4610, [
      itemCl(1, 'EM-1206', 'Caixa onda dupla', 'UN', 1000, 600, '2026-12-10', 11, 'entregue_parcial'),
      itemCl(2, 'EM-0604', 'Caixa onda simples', 'UN', 500, 0, '2026-12-10', 11, 'em_dia'),
    ]),
    pedCl('PC-2026-101', '2026-11-03', CNPJ.serraria, 'Serraria Pinheiro Alto (fictícia)', 'entregue', false, null, null, 0, [
      itemCl(1, 'MP-0101', 'Pinus serrado seco', 'M3', 12, 12, '2026-11-20', -9, 'entregue'),
    ]),
  ];
  const msg = (cnpj, nome, contatoNome, pedidosNum, piorStatus, texto, whatsapp, email) => {
    const assuntoEmail = `Pedidos ${pedidosNum.join(' e ')} — previsão de entrega (Fábrica Exemplo Móveis)`;
    return {
      fornecedorCnpj: cnpj, fornecedorNome: nome, contatoNome, pedidos: pedidosNum, piorStatus, texto, whatsapp,
      linkWhatsapp: whatsapp ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(texto)}` : null,
      email, assuntoEmail, corpoEmail: texto,
      linkEmail: email ? `mailto:${email}?subject=${encodeURIComponent(assuntoEmail)}&body=${encodeURIComponent(texto)}` : null,
    };
  };
  const mensagens = [
    msg(CNPJ.quimica, 'Química Verniz Bom (fictícia)', 'Roberto', ['PC-2026-103'], 'atrasado', 'Olá, Roberto, tudo bem?\nO pedido PC-2026-103 está com 5 dias de atraso: faltam 20 L de Verniz PU fosco.\nConsegue me passar a previsão?\nMarta', '5547900000003', null),
    msg(CNPJ.serraria, 'Serraria Pinheiro Alto (fictícia)', 'Seu Arno', ['PC-2026-105'], 'atrasado', 'Olá, Seu Arno, tudo bem?\nO pedido PC-2026-105 venceu em 23/11.\nMarta', '5547900000001', 'vendas@serraria.example'),
    msg(CNPJ.ferragens, 'Ferragens Modelo (fictícia)', 'Juliana', ['PC-2026-106'], 'vence_em_breve', 'Olá, Juliana, tudo bem?\nO pedido PC-2026-106 vence em 01/12.\nMarta', '5547900000002', 'comercial@ferragens.example'),
  ];
  return { pedidos, mensagens };
}

function pastaTemp() {
  return mkdtempSync(path.join(tmpdir(), 'comprador-painel-'));
}

async function gerarEmTemp(dados = montarDados(), conferencia = montarConferencia(), cobranca = montarCobranca()) {
  const saida = pastaTemp();
  const r = await gerarSaidas(dados, conferencia, cobranca, { saida, hoje: HOJE, geradoEm: GERADO });
  return { saida, ...r };
}

/** Separa um CSV gerado em linhas × células (simples: só para campos sem ; entre aspas). */
function celulas(csv) {
  return csv.replace(/^﻿/, '').split('\r\n').filter(Boolean).map((l) => l.split(';'));
}

// ---------------------------------------------------------------------------
// gerarSaidas
// ---------------------------------------------------------------------------

describe('gerarSaidas', () => {
  test('grava os 4 arquivos, caminhos absolutos na ordem de ARQUIVOS_SAIDA', async () => {
    const { saida, arquivos, avisos } = await gerarEmTemp();
    try {
      assert.deepEqual(arquivos, Object.values(ARQUIVOS_SAIDA).map((n) => path.join(saida, n)));
      for (const a of arquivos) {
        assert.ok(path.isAbsolute(a));
        assert.ok(existsSync(a), `${a} deveria existir`);
        assert.ok(readFileSync(a, 'utf8').length > 50);
      }
      assert.deepEqual(avisos, []);
    } finally {
      rmSync(saida, { recursive: true, force: true });
    }
  });

  test('funciona sem divergências, sem pedidos e sem mensagens', async () => {
    const dados = montarDados();
    const { saida, arquivos } = await gerarEmTemp(dados, { resultados: [], notas: [], divergencias: [], avisos: [] }, { pedidos: [], mensagens: [] });
    try {
      const html = readFileSync(arquivos[0], 'utf8');
      assert.match(html, /Nenhuma divergência/);
      assert.match(html, /Nenhum pedido para acompanhar hoje/);
      assert.match(html, /Tudo em ordem hoje/);
      assert.match(readFileSync(arquivos[3], 'utf8'), /Nenhum pedido para acompanhar hoje\./);
      assert.equal(celulas(readFileSync(arquivos[1], 'utf8')).length, 1); // só cabeçalho
      assert.equal(celulas(readFileSync(arquivos[2], 'utf8')).length, 1);
    } finally {
      rmSync(saida, { recursive: true, force: true });
    }
  });

  test('link de WhatsApp malicioso vira aviso e o botão some', async () => {
    const cob = montarCobranca();
    cob.mensagens[0].linkWhatsapp = 'javascript:alert(1)';
    cob.mensagens[1].linkEmail = 'javascript:alert(2)';
    const { saida, arquivos, avisos } = await gerarEmTemp(montarDados(), montarConferencia(), cob);
    try {
      const html = readFileSync(arquivos[0], 'utf8');
      assert.doesNotMatch(html, /javascript:/);
      assert.equal(avisos.length, 2);
      assert.match(avisos[0], /WhatsApp/);
    } finally {
      rmSync(saida, { recursive: true, force: true });
    }
  });

  test('sem pasta de saída → erro em português', async () => {
    await assert.rejects(() => gerarSaidas(montarDados(), montarConferencia(), montarCobranca(), { hoje: HOJE }), /pasta de saída/);
  });
});

// ---------------------------------------------------------------------------
// painel.html
// ---------------------------------------------------------------------------

describe('painel.html', () => {
  const html = montarPainelHtml(montarDados(), montarConferencia(), montarCobranca(), { hoje: HOJE, geradoEm: GERADO });

  test('estrutura: lang, CSP exato, viewport, seções na ordem e rodapé', () => {
    assert.match(html, /^<!doctype html>/);
    assert.match(html, /<html lang="pt-BR">/);
    assert.ok(html.includes(`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:">`));
    assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1">/);
    const pos = ['class="cartoes"', 'id="divergencias"', 'id="cobrancas"', 'id="pedidos"', 'id="notas"', '<footer>'].map((s) => html.indexOf(s));
    assert.ok(pos.every((p) => p > 0), `todas as seções existem: ${pos}`);
    assert.deepEqual([...pos].sort((a, b) => a - b), pos, 'seções na ordem');
    assert.match(html, /Comprador Assistente — Sem Filtro Compras/);
    assert.match(html, /Nada foi enviado automaticamente/);
    assert.match(html, /Data de referência: <strong>29\/11\/2026<\/strong>/);
    assert.match(html, /prefers-color-scheme:dark/);
    assert.match(html, /@media print/);
  });

  test('números do topo batem com o gabarito', () => {
    const n = calcularNumeros(montarConferencia(), montarCobranca());
    assert.equal(n.notasLidas, 6);
    assert.equal(n.notasDuplicadas, 1);
    assert.deepEqual(n.porSeveridade, { alta: 6, media: 2, baixa: 0, info: 2 });
    assert.equal(n.atrasados, 2);
    assert.equal(n.vencendo, 1);
    assert.equal(n.mensagens, 3);
    // duplicada 3.840 + falta física 50 × 1,85 = 92,50 + preço (15,60 − 14,90) × 500 = 350
    assert.equal(n.valorEmDivergencia, 3840 + 92.5 + 350);
    assert.match(html, /<div class="num">R\$\s4\.282,50<\/div>/u, 'valor em divergência no topo');
  });

  test('divergências ordenadas por severidade, com ação sugerida', () => {
    const conf = montarConferencia();
    conf.divergencias.reverse(); // chega fora de ordem
    const h = montarPainelHtml(montarDados(), conf, montarCobranca(), { hoje: HOJE, geradoEm: GERADO });
    const sevs = [...h.matchAll(/<li class="div sev-(\w+)"/g)].map((m) => m[1]);
    assert.equal(sevs.length, 10);
    assert.deepEqual(sevs, ['alta', 'alta', 'alta', 'alta', 'alta', 'alta', 'media', 'media', 'info', 'info']);
    assert.ok(h.includes('O que fazer:'));
    assert.ok(h.includes('abatimento da diferença de preço'));
  });

  test('toda divergência tem ação sugerida', () => {
    for (const t of TIPOS_DIVERGENCIA) assert.ok(ACAO_SUGERIDA[t], `falta ação para ${t}`);
  });

  test('cobranças: botão wa.me, copiar mensagem, e-mail; sem celular mostra aviso', () => {
    assert.equal((html.match(/>Abrir WhatsApp</g) ?? []).length, 3);
    assert.equal((html.match(/data-copiar="msg-\d+"/g) ?? []).length, 3);
    assert.equal((html.match(/>Abrir e-mail</g) ?? []).length, 2);
    assert.match(html, /href="https:\/\/wa\.me\/5547900000003\?text=Ol%C3%A1%2C%20Roberto/);
    for (const m of html.matchAll(/<a [^>]*href="([^"]+)"[^>]*>/g)) {
      assert.match(m[0], /target="_blank" rel="noopener noreferrer"/);
    }
    assert.match(html, /navigator\.clipboard/);
    assert.match(html, /execCommand\('copy'\)/, 'tem fallback de cópia');
    const cob = montarCobranca();
    cob.mensagens[0].whatsapp = null;
    cob.mensagens[0].linkWhatsapp = null;
    const h = montarPainelHtml(montarDados(), montarConferencia(), cob, { hoje: HOJE });
    assert.match(h, /Sem celular cadastrado/);
    assert.equal((h.match(/>Abrir WhatsApp</g) ?? []).length, 2);
  });

  test('pedidos: status com texto (não só cor)', () => {
    assert.match(html, /<span class="selo vermelho"><span aria-hidden="true">⚠<\/span> Atrasado<\/span>/);
    assert.match(html, /<span class="selo ambar"><span aria-hidden="true">⏰<\/span> Vence em breve<\/span>/);
    assert.match(html, /6 dias de atraso/);
    assert.match(html, /faltam 2 dias/);
  });

  test('escapa <script> e aspas vindos de planilha/XML em todos os campos', () => {
    const MAL = '<script>alert("x")</script><img src=x onerror=alert(1)>\'"&';
    const dados = montarDados();
    dados.fabrica.nome = MAL;
    const conf = montarConferencia();
    for (const d of conf.divergencias) Object.assign(d, { mensagem: MAL, fornecedorNome: MAL, arquivo: MAL, numeroPedido: MAL });
    for (const n of conf.notas) Object.assign(n, { emitenteNome: MAL, arquivo: MAL, numero: MAL, pedidos: [MAL] });
    for (const r of conf.resultados) Object.assign(r, { descricao: MAL, numeroPedido: MAL });
    const cob = montarCobranca();
    for (const p of cob.pedidos) Object.assign(p, { fornecedorNome: MAL });
    for (const m of cob.mensagens) Object.assign(m, { fornecedorNome: MAL, contatoNome: MAL, texto: MAL, assuntoEmail: MAL });
    const h = montarPainelHtml(dados, conf, cob, { hoje: HOJE });
    // Só o nosso próprio <script> (1 abertura) pode existir.
    assert.equal((h.match(/<script>/g) ?? []).length, 1);
    assert.equal((h.match(/<script/gi) ?? []).length, 1);
    assert.doesNotMatch(h, /<img/i);
    assert.doesNotMatch(h, /<[^>]+onerror=/i);
    assert.ok(h.includes('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;'));
    assert.ok(h.includes('&#39;&quot;&amp;'));
  });

  test('sem recurso externo: nenhum http(s) fora de wa.me; nada de src/@import/url() externo', () => {
    const externos = [...html.matchAll(/https?:\/\/[^\s"'<>)]*/g)].map((m) => m[0]).filter((u) => !u.startsWith('https://wa.me/'));
    assert.deepEqual(externos, []);
    assert.doesNotMatch(html, /\ssrc=/i);
    assert.doesNotMatch(html, /@import/i);
    assert.doesNotMatch(html, /url\(/i);
    assert.doesNotMatch(html, /<link\b/i);
    const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    assert.ok(hrefs.length > 0);
    for (const h of hrefs) assert.match(h, /^(https:\/\/wa\.me\/|mailto:)/, h);
  });
});

// ---------------------------------------------------------------------------
// CSVs
// ---------------------------------------------------------------------------

describe('divergencias.csv', () => {
  const csv = csvDivergencias(montarConferencia());

  test('BOM, CRLF, separador ; e cabeçalho exato', () => {
    assert.equal(csv.charCodeAt(0), 0xfeff);
    assert.ok(csv.includes('\r\n'));
    const [cab] = csv.slice(1).split('\r\n');
    assert.equal(cab, 'id;severidade;tipo;tipo_descricao;fornecedor;fornecedor_cnpj;pedido;item_pedido;nota;chave_nfe;arquivo_xml;item_nota;codigo_item;descricao_item;esperado;encontrado;diferenca_pct;mensagem');
  });

  test('1 linha por divergência, rótulos PT, vírgula decimal, % com 2 casas, CNPJ formatado', () => {
    const linhas = csv.slice(1).split('\r\n').filter(Boolean);
    assert.equal(linhas.length, 11);
    const d003 = linhas.find((l) => l.startsWith('D003;'));
    assert.ok(d003.startsWith('D003;Alta;PRECO_ACIMA;Preço acima do pedido;Ferragens Modelo (fictícia);99.200.002/0001-91;PC-2026-102;2;5530;'));
    assert.ok(d003.includes(';14,9;15,6;4,7;'), d003);
    const d007 = linhas.find((l) => l.startsWith('D007;'));
    assert.ok(d007.startsWith('D007;Média;QUANTIDADE_MENOR;'));
    assert.ok(d007.includes(';1000;600;-40;'), d007);
    assert.ok(linhas.find((l) => l.startsWith('D009;')).startsWith('D009;Info;VINCULO_PROVAVEL;'));
  });

  test('fórmula neutralizada (=, +, -, @) e ; dentro de texto entre aspas', () => {
    const conf = montarConferencia();
    conf.divergencias[0].mensagem = '=HYPERLINK("http://mal.example","clique")';
    conf.divergencias[0].fornecedorNome = '@SUM(1+1)';
    conf.divergencias[0].descricao = '+cmd|calc';
    conf.divergencias[0].codigoItem = '-2+3';
    conf.divergencias[1].mensagem = 'texto; com ponto e vírgula';
    const c = csvDivergencias(conf);
    assert.ok(c.includes(`"'=HYPERLINK(""http://mal.example"",""clique"")"`));
    assert.ok(c.includes(";'@SUM(1+1);"));
    assert.ok(c.includes(";'+cmd|calc;"));
    assert.ok(c.includes(";'-2+3;"));
    assert.ok(c.includes('"texto; com ponto e vírgula"'));
    for (const l of c.slice(1).split('\r\n')) for (const cel of l.split(';')) assert.doesNotMatch(cel, /^[=+@]/);
  });
});

describe('cobrancas.csv', () => {
  const csv = csvCobrancas(montarDados(), montarCobranca(), montarConferencia());
  const linhas = celulas(csv);

  test('BOM e cabeçalho exato', () => {
    assert.equal(csv.charCodeAt(0), 0xfeff);
    assert.equal(linhas[0].join(';'), 'status;pedido;data_pedido;fornecedor;fornecedor_cnpj;item;codigo_item;descricao;unidade;quantidade_pedida;quantidade_faturada;saldo;prazo_entrega;dias_para_prazo;valor_pendente_item;cobrar;contato;celular;email');
  });

  test('só itens atrasado/vence/parcial/em dia, na ordem dos pedidos e itemSeq', () => {
    const corpo = linhas.slice(1);
    assert.deepEqual(corpo.map((l) => `${l[1]}/${l[5]}:${l[0]}`), [
      'PC-2026-105/1:Atrasado',
      'PC-2026-103/2:Atrasado',
      'PC-2026-106/1:Vence em breve',
      'PC-2026-104/1:Entregue parcial',
      'PC-2026-104/2:Em dia',
    ]);
  });

  test('valores: datas dd/mm/aaaa, vírgula decimal, dias negativos, cobrar do pedido, contato', () => {
    const verniz = linhas.find((l) => l[1] === 'PC-2026-103');
    const col = Object.fromEntries(linhas[0].map((c, i) => [c, verniz[i]]));
    assert.equal(col.data_pedido, '10/11/2026');
    assert.equal(col.prazo_entrega, '24/11/2026');
    assert.equal(col.dias_para_prazo, '-5');
    assert.equal(col.saldo, '20');
    assert.equal(col.valor_pendente_item, '770'); // 20 × 38,50
    assert.equal(col.cobrar, 'sim');
    assert.equal(col.contato, 'Roberto');
    assert.equal(col.celular, '(47) 90000-0003');
    assert.equal(col.email, '');
    assert.equal(col.fornecedor_cnpj, '99.300.003/0001-08');
    const caixa = linhas.find((l) => l[1] === 'PC-2026-104' && l[5] === '1');
    const c2 = Object.fromEntries(linhas[0].map((c, i) => [c, caixa[i]]));
    assert.equal(c2.valor_pendente_item, '2560'); // 400 × 6,40
    assert.equal(c2.cobrar, 'não');
    const ferr = linhas.find((l) => l[1] === 'PC-2026-106');
    assert.equal(ferr[linhas[0].indexOf('valor_pendente_item')], '5760');
  });

  test('decimal com vírgula quando há fração', () => {
    const dados = montarDados();
    dados.pedidos[2].itens[1].precoUnitario = 38.55;
    const l = celulas(csvCobrancas(dados, montarCobranca())).find((x) => x[1] === 'PC-2026-103');
    assert.equal(l[14], '771'); // 20 × 38,55 = 771,00
    dados.pedidos[2].itens[1].precoUnitario = 38.555;
    const l2 = celulas(csvCobrancas(dados, montarCobranca())).find((x) => x[1] === 'PC-2026-103');
    assert.equal(l2[14], '771,1');
  });

  test('nome de fornecedor começando com = é neutralizado', () => {
    const cob = montarCobranca();
    cob.pedidos[0].fornecedorNome = '=1+1';
    const c = csvCobrancas(montarDados(), cob);
    assert.ok(c.includes(";'=1+1;"));
  });
});

// ---------------------------------------------------------------------------
// mensagens.md
// ---------------------------------------------------------------------------

describe('mensagens.md', () => {
  const md = markdownMensagens(montarDados(), montarCobranca(), { hoje: HOJE });

  test('título, aviso e 1 seção por mensagem com bloco text', () => {
    assert.match(md, /^# Acompanhamento de pedidos — Fábrica Exemplo Móveis/);
    assert.match(md, /29\/11\/2026/);
    assert.match(md, /Nada foi enviado: revise e envie você mesmo/);
    assert.equal((md.match(/^## /gm) ?? []).length, 3);
    assert.match(md, /^## Química Verniz Bom \(fictícia\) \(99\.300\.003\/0001-08\)$/m);
    assert.equal((md.match(/^```text$/gm) ?? []).length, 3);
    assert.match(md, /- WhatsApp: <https:\/\/wa\.me\/5547900000003\?text=/);
    assert.match(md, /- E-mail: sem e-mail cadastrado/);
    assert.match(md, /- Assunto do e-mail: Pedidos PC-2026-105 — previsão de entrega/);
    assert.ok(md.includes('O pedido PC-2026-103 está com 5 dias de atraso'));
  });

  test('sem celular → "sem celular cadastrado"; texto com ``` usa ~~~~', () => {
    const cob = montarCobranca();
    cob.mensagens[0].linkWhatsapp = null;
    cob.mensagens[0].whatsapp = null;
    cob.mensagens[0].texto = 'linha\n```\nfim';
    const m = markdownMensagens(montarDados(), cob, { hoje: HOJE });
    assert.match(m, /sem celular cadastrado/);
    assert.match(m, /^~~~~text\nlinha\n```\nfim\n~~~~$/m);
    assert.equal(cercaPara('a ``` b ~~~~ c ````'), '`````');
  });

  test('sem mensagens', () => {
    const m = markdownMensagens(montarDados(), { pedidos: [], mensagens: [] }, { hoje: HOJE });
    assert.match(m, /Nenhum pedido para acompanhar hoje\./);
  });
});

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------

describe('helpers do painel', () => {
  test('valorDaDivergencia por tipo', () => {
    const conf = montarConferencia();
    const por = Object.fromEntries(conf.divergencias.map((d) => [d.id, valorDaDivergencia(d, conf)]));
    assert.equal(por.D001, 3840);
    assert.equal(por.D002, 92.5);
    assert.ok(Math.abs(por.D003 - 350) < 1e-9);
    assert.equal(por.D004, null);
    assert.equal(por.D006, null);
  });

  test('ordenarPorSeveridade é estável', () => {
    const l = [{ severidade: 'info', id: 1 }, { severidade: 'alta', id: 2 }, { severidade: 'info', id: 3 }, { severidade: 'alta', id: 4 }];
    assert.deepEqual(ordenarPorSeveridade(l).map((x) => x.id), [2, 4, 1, 3]);
  });

  test('textoDias', () => {
    assert.equal(textoDias(-1), '1 dia de atraso');
    assert.equal(textoDias(0), 'vence hoje');
    assert.equal(textoDias(3), 'faltam 3 dias');
    assert.equal(textoDias(null), '—');
  });
});

// ---------------------------------------------------------------------------
// Navegador real a 390 px (opcional: só roda se o Playwright global e o
// Chromium estiverem instalados; não instala nada e não usa rede).
// ---------------------------------------------------------------------------

async function carregarPlaywright() {
  const candidatos = [
    'playwright',
    path.join(path.dirname(process.execPath), '..', 'lib', 'node_modules', 'playwright', 'index.mjs'),
  ];
  for (const c of candidatos) {
    try {
      const mod = await import(c.startsWith('/') ? pathToFileURL(c).href : c);
      return mod.chromium ?? mod.default?.chromium ?? null;
    } catch {
      // tenta o próximo
    }
  }
  return null;
}

describe('painel no navegador (Playwright, 390 px)', async () => {
  const chromium = await carregarPlaywright();
  let navegador = null;
  if (chromium) {
    try {
      navegador = await chromium.launch();
    } catch {
      navegador = null;
    }
  }
  const pular = navegador ? false : 'Playwright/Chromium não disponível neste computador';

  test('sem rolagem horizontal, botões presentes, copiar e filtro funcionam, nenhuma requisição externa', { skip: pular }, async () => {
    const { saida, arquivos } = await gerarEmTemp();
    const contexto = await navegador.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
    try {
      await contexto.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
      const pagina = await contexto.newPage();
      const requisicoes = [];
      const errosConsole = [];
      pagina.on('request', (r) => requisicoes.push(r.url()));
      pagina.on('console', (m) => m.type() === 'error' && errosConsole.push(m.text()));
      pagina.on('pageerror', (err) => errosConsole.push(String(err)));
      await pagina.goto(pathToFileURL(arquivos[0]).href);

      const larg = await pagina.evaluate(() => ({ doc: document.documentElement.scrollWidth, janela: window.innerWidth }));
      assert.ok(larg.doc <= larg.janela, `página mais larga que a tela: ${larg.doc} > ${larg.janela}`);

      // A tabela larga rola dentro do próprio bloco.
      const rola = await pagina.evaluate(() => {
        const r = document.querySelector('#pedidos .rolagem');
        return { scroll: r.scrollWidth, cliente: r.clientWidth, overflow: getComputedStyle(r).overflowX };
      });
      assert.equal(rola.overflow, 'auto');
      assert.ok(rola.cliente <= 390);

      assert.equal(await pagina.locator('a:has-text("Abrir WhatsApp")').count(), 3);
      const copiar = pagina.locator('button[data-copiar]').first();
      assert.ok(await copiar.isVisible(), 'botão Copiar visível com JS');
      await copiar.click();
      await pagina.waitForFunction(() => /Copiado|selecionado/.test(document.querySelector('.copiado')?.textContent ?? ''));
      const copiado = await pagina.evaluate(() => navigator.clipboard.readText().catch(() => null));
      if (copiado != null) assert.match(copiado, /^Olá, Roberto, tudo bem\?/);

      await pagina.locator('button[data-filtro="info"]').click();
      const visiveis = await pagina.locator('.lista-div .div:visible').count();
      assert.equal(visiveis, 2);

      await pagina.screenshot({ path: path.join(saida, 'painel-390.png'), fullPage: true });
      assert.deepEqual(requisicoes.filter((u) => !u.startsWith('file:')), []);
      assert.deepEqual(errosConsole, []);
    } finally {
      await contexto.close();
      rmSync(saida, { recursive: true, force: true });
    }
  });

  test('sem JS a página continua legível (botão Copiar escondido, conteúdo visível)', { skip: pular }, async () => {
    const { saida, arquivos } = await gerarEmTemp();
    const contexto = await navegador.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
    try {
      const pagina = await contexto.newPage();
      await pagina.goto(pathToFileURL(arquivos[0]).href);
      assert.equal(await pagina.locator('.lista-div .div:visible').count(), 10);
      assert.equal(await pagina.locator('button[data-copiar]:visible').count(), 0);
      assert.equal(await pagina.locator('a:has-text("Abrir WhatsApp"):visible').count(), 3);
      const larg = await pagina.evaluate(() => document.documentElement.scrollWidth);
      assert.ok(larg <= 390);
    } finally {
      await contexto.close();
      rmSync(saida, { recursive: true, force: true });
    }
  });

  test('fecha o navegador', { skip: pular }, async () => {
    await navegador.close();
  });
});

// ---------------------------------------------------------------------------
// Ciclo de correção 1: avisos da leitura, XMLs não lidos, alertas ao operador
// ---------------------------------------------------------------------------

describe('avisos da leitura e alertas (correções #2 e #4)', () => {
  const errosXml = [{ arquivo: 'quebrado<b>.xml', mensagem: 'XML malformado na linha 1: <script>x</script>' }];
  const avisos = ['nf-880.xml: sem protocolo de autorização: confira na SEFAZ se a nota foi autorizada', 'pedidos.csv estava em ANSI & foi convertido'];

  test('seção "Avisos da leitura" logo depois dos cartões, tudo escapado, cartão de notas com XML não lido', () => {
    const h = montarPainelHtml(montarDados(), montarConferencia(), montarCobranca(), { hoje: HOJE, geradoEm: GERADO, avisos, errosXml });
    const pos = ['class="cartoes"', 'id="avisos"', 'id="divergencias"'].map((s) => h.indexOf(s));
    assert.ok(pos.every((p) => p > 0));
    assert.deepEqual([...pos].sort((a, b) => a - b), pos);
    assert.match(h, /Avisos da leitura <span class="cont">3<\/span>/);
    assert.match(h, /1 XML não foi lido/);
    assert.ok(h.includes('quebrado&lt;b&gt;.xml'));
    assert.ok(h.includes('&lt;script&gt;x&lt;/script&gt;'));
    assert.equal((h.match(/<script>/g) ?? []).length, 1, 'só o script do próprio painel');
    assert.match(h, /sem protocolo de autorização/);
    assert.ok(h.includes('ANSI &amp; foi convertido'));
    assert.match(h, /1 XML não lido/);
  });

  test('sem avisos e sem erros a seção não aparece', () => {
    const h = montarPainelHtml(montarDados(), montarConferencia(), montarCobranca(), { hoje: HOJE, geradoEm: GERADO });
    assert.ok(!h.includes('id="avisos"'));
    assert.ok(!h.includes('XML não lido'));
  });

  test('gerarSaidas repassa avisos/errosXml ao painel', async () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'comprador-painel-av-'));
    try {
      const { arquivos } = await gerarSaidas(montarDados(), montarConferencia(), montarCobranca(), { saida: dir, hoje: HOJE, avisos, errosXml });
      assert.match(readFileSync(arquivos[0], 'utf8'), /id="avisos"/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test('alertas da mensagem: destacados no cartão (acima dos botões) e no mensagens.md fora do bloco de texto', () => {
    const cob = montarCobranca();
    const alvo = cob.mensagens.length - 1;
    cob.mensagens[alvo].alertas = ['Atenção: NF 77 emitida por 99.200.002/0002-72 cita este pedido: confira com o fornecedor antes de cobrar <já>.'];
    const h = montarPainelHtml(montarDados(), montarConferencia(), cob, { hoje: HOJE, geradoEm: GERADO });
    const iAlerta = h.indexOf('class="alertas"');
    assert.ok(iAlerta > 0);
    assert.ok(iAlerta < h.indexOf('class="botoes"', iAlerta));
    assert.ok(h.includes('antes de cobrar &lt;já&gt;.'));
    assert.equal((h.match(/class="alertas"/g) ?? []).length, 1);

    const md = markdownMensagens(montarDados(), cob, { hoje: HOJE });
    const linha = '- **Atenção:** NF 77 emitida por 99.200.002/0002-72 cita este pedido: confira com o fornecedor antes de cobrar \\<já\\>.';
    assert.ok(md.includes(linha), md);
    // fora de qualquer bloco ```text
    const blocos = md.match(/```text[\s\S]*?```/g) ?? [];
    assert.ok(blocos.every((b) => !b.includes('NF 77 emitida')));
  });

  test('mensagem sem o campo alertas (versão antiga) continua funcionando', () => {
    const cob = montarCobranca();
    for (const m of cob.mensagens) delete m.alertas;
    assert.doesNotThrow(() => montarPainelHtml(montarDados(), montarConferencia(), cob, { hoje: HOJE }));
    assert.doesNotMatch(markdownMensagens(montarDados(), cob, { hoje: HOJE }), /Atenção:/);
  });
});
