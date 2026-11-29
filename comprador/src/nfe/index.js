// MÓDULO nfe — leitura de XML de NF-e 4.00 (nfeProc / NFe / infNFe).
// Contrato: src/contratos.js (LerNfe, LerPastaNfe) + ARQUITETURA.md §5.1.
// Dono: dev-conferencia.
//
// LIMITE IMPORTANTE: este módulo NÃO valida a assinatura digital (<Signature>) nem
// consulta a SEFAZ. Ele só lê o conteúdo. Autorização, cancelamento e autenticidade
// da nota precisam ser conferidos no portal da SEFAZ / no ERP.

import { readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { XMLParser, XMLValidator } from 'fast-xml-parser';

import { ErroNfe } from '../comum/erros.js';
import { lerTextoArquivo } from '../comum/texto.js';
import {
  normalizarCnpj,
  normalizarUnidade,
  chaveNfeDvValido,
  REGEX_CHAVE_NFE,
} from '../comum/normalizar.js';
import { VERSAO_NFE, NAMESPACE_NFE } from '../contratos.js';

/** Tamanho máximo aceito por arquivo XML (NF-e real raramente passa de 1 MB). */
export const TAMANHO_MAXIMO_XML = 5 * 1024 * 1024;

/** Aviso fixo sobre o que a leitura NÃO faz (o CLI/painel pode exibir). */
export const AVISO_LIMITE_NFE =
  'A leitura dos XMLs não confere a assinatura digital nem consulta a SEFAZ: ' +
  'confirme no portal da SEFAZ (ou no seu ERP) se cada nota está autorizada e não foi cancelada.';

/** Frase fixa do aviso de "0 notas lidas" (pasta ausente, vazia ou só com arquivos ruins). */
export const AVISO_SEM_NOTAS =
  "Os pedidos aparecem como 'sem nota', mas podem já ter sido entregues — NÃO envie cobranças antes de juntar os XMLs das notas recebidas nessa pasta.";

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  removeNSPrefix: true,
  parseTagValue: false,
  parseAttributeValue: false,
  trimValues: true, // tudo texto: preserva zeros de cProd/CNPJ
  isArray: (nome) => nome === 'det' || nome === 'detPag',
});

/** Raízes que não são NF-e completa, mas também não são erro (viram aviso). */
const RAIZES_IGNORADAS = {
  procEventoNFe: 'evento da NF-e (ex.: cancelamento ou carta de correção)',
  evento: 'evento da NF-e (ex.: cancelamento ou carta de correção)',
  envEvento: 'evento da NF-e (ex.: cancelamento ou carta de correção)',
  retEnvEvento: 'retorno de evento da NF-e',
  resNFe: 'resumo da NF-e (não traz os itens)',
  resEvento: 'resumo de evento da NF-e',
};

// ---------------------------------------------------------------------------
// helpers de leitura

/** Texto de um nó (string, número ou objeto com #text). Vazio → null. */
function txt(v) {
  if (v == null) return null;
  if (Array.isArray(v)) return txt(v[0]);
  if (typeof v === 'object') return '#text' in v ? txt(v['#text']) : null;
  const s = String(v).trim();
  return s === '' ? null : s;
}

/** Obj de um nó (ou null se for texto/ausente). */
function obj(v) {
  if (Array.isArray(v)) v = v[0];
  return v && typeof v === 'object' ? v : null;
}

/** Número de um campo do XML (ponto decimal). Ausente → `padrao`; inválido → ErroNfe. */
function num(v, campo, arquivo, onde, padrao) {
  const s = txt(v);
  if (s == null) {
    if (padrao !== undefined) return padrao;
    throw new ErroNfe(arquivo, `campo ${campo} ausente${onde ? ` ${onde}` : ''}`);
  }
  if (!/^-?\d+(\.\d+)?$/.test(s)) {
    throw new ErroNfe(arquivo, `campo ${campo}${onde ? ` ${onde}` : ''} com valor inválido "${s}" (esperava número com ponto decimal)`);
  }
  return Number(s);
}

function cnpjOuNull(v, campo, arquivo, avisos) {
  const s = txt(v);
  if (s == null) return null;
  try {
    return normalizarCnpj(s);
  } catch {
    avisos.push(`${campo} "${s}" fora do formato de CNPJ; mantido como veio`);
    return s.replace(/[.\-/\s]/g, '').toUpperCase();
  }
}

/** Nome da raiz (1ª chave que não é declaração/comentário). */
function nomeRaiz(doc) {
  return Object.keys(doc).find((k) => !k.startsWith('?') && !k.startsWith('#')) ?? null;
}

/** "na linha 3, coluna 7" (o que houver). */
function ondeErro(e) {
  if (e?.line == null) return 'em posição desconhecida';
  return `na linha ${e.line}${e.col != null ? `, coluna ${e.col}` : ''}`;
}

/**
 * Traduz a mensagem do XMLValidator (fast-xml-parser, em inglês) para português simples.
 * Mensagem desconhecida → texto genérico (o original vai entre colchetes, para suporte).
 * @param {string|undefined} msg
 * @returns {string}
 */
export function traduzirErroXml(msg) {
  const m = String(msg ?? '');
  const regras = [
    [/^Expected closing tag '([^']*)' \(opened in line (\d+)(?:, col (\d+))?\) instead of closing tag '([^']*)'/, (r) => `tag <${r[1]}> (aberta na linha ${r[2]}) não foi fechada antes de </${r[4]}>`],
    [/^Unclosed tag '([^']*)'/, (r) => `tag <${r[1]}> não fechada (o arquivo parece cortado no meio)`],
    [/^Closing tag '([^']*)' doesn't have proper closing/, (r) => `fechamento </${r[1]}> incompleto (falta o ">")`],
    [/^Closing tag '([^']*)' can't have attributes/, (r) => `fechamento </${r[1]}> não pode ter atributos`],
    [/^Closing tag '([^']*)' has not been opened/, (r) => `fechamento </${r[1]}> sem a tag de abertura correspondente`],
    [/^Tag '([^']*)' is an invalid name/, (r) => `nome de tag inválido: <${r[1]}>`],
    [/^Attribute '([^']*)' is without value/, (r) => `atributo "${r[1]}" sem valor entre aspas`],
    [/^Attribute '([^']*)' is repeated/, (r) => `atributo "${r[1]}" repetido na mesma tag`],
    [/^Attribute '([^']*)' is an invalid name/, (r) => `nome de atributo inválido: "${r[1]}"`],
    [/^Attribute '([^']*)' has no space in starting/, (r) => `falta espaço antes do atributo "${r[1]}"`],
    [/^Boolean attribute '([^']*)' is not allowed/, (r) => `atributo "${r[1]}" sem valor`],
    [/^Multiple possible root nodes found/, () => 'há mais de um elemento principal (o arquivo pode ter duas notas coladas ou lixo no final)'],
    [/^Start tag expected/, () => 'o arquivo não começa com uma tag XML'],
    [/^Extra text at the end/, () => 'há texto sobrando depois do fim do XML'],
    [/^XML declaration allowed only at the start/, () => 'a declaração <?xml ...?> só pode aparecer no início do arquivo'],
    [/^char '(.)' is not expected/, (r) => `caractere "${r[1]}" inesperado (se for "&" no texto, deveria estar escrito "&amp;")`],
    [/^Invalid '\[([\s\S]*)\]' found/, (r) => {
      const tags = [...r[1].matchAll(/"([^"]+)"/g)].map((x) => `<${x[1]}>`);
      return tags.length
        ? `${tags.length > 1 ? 'tags' : 'tag'} ${tags.join(', ')} ${tags.length > 1 ? 'não fechadas' : 'não fechada'} (o arquivo parece cortado no meio)`
        : 'tag aberta e não fechada (o arquivo parece cortado no meio)';
    }],
    [/^Invalid space after '<'/, () => 'espaço inválido depois de "<"'],
    [/^Invalid tag|^Tags are not closed|is not closed/i, () => 'tag aberta e não fechada'],
  ];
  for (const [re, fn] of regras) {
    const r = re.exec(m);
    if (r) return fn(r);
  }
  return `estrutura XML inválida${m ? ` [detalhe técnico: ${m}]` : ''}`;
}

// ---------------------------------------------------------------------------
// lerNfe

/**
 * Lê UMA NF-e. Síncrona e pura (não lê disco).
 * @param {string} xmlTexto
 * @param {string} nomeArquivo
 * @returns {{nota: import('../contratos.js').NotaFiscal, avisos: string[]}}
 * @throws {ErroNfe}
 */
export function lerNfe(xmlTexto, nomeArquivo) {
  const arquivo = nomeArquivo;
  if (typeof xmlTexto !== 'string' || xmlTexto.trim() === '') {
    throw new ErroNfe(arquivo, 'arquivo vazio: não é um XML de NF-e');
  }
  // 1. Segurança: DOCTYPE/ENTITY permitem expansão de entidades ("billion laughs").
  if (/<!DOCTYPE/i.test(xmlTexto) || /<!ENTITY/i.test(xmlTexto)) {
    throw new ErroNfe(arquivo, 'XML com DOCTYPE não é NF-e (recusado por segurança)');
  }
  // 2. Bem-formado?
  const val = XMLValidator.validate(xmlTexto);
  if (val !== true) {
    const e = val.err ?? {};
    throw new ErroNfe(arquivo, `XML malformado ${ondeErro(e)} — ${traduzirErroXml(e.msg)}. Peça o XML de novo ao fornecedor (o arquivo pode estar corrompido ou incompleto).`);
  }
  let doc;
  try {
    doc = parser.parse(xmlTexto);
  } catch (e) {
    throw new ErroNfe(arquivo, `XML malformado — ${traduzirErroXml(e?.message)}. Peça o XML de novo ao fornecedor (o arquivo pode estar corrompido ou incompleto).`);
  }

  // 3. Raiz
  const raiz = nomeRaiz(doc);
  if (raiz && RAIZES_IGNORADAS[raiz]) {
    throw new ErroNfe(arquivo, `ignorado: ${RAIZES_IGNORADAS[raiz]}, não é a nota completa (baixe o XML completo da NF-e / v0.1 não trata eventos)`);
  }
  let nfe;
  let protNFe = null;
  if (raiz === 'nfeProc') {
    nfe = obj(doc.nfeProc.NFe);
    protNFe = obj(doc.nfeProc.protNFe);
  } else if (raiz === 'NFe') {
    nfe = obj(doc.NFe);
  } else {
    throw new ErroNfe(arquivo, `não é um XML de NF-e (raiz <${raiz ?? 'vazia'}>)`);
  }
  const inf = obj(nfe?.infNFe);
  if (!inf) throw new ErroNfe(arquivo, 'não é um XML de NF-e (falta o grupo <infNFe>)');

  /** @type {string[]} */ const avisos = [];

  // 4. Versão e namespace
  const versao = txt(inf['@_versao']);
  if (versao !== VERSAO_NFE) {
    avisos.push(`layout da NF-e versão ${versao ?? '(sem versão)'}; o programa foi feito para a ${VERSAO_NFE} (lido mesmo assim, confira os números)`);
  }
  if (!xmlTexto.includes(NAMESPACE_NFE)) {
    avisos.push(`XML sem o namespace oficial da NF-e (${NAMESPACE_NFE}); lido mesmo assim`);
  }

  // 6. Chave
  const id = txt(inf['@_Id']);
  if (!id) throw new ErroNfe(arquivo, 'falta a chave de acesso (atributo Id de <infNFe>)');
  const chave = id.replace(/^NFe/i, '').toUpperCase();
  if (!REGEX_CHAVE_NFE.test(chave)) {
    throw new ErroNfe(arquivo, `chave de acesso "${id}" inválida (esperava "NFe" + 44 caracteres)`);
  }
  const chaveDvValido = chaveNfeDvValido(chave);
  if (!chaveDvValido) avisos.push(`chave de acesso ${chave} com dígito verificador errado: confira se o XML não foi alterado`);

  // ide
  const ide = obj(inf.ide);
  if (!ide) throw new ErroNfe(arquivo, 'falta o grupo <ide> (identificação da nota)');
  const nNF = txt(ide.nNF);
  if (!nNF) throw new ErroNfe(arquivo, 'falta o número da nota (ide/nNF)');
  if (!/^\d{1,9}$/.test(nNF)) throw new ErroNfe(arquivo, `número da nota (ide/nNF) inválido: "${nNF}"`);
  const numero = nNF.replace(/^0+(?=\d)/, '');
  const serieTxt = txt(ide.serie);
  if (serieTxt == null) throw new ErroNfe(arquivo, 'falta a série da nota (ide/serie)');
  const serie = /^\d+$/.test(serieTxt) ? serieTxt.replace(/^0+(?=\d)/, '') : serieTxt;
  const dhEmi = txt(ide.dhEmi) ?? txt(ide.dEmi);
  if (!dhEmi) throw new ErroNfe(arquivo, 'falta a data de emissão (ide/dhEmi)');
  if (!/^\d{4}-\d{2}-\d{2}/.test(dhEmi)) throw new ErroNfe(arquivo, `data de emissão (ide/dhEmi) inválida: "${dhEmi}"`);
  const modelo = txt(ide.mod) ?? '55';
  if (modelo === '65') avisos.push('modelo 65 (NFC-e, cupom do consumidor): normalmente não é nota de compra para a empresa');
  const tpNF = txt(ide.tpNF) === '0' ? '0' : '1';
  if (tpNF === '0') avisos.push('nota de ENTRADA (tpNF=0), emitida pela própria empresa: confira se é mesmo nota de fornecedor');
  const ambiente = txt(ide.tpAmb) === '2' ? 'homologacao' : 'producao';

  // emit / dest
  const emit = obj(inf.emit);
  if (!emit) throw new ErroNfe(arquivo, 'falta o grupo <emit> (emitente)');
  const emitCnpj = cnpjOuNull(emit.CNPJ, 'CNPJ do emitente', arquivo, avisos);
  const emitCpf = txt(emit.CPF);
  if (!emitCnpj && !emitCpf) throw new ErroNfe(arquivo, 'falta o CNPJ/CPF do emitente (emit/CNPJ)');
  const emitNome = txt(emit.xNome);
  if (!emitNome) throw new ErroNfe(arquivo, 'falta o nome do emitente (emit/xNome)');
  const dest = obj(inf.dest);

  // compra (cabeçalho)
  const numeroPedidoNota = txt(obj(inf.compra)?.xPed);

  // protocolo
  let protocolo = null;
  if (protNFe) {
    const ip = obj(protNFe.infProt) ?? {};
    protocolo = {
      numero: txt(ip.nProt),
      status: txt(ip.cStat),
      motivo: txt(ip.xMotivo),
      data: txt(ip.dhRecbto),
    };
    if (protocolo.status !== '100' && protocolo.status !== '150') {
      avisos.push(`protocolo com status ${protocolo.status ?? '(vazio)'}${protocolo.motivo ? ` (${protocolo.motivo})` : ''}: nota pode não estar autorizada`);
    }
  } else {
    avisos.push('sem protocolo de autorização: confira na SEFAZ se a nota foi autorizada');
  }

  // 5/7/8. Itens
  const dets = Array.isArray(inf.det) ? inf.det : inf.det ? [inf.det] : [];
  if (dets.length === 0) throw new ErroNfe(arquivo, 'nota sem itens (nenhum <det>)');
  /** @type {import('../contratos.js').ItemNota[]} */
  const itens = dets.map((det, i) => {
    const nItemTxt = txt(det?.['@_nItem']);
    const nItem = nItemTxt && /^\d+$/.test(nItemTxt) ? Number(nItemTxt) : i + 1;
    const onde = `no item ${nItem}`;
    const prod = obj(det?.prod);
    if (!prod) throw new ErroNfe(arquivo, `item ${nItem} sem o grupo <prod>`);
    const codigo = txt(prod.cProd);
    if (codigo == null) throw new ErroNfe(arquivo, `campo cProd ausente ${onde}`);
    const descricao = txt(prod.xProd);
    if (descricao == null) throw new ErroNfe(arquivo, `campo xProd ausente ${onde}`);
    const eanTxt = txt(prod.cEAN);
    const nItemPedTxt = txt(prod.nItemPed);
    const uCom = txt(prod.uCom) ?? '';
    return {
      nItem,
      codigo,
      ean: eanTxt == null || /^SEM GTIN$/i.test(eanTxt) ? null : eanTxt,
      descricao,
      ncm: txt(prod.NCM),
      cfop: txt(prod.CFOP),
      unidade: normalizarUnidade(uCom),
      unidadeOriginal: uCom,
      quantidade: num(prod.qCom, 'qCom', arquivo, onde),
      valorUnitario: num(prod.vUnCom, 'vUnCom', arquivo, onde),
      valorTotal: num(prod.vProd, 'vProd', arquivo, onde),
      desconto: num(prod.vDesc, 'vDesc', arquivo, onde, 0),
      numeroPedido: txt(prod.xPed) ?? numeroPedidoNota ?? null,
      itemPedido: nItemPedTxt && /^\d+$/.test(nItemPedTxt) ? parseInt(nItemPedTxt, 10) : null,
    };
  });
  itens.sort((a, b) => a.nItem - b.nItem);

  const icms = obj(obj(inf.total)?.ICMSTot) ?? {};
  const somaProd = itens.reduce((s, it) => s + it.valorTotal, 0);
  const valorProdutos = num(icms.vProd, 'total/vProd', arquivo, '', Math.round(somaProd * 100) / 100);
  const valorTotal = num(icms.vNF, 'total/vNF', arquivo, '', valorProdutos);

  /** @type {import('../contratos.js').NotaFiscal} */
  const nota = {
    arquivo,
    chave,
    chaveDvValido,
    numero,
    serie,
    modelo,
    dataEmissao: dhEmi.slice(0, 10),
    dataHoraEmissao: dhEmi,
    tipoOperacao: tpNF,
    naturezaOperacao: txt(ide.natOp) ?? '',
    ambiente,
    emitente: {
      cnpj: emitCnpj,
      cpf: emitCpf,
      nome: emitNome,
      fantasia: txt(emit.xFant),
      uf: txt(obj(emit.enderEmit)?.UF),
    },
    destinatario: {
      cnpj: dest ? cnpjOuNull(dest.CNPJ, 'CNPJ do destinatário', arquivo, avisos) : null,
      cpf: dest ? txt(dest.CPF) : null,
      nome: dest ? txt(dest.xNome) : null,
    },
    numeroPedidoNota,
    protocolo,
    valorProdutos,
    valorTotal,
    itens,
  };
  return { nota, avisos };
}

// ---------------------------------------------------------------------------
// lerPastaNfe

/** Lista recursiva dos *.xml (caminhos relativos com "/"), ordem por comparação simples. */
function listarXmls(pasta, rel = '') {
  /** @type {string[]} */ const out = [];
  for (const ent of readdirSync(path.join(pasta, rel), { withFileTypes: true })) {
    const r = rel ? `${rel}/${ent.name}` : ent.name;
    if (ent.isDirectory()) out.push(...listarXmls(pasta, r));
    else if (ent.isFile() && /\.xml$/i.test(ent.name)) out.push(r);
  }
  return out;
}

/**
 * Lê todos os XMLs de uma pasta (recursivo). Não lança por arquivo ruim.
 * @param {string} pasta
 * @returns {{notas: import('../contratos.js').NotaFiscal[], erros: {arquivo: string, mensagem: string}[], avisos: string[]}}
 */
export function lerPastaNfe(pasta) {
  /** @type {import('../contratos.js').NotaFiscal[]} */ const notas = [];
  /** @type {{arquivo: string, mensagem: string}[]} */ const erros = [];
  /** @type {string[]} */ const avisos = [];

  let existe = false;
  try {
    existe = statSync(pasta).isDirectory();
  } catch {
    existe = false;
  }
  if (!existe) {
    avisos.push(`ATENÇÃO: pasta de XMLs não encontrada (${pasta}). ${AVISO_SEM_NOTAS}`);
    return { notas, erros, avisos };
  }

  const arquivos = listarXmls(pasta).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  /** @type {string[]} */ const homologacao = [];
  for (const rel of arquivos) {
    const abs = path.join(pasta, ...rel.split('/'));
    try {
      const tam = statSync(abs).size;
      if (tam > TAMANHO_MAXIMO_XML) {
        erros.push({ arquivo: rel, mensagem: `arquivo com ${(tam / 1024 / 1024).toFixed(1)} MB, maior que o limite de 5 MB: não parece uma NF-e` });
        continue;
      }
      const avisosTexto = [];
      const texto = lerTextoArquivo(abs, rel, avisosTexto);
      const { nota, avisos: av } = lerNfe(texto, rel);
      notas.push(nota);
      if (nota.ambiente === 'homologacao') homologacao.push(rel);
      for (const a of [...avisosTexto, ...av]) avisos.push(a.startsWith(rel) ? a : `${rel}: ${a}`);
    } catch (e) {
      if (e instanceof ErroNfe) {
        const msg = e.message.startsWith(`${rel}: `) ? e.message.slice(rel.length + 2) : e.message;
        if (msg.startsWith('ignorado: ')) avisos.push(`${rel}: ${msg}`);
        else erros.push({ arquivo: rel, mensagem: msg });
      } else {
        erros.push({ arquivo: rel, mensagem: `não foi possível ler o arquivo (${e?.message ?? e})` });
      }
    }
  }
  if (notas.length === 0) {
    avisos.push(
      `ATENÇÃO: nenhuma nota XML ${arquivos.length === 0 ? 'encontrada' : 'pôde ser lida'} em xml/${arquivos.length > 0 ? ` (${arquivos.length} arquivo(s) .xml com erro ou ignorado(s))` : ''}. ${AVISO_SEM_NOTAS}`,
    );
  }
  if (homologacao.length > 0) {
    avisos.push(`${homologacao.length} nota(s) em ambiente de homologação (sem valor fiscal): ${homologacao.join(', ')}`);
  }
  return { notas, erros, avisos };
}
