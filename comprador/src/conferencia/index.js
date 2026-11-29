// MÓDULO conferencia — pedido × nota × recebimento.
// Contrato: src/contratos.js (Conferir) + ARQUITETURA.md §5.2–5.4.
// Dono: dev-conferencia.
//
// SÍNCRONA e PURA: não lê disco, não olha o relógio ("hoje" vem por parâmetro).

import { SEVERIDADES, SEVERIDADE_POR_TIPO, TIPOS_DIVERGENCIA } from '../contratos.js';
import { chavePedido, normalizarCodigo, normalizarTexto, formatarCnpj } from '../comum/normalizar.js';
import { formatarDataBr, diasEntre } from '../comum/datas.js';
import { centavos, qtd, reais, numeroBr, pct, tolerancia, listaPt } from './formatar.js';

const EPS = 1e-9;

/** Similaridade mínima (Dice sobre palavras) para o 3º nível de vínculo provável. */
export const SIMILARIDADE_MINIMA = 0.75;

// ---------------------------------------------------------------------------
// Similaridade de descrição (3º nível do vínculo provável)

function palavras(s) {
  return normalizarTexto(s).split(' ').filter((p) => p.length > 0);
}

/**
 * Similaridade entre duas descrições (0..1): coeficiente de Dice sobre o conjunto de
 * palavras normalizadas (sem acento/caixa). Conservadora: se as palavras com número
 * (medidas: "450mm", "20kg", "128") forem diferentes, devolve 0 — "Corrediça 450 mm"
 * nunca casa com "Corrediça 350 mm".
 * @param {string} a
 * @param {string} b
 * @returns {number}
 */
export function similaridadeDescricao(a, b) {
  const A = new Set(palavras(a));
  const B = new Set(palavras(b));
  if (A.size === 0 || B.size === 0) return 0;
  const numA = [...A].filter((p) => /\d/.test(p)).sort().join(' ');
  const numB = [...B].filter((p) => /\d/.test(p)).sort().join(' ');
  if (numA !== numB) return 0;
  let comum = 0;
  for (const p of A) if (B.has(p)) comum++;
  if (comum < 2) return 0;
  return (2 * comum) / (A.size + B.size);
}

// ---------------------------------------------------------------------------

/**
 * @param {import('../contratos.js').Dados} dados
 * @param {import('../contratos.js').NotaFiscal[]} notas
 * @param {{hoje: string}} opcoes
 * @returns {import('../contratos.js').ResultadoConferencia}
 */
export function conferir(dados, notas, opcoes) {
  const hoje = opcoes?.hoje;
  if (typeof hoje !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(hoje)) {
    throw new Error('conferir: opcoes.hoje deve ser uma data AAAA-MM-DD');
  }
  const { fabrica } = dados;
  const tpPct = fabrica.toleranciaPrecoPct ?? 2;
  const tqPct = fabrica.toleranciaQuantidadePct ?? 0;
  const tp = tpPct / 100;
  const tq = tqPct / 100;

  /** @type {string[]} */ const avisos = [];
  /** @type {Omit<import('../contratos.js').Divergencia, 'id'>[]} */ const divs = [];

  // ---- Passo 0: índices --------------------------------------------------
  /** @type {Map<string, import('../contratos.js').Pedido>} */ const pedidosPorChave = new Map();
  /** @type {Map<string, import('../contratos.js').Fornecedor>} */ const fornecedorPorCnpj = new Map();
  for (const f of dados.fornecedores ?? []) fornecedorPorCnpj.set(f.cnpj, f);

  /**
   * Estado mutável de cada item de pedido durante a conferência.
   * @typedef {{pedido: import('../contratos.js').Pedido, item: import('../contratos.js').ItemPedido,
   *   entregas: import('../contratos.js').Entrega[], faturada: number, notas: Set<string>}} EstadoItem
   */
  /** @type {EstadoItem[]} */ const estados = [];
  /** @type {Map<string, EstadoItem[]>} */ const itensAtivosPorCnpj = new Map();
  /** @type {Map<import('../contratos.js').ItemPedido, EstadoItem>} */ const estadoDoItem = new Map();

  for (const p of dados.pedidos) {
    pedidosPorChave.set(p.chave, p);
    for (const it of p.itens) {
      const e = { pedido: p, item: it, entregas: [], faturada: 0, notas: new Set() };
      estados.push(e);
      estadoDoItem.set(it, e);
      if (!p.cancelado && it.statusManual !== 'cancelado') {
        if (!itensAtivosPorCnpj.has(p.fornecedorCnpj)) itensAtivosPorCnpj.set(p.fornecedorCnpj, []);
        itensAtivosPorCnpj.get(p.fornecedorCnpj).push(e);
      }
    }
  }

  const nomeFornecedor = (cnpj, pedido, emitenteNome) =>
    (cnpj && fornecedorPorCnpj.get(cnpj)?.nome) || pedido?.fornecedorNome || emitenteNome || null;

  const cnpjTxt = (c) => (c ? formatarCnpj(c) : '(sem CNPJ)');
  const saldoDe = (e) => Math.max(0, qtd(e.item.quantidade - e.faturada));
  const rotuloNota = (n, nomeForn) => `NF ${n.numero}${n.serie && n.serie !== '1' ? ` série ${n.serie}` : ''} (${nomeForn})`;

  /** Cria uma divergência com todos os campos do contrato. */
  function div(tipo, campos) {
    divs.push({
      tipo,
      severidade: SEVERIDADE_POR_TIPO[tipo],
      mensagem: campos.mensagem,
      fornecedorCnpj: campos.fornecedorCnpj ?? null,
      fornecedorNome: campos.fornecedorNome ?? null,
      numeroPedido: campos.numeroPedido ?? null,
      itemSeq: campos.itemSeq ?? null,
      chaveNfe: campos.chaveNfe ?? null,
      numeroNota: campos.numeroNota ?? null,
      arquivo: campos.arquivo ?? null,
      nItemNota: campos.nItemNota ?? null,
      codigoItem: campos.codigoItem ?? null,
      descricao: campos.descricao ?? null,
      esperado: campos.esperado ?? null,
      encontrado: campos.encontrado ?? null,
      diferencaPct: campos.diferencaPct ?? null,
    });
    return divs[divs.length - 1];
  }

  /** Campos comuns de uma divergência ligada a uma nota (e, se houver, a um item de pedido). */
  function baseNota(nota, pedido, extra = {}) {
    const cnpj = pedido?.fornecedorCnpj ?? nota.emitente.cnpj ?? nota.emitente.cpf ?? null;
    return {
      fornecedorCnpj: cnpj,
      fornecedorNome: nomeFornecedor(cnpj, pedido, nota.emitente.nome),
      numeroPedido: pedido?.numero ?? null,
      chaveNfe: nota.chave,
      numeroNota: nota.numero,
      arquivo: nota.arquivo,
      ...extra,
    };
  }

  /**
   * Escolhe entre candidatos: com saldo primeiro, depois menor prazo, depois menor
   * número de pedido / itemSeq (ARQUITETURA §5.2 passo 3.2).
   * @param {EstadoItem[]} cands
   */
  function escolher(cands) {
    if (cands.length === 0) return null;
    return [...cands].sort((a, b) => {
      const sa = saldoDe(a) > EPS ? 0 : 1;
      const sb = saldoDe(b) > EPS ? 0 : 1;
      if (sa !== sb) return sa - sb;
      if (a.item.prazoEntrega !== b.item.prazoEntrega) return a.item.prazoEntrega < b.item.prazoEntrega ? -1 : 1;
      if (a.pedido.numero !== b.pedido.numero) return a.pedido.numero < b.pedido.numero ? -1 : 1;
      return a.item.itemSeq - b.item.itemSeq;
    })[0];
  }

  const casaCodigo = (it, e) => {
    const c = normalizarCodigo(it.codigo);
    if (!c) return false;
    return c === normalizarCodigo(e.item.codigoFornecedor) || c === normalizarCodigo(e.item.codigoItem);
  };
  const casaDescricao = (it, e) => {
    const d = normalizarTexto(it.descricao);
    return d !== '' && d === normalizarTexto(e.item.descricao);
  };

  // ---- Passo 1: duplicadas -----------------------------------------------
  /** @type {Map<string, import('../contratos.js').NotaFiscal>} */ const vistaPorChave = new Map();
  /** @type {Map<string, import('../contratos.js').NotaFiscal>} */ const vistaPorNumero = new Map();
  /** @type {Set<import('../contratos.js').NotaFiscal>} */ const duplicadas = new Set();
  /** @type {import('../contratos.js').NotaFiscal[]} */ const notasValidas = [];

  for (const n of notas) {
    const idEmit = n.emitente.cnpj ?? n.emitente.cpf ?? '';
    const kNum = `${idEmit}|${n.serie}|${n.numero}`;
    const original = vistaPorChave.get(n.chave) ?? vistaPorNumero.get(kNum);
    if (original) {
      duplicadas.add(n);
      const mesmaChave = original.chave === n.chave;
      // pedido citado (item ou cabeçalho) → fornecedor do pedido
      let pedido = null;
      for (const it of n.itens) {
        const p = it.numeroPedido ? pedidosPorChave.get(chavePedido(it.numeroPedido)) : null;
        if (p) { pedido = p; break; }
      }
      const b = baseNota(n, pedido);
      div('NOTA_DUPLICADA', {
        ...b,
        mensagem: mesmaChave
          ? `${rotuloNota(n, b.fornecedorNome)} chegou de novo no arquivo ${n.arquivo}: é a mesma nota (mesma chave de acesso) do arquivo ${original.arquivo}. A cópia foi ignorada na conferência; não lance nem pague duas vezes.`
          : `${rotuloNota(n, b.fornecedorNome)} no arquivo ${n.arquivo} tem o mesmo número e série, do mesmo emitente, que a nota do arquivo ${original.arquivo}, mas com chave de acesso diferente. Ficou valendo a do arquivo ${original.arquivo}; confirme com o fornecedor qual nota vale (uma delas pode ter sido cancelada) antes de lançar.`,
      });
      continue;
    }
    vistaPorChave.set(n.chave, n);
    vistaPorNumero.set(kNum, n);
    notasValidas.push(n);
  }

  // ---- Passos 2 e 3: destinatário e vínculo de cada item ----------------
  /** Vínculo de cada item de nota: `${chave}#${nItem}` → EstadoItem */
  /** @type {Map<string, EstadoItem>} */ const vinculoDoItemNota = new Map();
  /** @type {Map<import('../contratos.js').NotaFiscal, {vinculados: number, pedidos: string[]}>} */
  const resumoVinculo = new Map();

  for (const n of notasValidas) {
    const emitCnpj = n.emitente.cnpj ?? n.emitente.cpf ?? null;
    const nomeEmit = nomeFornecedor(emitCnpj, null, n.emitente.nome);
    if (!n.emitente.cnpj) avisos.push(`${n.arquivo}: emitente sem CNPJ (CPF): a conferência compara pelo CPF.`);

    // Passo 2
    if (fabrica.cnpj && n.destinatario.cnpj !== fabrica.cnpj) {
      const b = baseNota(n, null);
      div('DESTINATARIO_DIFERENTE', {
        ...b,
        mensagem: `${rotuloNota(n, b.fornecedorNome)} foi emitida para ${n.destinatario.cnpj ? cnpjTxt(n.destinatario.cnpj) : n.destinatario.cpf ? `o CPF ${n.destinatario.cpf}` : 'destinatário sem CNPJ'}${n.destinatario.nome ? ` (${n.destinatario.nome})` : ''}, não para o CNPJ da empresa ${cnpjTxt(fabrica.cnpj)}. Não lance: peça ao fornecedor para cancelar e emitir de novo para o CNPJ certo (carta de correção não troca o destinatário).`,
      });
    }

    let vinculados = 0;
    let houveFornecedorDiferente = false;
    /** @type {string[]} */ const pedidosAtendidos = [];
    /** @type {Set<string>} */ const pedidosNaoEncontrados = new Set();
    /** @type {object[]} */ const itensNaoPedidos = [];

    for (const it of n.itens) {
      /** @type {EstadoItem|null} */ let alvo = null;
      /** @type {'pedido'|'provavel'} */ let vinculo = 'pedido';
      let criterio = '';
      let pedidoCitado = null;

      // 3.1 com número de pedido
      if (it.numeroPedido && chavePedido(it.numeroPedido)) {
        const p = pedidosPorChave.get(chavePedido(it.numeroPedido));
        if (p && p.fornecedorCnpj !== emitCnpj) {
          houveFornecedorDiferente = true;
          const b = baseNota(n, p, { nItemNota: it.nItem, codigoItem: it.codigo, descricao: it.descricao });
          div('FORNECEDOR_DIFERENTE', {
            ...b,
            mensagem: `NF ${n.numero} emitida por ${cnpjTxt(emitCnpj)} (${n.emitente.nome}) cita o pedido ${p.numero}, que é de ${cnpjTxt(p.fornecedorCnpj)} (${b.fornecedorNome}). Confirme antes de lançar: o pedido é de outro CNPJ (filial ou outra empresa); peça ao fornecedor a nota pelo CNPJ do pedido ou ajuste o pedido.`,
          });
          continue;
        }
        if (p) {
          pedidoCitado = p;
          const doPedido = p.itens.map((i) => estadoDoItem.get(i));
          const peloNItem = it.itemPedido != null ? doPedido.find((e) => e.item.itemSeq === it.itemPedido) ?? null : null;
          alvo =
            peloNItem ??
            escolher(doPedido.filter((e) => casaCodigo(it, e))) ??
            escolher(doPedido.filter((e) => casaDescricao(it, e)));
          // nItemPed parece errado: o item apontado não bate nem por código nem por descrição,
          // mas outro item do mesmo pedido bate → usa esse (vínculo provável, com aviso).
          if (peloNItem && !casaCodigo(it, peloNItem) && !casaDescricao(it, peloNItem)) {
            const outro =
              escolher(doPedido.filter((e) => e !== peloNItem && casaCodigo(it, e))) ??
              escolher(doPedido.filter((e) => e !== peloNItem && casaDescricao(it, e)));
            if (outro) {
              alvo = outro;
              vinculo = 'provavel';
              criterio = `${casaCodigo(it, outro) ? 'pelo código' : 'pela descrição'} do item, porque o nº do item do pedido na nota (nItemPed=${it.itemPedido}) parece errado: o item ${it.itemPedido} do pedido é "${peloNItem.item.descricao}"`;
            }
          }
          if (!alvo) {
            itensNaoPedidos.push(
              baseNota(n, p, {
                nItemNota: it.nItem,
                codigoItem: it.codigo,
                descricao: it.descricao,
                mensagem: `${rotuloNota(n, nomeFornecedor(p.fornecedorCnpj, p, n.emitente.nome))}: item ${it.nItem} "${it.descricao}" (${numeroBr(it.quantidade)} ${it.unidadeOriginal || it.unidade}, ${reais(it.valorTotal)}) não está no pedido ${p.numero}. Não lance sem aprovação: devolva ao fornecedor ou peça ao solicitante um pedido para ele.`,
              }),
            );
            continue;
          }
        } else {
          pedidosNaoEncontrados.add(it.numeroPedido);
        }
      }

      // 3.2 vínculo provável (sem número de pedido ou pedido não encontrado)
      if (!alvo && !pedidoCitado) {
        const cands = itensAtivosPorCnpj.get(emitCnpj) ?? [];
        vinculo = 'provavel';
        alvo = escolher(cands.filter((e) => casaCodigo(it, e)));
        criterio = 'pelo código do item';
        if (!alvo) {
          alvo = escolher(cands.filter((e) => casaDescricao(it, e)));
          criterio = 'pela descrição igual';
        }
        if (!alvo) {
          // 3º nível: descrição parecida (melhor nota de similaridade; empate → regra de escolha)
          let melhor = 0;
          let melhores = [];
          for (const e of cands) {
            const s = similaridadeDescricao(it.descricao, e.item.descricao);
            if (s < SIMILARIDADE_MINIMA) continue;
            if (s > melhor + EPS) { melhor = s; melhores = [e]; } else if (Math.abs(s - melhor) <= EPS) melhores.push(e);
          }
          alvo = escolher(melhores);
          criterio = `pela descrição parecida (${Math.round(melhor * 100)}% das palavras)`;
        }
        if (!alvo) {
          itensNaoPedidos.push(
            baseNota(n, null, {
              nItemNota: it.nItem,
              codigoItem: it.codigo,
              descricao: it.descricao,
              mensagem: `${rotuloNota(n, nomeEmit)}: item ${it.nItem} "${it.descricao}" (código ${it.codigo}, ${numeroBr(it.quantidade)} ${it.unidadeOriginal || it.unidade}, ${reais(it.valorTotal)}) não corresponde a nenhum item de pedido em aberto deste fornecedor. Não lance sem aprovação: devolva ao fornecedor ou peça ao solicitante um pedido para ele.`,
            }),
          );
          continue;
        }
      }

      // 3.3 / 3.4 vínculo achado
      const { pedido, item } = alvo;
      vinculados++;
      if (!pedidosAtendidos.includes(pedido.numero)) pedidosAtendidos.push(pedido.numero);
      vinculoDoItemNota.set(`${n.chave}#${it.nItem}`, alvo);
      alvo.entregas.push({
        chaveNfe: n.chave,
        numeroNota: n.numero,
        dataEmissao: n.dataEmissao,
        nItem: it.nItem,
        quantidade: it.quantidade,
        valorUnitario: it.valorUnitario,
        vinculo,
        quantidadeRecebida: null,
      });
      alvo.faturada = qtd(alvo.faturada + it.quantidade);
      alvo.notas.add(n.numero);

      const nomeP = nomeFornecedor(pedido.fornecedorCnpj, pedido, n.emitente.nome);
      const campos = baseNota(n, pedido, {
        itemSeq: item.itemSeq,
        nItemNota: it.nItem,
        codigoItem: item.codigoItem,
        descricao: item.descricao,
      });

      if (vinculo === 'provavel') {
        div('VINCULO_PROVAVEL', {
          ...campos,
          mensagem: `${rotuloNota(n, nomeP)}: item ${it.nItem} "${it.descricao}" foi ligado ao pedido ${pedido.numero} item ${item.itemSeq} (${item.descricao}) ${criterio}${pedidoCitado ? '' : `, porque a nota não traz o número do pedido${pedidosNaoEncontrados.has(it.numeroPedido) ? ' válido' : ''}`}. Confirme antes de lançar${pedidoCitado ? ' e peça ao fornecedor para corrigir o nItemPed nas próximas notas' : ''}.`,
        });
      }

      if (pedido.cancelado || item.statusManual === 'cancelado') {
        div('PEDIDO_CANCELADO', {
          ...campos,
          mensagem: `${rotuloNota(n, nomeP)}: item ${it.nItem} "${it.descricao}" foi faturado para o pedido ${pedido.numero} item ${item.itemSeq}, que está CANCELADO. Não lance: recuse ou devolva a mercadoria, ou confirme com o solicitante se o cancelamento foi desfeito.`,
        });
      }

      const limite = item.precoUnitario * (1 + tp) + 0.005;
      if (it.valorUnitario > limite + EPS) {
        const difUn = it.valorUnitario - item.precoUnitario;
        const credito = centavos(difUn * it.quantidade);
        const dPct = ((it.valorUnitario - item.precoUnitario) / item.precoUnitario) * 100;
        div('PRECO_ACIMA', {
          ...campos,
          esperado: item.precoUnitario,
          encontrado: it.valorUnitario,
          diferencaPct: dPct,
          mensagem: `${rotuloNota(n, nomeP)}: ${item.descricao} a ${reais(it.valorUnitario)}; no pedido ${pedido.numero} item ${item.itemSeq} é ${reais(item.precoUnitario)} (${pct(dPct)}, tolerância ${tolerancia(tpPct)}). Cobrar crédito de ${reais(credito)} do fornecedor (${numeroBr(it.quantidade)} ${it.unidadeOriginal || it.unidade} × ${reais(difUn)}) antes de pagar.`,
        });
      }

      if (it.unidade !== item.unidade) {
        div('UNIDADE_DIFERENTE', {
          ...campos,
          mensagem: `${rotuloNota(n, nomeP)}: item ${it.nItem} "${it.descricao}" veio em ${it.unidadeOriginal || it.unidade}; no pedido ${pedido.numero} item ${item.itemSeq} está em ${item.unidadeOriginal || item.unidade}. As quantidades foram comparadas sem conversão: conferir com o almoxarifado quanto veio de fato na unidade do pedido.`,
        });
      }
    }

    // pedidos citados que não existem (1 por nota + número)
    for (const numCitado of pedidosNaoEncontrados) {
      const b = baseNota(n, null);
      div('PEDIDO_NAO_ENCONTRADO', {
        ...b,
        mensagem: `${rotuloNota(n, b.fornecedorNome)} cita o pedido "${numCitado}", que não está na planilha de pedidos. Confira o número com o fornecedor (os itens foram procurados pelo código e pela descrição nos pedidos em aberto dele).`,
      });
    }

    // 3.5 NOTA_SEM_PEDIDO no lugar dos ITEM_NAO_PEDIDO
    const semPedidosAtivos = (itensAtivosPorCnpj.get(emitCnpj) ?? []).length === 0;
    if (vinculados === 0 && !houveFornecedorDiferente && semPedidosAtivos && itensNaoPedidos.length > 0) {
      const b = baseNota(n, null);
      div('NOTA_SEM_PEDIDO', {
        ...b,
        mensagem: `${rotuloNota(n, b.fornecedorNome)}, ${reais(n.valorTotal)}, emitida por ${cnpjTxt(emitCnpj)}: nenhum item corresponde a pedido e este fornecedor não tem pedido em aberto na planilha. Não lance nem pague: confirme com o solicitante quem comprou; se ninguém pediu, recuse a nota.`,
      });
    } else {
      for (const c of itensNaoPedidos) div('ITEM_NAO_PEDIDO', c);
    }

    resumoVinculo.set(n, { vinculados, pedidos: pedidosAtendidos });
  }

  // ---- Passo 4: recebimentos (contagem física) ---------------------------
  /** @type {Map<string, {nota: import('../contratos.js').NotaFiscal, item: import('../contratos.js').ItemNota, soma: number, linhas: number[]}>} */
  const contagens = new Map();
  for (const r of dados.recebimentos ?? []) {
    let nota = null;
    if (r.chaveNfe) nota = notasValidas.find((n) => n.chave === r.chaveNfe) ?? null;
    if (!nota && r.numeroNf) {
      nota = notasValidas.find((n) => n.numero === r.numeroNf && (!r.fornecedorCnpj || (n.emitente.cnpj ?? n.emitente.cpf) === r.fornecedorCnpj)) ?? null;
    }
    let item = null;
    if (nota) {
      const cod = normalizarCodigo(r.codigoItem);
      item = nota.itens.find((i) => normalizarCodigo(i.codigo) === cod) ?? null;
      if (!item) {
        item = nota.itens.find((i) => {
          const e = vinculoDoItemNota.get(`${nota.chave}#${i.nItem}`);
          return e && normalizarCodigo(e.item.codigoItem) === cod;
        }) ?? null;
      }
    }
    if (!nota || !item) {
      const idNota = r.chaveNfe ? `chave ${r.chaveNfe}` : `NF ${r.numeroNf}${r.fornecedorCnpj ? ` de ${cnpjTxt(r.fornecedorCnpj)}` : ''}`;
      const cnpj = nota ? nota.emitente.cnpj : r.fornecedorCnpj;
      div('RECEBIMENTO_SEM_NOTA', {
        fornecedorCnpj: cnpj ?? null,
        fornecedorNome: nomeFornecedor(cnpj, null, nota?.emitente.nome),
        chaveNfe: nota?.chave ?? r.chaveNfe ?? null,
        numeroNota: nota?.numero ?? r.numeroNf ?? null,
        arquivo: nota?.arquivo ?? null,
        codigoItem: r.codigoItem,
        encontrado: r.quantidadeRecebida,
        mensagem: nota
          ? `recebimentos.csv, linha ${r.linhaOrigem}: o item "${r.codigoItem}" não foi encontrado na NF ${nota.numero} (${nota.arquivo}). Conferir com o almoxarifado o código digitado (use o código da nota ou o código interno do pedido).`
          : `recebimentos.csv, linha ${r.linhaOrigem}: contagem de ${numeroBr(r.quantidadeRecebida)} do item "${r.codigoItem}" para a ${idNota}, mas essa nota não está na pasta xml/. Peça o XML ao fornecedor ou confira a chave/número digitado com o almoxarifado.`,
      });
      continue;
    }
    const k = `${nota.chave}#${item.nItem}`;
    const c = contagens.get(k) ?? { nota, item, soma: 0, linhas: [] };
    c.soma = qtd(c.soma + r.quantidadeRecebida);
    c.linhas.push(r.linhaOrigem);
    contagens.set(k, c);
  }

  for (const [k, c] of contagens) {
    const { nota, item, soma } = c;
    const e = vinculoDoItemNota.get(k) ?? null;
    if (e) {
      const ent = e.entregas.find((x) => x.chaveNfe === nota.chave && x.nItem === item.nItem);
      if (ent) ent.quantidadeRecebida = soma;
    }
    const dif = qtd(soma - item.quantidade);
    if (Math.abs(dif) <= EPS) continue;
    const pedido = e?.pedido ?? null;
    const nomeF = nomeFornecedor(pedido?.fornecedorCnpj ?? nota.emitente.cnpj, pedido, nota.emitente.nome);
    const un = item.unidadeOriginal || item.unidade;
    const campos = baseNota(nota, pedido, {
      itemSeq: e?.item.itemSeq ?? null,
      nItemNota: item.nItem,
      codigoItem: e?.item.codigoItem ?? item.codigo,
      descricao: e?.item.descricao ?? item.descricao,
      esperado: item.quantidade,
      encontrado: soma,
      diferencaPct: item.quantidade > 0 ? (dif / item.quantidade) * 100 : null,
    });
    const desc = e?.item.descricao ?? item.descricao;
    const linhas = `recebimentos.csv, linha${c.linhas.length > 1 ? 's' : ''} ${listaPt(c.linhas.map(String))}`;
    if (dif < 0) {
      const falta = -dif;
      const credito = centavos(falta * item.valorUnitario);
      div('RECEBIDO_MENOR', {
        ...campos,
        mensagem: `${rotuloNota(nota, nomeF)}: ${desc} — a nota diz ${numeroBr(item.quantidade)} ${un}, a contagem física deu ${numeroBr(soma)} ${un} (faltam ${numeroBr(falta)} ${un}; ${linhas}). Conferir com o almoxarifado e, confirmada a falta, cobrar crédito de ${reais(credito)} do fornecedor (ou a reposição) antes de pagar.`,
      });
    } else {
      div('RECEBIDO_MAIOR', {
        ...campos,
        mensagem: `${rotuloNota(nota, nomeF)}: ${desc} — a nota diz ${numeroBr(item.quantidade)} ${un}, a contagem física deu ${numeroBr(soma)} ${un} (${numeroBr(dif)} ${un} a mais; ${linhas}). Conferir com o almoxarifado; o excedente não está na nota: devolva ou peça nota complementar ao fornecedor.`,
      });
    }
  }

  // ---- Passo 5: agregado por item de pedido ------------------------------
  /** @type {import('../contratos.js').ResultadoItem[]} */ const resultados = [];
  for (const e of estados) {
    const { pedido, item } = e;
    e.entregas.sort((a, b) =>
      a.dataEmissao !== b.dataEmissao ? (a.dataEmissao < b.dataEmissao ? -1 : 1) : a.chaveNfe !== b.chaveNfe ? (a.chaveNfe < b.chaveNfe ? -1 : 1) : a.nItem - b.nItem,
    );
    const faturada = qtd(e.entregas.reduce((s, x) => s + x.quantidade, 0));
    const pedida = item.quantidade;
    const saldo = Math.max(0, qtd(pedida - faturada));
    resultados.push({
      numeroPedido: pedido.numero,
      chavePedido: pedido.chave,
      itemSeq: item.itemSeq,
      fornecedorCnpj: pedido.fornecedorCnpj,
      codigoItem: item.codigoItem,
      descricao: item.descricao,
      unidade: item.unidade,
      quantidadePedida: pedida,
      precoPedido: item.precoUnitario,
      prazoEntrega: item.prazoEntrega,
      statusManual: item.statusManual,
      quantidadeFaturada: faturada,
      saldo,
      entregas: e.entregas,
    });

    const cancelado = pedido.cancelado || item.statusManual === 'cancelado';
    const nomeP = nomeFornecedor(pedido.fornecedorCnpj, pedido, null);
    const campos = {
      fornecedorCnpj: pedido.fornecedorCnpj,
      fornecedorNome: nomeP,
      numeroPedido: pedido.numero,
      itemSeq: item.itemSeq,
      codigoItem: item.codigoItem,
      descricao: item.descricao,
    };
    const un = item.unidade;
    const nfs = [...new Set(e.entregas.map((x) => x.numeroNota))];
    const nfsTxt = nfs.length ? ` (NF ${listaPt(nfs)})` : '';
    if (cancelado) continue; // já sinalizado por PEDIDO_CANCELADO se houve nota

    if (faturada > pedida * (1 + tq) + EPS) {
      const exc = qtd(faturada - pedida);
      div('QUANTIDADE_MAIOR', {
        ...campos,
        esperado: pedida,
        encontrado: faturada,
        diferencaPct: ((faturada - pedida) / pedida) * 100,
        mensagem: `Pedido ${pedido.numero} item ${item.itemSeq} (${item.descricao}, ${nomeP}): faturado ${numeroBr(faturada)} de ${numeroBr(pedida)} ${un}${nfsTxt}, ${numeroBr(exc)} ${un} a mais que o pedido${tqPct > 0 ? ` (tolerância ${tolerancia(tqPct)})` : ''}. Recuse ou devolva o excedente, ou cobrar crédito de ${reais(centavos(exc * item.precoUnitario))} do fornecedor se não for ficar com ele.`,
      });
    } else if (faturada > EPS && faturada < pedida * (1 - tq) - EPS) {
      div('QUANTIDADE_MENOR', {
        ...campos,
        esperado: pedida,
        encontrado: faturada,
        diferencaPct: ((faturada - pedida) / pedida) * 100,
        mensagem: `Pedido ${pedido.numero} item ${item.itemSeq} (${item.descricao}, ${nomeP}): faturado ${numeroBr(faturada)} de ${numeroBr(pedida)} ${un}${nfsTxt} — entrega parcial, saldo de ${numeroBr(saldo)} ${un} a entregar (prazo ${formatarDataBr(item.prazoEntrega)}). Pague só o que veio e acompanhe o saldo com o fornecedor.`,
      });
    } else if (faturada <= EPS && item.statusManual !== 'entregue' && item.prazoEntrega < hoje) {
      const dias = -diasEntre(hoje, item.prazoEntrega);
      div('PEDIDO_SEM_NOTA_VENCIDO', {
        ...campos,
        mensagem: `Pedido ${pedido.numero} item ${item.itemSeq} (${item.descricao}, ${nomeP}): prazo ${formatarDataBr(item.prazoEntrega)} venceu há ${dias} dia${dias === 1 ? '' : 's'} e nenhuma nota chegou (${numeroBr(pedida)} ${un}). Cobrar o fornecedor uma nova data de entrega (há mensagem pronta na cobrança).`,
      });
    }
  }

  // ---- Ordenação e numeração (§5.4) --------------------------------------
  const ordSev = (s) => SEVERIDADES.indexOf(s);
  const ordTipo = (t) => TIPOS_DIVERGENCIA.indexOf(t);
  const nullUltimo = (a, b, cmp) => (a == null && b == null ? 0 : a == null ? 1 : b == null ? -1 : cmp(a, b));
  const ordenadas = divs
    .map((d, i) => ({ d, i }))
    .sort((x, y) => {
      const a = x.d;
      const b = y.d;
      return (
        ordSev(a.severidade) - ordSev(b.severidade) ||
        (a.fornecedorNome ?? '').localeCompare(b.fornecedorNome ?? '', 'pt') ||
        nullUltimo(a.numeroPedido, b.numeroPedido, (p, q) => p.localeCompare(q, 'pt', { numeric: true })) ||
        nullUltimo(a.numeroNota, b.numeroNota, (p, q) => Number(p) - Number(q)) ||
        nullUltimo(a.nItemNota, b.nItemNota, (p, q) => p - q) ||
        ordTipo(a.tipo) - ordTipo(b.tipo) ||
        x.i - y.i
      );
    })
    .map(({ d }, i) => ({ id: `D${String(i + 1).padStart(3, '0')}`, ...d }));

  // ---- Resumo das notas ---------------------------------------------------
  /** @type {import('../contratos.js').ResumoNota[]} */
  const resumoNotas = notas.map((n) => {
    const rv = resumoVinculo.get(n);
    let situacao = 'ok';
    if (duplicadas.has(n)) situacao = 'duplicada';
    else if (ordenadas.some((d) => d.severidade !== 'info' && d.arquivo === n.arquivo)) situacao = 'com_divergencia';
    return {
      chave: n.chave,
      numero: n.numero,
      serie: n.serie,
      arquivo: n.arquivo,
      dataEmissao: n.dataEmissao,
      emitenteCnpj: n.emitente.cnpj,
      emitenteNome: n.emitente.nome,
      valorTotal: n.valorTotal,
      itens: n.itens.length,
      itensVinculados: rv?.vinculados ?? 0,
      pedidos: rv?.pedidos ?? [],
      situacao,
    };
  });

  return { resultados, notas: resumoNotas, divergencias: ordenadas, avisos };
}
