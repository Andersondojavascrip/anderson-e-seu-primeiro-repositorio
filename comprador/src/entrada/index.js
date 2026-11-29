// Leitor da pasta da empresa → objeto `dados` normalizado (ver src/contratos.js).
//
// Pasta esperada:
//   fabrica.json        dados da empresa compradora + regras (tolerâncias, prazo de aviso)
//   pedidos.csv         1 linha por ITEM de pedido de compra
//   fornecedores.csv    1 linha por fornecedor (contato para cobrança)
//   recebimentos.csv    (OPCIONAL) contagem física no recebimento
//   xml/                XMLs de NF-e recebidas (lidos pelo módulo nfe, não aqui)
//
// Estratégia (igual ao motor): juntar TODOS os problemas e lançar um único
// ErroEntrada no fim, para corrigir tudo de uma vez.

import { existsSync } from 'node:fs';
import path from 'node:path';
import { lerCsv, ErroCsv } from '../comum/csv.js';
import * as conv from '../comum/conversores.js';
import { ErroCampo } from '../comum/conversores.js';
import { lerTextoArquivo } from '../comum/texto.js';
import { ErroEntrada } from '../comum/erros.js';
import {
  normalizarCnpj,
  cnpjDvValido,
  formatarCnpj,
  normalizarChaveNfe,
  normalizarNumeroNf,
  normalizarUnidade,
  celularWhatsapp,
  chavePedido,
} from '../comum/normalizar.js';
import { validarFabrica } from './fabrica.js';

export { ErroEntrada } from '../comum/erros.js';
export { formatarProblema } from '../comum/erros.js';

/** Nomes dos arquivos de entrada. */
export const ARQUIVOS_ENTRADA = Object.freeze({
  fabrica: 'fabrica.json',
  pedidos: 'pedidos.csv',
  fornecedores: 'fornecedores.csv',
  recebimentos: 'recebimentos.csv',
  pastaXml: 'xml',
});

const STATUS_MANUAL = {
  cancelado: 'cancelado',
  cancelada: 'cancelado',
  cancelar: 'cancelado',
  entregue: 'entregue',
  recebido: 'entregue',
  encerrado: 'entregue',
  finalizado: 'entregue',
};
const txt = (t) => t;

// ---------------------------------------------------------------------------
// Especificação das colunas. `obrig` = célula não pode ser vazia.
// `conv(texto, ctx)` recebe a célula NÃO vazia; ctx = {avisos, onde}.
// Coluna opcional vazia → null. Coluna opcional ausente do cabeçalho → null.
// ---------------------------------------------------------------------------

/** @type {Record<string, {obrig: boolean, conv: (t: string, ctx: {avisos: string[], onde: string}) => any}>} */
export const COLUNAS_PEDIDOS = {
  numero_pedido: { obrig: true, conv: txt },
  data_pedido: { obrig: true, conv: (t) => conv.data(t) },
  fornecedor_cnpj: { obrig: true, conv: (t, ctx) => normalizarCnpj(t, ctx) },
  fornecedor_nome: { obrig: true, conv: txt },
  item_seq: { obrig: true, conv: conv.inteiroPositivo },
  codigo_item: { obrig: true, conv: txt },
  codigo_fornecedor: { obrig: false, conv: txt },
  descricao: { obrig: true, conv: txt },
  unidade: { obrig: true, conv: txt },
  quantidade: { obrig: true, conv: conv.positivo },
  preco_unitario: { obrig: true, conv: conv.positivo },
  prazo_entrega: { obrig: true, conv: (t) => conv.data(t) },
  status_manual: { obrig: false, conv: (t) => conv.enumerado(t, STATUS_MANUAL, '"cancelado", "entregue" ou deixe vazio') },
  observacao: { obrig: false, conv: txt },
};

export const COLUNAS_FORNECEDORES = {
  cnpj: { obrig: true, conv: (t, ctx) => normalizarCnpj(t, ctx) },
  nome: { obrig: true, conv: txt },
  contato_nome: { obrig: false, conv: txt },
  celular: { obrig: false, conv: txt }, // convertido depois (erro vira aviso, não bloqueia)
  email: { obrig: false, conv: email },
  observacao: { obrig: false, conv: txt },
};

export const COLUNAS_RECEBIMENTOS = {
  chave_nfe: { obrig: false, conv: normalizarChaveNfe },
  numero_nf: { obrig: false, conv: normalizarNumeroNf },
  fornecedor_cnpj: { obrig: false, conv: (t, ctx) => normalizarCnpj(t, ctx) },
  codigo_item: { obrig: true, conv: txt },
  quantidade_recebida: { obrig: true, conv: conv.naoNegativo },
  data_recebimento: { obrig: true, conv: (t) => conv.data(t) },
  observacao: { obrig: false, conv: txt },
};

function email(t) {
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(t)) throw new ErroCampo(`e-mail "${t}" inválido`);
  return t;
}

/**
 * Lê um CSV e converte cada linha segundo a especificação.
 * @returns {{numero: number, v: Record<string, any>}[]}  só as linhas sem erro de conversão
 */
function lerTabela(pasta, arquivo, spec, problemas, avisos) {
  const caminho = path.join(pasta, arquivo);
  if (!existsSync(caminho)) {
    problemas.push({ arquivo, linha: null, coluna: null, mensagem: 'arquivo não encontrado na pasta' });
    return [];
  }
  let csv;
  try {
    csv = lerCsv(lerTextoArquivo(caminho, arquivo, avisos), { arquivo });
  } catch (e) {
    if (!(e instanceof ErroCsv)) throw e;
    const mensagem = e.message.replace(/^[^:]*?: /, '');
    problemas.push({ arquivo, linha: e.linha, coluna: null, mensagem });
    return [];
  }
  const faltando = Object.entries(spec)
    .filter(([c, s]) => s.obrig && !csv.colunas.includes(c))
    .map(([c]) => c);
  if (faltando.length > 0) {
    problemas.push({ arquivo, linha: 1, coluna: null, mensagem: `faltam colunas obrigatórias no cabeçalho: ${faltando.join(', ')}` });
    return [];
  }
  const desconhecidas = csv.colunas.filter((c) => !(c in spec));
  if (desconhecidas.length > 0) {
    avisos.push(`${arquivo}: coluna(s) ignorada(s) por não fazerem parte do modelo: ${desconhecidas.join(', ')}.`);
  }
  const resultado = [];
  for (const l of csv.linhas) {
    const v = {};
    let ok = true;
    const ctx = { avisos, onde: `${arquivo}, linha ${l.numero}` };
    for (const [col, s] of Object.entries(spec)) {
      const bruto = l.valores[col] ?? '';
      if (bruto === '') {
        if (s.obrig) {
          problemas.push({ arquivo, linha: l.numero, coluna: col, mensagem: 'célula obrigatória vazia' });
          ok = false;
        }
        v[col] = null;
        continue;
      }
      try {
        v[col] = s.conv(bruto, ctx);
      } catch (e) {
        if (!(e instanceof ErroCampo)) throw e;
        problemas.push({ arquivo, linha: l.numero, coluna: col, mensagem: e.message });
        ok = false;
      }
    }
    if (ok) resultado.push({ numero: l.numero, v });
  }
  return resultado;
}

/** Avisa (não bloqueia) CNPJ com dígito verificador errado — 1 aviso por CNPJ. */
function avisarDv(cnpj, onde, avisos, jaAvisados) {
  if (cnpjDvValido(cnpj) || jaAvisados.has(cnpj)) return;
  jaAvisados.add(cnpj);
  avisos.push(`${onde}: CNPJ ${formatarCnpj(cnpj)} tem dígito verificador inválido — confira (a conferência com as notas usa o CNPJ como está).`);
}

/**
 * Transforma "Fábrica Exemplo Móveis" em "fabrica-exemplo-moveis".
 * @param {string} s
 */
export function slugificar(s) {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Lê e valida a pasta da empresa.
 * @param {string} pasta  Caminho (relativo ao cwd ou absoluto).
 * @returns {import('../contratos.js').Dados}
 * @throws {ErroEntrada} com TODOS os problemas encontrados.
 */
export function lerPastaFabrica(pasta) {
  const abs = path.resolve(pasta);
  /** @type {import('../comum/erros.js').Problema[]} */
  const problemas = [];
  /** @type {string[]} */
  const avisos = [];
  const dvAvisados = new Set();

  if (!existsSync(abs)) {
    throw new ErroEntrada([{ arquivo: abs, linha: null, coluna: null, mensagem: 'pasta não encontrada' }]);
  }

  // --- fabrica.json ---------------------------------------------------------
  let fabrica = null;
  const caminhoFabrica = path.join(abs, ARQUIVOS_ENTRADA.fabrica);
  if (!existsSync(caminhoFabrica)) {
    problemas.push({ arquivo: 'fabrica.json', linha: null, coluna: null, mensagem: 'arquivo não encontrado na pasta' });
  } else {
    let json;
    try {
      json = JSON.parse(lerTextoArquivo(caminhoFabrica, 'fabrica.json', avisos));
    } catch (e) {
      problemas.push({ arquivo: 'fabrica.json', linha: null, coluna: null, mensagem: `JSON inválido (${e.message})` });
    }
    if (json !== undefined) {
      const r = validarFabrica(json);
      if (r.ok) fabrica = r.fabrica;
      else for (const p of r.problemas) problemas.push({ arquivo: 'fabrica.json', linha: null, coluna: p.campo, mensagem: p.mensagem });
    }
  }

  // --- pedidos.csv ----------------------------------------------------------
  const arqP = ARQUIVOS_ENTRADA.pedidos;
  const linhasPed = lerTabela(abs, arqP, COLUNAS_PEDIDOS, problemas, avisos);
  /** @type {Map<string, import('../contratos.js').Pedido>} */
  const porChave = new Map();
  for (const { numero, v } of linhasPed) {
    const erro = (coluna, mensagem) => problemas.push({ arquivo: arqP, linha: numero, coluna, mensagem });
    const chave = chavePedido(v.numero_pedido);
    if (chave === '') {
      erro('numero_pedido', `"${v.numero_pedido}" não tem letras nem números`);
      continue;
    }
    if (v.prazo_entrega < v.data_pedido) {
      erro('prazo_entrega', `prazo de entrega (${v.prazo_entrega}) antes da data do pedido (${v.data_pedido})`);
      continue;
    }
    avisarDv(v.fornecedor_cnpj, `${arqP}, linha ${numero}`, avisos, dvAvisados);
    let ped = porChave.get(chave);
    if (ped) {
      if (ped.numero !== v.numero_pedido) {
        erro('numero_pedido', `"${v.numero_pedido}" e "${ped.numero}" (linha ${ped.linhas[0]}) viram o mesmo pedido; escreva igual nas duas linhas`);
        continue;
      }
      if (ped.fornecedorCnpj !== v.fornecedor_cnpj) {
        erro('fornecedor_cnpj', `pedido ${ped.numero} com CNPJ diferente da linha ${ped.linhas[0]} (${formatarCnpj(ped.fornecedorCnpj)}); um pedido é de um fornecedor só`);
        continue;
      }
      if (ped.dataPedido !== v.data_pedido) {
        erro('data_pedido', `pedido ${ped.numero} com data diferente da linha ${ped.linhas[0]} (${ped.dataPedido})`);
        continue;
      }
      const repetido = ped.itens.find((i) => i.itemSeq === v.item_seq);
      if (repetido) {
        erro('item_seq', `item ${v.item_seq} do pedido ${ped.numero} repetido (já aparece na linha ${repetido.linhaOrigem})`);
        continue;
      }
      if (ped.fornecedorNome !== v.fornecedor_nome) {
        avisos.push(`${arqP}, linha ${numero}: nome do fornecedor diferente da linha ${ped.linhas[0]} no pedido ${ped.numero}; usei "${ped.fornecedorNome}".`);
      }
    } else {
      ped = {
        numero: v.numero_pedido,
        chave,
        dataPedido: v.data_pedido,
        fornecedorCnpj: v.fornecedor_cnpj,
        fornecedorNome: v.fornecedor_nome,
        itens: [],
        prazoEntrega: v.prazo_entrega,
        cancelado: false,
        valorTotal: 0,
        linhas: [],
      };
      porChave.set(chave, ped);
    }
    ped.linhas.push(numero);
    ped.itens.push({
      numeroPedido: v.numero_pedido,
      itemSeq: v.item_seq,
      codigoItem: v.codigo_item,
      codigoFornecedor: v.codigo_fornecedor,
      descricao: v.descricao,
      unidade: normalizarUnidade(v.unidade),
      unidadeOriginal: v.unidade,
      quantidade: v.quantidade,
      precoUnitario: v.preco_unitario,
      valorTotal: v.quantidade * v.preco_unitario,
      prazoEntrega: v.prazo_entrega,
      statusManual: v.status_manual,
      observacao: v.observacao,
      linhaOrigem: numero,
    });
  }
  const pedidos = [...porChave.values()];
  for (const p of pedidos) {
    p.itens.sort((a, b) => a.itemSeq - b.itemSeq);
    p.cancelado = p.itens.every((i) => i.statusManual === 'cancelado');
    const ativos = p.cancelado ? p.itens : p.itens.filter((i) => i.statusManual !== 'cancelado');
    p.prazoEntrega = ativos.map((i) => i.prazoEntrega).sort()[0];
    p.valorTotal = p.itens.reduce((s, i) => s + i.valorTotal, 0);
  }
  if (linhasPed.length === 0 && !problemas.some((p) => p.arquivo === arqP)) {
    problemas.push({ arquivo: arqP, linha: null, coluna: null, mensagem: 'nenhum item de pedido preenchido' });
  }

  // --- fornecedores.csv -----------------------------------------------------
  const arqF = ARQUIVOS_ENTRADA.fornecedores;
  const linhasForn = lerTabela(abs, arqF, COLUNAS_FORNECEDORES, problemas, avisos);
  /** @type {import('../contratos.js').Fornecedor[]} */
  const fornecedores = [];
  const vistos = new Map();
  for (const { numero, v } of linhasForn) {
    if (vistos.has(v.cnpj)) {
      problemas.push({ arquivo: arqF, linha: numero, coluna: 'cnpj', mensagem: `CNPJ ${formatarCnpj(v.cnpj)} repetido (já aparece na linha ${vistos.get(v.cnpj)})` });
      continue;
    }
    vistos.set(v.cnpj, numero);
    avisarDv(v.cnpj, `${arqF}, linha ${numero}`, avisos, dvAvisados);
    let whatsapp = null;
    if (v.celular) {
      try {
        whatsapp = celularWhatsapp(v.celular);
      } catch (e) {
        if (!(e instanceof ErroCampo)) throw e;
        avisos.push(`${arqF}, linha ${numero}: ${e.message} — a cobrança de ${v.nome} sai sem link de WhatsApp.`);
      }
    }
    fornecedores.push({
      cnpj: v.cnpj,
      nome: v.nome,
      contatoNome: v.contato_nome,
      celular: v.celular,
      whatsapp,
      email: v.email,
      observacao: v.observacao,
      linhaOrigem: numero,
    });
  }
  const cnpjsForn = new Set(fornecedores.map((f) => f.cnpj));
  const cnpjsRejeitados = new Set(); // evita aviso em cascata quando a linha do fornecedor tem erro
  if (problemas.some((p) => p.arquivo === arqF)) for (const p of pedidos) cnpjsRejeitados.add(p.fornecedorCnpj);
  const semCadastro = new Map();
  for (const p of pedidos) {
    if (!cnpjsForn.has(p.fornecedorCnpj) && !cnpjsRejeitados.has(p.fornecedorCnpj)) {
      if (!semCadastro.has(p.fornecedorCnpj)) semCadastro.set(p.fornecedorCnpj, { nome: p.fornecedorNome, pedidos: [] });
      semCadastro.get(p.fornecedorCnpj).pedidos.push(p.numero);
    }
  }
  for (const [cnpj, s] of semCadastro) {
    avisos.push(`Fornecedor ${s.nome} (${formatarCnpj(cnpj)}) não está em fornecedores.csv (pedidos ${s.pedidos.join(', ')}): a cobrança sai sem WhatsApp/e-mail.`);
  }
  for (const f of fornecedores) {
    if (!f.celular && !f.email) {
      avisos.push(`Fornecedor ${f.nome}: sem celular e sem e-mail em fornecedores.csv — a mensagem de cobrança terá de ser copiada à mão.`);
    }
  }

  // --- recebimentos.csv (opcional) -----------------------------------------
  const arqR = ARQUIVOS_ENTRADA.recebimentos;
  /** @type {import('../contratos.js').Recebimento[]} */
  const recebimentos = [];
  if (existsSync(path.join(abs, arqR))) {
    for (const { numero, v } of lerTabela(abs, arqR, COLUNAS_RECEBIMENTOS, problemas, avisos)) {
      if (!v.chave_nfe && !(v.numero_nf && v.fornecedor_cnpj)) {
        problemas.push({
          arquivo: arqR,
          linha: numero,
          coluna: 'chave_nfe',
          mensagem: 'identifique a nota: preencha chave_nfe OU (numero_nf e fornecedor_cnpj)',
        });
        continue;
      }
      recebimentos.push({
        chaveNfe: v.chave_nfe,
        numeroNf: v.numero_nf,
        fornecedorCnpj: v.fornecedor_cnpj,
        codigoItem: v.codigo_item,
        quantidadeRecebida: v.quantidade_recebida,
        dataRecebimento: v.data_recebimento,
        observacao: v.observacao,
        linhaOrigem: numero,
      });
    }
  }

  if (problemas.length > 0) throw new ErroEntrada(problemas);

  const f = /** @type {import('../contratos.js').Fabrica} */ (fabrica);
  return {
    fabrica: f,
    pedidos,
    fornecedores,
    recebimentos,
    pasta: abs,
    pastaXml: path.join(abs, ARQUIVOS_ENTRADA.pastaXml),
    slug: slugificar(f.nome),
    avisos,
  };
}
