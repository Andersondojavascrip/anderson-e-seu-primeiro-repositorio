// divergencias.csv, cobrancas.csv e mensagens.md (texto puro, sem I/O).
// Contrato: ARQUITETURA.md §7. Dono: dev-painel.
// Todo CSV passa por montarCsv (src/comum/csv-seguro.js): ';', vírgula decimal,
// BOM UTF-8, CRLF e neutralização de fórmulas (=, +, -, @, tab, CR).

import { montarCsv } from '../comum/csv-seguro.js';
import { formatarDataBr } from '../comum/datas.js';
import { formatarCnpj } from '../comum/normalizar.js';
import { MARCA, PRODUTO, ROTULO_SEVERIDADE, ROTULO_DIVERGENCIA, ROTULO_STATUS } from '../contratos.js';
import { arred, linkWhatsappSeguro, linkEmailSeguro, textoAlerta } from './formatos.js';

export const COLUNAS_DIVERGENCIAS = Object.freeze([
  'id', 'severidade', 'tipo', 'tipo_descricao', 'fornecedor', 'fornecedor_cnpj', 'pedido', 'item_pedido',
  'nota', 'chave_nfe', 'arquivo_xml', 'item_nota', 'codigo_item', 'descricao_item', 'esperado', 'encontrado',
  'diferenca_pct', 'mensagem',
]);

export const COLUNAS_COBRANCAS = Object.freeze([
  'status', 'pedido', 'data_pedido', 'fornecedor', 'fornecedor_cnpj', 'item', 'codigo_item', 'descricao',
  'unidade', 'quantidade_pedida', 'quantidade_faturada', 'saldo', 'prazo_entrega', 'dias_para_prazo',
  'valor_pendente_item', 'cobrar', 'contato', 'celular', 'email',
]);

/** Status de item que entram em cobrancas.csv. */
export const STATUS_NO_CSV_COBRANCAS = Object.freeze(['atrasado', 'vence_em_breve', 'entregue_parcial', 'em_dia']);

const cnpjOuVazio = (c) => (c ? formatarCnpj(c) : null);

/**
 * @param {import('../contratos.js').ResultadoConferencia} conferencia
 * @returns {string}
 */
export function csvDivergencias(conferencia) {
  const linhas = conferencia.divergencias.map((d) => ({
    id: d.id,
    severidade: ROTULO_SEVERIDADE[d.severidade] ?? d.severidade,
    tipo: d.tipo,
    tipo_descricao: ROTULO_DIVERGENCIA[d.tipo] ?? d.tipo,
    fornecedor: d.fornecedorNome,
    fornecedor_cnpj: cnpjOuVazio(d.fornecedorCnpj),
    pedido: d.numeroPedido,
    item_pedido: d.itemSeq,
    nota: d.numeroNota,
    chave_nfe: d.chaveNfe,
    arquivo_xml: d.arquivo,
    item_nota: d.nItemNota,
    codigo_item: d.codigoItem,
    descricao_item: d.descricao,
    esperado: d.esperado,
    encontrado: d.encontrado,
    diferenca_pct: arred(d.diferencaPct, 2),
    mensagem: d.mensagem,
  }));
  return montarCsv([...COLUNAS_DIVERGENCIAS], linhas);
}

/**
 * Índice "numeroPedido|itemSeq" → ItemPedido (para achar o preço unitário).
 * @param {import('../contratos.js').Dados} dados
 */
function indiceItensPedido(dados) {
  const m = new Map();
  for (const p of dados.pedidos ?? []) for (const it of p.itens ?? []) m.set(`${p.numero}|${it.itemSeq}`, it);
  return m;
}

/**
 * @param {import('../contratos.js').Dados} dados
 * @param {import('../contratos.js').ResultadoCobranca} cobranca
 * @param {import('../contratos.js').ResultadoConferencia} [conferencia]  Fallback do preço (resultados[].precoPedido).
 * @returns {string}
 */
export function csvCobrancas(dados, cobranca, conferencia) {
  const itensPedido = indiceItensPedido(dados);
  const fornecedores = new Map((dados.fornecedores ?? []).map((f) => [f.cnpj, f]));
  const precoConferencia = new Map(
    (conferencia?.resultados ?? []).map((r) => [`${r.numeroPedido}|${r.itemSeq}`, r.precoPedido]),
  );
  const linhas = [];
  for (const p of cobranca.pedidos) {
    const f = fornecedores.get(p.fornecedorCnpj);
    const itens = [...p.itens].sort((a, b) => a.itemSeq - b.itemSeq);
    for (const it of itens) {
      if (!STATUS_NO_CSV_COBRANCAS.includes(it.status)) continue;
      const chave = `${p.numero}|${it.itemSeq}`;
      const preco = itensPedido.get(chave)?.precoUnitario ?? precoConferencia.get(chave) ?? null;
      linhas.push({
        status: ROTULO_STATUS[it.status] ?? it.status,
        pedido: p.numero,
        data_pedido: formatarDataBr(p.dataPedido),
        fornecedor: p.fornecedorNome,
        fornecedor_cnpj: cnpjOuVazio(p.fornecedorCnpj),
        item: it.itemSeq,
        codigo_item: it.codigoItem,
        descricao: it.descricao,
        unidade: it.unidade,
        quantidade_pedida: it.quantidadePedida,
        quantidade_faturada: it.quantidadeFaturada,
        saldo: it.saldo,
        prazo_entrega: formatarDataBr(it.prazoEntrega),
        dias_para_prazo: it.diasParaPrazo,
        valor_pendente_item: preco == null ? null : arred(it.saldo * preco, 2),
        cobrar: Boolean(p.cobrar),
        contato: f?.contatoNome ?? null,
        celular: f?.celular ?? null,
        email: f?.email ?? null,
      });
    }
  }
  return montarCsv([...COLUNAS_COBRANCAS], linhas);
}

/** Cerca de bloco de código que não colide com o texto (```, senão ~~~~, senão crases mais longas). */
export function cercaPara(texto) {
  if (!texto.includes('```')) return '```';
  if (!texto.includes('~~~~')) return '~~~~';
  const maior = Math.max(...(texto.match(/`+/g) ?? ['']).map((s) => s.length));
  return '`'.repeat(Math.max(3, maior + 1));
}

/** Texto de 1 linha para Markdown: tira quebras e escapa caracteres de marcação. */
function mdLinha(s) {
  return String(s ?? '')
    .replace(/[\r\n]+/g, ' ')
    .replace(/([\\`*_[\]<>#|])/g, '\\$1');
}

/**
 * @param {import('../contratos.js').Dados} dados
 * @param {import('../contratos.js').ResultadoCobranca} cobranca
 * @param {{hoje: string}} opcoes
 * @returns {string}
 */
export function markdownMensagens(dados, cobranca, opcoes) {
  const out = [];
  out.push(`# Acompanhamento de pedidos — ${mdLinha(dados.fabrica?.nome)}`);
  out.push('');
  out.push(`Data de referência: ${formatarDataBr(opcoes.hoje)} · ${PRODUTO} (${MARCA})`);
  out.push('');
  out.push('> **Nada foi enviado: revise e envie você mesmo.**');
  out.push('');
  const msgs = cobranca.mensagens ?? [];
  if (msgs.length === 0) {
    out.push('Nenhum pedido para acompanhar hoje.');
    out.push('');
    return out.join('\n');
  }
  out.push(`${msgs.length} ${msgs.length === 1 ? 'mensagem pronta' : 'mensagens prontas'}.`);
  out.push('');
  for (const m of msgs) {
    out.push(`## ${mdLinha(m.fornecedorNome)} (${formatarCnpj(m.fornecedorCnpj)})`);
    out.push('');
    out.push(`- Situação: ${ROTULO_STATUS[m.piorStatus] ?? m.piorStatus}`);
    out.push(`- Pedidos: ${m.pedidos.map(mdLinha).join(', ')}`);
    if (m.contatoNome) out.push(`- Contato: ${mdLinha(m.contatoNome)}`);
    const wa = linkWhatsappSeguro(m.linkWhatsapp);
    out.push(wa ? `- WhatsApp: <${wa}>` : '- WhatsApp: sem celular cadastrado');
    const mail = linkEmailSeguro(m.linkEmail);
    if (m.email) out.push(`- E-mail: ${mdLinha(m.email)}${mail ? ` (<${mail}>)` : ''}`);
    else out.push('- E-mail: sem e-mail cadastrado');
    out.push(`- Assunto do e-mail: ${mdLinha(m.assuntoEmail)}`);
    for (const a of m.alertas ?? []) out.push(`- **Atenção:** ${mdLinha(textoAlerta(a))}`);
    out.push('');
    const cerca = cercaPara(m.texto ?? '');
    out.push(`${cerca}text`);
    out.push(m.texto ?? '');
    out.push(cerca);
    out.push('');
  }
  out.push('---');
  out.push(`${PRODUTO} — ${MARCA}`);
  out.push('');
  return out.join('\n');
}
