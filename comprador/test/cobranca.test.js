// Testes do módulo cobranca (classificação de prazos + mensagens).
// Rodar: npm test   (node:test, sem rede)

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  classificarPedidos,
  gerarMensagens,
  statusDoItem,
  trocarMarcadores,
  formatarQuantidade,
  numeroWhatsapp,
  codificarUrl,
  LIMITE_TOM_FIRME,
} from '../src/cobranca/index.js';
import { lerPastaFabrica } from '../src/entrada/index.js';
import { lerPastaNfe } from '../src/nfe/index.js';
import { conferir } from '../src/conferencia/index.js';
import { ErroNaoImplementado } from '../src/comum/erros.js';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const EXEMPLO = path.join(AQUI, '..', 'exemplos', 'fabrica-exemplo');
const HOJE = '2026-11-29';

// -----------------------------------------------------------------------------
// Fábricas de dados de teste (montados à mão, sem depender da conferência)
// -----------------------------------------------------------------------------

function fabrica(extra = {}) {
  return {
    nome: 'Empresa Teste',
    cidade: 'Cidade',
    uf: 'SP',
    cnpj: null,
    comprador: { nome: 'Ana Compras', cargo: 'Compradora', email: null, telefone: null },
    assinatura: '{comprador}\n{cargo} — {fabrica}',
    toleranciaPrecoPct: 2,
    toleranciaQuantidadePct: 0,
    diasVenceEmBreve: 3,
    saudacao: 'Olá, {contato}, tudo bem?',
    ...extra,
  };
}

function item(numeroPedido, itemSeq, prazoEntrega, extra = {}) {
  return {
    numeroPedido,
    itemSeq,
    codigoItem: `COD-${itemSeq}`,
    codigoFornecedor: null,
    descricao: `Item ${itemSeq}`,
    unidade: 'UN',
    unidadeOriginal: 'un',
    quantidade: 100,
    precoUnitario: 10,
    valorTotal: 1000,
    prazoEntrega,
    statusManual: null,
    observacao: null,
    linhaOrigem: 2,
    ...extra,
  };
}

function pedido(numero, cnpj, itens, extra = {}) {
  return {
    numero,
    chave: numero.replace(/[^A-Z0-9]/gi, '').toUpperCase(),
    dataPedido: '2026-11-01',
    fornecedorCnpj: cnpj,
    fornecedorNome: `Fornecedor ${cnpj}`,
    itens,
    prazoEntrega: itens.map((i) => i.prazoEntrega).sort()[0],
    cancelado: itens.every((i) => i.statusManual === 'cancelado'),
    valorTotal: itens.reduce((s, i) => s + i.valorTotal, 0),
    linhas: [2],
    ...extra,
  };
}

function fornecedor(cnpj, extra = {}) {
  return {
    cnpj,
    nome: `Fornecedor ${cnpj}`,
    contatoNome: 'Carlos',
    celular: '(11) 98888-7777',
    whatsapp: '5511988887777',
    email: 'vendas@fornecedor.example',
    observacao: null,
    linhaOrigem: 2,
    ...extra,
  };
}

/** Conferência mínima: faturado[numero#seq] = quantidade (o resto = 0). */
function conferenciaDe(dados, faturado = {}) {
  const resultados = [];
  for (const p of dados.pedidos) {
    for (const it of p.itens) {
      const q = faturado[`${p.numero}#${it.itemSeq}`] ?? 0;
      resultados.push({
        numeroPedido: p.numero,
        chavePedido: p.chave,
        itemSeq: it.itemSeq,
        fornecedorCnpj: p.fornecedorCnpj,
        codigoItem: it.codigoItem,
        descricao: it.descricao,
        unidade: it.unidade,
        quantidadePedida: it.quantidade,
        precoPedido: it.precoUnitario,
        prazoEntrega: it.prazoEntrega,
        statusManual: it.statusManual,
        quantidadeFaturada: q,
        saldo: Math.max(0, it.quantidade - q),
        entregas: [],
      });
    }
  }
  return { resultados, notas: [], divergencias: [], avisos: [] };
}

function dadosDe(pedidos, fornecedores, fab = {}) {
  return { fabrica: fabrica(fab), pedidos, fornecedores, recebimentos: [], pasta: '/x', pastaXml: '/x/xml', slug: 'teste', avisos: [] };
}

// -----------------------------------------------------------------------------
// §6.1 status do item
// -----------------------------------------------------------------------------

describe('statusDoItem (§6.1)', () => {
  const base = { statusManual: null, quantidadePedida: 100, quantidadeFaturada: 0 };
  const N = 3;

  test('status_manual vence tudo', () => {
    assert.equal(statusDoItem({ ...base, statusManual: 'cancelado' }, -30, N, 0), 'cancelado');
    assert.equal(statusDoItem({ ...base, statusManual: 'entregue' }, -30, N, 0), 'entregue');
  });

  test('faturado completo = entregue, mesmo atrasado', () => {
    assert.equal(statusDoItem({ ...base, quantidadeFaturada: 100 }, -10, N, 0), 'entregue');
    assert.equal(statusDoItem({ ...base, quantidadeFaturada: 120 }, 5, N, 0), 'entregue');
  });

  test('tolerância de quantidade: 98 de 100 com 2% = entregue; 97 = não', () => {
    assert.equal(statusDoItem({ ...base, quantidadeFaturada: 98 }, -1, N, 0.02), 'entregue');
    assert.equal(statusDoItem({ ...base, quantidadeFaturada: 97 }, -1, N, 0.02), 'atrasado');
  });

  test('bordas de prazo: d=-1 atrasado, d=0 e d=N vencem em breve, d=N+1 em dia', () => {
    assert.equal(statusDoItem(base, -1, N, 0), 'atrasado');
    assert.equal(statusDoItem(base, 0, N, 0), 'vence_em_breve');
    assert.equal(statusDoItem(base, N, N, 0), 'vence_em_breve');
    assert.equal(statusDoItem(base, N + 1, N, 0), 'em_dia');
  });

  test('parcial fora da janela = entregue_parcial; parcial atrasado = atrasado', () => {
    assert.equal(statusDoItem({ ...base, quantidadeFaturada: 60 }, N + 1, N, 0), 'entregue_parcial');
    assert.equal(statusDoItem({ ...base, quantidadeFaturada: 60 }, -2, N, 0), 'atrasado');
    assert.equal(statusDoItem({ ...base, quantidadeFaturada: 60 }, 1, N, 0), 'vence_em_breve');
  });

  test('diasVenceEmBreve = 0: só "vence hoje" entra na janela', () => {
    assert.equal(statusDoItem(base, 0, 0, 0), 'vence_em_breve');
    assert.equal(statusDoItem(base, 1, 0, 0), 'em_dia');
  });
});

// -----------------------------------------------------------------------------
// §6.2 classificação dos pedidos
// -----------------------------------------------------------------------------

describe('classificarPedidos (§6.2)', () => {
  const A = '11111111000111';
  const pedidos = [
    pedido('P-1', A, [item('P-1', 1, '2026-12-20')]), // em dia
    pedido('P-2', A, [item('P-2', 1, '2026-11-20')]), // atrasado -9
    pedido('P-3', A, [item('P-3', 1, '2026-11-29')]), // vence hoje
    pedido('P-4', A, [item('P-4', 1, '2026-12-01'), item('P-4', 2, '2026-12-01')]), // tudo entregue
    pedido('P-5', A, [item('P-5', 1, '2026-12-10'), item('P-5', 2, '2026-12-10')]), // parcial em dia
    pedido('P-6', A, [item('P-6', 1, '2026-11-01', { statusManual: 'cancelado' })]), // cancelado
    pedido('P-7', A, [item('P-7', 1, '2026-11-10', { statusManual: 'cancelado' }), item('P-7', 2, '2026-12-28')]), // cancelado ignorado
    pedido('P-8', A, [item('P-8', 1, '2026-11-25'), item('P-8', 2, '2026-12-28')]), // item 1 entregue, item 2 em dia → parcial
    pedido('P-9', A, [item('P-9', 1, '2026-11-25', { statusManual: 'entregue' })]), // entregue manual
  ];
  const dados = dadosDe(pedidos, [fornecedor(A)]);
  const conf = conferenciaDe(dados, { 'P-4#1': 100, 'P-4#2': 100, 'P-5#1': 100, 'P-5#2': 40, 'P-8#1': 100 });
  const r = classificarPedidos(dados, conf, { hoje: HOJE });
  const por = Object.fromEntries(r.pedidos.map((p) => [p.numero, p]));

  test('status de cada pedido', () => {
    assert.equal(por['P-1'].status, 'em_dia');
    assert.equal(por['P-2'].status, 'atrasado');
    assert.equal(por['P-3'].status, 'vence_em_breve');
    assert.equal(por['P-4'].status, 'entregue');
    assert.equal(por['P-5'].status, 'entregue_parcial');
    assert.equal(por['P-6'].status, 'cancelado');
    assert.equal(por['P-7'].status, 'em_dia');
    assert.equal(por['P-8'].status, 'entregue_parcial');
    assert.equal(por['P-9'].status, 'entregue');
  });

  test('dias corridos, prazoReferencia, valorPendente, parcial e cobrar', () => {
    assert.equal(por['P-2'].diasParaPrazo, -9);
    assert.equal(por['P-3'].diasParaPrazo, 0);
    assert.equal(por['P-5'].parcial, true);
    assert.equal(por['P-5'].valorPendente, 60 * 10);
    assert.equal(por['P-4'].parcial, false);
    assert.equal(por['P-4'].prazoReferencia, null);
    assert.equal(por['P-4'].diasParaPrazo, null);
    assert.equal(por['P-4'].valorPendente, 0);
    assert.equal(por['P-7'].prazoReferencia, '2026-12-28'); // item cancelado não conta
    assert.equal(por['P-8'].prazoReferencia, '2026-12-28');
    assert.deepEqual(r.pedidos.filter((p) => p.cobrar).map((p) => p.numero), ['P-2', 'P-3']);
    assert.equal(por['P-1'].itens[0].diasParaPrazo, 21);
  });

  test('ordem: status, depois dias para o prazo, depois número', () => {
    assert.deepEqual(r.pedidos.map((p) => p.numero), ['P-2', 'P-3', 'P-5', 'P-8', 'P-1', 'P-7', 'P-4', 'P-9', 'P-6']);
  });

  test('não usa o relógio: outro "hoje" muda o resultado', () => {
    const r2 = classificarPedidos(dados, conf, { hoje: '2026-11-15' });
    assert.equal(r2.pedidos.find((p) => p.numero === 'P-2').status, 'em_dia');
  });

  test('hoje inválido é recusado', () => {
    assert.throws(() => classificarPedidos(dados, conf, { hoje: '29/11/2026' }), /inválida/);
  });

  test('item sem resultado da conferência → aviso e conta como nada faturado', () => {
    const c = conferenciaDe(dados);
    c.resultados = c.resultados.filter((x) => x.numeroPedido !== 'P-1');
    const r3 = classificarPedidos(dados, c, { hoje: HOJE });
    assert.equal(r3.pedidos.find((p) => p.numero === 'P-1').status, 'em_dia');
    assert.ok(r3.avisos.some((a) => a.includes('P-1')));
  });

  test('nome do fornecedor vem de fornecedores.csv', () => {
    const d2 = dadosDe([pedido('P-1', A, [item('P-1', 1, '2026-12-20')])], [fornecedor(A, { nome: 'Nome Cadastro' })]);
    assert.equal(classificarPedidos(d2, conferenciaDe(d2), { hoje: HOJE }).pedidos[0].fornecedorNome, 'Nome Cadastro');
  });
});

// -----------------------------------------------------------------------------
// §6.3 mensagens
// -----------------------------------------------------------------------------

describe('gerarMensagens (§6.3)', () => {
  const A = '11111111000111';
  const B = '22222222000122';
  const C = '33333333000133';

  function rodar(pedidos, fornecedores, faturado = {}, fab = {}) {
    const dados = dadosDe(pedidos, fornecedores, fab);
    const cls = classificarPedidos(dados, conferenciaDe(dados, faturado), { hoje: HOJE });
    return gerarMensagens(dados, cls);
  }

  test('agrupa por fornecedor: 1 mensagem com todos os pedidos a cobrar, só itens a cobrar', () => {
    const { mensagens } = rodar(
      [
        pedido('P-10', A, [item('P-10', 1, '2026-11-25'), item('P-10', 2, '2026-12-25')]),
        pedido('P-11', A, [item('P-11', 1, '2026-12-01')]),
        pedido('P-12', A, [item('P-12', 1, '2026-12-20')]), // em dia: fica de fora
        pedido('P-20', B, [item('P-20', 1, '2026-11-30')]),
      ],
      [fornecedor(A, { nome: 'Alfa Insumos' }), fornecedor(B, { nome: 'Beta Peças' })],
    );
    assert.equal(mensagens.length, 2);
    const a = mensagens.find((m) => m.fornecedorCnpj === A);
    assert.deepEqual(a.pedidos, ['P-10', 'P-11']);
    assert.equal(a.piorStatus, 'atrasado');
    assert.match(a.texto, /Pedido P-10, de 01\/11\/2026, prazo 25\/11\/2026: atrasado há 4 dias/);
    assert.match(a.texto, /- Item 1: faltam 100 un/);
    assert.doesNotMatch(a.texto, /P-10[\s\S]*Item 2: faltam/); // item 2 do P-10 está em dia
    assert.match(a.texto, /Pedido P-11, .*: vence em 2 dias/);
    assert.doesNotMatch(a.texto, /P-12/);
    assert.match(a.texto, /Pode me confirmar a nova data de entrega\?/);
    assert.match(a.texto, /Sobre o pedido P-11, que vence nos próximos dias: a entrega está mantida para o prazo\?/);
    assert.equal(a.assuntoEmail, 'Pedidos P-10 e P-11 — previsão de entrega (Empresa Teste)');
    const b = mensagens.find((m) => m.fornecedorCnpj === B);
    assert.equal(b.piorStatus, 'vence_em_breve');
    assert.match(b.texto, /vence amanhã/);
    assert.match(b.texto, /Pode me confirmar se a entrega está mantida para o prazo\?/);
    assert.doesNotMatch(b.texto, /nova data/);
    assert.equal(b.assuntoEmail, 'Pedido P-20 — previsão de entrega (Empresa Teste)');
  });

  test('ordem: piorStatus, depois nome do fornecedor', () => {
    const { mensagens } = rodar(
      [
        pedido('P-1', A, [item('P-1', 1, '2026-11-30')]),
        pedido('P-2', B, [item('P-2', 1, '2026-11-20')]),
        pedido('P-3', C, [item('P-3', 1, '2026-11-21')]),
      ],
      [fornecedor(A, { nome: 'Alfa' }), fornecedor(B, { nome: 'Zeta' }), fornecedor(C, { nome: 'Beta' })],
    );
    assert.deepEqual(mensagens.map((m) => m.fornecedorNome), ['Beta', 'Zeta', 'Alfa']);
  });

  test('estrutura: saudação, contexto, pedidos, pedido claro, agradecimento, assinatura', () => {
    const { mensagens } = rodar([pedido('P-1', A, [item('P-1', 1, '2026-11-27')])], [fornecedor(A)]);
    const t = mensagens[0].texto;
    const linhas = t.split('\n');
    assert.equal(linhas[0], 'Olá, Carlos, tudo bem?');
    assert.equal(linhas[2], 'Estou acompanhando o pedido abaixo da empresa Empresa Teste:');
    assert.ok(t.endsWith('Ana Compras\nCompradora — Empresa Teste'));
    const ordem = ['Olá, Carlos', 'Estou acompanhando', 'Pedido P-1', 'Pode me confirmar', 'Agradeço', 'Ana Compras'];
    let pos = -1;
    for (const trecho of ordem) {
      const i = t.indexOf(trecho);
      assert.ok(i > pos, `"${trecho}" fora de ordem`);
      pos = i;
    }
    assert.ok(t.length <= 700, `texto com ${t.length} caracteres`);
    assert.equal(mensagens[0].corpoEmail, t);
    assert.doesNotMatch(t, /\{(contato|fornecedor|comprador|cargo|fabrica)\}/);
  });

  test('sem contato: {contato} vira o nome do fornecedor; marcadores da fábrica trocados', () => {
    const { mensagens } = rodar(
      [pedido('P-1', A, [item('P-1', 1, '2026-11-27')])],
      [fornecedor(A, { nome: 'Gama Ltda', contatoNome: null })],
      {},
      { saudacao: 'Bom dia, {contato} ({fornecedor})! {desconhecido}', assinatura: 'Att., {comprador} | {fabrica}' },
    );
    assert.match(mensagens[0].texto, /^Bom dia, Gama Ltda \(Gama Ltda\)! \{desconhecido\}/);
    assert.match(mensagens[0].texto, /Att\., Ana Compras \| Empresa Teste$/);
    assert.equal(mensagens[0].contatoNome, null);
  });

  test('link wa.me correto e url-encoded; mailto com assunto e corpo codificados', () => {
    const { mensagens } = rodar([pedido('P-1', A, [item('P-1', 1, '2026-11-27', { descricao: 'Peça & cia 50% #1' })])], [fornecedor(A)]);
    const m = mensagens[0];
    assert.equal(m.whatsapp, '5511988887777');
    assert.ok(m.linkWhatsapp.startsWith('https://wa.me/5511988887777?text='));
    const codificado = m.linkWhatsapp.slice('https://wa.me/5511988887777?text='.length);
    assert.equal(codificado, codificarUrl(m.texto));
    assert.equal(decodeURIComponent(codificado), m.texto);
    assert.doesNotMatch(codificado, /[ \n&#%](?![0-9A-F]{2})/); // nada cru
    assert.match(codificado, /%26/); // &
    assert.match(codificado, /%0A/); // quebra de linha
    assert.equal(
      m.linkEmail,
      `mailto:vendas@fornecedor.example?subject=${codificarUrl(m.assuntoEmail)}&body=${codificarUrl(m.corpoEmail)}`,
    );
  });

  test("apóstrofo (d'água, D'Ávila) e !()* codificados nos links wa.me e mailto", () => {
    const { mensagens } = rodar(
      [pedido('P-1', A, [item('P-1', 1, '2026-11-27', { descricao: "Caixa d'água 500 L (tampa)*!" })])],
      [fornecedor(A, { contatoNome: "D'Ávila" })],
    );
    const m = mensagens[0];
    assert.match(m.texto, /Caixa d'água 500 L/);
    for (const link of [m.linkWhatsapp, m.linkEmail]) {
      assert.doesNotMatch(link, /['()*!]/, link);
      assert.match(link, /%27/);
    }
    assert.match(m.linkEmail, /^mailto:[^\s<>"']+$/); // o mesmo filtro do painel
    const corpo = m.linkEmail.split('&body=')[1];
    assert.equal(decodeURIComponent(corpo), m.corpoEmail);
    assert.equal(codificarUrl("d'água (1)!*"), 'd%27%C3%A1gua%20%281%29%21%2A');
  });

  test('alertas para o operador vêm das divergências e NÃO entram no texto', () => {
    const dados = dadosDe(
      [
        pedido('P-1', A, [item('P-1', 1, '2026-11-30')]),
        pedido('P-2', A, [item('P-2', 1, '2026-11-27'), item('P-2', 2, '2026-12-27', { statusManual: 'cancelado' })]),
        pedido('P-3', B, [item('P-3', 1, '2026-11-27')]),
      ],
      [fornecedor(A), fornecedor(B)],
    );
    const conf = conferenciaDe(dados);
    conf.notas = [{ chave: 'K77', numero: '77', serie: '2', arquivo: 'nf-77.xml', dataEmissao: '2026-11-25', emitenteCnpj: '99200002000272', emitenteNome: 'Filial X', valorTotal: 1, itens: 1, itensVinculados: 0, pedidos: [], situacao: 'com_divergencia' }];
    conf.divergencias = [
      { id: 'D001', tipo: 'FORNECEDOR_DIFERENTE', numeroPedido: 'P-1', itemSeq: null, chaveNfe: 'K77', numeroNota: '77' },
      { id: 'D002', tipo: 'PEDIDO_CANCELADO', numeroPedido: 'P-2', itemSeq: 2, chaveNfe: 'K9', numeroNota: '9' },
      { id: 'D003', tipo: 'PRECO_ACIMA', numeroPedido: 'P-3', itemSeq: 1, chaveNfe: 'K5', numeroNota: '5' },
    ];
    const cls = classificarPedidos(dados, conf, { hoje: HOJE });
    assert.equal(cls.pedidos.find((p) => p.numero === 'P-3').alertas.length, 0);
    const { mensagens } = gerarMensagens(dados, cls);
    const a = mensagens.find((m) => m.fornecedorCnpj === A);
    assert.equal(a.alertas.length, 2);
    assert.match(a.alertas.find((x) => x.includes('P-1')), /^Atenção: a NF 77, emitida por 99\.200\.002\/0002-72 \(Filial X\), cita o pedido P-1 .*antes de cobrar/);
    assert.match(a.alertas.find((x) => x.includes('P-2')), /NF 9 faturou item cancelado do pedido P-2 \(item 2\)/);
    assert.doesNotMatch(a.texto, /Atenção|NF 77|cancelad/);
    assert.deepEqual(mensagens.find((m) => m.fornecedorCnpj === B).alertas, []);
  });

  test('fornecedor sem celular → só e-mail + aviso', () => {
    const { mensagens, avisos } = rodar(
      [pedido('P-1', A, [item('P-1', 1, '2026-11-27')])],
      [fornecedor(A, { nome: 'Delta', celular: null, whatsapp: null })],
    );
    assert.equal(mensagens.length, 1);
    assert.equal(mensagens[0].whatsapp, null);
    assert.equal(mensagens[0].linkWhatsapp, null);
    assert.ok(mensagens[0].linkEmail.startsWith('mailto:vendas@fornecedor.example?subject='));
    assert.ok(avisos.some((a) => a.includes('Delta') && a.includes('sem celular') && a.includes('e-mail')));
  });

  test('celular inválido → sem link + aviso citando o número', () => {
    const { mensagens, avisos } = rodar(
      [pedido('P-1', A, [item('P-1', 1, '2026-11-27')])],
      [fornecedor(A, { nome: 'Épsilon', celular: '9999-123', whatsapp: null })],
    );
    assert.equal(mensagens[0].linkWhatsapp, null);
    assert.ok(avisos.some((a) => a.includes('9999-123') && a.includes('inválido')));
  });

  test('sem celular e sem e-mail → mensagem gerada assim mesmo + aviso', () => {
    const { mensagens, avisos } = rodar(
      [pedido('P-1', A, [item('P-1', 1, '2026-11-27')])],
      [fornecedor(A, { nome: 'Zeta', celular: null, whatsapp: null, email: null })],
    );
    assert.equal(mensagens.length, 1);
    assert.equal(mensagens[0].linkWhatsapp, null);
    assert.equal(mensagens[0].linkEmail, null);
    assert.ok(mensagens[0].texto.length > 0);
    assert.ok(avisos.some((a) => a.includes('Zeta') && a.includes('outro canal')));
  });

  test('fornecedor fora do cadastro → mensagem sem contato + aviso', () => {
    const { mensagens, avisos } = rodar([pedido('P-1', A, [item('P-1', 1, '2026-11-27')])], []);
    assert.equal(mensagens[0].fornecedorNome, `Fornecedor ${A}`);
    assert.equal(mensagens[0].whatsapp, null);
    assert.equal(mensagens[0].email, null);
    assert.ok(avisos.some((a) => a.includes('fornecedores.csv')));
  });

  test(`tom firme acima de ${LIMITE_TOM_FIRME} dias: pede plano de entrega`, () => {
    const firme = rodar([pedido('P-1', A, [item('P-1', 1, '2026-11-21')])], [fornecedor(A)]).mensagens[0].texto; // 8 dias
    assert.match(firme, /atrasado há 8 dias/);
    assert.match(firme, /plano de entrega com data firme/);
    assert.match(firme, /me avise hoje/);
    const limite = rodar([pedido('P-1', A, [item('P-1', 1, '2026-11-22')])], [fornecedor(A)]).mensagens[0].texto; // 7 dias
    assert.match(limite, /atrasado há 7 dias/);
    assert.doesNotMatch(limite, /plano de entrega/);
    assert.match(limite, /Agradeço desde já/);
    for (const t of [firme, limite]) assert.doesNotMatch(t, /multa|processo|jurídic|protesto/i); // sem ameaça
  });

  test('parcial atrasado: "(entrega parcial)" e pede a data do saldo', () => {
    const { mensagens } = rodar(
      [pedido('P-1', A, [item('P-1', 1, '2026-11-25'), item('P-1', 2, '2026-11-25', { quantidade: 200, unidadeOriginal: 'kg', descricao: 'Material X' })])],
      [fornecedor(A)],
      { 'P-1#1': 100, 'P-1#2': 180.5 },
    );
    const t = mensagens[0].texto;
    assert.match(t, /atrasado há 4 dias \(entrega parcial\)/);
    assert.match(t, /- Material X: faltam 19,5 kg/);
    assert.doesNotMatch(t, /Item 1: faltam/);
    assert.match(t, /data de entrega do saldo/);
  });

  test('vence hoje', () => {
    const t = rodar([pedido('P-1', A, [item('P-1', 1, HOJE)])], [fornecedor(A)]).mensagens[0].texto;
    assert.match(t, /: vence hoje/);
  });

  test('3 pedidos no assunto: "A, B e C"', () => {
    const { mensagens } = rodar(
      ['P-1', 'P-2', 'P-3'].map((n) => pedido(n, A, [item(n, 1, '2026-11-27')])),
      [fornecedor(A)],
    );
    assert.equal(mensagens[0].assuntoEmail, 'Pedidos P-1, P-2 e P-3 — previsão de entrega (Empresa Teste)');
    assert.match(mensagens[0].texto, /os pedidos abaixo/);
  });

  test('nada a cobrar → nenhuma mensagem', () => {
    const r = rodar([pedido('P-1', A, [item('P-1', 1, '2026-12-27')])], [fornecedor(A)]);
    assert.deepEqual(r.mensagens, []);
  });
});

describe('utilitários da cobrança', () => {
  test('formatarQuantidade: número BR, até 3 casas, sem zeros à direita', () => {
    assert.equal(formatarQuantidade(20), '20');
    assert.equal(formatarQuantidade(1234.5), '1.234,5');
    assert.equal(formatarQuantidade(1 / 3), '0,333');
    assert.equal(formatarQuantidade(2.1), '2,1');
  });

  test('trocarMarcadores', () => {
    assert.equal(trocarMarcadores('{contato}/{fabrica}/{x}', { contato: 'A', fabrica: 'B' }), 'A/B/{x}');
  });

  test('numeroWhatsapp normaliza o celular quando falta o número pronto', () => {
    assert.deepEqual(numeroWhatsapp({ celular: '+55 (21) 97777-6666', whatsapp: null }), { numero: '5521977776666', motivo: null });
    assert.deepEqual(numeroWhatsapp({ celular: '21 97777-6666', whatsapp: null }), { numero: '5521977776666', motivo: null });
    assert.deepEqual(numeroWhatsapp({ celular: '123', whatsapp: null }), { numero: null, motivo: 'invalido' });
    assert.deepEqual(numeroWhatsapp({ celular: null, whatsapp: null }), { numero: null, motivo: 'sem_celular' });
    assert.deepEqual(numeroWhatsapp(null), { numero: null, motivo: 'sem_celular' });
  });
});

// -----------------------------------------------------------------------------
// Gabarito do exemplo (ARQUITETURA.md §8), --hoje 2026-11-29
// -----------------------------------------------------------------------------

/** Quantidades faturadas no exemplo, tiradas dos XMLs (sem a NF 77, que é de outro CNPJ, e sem a duplicada). */
const FATURADO_EXEMPLO = {
  'PC-2026-101#1': 12,
  'PC-2026-101#2': 8,
  'PC-2026-102#1': 2000,
  'PC-2026-102#2': 500,
  'PC-2026-102#3': 100,
  'PC-2026-103#1': 400,
  'PC-2026-103#2': 180,
  'PC-2026-104#1': 600,
  'PC-2026-104#2': 500,
};

const CLASSIFICACAO_ESPERADA = [
  ['PC-2026-105', 'atrasado', false, -6],
  ['PC-2026-103', 'atrasado', true, -5],
  ['PC-2026-106', 'vence_em_breve', false, 2],
  ['PC-2026-104', 'entregue_parcial', true, 11],
  ['PC-2026-107', 'em_dia', false, 16],
  ['PC-2026-101', 'entregue', false, null],
  ['PC-2026-102', 'entregue', false, null],
  ['PC-2026-108', 'cancelado', false, null],
];

function conferirGabarito(dados, cls) {
  assert.deepEqual(
    cls.pedidos.map((p) => [p.numero, p.status, p.parcial, p.diasParaPrazo]),
    CLASSIFICACAO_ESPERADA,
  );
  const msg = gerarMensagens(dados, cls);
  const m = msg.mensagens;
  assert.deepEqual(
    m.map((x) => [x.fornecedorNome, x.pedidos, !!x.linkWhatsapp, !!x.linkEmail]),
    [
      ['Química Verniz Bom (fictícia)', ['PC-2026-103'], true, false],
      ['Serraria Pinheiro Alto (fictícia)', ['PC-2026-105'], true, true],
      ['Ferragens Modelo (fictícia)', ['PC-2026-106'], true, true],
    ],
  );
  return msg;
}

describe('gabarito do exemplo (§8)', () => {
  const dados = lerPastaFabrica(EXEMPLO);

  test('classificação e mensagens com conferência montada à mão', () => {
    const cls = classificarPedidos(dados, conferenciaDe(dados, FATURADO_EXEMPLO), { hoje: HOJE });
    const p104 = cls.pedidos.find((p) => p.numero === 'PC-2026-104');
    assert.equal(p104.valorPendente, 400 * 6.4);
    assert.equal(p104.prazoReferencia, '2026-12-10');
    assert.equal(p104.cobrar, false);

    const { mensagens, avisos } = conferirGabarito(dados, cls);
    const [quimica, serraria, ferragens] = mensagens;

    assert.equal(quimica.piorStatus, 'atrasado');
    assert.equal(quimica.whatsapp, '5547900000003');
    assert.equal(quimica.email, null);
    assert.match(quimica.texto, /^Olá, Roberto, tudo bem\?/);
    assert.match(quimica.texto, /Pedido PC-2026-103, de 10\/11\/2026, prazo 24\/11\/2026: atrasado há 5 dias \(entrega parcial\)/);
    assert.match(quimica.texto, /- Verniz PU fosco: faltam 20 L/);
    assert.doesNotMatch(quimica.texto, /Cola PVA/); // já entregue
    assert.match(quimica.texto, /saldo/);
    assert.ok(quimica.texto.endsWith('Marta Exemplo\nCompradora — Fábrica Exemplo Móveis'));
    assert.deepEqual(avisos, []); // Química tem celular (WhatsApp basta); Embalagens não é cobrada

    assert.match(serraria.texto, /^Olá, Seu Arno, tudo bem\?/);
    assert.match(serraria.texto, /PC-2026-105, de 10\/11\/2026, prazo 23\/11\/2026: atrasado há 6 dias\n- Tábua de pinus aparelhada 2,5x12x300 cm: faltam 6 m³/);
    assert.doesNotMatch(serraria.texto, /plano de entrega/); // 6 dias: tom normal
    assert.equal(serraria.assuntoEmail, 'Pedido PC-2026-105 — previsão de entrega (Fábrica Exemplo Móveis)');
    assert.ok(serraria.linkWhatsapp.startsWith('https://wa.me/5547900000001?text='));

    assert.equal(ferragens.piorStatus, 'vence_em_breve');
    assert.match(ferragens.texto, /PC-2026-106, de 18\/11\/2026, prazo 01\/12\/2026: vence em 2 dias\n- Puxador alumínio 128 mm: faltam 800 un/);
    assert.match(ferragens.texto, /Pode me confirmar se a entrega está mantida para o prazo\?/);

    for (const m of mensagens) {
      assert.ok(m.texto.length <= 700, `${m.fornecedorNome}: ${m.texto.length} caracteres`);
    }
  });

  test('integração com nfe + conferência reais (pula se ainda não implementadas)', (t) => {
    let conf;
    try {
      const { notas } = lerPastaNfe(dados.pastaXml);
      conf = conferir(dados, notas, { hoje: HOJE });
    } catch (e) {
      if (e instanceof ErroNaoImplementado) return t.skip('nfe/conferência ainda não implementadas');
      throw e;
    }
    const real = conferirGabarito(dados, classificarPedidos(dados, conf, { hoje: HOJE }));
    // Os TEXTOS são os mesmos da conferência montada à mão (os alertas não entram no texto).
    const manual = gerarMensagens(dados, classificarPedidos(dados, conferenciaDe(dados, FATURADO_EXEMPLO), { hoje: HOJE }));
    assert.deepEqual(real.mensagens.map((m) => m.texto), manual.mensagens.map((m) => m.texto));
    const [quimica, serraria, ferragens] = real.mensagens;
    assert.deepEqual(quimica.alertas, []);
    assert.deepEqual(serraria.alertas, []);
    assert.equal(ferragens.alertas.length, 1);
    assert.match(ferragens.alertas[0], /NF 77.*99\.200\.002\/0002-72.*PC-2026-106.*antes de cobrar/);
    assert.doesNotMatch(ferragens.texto, /NF 77|Atenção/);
  });
});
