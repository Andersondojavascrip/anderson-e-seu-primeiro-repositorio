// MÓDULO cobranca — classificação de prazos + mensagens por fornecedor.
// Contrato: src/contratos.js (ClassificarPedidos, GerarMensagens) + ARQUITETURA.md §6.
// Dono: dev-cobranca. NUNCA envia nada: só monta texto e links.
//
// Regras de data:
//   - "hoje" chega SEMPRE por parâmetro ('AAAA-MM-DD'); nada aqui consulta o relógio.
//   - Prazos em DIAS CORRIDOS (diasEntre de comum/datas.js): fim de semana e feriado contam.
//     d = prazo − hoje. d < 0 = atrasado há |d| dias; d = 0 = vence hoje (ainda não atrasou).
//   - "Vence em breve" = 0 ≤ d ≤ fabrica.diasVenceEmBreve.
//
// Tom das mensagens: educado e objetivo, sem ameaça e sem jargão de setor.
//   - Atraso de até LIMITE_TOM_FIRME dias: pede a nova data de entrega.
//   - Atraso acima de LIMITE_TOM_FIRME dias: tom mais firme, pede plano de entrega com data firme.
//   - Pedido parcial: pede a data do saldo que falta.
//   - Só vencendo: pede confirmação de que o prazo está mantido.
//
// Alertas (PedidoClassificado.alertas / MensagemCobranca.alertas): avisos ao OPERADOR, fora do
// texto enviado. Vêm das divergências FORNECEDOR_DIFERENTE e PEDIDO_CANCELADO do pedido.
// Links: codificarUrl (encodeURIComponent + !'()*) para apóstrofo não quebrar o mailto.

import { STATUS_COBRANCA, STATUS_QUE_COBRAM } from '../contratos.js';
import { diasEntre, dataIsoValida, formatarDataBr } from '../comum/datas.js';
import { celularWhatsapp, formatarCnpj } from '../comum/normalizar.js';

/**
 * Codifica para URL (wa.me / mailto) como encodeURIComponent, mas também ! ' ( ) *.
 * Sem isso, um apóstrofo ("Caixa d'água", "D'Ávila") fica cru no link e o painel o rejeita.
 */
export function codificarUrl(s) {
  return encodeURIComponent(s).replace(/[!'()*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase());
}

/** Divergências da conferência que viram alerta para o operador antes de cobrar o pedido. */
const TIPOS_QUE_ALERTAM = new Set(['FORNECEDOR_DIFERENTE', 'PEDIDO_CANCELADO']);

/**
 * Alertas para o OPERADOR (nunca entram no texto enviado), por número de pedido.
 * @returns {Map<string, string[]>}
 */
function alertasPorPedido(conferencia) {
  const notaPorChave = new Map((conferencia?.notas ?? []).map((n) => [n.chave, n]));
  const mapa = new Map();
  const vistos = new Set();
  for (const d of conferencia?.divergencias ?? []) {
    if (!TIPOS_QUE_ALERTAM.has(d.tipo) || !d.numeroPedido) continue;
    const nota = d.chaveNfe ? notaPorChave.get(d.chaveNfe) : null;
    const nf = d.numeroNota ? `a NF ${d.numeroNota}` : 'uma nota';
    let alerta;
    if (d.tipo === 'FORNECEDOR_DIFERENTE') {
      const emit = nota?.emitenteCnpj ? `, emitida por ${formatarCnpj(nota.emitenteCnpj)}${nota.emitenteNome ? ` (${nota.emitenteNome})` : ''},` : ' de outro CNPJ';
      alerta = `Atenção: ${nf}${emit} cita o pedido ${d.numeroPedido} (outro CNPJ, ex.: filial). Confira com o fornecedor antes de cobrar${d.id ? ` (ver ${d.id})` : ''}.`;
    } else {
      alerta = `Atenção: ${nf} faturou item cancelado do pedido ${d.numeroPedido}${d.itemSeq ? ` (item ${d.itemSeq})` : ''}. Confira antes de cobrar${d.id ? ` (ver ${d.id})` : ''}.`;
    }
    const k = `${d.numeroPedido}\u0000${alerta}`;
    if (vistos.has(k)) continue;
    vistos.add(k);
    if (!mapa.has(d.numeroPedido)) mapa.set(d.numeroPedido, []);
    mapa.get(d.numeroPedido).push(alerta);
  }
  return mapa;
}

/** Acima deste atraso (dias corridos) a mensagem fica mais firme e pede plano de entrega. */
export const LIMITE_TOM_FIRME = 7;

/** Tamanho-alvo do texto de WhatsApp (caracteres). Acima disso só sai aviso (o texto não é cortado). */
export const TAMANHO_ALVO_WHATSAPP = 700;
/** Acima disso o texto fica longo demais para WhatsApp: aviso sugerindo o e-mail. */
export const TAMANHO_MAXIMO_WHATSAPP = 1500;

const EPS = 1e-9;
/** Status de item que ainda têm saldo a entregar. */
const STATUS_COM_SALDO = new Set(['atrasado', 'vence_em_breve', 'entregue_parcial', 'em_dia']);
const ORDEM_STATUS = new Map(STATUS_COBRANCA.map((s, i) => [s, i]));

// -----------------------------------------------------------------------------
// Classificação
// -----------------------------------------------------------------------------

/**
 * Status de 1 item (ARQUITETURA.md §6.1). Exportada para teste.
 * @param {{statusManual: 'cancelado'|'entregue'|null, quantidadePedida: number, quantidadeFaturada: number}} item
 * @param {number} d   diasEntre(hoje, prazoEntrega)
 * @param {number} n   fabrica.diasVenceEmBreve
 * @param {number} tq  toleranciaQuantidadePct / 100
 * @returns {import('../contratos.js').StatusCobranca}
 */
export function statusDoItem(item, d, n, tq) {
  if (item.statusManual === 'cancelado') return 'cancelado';
  if (item.statusManual === 'entregue') return 'entregue';
  if (item.quantidadeFaturada >= item.quantidadePedida * (1 - tq) - EPS) return 'entregue';
  if (d < 0) return 'atrasado';
  if (d <= n) return 'vence_em_breve';
  if (item.quantidadeFaturada > 0) return 'entregue_parcial';
  return 'em_dia';
}

/**
 * @param {import('../contratos.js').Dados} dados
 * @param {import('../contratos.js').ResultadoConferencia} conferencia
 * @param {{hoje: string}} opcoes
 * @returns {import('../contratos.js').ResultadoClassificacao}
 */
export function classificarPedidos(dados, conferencia, opcoes) {
  const hoje = opcoes?.hoje;
  if (!dataIsoValida(hoje)) throw new Error(`data de referência inválida: "${hoje}" (use AAAA-MM-DD)`);

  const fabrica = dados.fabrica;
  const n = fabrica.diasVenceEmBreve;
  const tq = (fabrica.toleranciaQuantidadePct ?? 0) / 100;
  const avisos = [];

  const fornecedorPorCnpj = new Map(dados.fornecedores.map((f) => [f.cnpj, f]));
  const alertas = alertasPorPedido(conferencia);
  const resultadoPorItem = new Map();
  for (const r of conferencia?.resultados ?? []) resultadoPorItem.set(`${r.numeroPedido}\u0000${r.itemSeq}`, r);

  const pedidos = dados.pedidos.map((pedido) => {
    const itens = pedido.itens.map((it) => {
      const r = resultadoPorItem.get(`${pedido.numero}\u0000${it.itemSeq}`);
      if (!r) {
        avisos.push(`Pedido ${pedido.numero} item ${it.itemSeq}: sem resultado da conferência; considerado sem nada faturado.`);
      }
      const quantidadeFaturada = r ? r.quantidadeFaturada : 0;
      const saldo = r ? r.saldo : Math.max(0, it.quantidade - quantidadeFaturada);
      const diasParaPrazo = diasEntre(hoje, it.prazoEntrega);
      const status = statusDoItem(
        { statusManual: it.statusManual, quantidadePedida: it.quantidade, quantidadeFaturada },
        diasParaPrazo,
        n,
        tq,
      );
      return {
        itemSeq: it.itemSeq,
        codigoItem: it.codigoItem,
        descricao: it.descricao,
        unidade: it.unidade,
        unidadeOriginal: it.unidadeOriginal,
        quantidadePedida: it.quantidade,
        quantidadeFaturada,
        saldo,
        precoUnitario: it.precoUnitario,
        prazoEntrega: it.prazoEntrega,
        diasParaPrazo,
        status,
      };
    });

    const ativos = itens.filter((i) => i.status !== 'cancelado');
    const abertos = ativos.filter((i) => STATUS_COM_SALDO.has(i.status));
    const recebeuAlgo = ativos.some((i) => i.quantidadeFaturada > 0 || i.status === 'entregue');

    let status;
    if (ativos.length === 0) status = 'cancelado';
    else if (ativos.some((i) => i.status === 'atrasado')) status = 'atrasado';
    else if (ativos.some((i) => i.status === 'vence_em_breve')) status = 'vence_em_breve';
    else if (ativos.every((i) => i.status === 'entregue')) status = 'entregue';
    else if (recebeuAlgo) status = 'entregue_parcial';
    else status = 'em_dia';

    const prazoReferencia = abertos.length ? abertos.map((i) => i.prazoEntrega).sort()[0] : null;
    const valorPendente = abertos.reduce((s, i) => s + i.saldo * i.precoUnitario, 0);
    const fornecedor = fornecedorPorCnpj.get(pedido.fornecedorCnpj);

    return {
      numero: pedido.numero,
      dataPedido: pedido.dataPedido,
      fornecedorCnpj: pedido.fornecedorCnpj,
      fornecedorNome: fornecedor?.nome ?? pedido.fornecedorNome,
      status,
      parcial: recebeuAlgo && abertos.length > 0,
      cobrar: STATUS_QUE_COBRAM.includes(status),
      prazoReferencia,
      diasParaPrazo: prazoReferencia ? diasEntre(hoje, prazoReferencia) : null,
      valorPendente,
      itens,
      alertas: alertas.get(pedido.numero) ?? [],
    };
  });

  pedidos.sort(
    (a, b) =>
      ORDEM_STATUS.get(a.status) - ORDEM_STATUS.get(b.status) ||
      (a.diasParaPrazo ?? Infinity) - (b.diasParaPrazo ?? Infinity) ||
      a.numero.localeCompare(b.numero, 'pt', { numeric: true }),
  );

  return { pedidos, avisos };
}

// -----------------------------------------------------------------------------
// Mensagens
// -----------------------------------------------------------------------------

/** Troca os marcadores {contato}, {fornecedor}, {comprador}, {cargo}, {fabrica}. Desconhecido fica como está. */
export function trocarMarcadores(modelo, valores) {
  return String(modelo ?? '').replace(/\{(contato|fornecedor|comprador|cargo|fabrica)\}/g, (m, k) => valores[k] ?? m);
}

/** 20 → "20" · 1234.5 → "1.234,5" · 0.3333333 → "0,333". */
export function formatarQuantidade(n) {
  return Number(n).toLocaleString('pt-BR', { maximumFractionDigits: 3 });
}

/** "A" · "A e B" · "A, B e C". */
function listarComE(itens) {
  if (itens.length <= 1) return itens.join('');
  return `${itens.slice(0, -1).join(', ')} e ${itens[itens.length - 1]}`;
}

/** Situação do pedido em palavras ("atrasado há 6 dias", "vence hoje", "vence em 2 dias"). */
export function descreverSituacao(pedido) {
  const d = pedido.diasParaPrazo;
  let s;
  if (d < 0) s = `atrasado há ${-d} ${-d === 1 ? 'dia' : 'dias'}`;
  else if (d === 0) s = 'vence hoje';
  else if (d === 1) s = 'vence amanhã';
  else s = `vence em ${d} dias`;
  return pedido.parcial ? `${s} (entrega parcial)` : s;
}

/**
 * Número de WhatsApp pronto para wa.me (só dígitos, 55 + DDD + número) ou null.
 * Usa Fornecedor.whatsapp (já normalizado pela entrada) e, se faltar, tenta o celular.
 * @returns {{numero: string|null, motivo: 'sem_celular'|'invalido'|null}}
 */
export function numeroWhatsapp(fornecedor) {
  const valido = (d) => typeof d === 'string' && /^55\d{10,11}$/.test(d);
  if (fornecedor && valido(fornecedor.whatsapp)) return { numero: fornecedor.whatsapp, motivo: null };
  if (!fornecedor?.celular) return { numero: null, motivo: 'sem_celular' };
  try {
    const d = celularWhatsapp(fornecedor.celular);
    return valido(d) ? { numero: d, motivo: null } : { numero: null, motivo: 'invalido' };
  } catch {
    return { numero: null, motivo: 'invalido' };
  }
}

/** Monta o texto da mensagem para 1 fornecedor. */
function montarTexto(fabrica, fornecedorNome, contatoNome, pedidos) {
  const valores = {
    contato: contatoNome || fornecedorNome,
    fornecedor: fornecedorNome,
    comprador: fabrica.comprador?.nome ?? '',
    cargo: fabrica.comprador?.cargo ?? '',
    fabrica: fabrica.nome,
  };
  const linhas = [];
  linhas.push(trocarMarcadores(fabrica.saudacao, valores));
  linhas.push('');
  linhas.push(
    pedidos.length === 1
      ? `Estou acompanhando o pedido abaixo da empresa ${fabrica.nome}:`
      : `Estou acompanhando os pedidos abaixo da empresa ${fabrica.nome}:`,
  );

  for (const p of pedidos) {
    linhas.push('');
    linhas.push(
      `Pedido ${p.numero}, de ${formatarDataBr(p.dataPedido)}, prazo ${formatarDataBr(p.prazoReferencia)}: ${descreverSituacao(p)}`,
    );
    for (const it of p.itens) {
      if (!STATUS_QUE_COBRAM.includes(it.status)) continue;
      linhas.push(`- ${it.descricao}: faltam ${formatarQuantidade(it.saldo)} ${it.unidadeOriginal ?? it.unidade}`);
    }
  }

  const atrasados = pedidos.filter((p) => p.status === 'atrasado');
  const vencendo = pedidos.filter((p) => p.status === 'vence_em_breve');
  const parciais = pedidos.filter((p) => p.parcial);
  const maiorAtraso = atrasados.reduce((m, p) => Math.max(m, -p.diasParaPrazo), 0);

  linhas.push('');
  const pedido = [];
  if (atrasados.length) {
    pedido.push('Pode me confirmar a nova data de entrega?');
    if (maiorAtraso > LIMITE_TOM_FIRME) {
      pedido.push(
        `Como o atraso já passa de ${LIMITE_TOM_FIRME} dias e isso afeta o nosso planejamento, ` +
          'preciso que você me envie um plano de entrega com data firme para cada item em aberto.',
      );
    }
    if (vencendo.length) {
      pedido.push(
        vencendo.length === 1
          ? `Sobre o pedido ${vencendo[0].numero}, que vence nos próximos dias: a entrega está mantida para o prazo?`
          : `Sobre os pedidos ${listarComE(vencendo.map((p) => p.numero))}, que vencem nos próximos dias: a entrega está mantida para o prazo?`,
      );
    }
  } else {
    pedido.push('Pode me confirmar se a entrega está mantida para o prazo?');
  }
  if (parciais.length) {
    pedido.push(
      parciais.length === 1 && pedidos.length > 1
        ? `No pedido ${parciais[0].numero}, que chegou em parte, preciso também da data de entrega do saldo.`
        : 'Parte já foi entregue; preciso também da data de entrega do saldo que falta.',
    );
  }
  linhas.push(pedido.join(' '));
  linhas.push('');
  linhas.push(
    maiorAtraso > LIMITE_TOM_FIRME
      ? 'Se houver algum impedimento, me avise hoje para combinarmos uma solução. Agradeço e fico no aguardo do seu retorno.'
      : 'Agradeço desde já e fico no aguardo da sua confirmação.',
  );
  linhas.push('');
  linhas.push(trocarMarcadores(fabrica.assinatura, valores));
  return linhas.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

/**
 * @param {import('../contratos.js').Dados} dados
 * @param {import('../contratos.js').ResultadoClassificacao} classificacao
 * @returns {{mensagens: import('../contratos.js').MensagemCobranca[], avisos: string[]}}
 */
export function gerarMensagens(dados, classificacao) {
  const fabrica = dados.fabrica;
  const fornecedorPorCnpj = new Map(dados.fornecedores.map((f) => [f.cnpj, f]));
  const avisos = [];

  // Agrupa por fornecedor, mantendo a ordem da classificação.
  const grupos = new Map();
  for (const p of classificacao.pedidos) {
    if (!p.cobrar) continue;
    if (!grupos.has(p.fornecedorCnpj)) grupos.set(p.fornecedorCnpj, []);
    grupos.get(p.fornecedorCnpj).push(p);
  }

  const mensagens = [];
  for (const [cnpj, pedidos] of grupos) {
    const fornecedor = fornecedorPorCnpj.get(cnpj) ?? null;
    const fornecedorNome = fornecedor?.nome ?? pedidos[0].fornecedorNome;
    const contatoNome = fornecedor?.contatoNome ?? null;
    if (!fornecedor) {
      avisos.push(`Fornecedor ${fornecedorNome}: não está em fornecedores.csv; a mensagem saiu sem contato, celular e e-mail.`);
    }

    const texto = montarTexto(fabrica, fornecedorNome, contatoNome, pedidos);
    const numeros = pedidos.map((p) => p.numero);
    const assuntoEmail = `${numeros.length === 1 ? 'Pedido' : 'Pedidos'} ${listarComE(numeros)} — previsão de entrega (${fabrica.nome})`;
    const corpoEmail = texto;

    const { numero: whatsapp, motivo } = numeroWhatsapp(fornecedor);
    const email = fornecedor?.email || null;
    const linkWhatsapp = whatsapp ? `https://wa.me/${whatsapp}?text=${codificarUrl(texto)}` : null;
    const linkEmail = email
      ? `mailto:${email}?subject=${codificarUrl(assuntoEmail)}&body=${codificarUrl(corpoEmail)}`
      : null;

    if (fornecedor) {
      if (!whatsapp && !email) {
        avisos.push(`Fornecedor ${fornecedorNome}: sem celular válido e sem e-mail; copie a mensagem e envie por outro canal.`);
      } else if (!whatsapp) {
        avisos.push(
          motivo === 'invalido'
            ? `Fornecedor ${fornecedorNome}: celular "${fornecedor.celular}" inválido (precisa de DDD + número); mensagem só por e-mail.`
            : `Fornecedor ${fornecedorNome}: sem celular cadastrado; mensagem só por e-mail.`,
        );
      }
    }
    if (whatsapp && texto.length > TAMANHO_MAXIMO_WHATSAPP) {
      avisos.push(
        `Fornecedor ${fornecedorNome}: mensagem com ${texto.length} caracteres, longa para WhatsApp; prefira o e-mail.`,
      );
    }

    mensagens.push({
      fornecedorCnpj: cnpj,
      fornecedorNome,
      contatoNome,
      pedidos: numeros,
      piorStatus: pedidos.some((p) => p.status === 'atrasado') ? 'atrasado' : 'vence_em_breve',
      texto,
      whatsapp,
      linkWhatsapp,
      email,
      assuntoEmail,
      corpoEmail,
      linkEmail,
      alertas: pedidos.flatMap((p) => p.alertas ?? []),
    });
  }

  mensagens.sort(
    (a, b) =>
      ORDEM_STATUS.get(a.piorStatus) - ORDEM_STATUS.get(b.piorStatus) ||
      a.fornecedorNome.localeCompare(b.fornecedorNome, 'pt'),
  );
  return { mensagens, avisos };
}
