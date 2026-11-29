// Helpers de formatação e cálculos de apoio do módulo painel (sem I/O).
// Dono: dev-painel.

import { SEVERIDADES } from '../contratos.js';

/** 1234.5 → "R$ 1.234,50". null/inválido → "—". */
export function brl(n) {
  if (n == null || !Number.isFinite(n)) return '—';
  return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

/** Quantidade em PT-BR: 1950 → "1.950" · 2.5 → "2,5". */
export function qtd(n) {
  if (n == null || !Number.isFinite(n)) return '—';
  return n.toLocaleString('pt-BR', { maximumFractionDigits: 3 });
}

/** 4.6979 → "+4,70%". */
export function pct(n) {
  if (n == null || !Number.isFinite(n)) return '—';
  const s = n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${n > 0 ? '+' : ''}${s}%`;
}

/** Arredonda para `casas` decimais (para colunas de CSV). null → null. */
export function arred(n, casas = 2) {
  if (n == null || !Number.isFinite(n)) return null;
  const f = 10 ** casas;
  return Math.round((n + Number.EPSILON * Math.sign(n)) * f) / f;
}

/** Texto curto para "dias para o prazo". */
export function textoDias(d) {
  if (d == null || !Number.isFinite(d)) return '—';
  if (d < 0) return `${-d} dia${d === -1 ? '' : 's'} de atraso`;
  if (d === 0) return 'vence hoje';
  return `faltam ${d} dia${d === 1 ? '' : 's'}`;
}

/** Plural simples: plural(2, 'nota', 'notas'). */
export function plural(n, um, varios) {
  return n === 1 ? um : varios;
}

/** Ordena divergências por severidade (estável: mantém a ordem §5.4 dentro de cada severidade). */
export function ordenarPorSeveridade(divergencias) {
  const pos = (s) => {
    const i = SEVERIDADES.indexOf(s);
    return i < 0 ? SEVERIDADES.length : i;
  };
  return divergencias
    .map((d, i) => ({ d, i }))
    .sort((a, b) => pos(a.d.severidade) - pos(b.d.severidade) || a.i - b.i)
    .map((x) => x.d);
}

/** Aceita só links wa.me e mailto (defesa: nada de javascript:, http externo etc.). */
export function linkWhatsappSeguro(link) {
  return typeof link === 'string' && /^https:\/\/wa\.me\/\d{8,15}(\?|$)/.test(link) ? link : null;
}
export function linkEmailSeguro(link) {
  return typeof link === 'string' && /^mailto:[^\s<>"']+$/i.test(link) ? link : null;
}

/**
 * Ação sugerida por tipo de divergência (português simples, para o comprador).
 * @type {Record<import('../contratos.js').TipoDivergencia, string>}
 */
/** Tira um "Atenção:" do começo do alerta (o painel e o .md já põem o rótulo). */
export function textoAlerta(a) {
  return String(a ?? '').replace(/^\s*aten[çc][ãa]o\s*[:\-–—]\s*/i, '');
}

export const ACAO_SUGERIDA = Object.freeze({
  NOTA_DUPLICADA: 'Não lance nem pague esta cópia: a mesma nota já foi lida em outro arquivo.',
  NOTA_SEM_PEDIDO: 'Não lance. Pergunte ao fornecedor qual pedido esta nota atende ou recuse a nota.',
  FORNECEDOR_DIFERENTE:
    'Não lance ainda. Pergunte ao fornecedor por que outro CNPJ (filial) faturou: peça nota pelo CNPJ certo ou ajuste o pedido se a troca foi combinada.',
  PEDIDO_CANCELADO: 'Não receba nem lance: o pedido foi cancelado. Combine a recusa ou devolução com o fornecedor.',
  ITEM_NAO_PEDIDO: 'Não pague esse item sem conferir: se não foi combinado, devolva ou peça abatimento; se foi, inclua no pedido.',
  PRECO_ACIMA: 'Antes de pagar, peça ao fornecedor o abatimento da diferença de preço (no boleto ou por nota de ajuste).',
  QUANTIDADE_MAIOR: 'Confira se o excedente foi combinado; se não, devolva ou peça abatimento.',
  QUANTIDADE_MENOR: 'Confirme com o fornecedor quando chega o saldo que falta.',
  PEDIDO_NAO_ENCONTRADO: 'Confira o número do pedido com o fornecedor e corrija a planilha se foi erro de digitação.',
  DESTINATARIO_DIFERENTE: 'Confira se a nota foi emitida para o CNPJ certo da empresa antes de lançar.',
  RECEBIDO_MENOR: 'Pague só o que chegou: peça ao fornecedor o complemento ou o abatimento da falta.',
  RECEBIDO_MAIOR: 'Reconte; se confirmar, avise o fornecedor do excedente.',
  RECEBIMENTO_SEM_NOTA: 'Coloque o XML dessa nota na pasta xml/ ou corrija a linha em recebimentos.csv.',
  UNIDADE_DIFERENTE: 'Confira se a unidade da nota (ex.: caixa × unidade) é a mesma do pedido antes de comparar quantidades.',
  PEDIDO_SEM_NOTA_VENCIDO: 'Fale com o fornecedor: a mensagem pronta está na seção Acompanhamento de pedidos.',
  VINCULO_PROVAVEL: 'Confirme que a nota é deste pedido e peça ao fornecedor para informar o nº do pedido nas próximas notas.',
});

/**
 * Valor em R$ que uma divergência pode custar se a nota for paga sem resolver.
 * Só para os tipos em que dá para calcular com os dados do contrato:
 *  - PRECO_ACIMA:      (preço nota − preço pedido) × quantidade da entrega
 *  - QUANTIDADE_MAIOR: (faturado − pedido) × preço do pedido
 *  - RECEBIDO_MENOR:   (qtd nota − contagem) × preço da nota
 *  - NOTA_DUPLICADA / NOTA_SEM_PEDIDO: valor total da nota
 * Demais tipos → null (não entram na soma).
 * @param {import('../contratos.js').Divergencia} d
 * @param {import('../contratos.js').ResultadoConferencia} conferencia
 * @returns {number|null}
 */
export function valorDaDivergencia(d, conferencia) {
  const resultado = () =>
    (conferencia.resultados ?? []).find((r) => r.numeroPedido === d.numeroPedido && r.itemSeq === d.itemSeq) ?? null;
  const entrega = (r) => r?.entregas?.find((e) => e.chaveNfe === d.chaveNfe && e.nItem === d.nItemNota) ?? null;
  const ok = (n) => n != null && Number.isFinite(n);
  switch (d.tipo) {
    case 'PRECO_ACIMA': {
      const e = entrega(resultado());
      if (!e || !ok(d.esperado) || !ok(d.encontrado)) return null;
      return Math.max(0, (d.encontrado - d.esperado) * e.quantidade);
    }
    case 'QUANTIDADE_MAIOR': {
      const r = resultado();
      if (!r || !ok(d.esperado) || !ok(d.encontrado)) return null;
      return Math.max(0, (d.encontrado - d.esperado) * r.precoPedido);
    }
    case 'RECEBIDO_MENOR': {
      const r = resultado();
      const e = entrega(r);
      if (!ok(d.esperado) || !ok(d.encontrado)) return null;
      const preco = e?.valorUnitario ?? r?.precoPedido;
      if (!ok(preco)) return null;
      return Math.max(0, (d.esperado - d.encontrado) * preco);
    }
    case 'NOTA_DUPLICADA':
    case 'NOTA_SEM_PEDIDO': {
      const n = (conferencia.notas ?? []).find((x) => x.arquivo === d.arquivo);
      return n && ok(n.valorTotal) ? n.valorTotal : null;
    }
    default:
      return null;
  }
}
