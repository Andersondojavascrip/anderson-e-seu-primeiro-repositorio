// Testes do módulo nfe (lerNfe / lerPastaNfe). node:test, sem rede.
// Rodar: npm test

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { lerNfe, lerPastaNfe, AVISO_LIMITE_NFE, AVISO_SEM_NOTAS, TAMANHO_MAXIMO_XML, traduzirErroXml } from '../src/nfe/index.js';
import { ErroNfe } from '../src/comum/erros.js';
import { completarChaveNfe, completarCnpj } from '../src/comum/normalizar.js';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const XML_EXEMPLO = path.join(AQUI, '..', 'exemplos', 'fabrica-exemplo', 'xml');

const CNPJ_EMIT = completarCnpj('991234560001');
const CNPJ_DEST = completarCnpj('990000000001');

/** Chave válida (DV certo) para o CNPJ do emitente e o número dado. */
function chave(cnpj = CNPJ_EMIT, numero = 10, serie = 1) {
  return completarChaveNfe(`422611${cnpj}55${String(serie).padStart(3, '0')}${String(numero).padStart(9, '0')}1${'12345678'}`);
}

/**
 * XML mínimo de NF-e. `itens` = lista de objetos com os campos de prod (strings).
 * op.proc: embrulha em nfeProc com protNFe (cStat op.cStat ?? 100).
 */
function xmlNfe(op = {}) {
  const ns = op.semNamespace ? '' : ' xmlns="http://www.portalfiscal.inf.br/nfe"';
  const p = op.prefixo ? `${op.prefixo}:` : '';
  const nsDecl = op.prefixo ? ` xmlns:${op.prefixo}="http://www.portalfiscal.inf.br/nfe"` : ns;
  const t = (nome, valor) => (valor == null ? '' : `<${p}${nome}>${valor}</${p}${nome}>`);
  const itens = op.itens ?? [{ cProd: '00123', xProd: 'Item teste', uCom: 'UN', qCom: '10.0000', vUnCom: '2.50', vProd: '25.00' }];
  const dets = itens
    .map(
      (it, i) =>
        `<${p}det nItem="${it.nItem ?? i + 1}"><${p}prod>${t('cProd', it.cProd)}${t('cEAN', it.cEAN ?? 'SEM GTIN')}${t('xProd', it.xProd)}${t('NCM', it.NCM ?? '83021000')}${t('CFOP', it.CFOP ?? '5102')}${t('uCom', it.uCom)}${t('qCom', it.qCom)}${t('vUnCom', it.vUnCom)}${t('vProd', it.vProd)}${t('vDesc', it.vDesc)}${t('xPed', it.xPed)}${t('nItemPed', it.nItemPed)}</${p}prod></${p}det>`,
    )
    .join('');
  const ch = op.chave ?? chave(op.cnpj ?? CNPJ_EMIT, op.nNF ?? 10, op.serie ?? 1);
  const inf =
    `<${p}infNFe versao="${op.versao ?? '4.00'}" Id="NFe${ch}">` +
    `<${p}ide>${t('natOp', 'VENDA')}${t('mod', op.mod ?? '55')}${t('serie', op.serie ?? '1')}${t('nNF', op.nNFTexto ?? String(op.nNF ?? 10))}${t('dhEmi', op.dhEmi === undefined ? '2026-11-20T10:00:00-03:00' : op.dhEmi)}${t('tpNF', op.tpNF ?? '1')}${t('tpAmb', op.tpAmb ?? '2')}</${p}ide>` +
    `<${p}emit>${t('CNPJ', op.cnpj ?? CNPJ_EMIT)}${t('xNome', op.emitNome === undefined ? 'FORNECEDOR TESTE LTDA (FICTICIA)' : op.emitNome)}${t('xFant', 'TESTE')}<${p}enderEmit>${t('UF', 'SC')}</${p}enderEmit></${p}emit>` +
    `<${p}dest>${t('CNPJ', op.dest ?? CNPJ_DEST)}${t('xNome', 'EMPRESA TESTE')}</${p}dest>` +
    dets +
    `<${p}total><${p}ICMSTot>${t('vProd', op.vProd ?? '25.00')}${t('vNF', op.vNF ?? '25.00')}</${p}ICMSTot></${p}total>` +
    (op.xPedCabecalho ? `<${p}compra>${t('xPed', op.xPedCabecalho)}</${p}compra>` : '') +
    `</${p}infNFe>`;
  const nfe = `<${p}NFe${nsDecl}>${inf}</${p}NFe>`;
  if (!op.proc) return `<?xml version="1.0" encoding="UTF-8"?>${nfe}`;
  return (
    `<?xml version="1.0" encoding="UTF-8"?><${p}nfeProc${nsDecl} versao="4.00">${nfe}` +
    `<${p}protNFe versao="4.00"><${p}infProt>${t('chNFe', ch)}${t('dhRecbto', '2026-11-20T10:01:00-03:00')}${t('nProt', '900000000000010')}${t('cStat', op.cStat ?? '100')}${t('xMotivo', op.xMotivo ?? 'Autorizado o uso da NF-e')}</${p}infProt></${p}protNFe></${p}nfeProc>`
  );
}

/** Espera ErroNfe e devolve a mensagem. */
function erroDe(fn) {
  try {
    fn();
  } catch (e) {
    assert.ok(e instanceof ErroNfe, `esperava ErroNfe, veio ${e?.name}: ${e?.message}`);
    return e.message;
  }
  assert.fail('esperava ErroNfe, mas leu sem erro');
}

describe('lerNfe — XMLs do exemplo', () => {
  test('nfeProc completo (NF 5530): cabeçalho, emitente, protocolo, totais e itens', () => {
    const texto = readFileSync(path.join(XML_EXEMPLO, 'nf-5530-ferragens-modelo.xml'), 'utf8');
    const { nota, avisos } = lerNfe(texto, 'nf-5530-ferragens-modelo.xml');
    assert.equal(nota.arquivo, 'nf-5530-ferragens-modelo.xml');
    assert.equal(nota.chave, '42261199200002000191550010000055301100000020');
    assert.equal(nota.chave.length, 44);
    assert.equal(nota.chaveDvValido, true);
    assert.equal(nota.numero, '5530');
    assert.equal(nota.serie, '1');
    assert.equal(nota.modelo, '55');
    assert.equal(nota.dataEmissao, '2026-11-21');
    assert.equal(nota.dataHoraEmissao, '2026-11-21T14:02:00-03:00');
    assert.equal(nota.tipoOperacao, '1');
    assert.equal(nota.ambiente, 'homologacao');
    assert.deepEqual(nota.emitente, { cnpj: '99200002000191', cpf: null, nome: 'FERRAGENS MODELO LTDA (FICTICIA)', fantasia: 'FERRAGENS MODELO', uf: 'SC' });
    assert.equal(nota.destinatario.cnpj, '99000000000159');
    assert.equal(nota.numeroPedidoNota, null);
    assert.deepEqual(nota.protocolo, { numero: '900000000005530', status: '100', motivo: 'Autorizado o uso da NF-e', data: '2026-11-21T14:02:00-03:00' });
    assert.equal(nota.valorProdutos, 15770);
    assert.equal(nota.valorTotal, 15770);
    assert.equal(nota.itens.length, 4);
    assert.deepEqual(nota.itens[1], {
      nItem: 2, codigo: 'COR-450', ean: null, descricao: 'CORREDICA TELESCOPICA 450MM (PAR)', ncm: '83024200', cfop: '5102',
      unidade: 'PAR', unidadeOriginal: 'PAR', quantidade: 500, valorUnitario: 15.6, valorTotal: 7800, desconto: 0,
      numeroPedido: 'PC-2026-102', itemPedido: 2,
    });
    // item 4 tem xPed mas não tem nItemPed
    assert.equal(nota.itens[3].numeroPedido, 'PC-2026-102');
    assert.equal(nota.itens[3].itemPedido, null);
    assert.deepEqual(avisos, [], 'nota autorizada 4.00 com namespace não gera aviso em lerNfe (homologação é consolidada em lerPastaNfe)');
  });

  test('xPed só no cabeçalho (infNFe/compra) vale para todos os itens (NF 3301)', () => {
    const texto = readFileSync(path.join(XML_EXEMPLO, 'nf-3301-embalagens-caixa-forte.xml'), 'utf8');
    const { nota } = lerNfe(texto, 'nf-3301.xml');
    assert.equal(nota.numeroPedidoNota, 'PC2026104');
    assert.ok(nota.itens.every((i) => i.numeroPedido === 'PC2026104' && i.itemPedido === null));
  });

  test('NFe sem nfeProc (NF 880): protocolo null + aviso de "sem protocolo"; LT vira L', () => {
    const texto = readFileSync(path.join(XML_EXEMPLO, 'nf-880-quimica-verniz-bom.xml'), 'utf8');
    const { nota, avisos } = lerNfe(texto, 'nf-880.xml');
    assert.equal(nota.protocolo, null);
    assert.equal(avisos.length, 1);
    assert.match(avisos[0], /sem protocolo de autorização/);
    assert.equal(nota.itens[1].unidade, 'L');
    assert.equal(nota.itens[1].unidadeOriginal, 'LT');
    assert.equal(nota.itens[0].numeroPedido, null);
  });
});

describe('lerNfe — XMLs mínimos', () => {
  test('NFe solta, 1 único det vira array; zeros de cProd/nNF preservados/removidos certo', () => {
    const { nota } = lerNfe(xmlNfe({ nNFTexto: '000000010' }), 'a.xml');
    assert.ok(Array.isArray(nota.itens));
    assert.equal(nota.itens.length, 1);
    assert.equal(nota.itens[0].codigo, '00123');
    assert.equal(nota.numero, '10');
    assert.equal(nota.itens[0].quantidade, 10);
    assert.equal(nota.itens[0].valorUnitario, 2.5);
    assert.equal(nota.emitente.cnpj, CNPJ_EMIT);
  });

  test('nfeProc com prefixo de namespace (nfe:) é lido igual', () => {
    const { nota, avisos } = lerNfe(xmlNfe({ proc: true, prefixo: 'nfe' }), 'p.xml');
    assert.equal(nota.numero, '10');
    assert.equal(nota.itens[0].codigo, '00123');
    assert.equal(nota.protocolo.status, '100');
    assert.deepEqual(avisos, []);
  });

  test('vários det, fora de ordem → ordenados por nItem; xPed do item tem prioridade sobre o cabeçalho', () => {
    const { nota } = lerNfe(
      xmlNfe({
        xPedCabecalho: 'PC-CAB',
        itens: [
          { nItem: 2, cProd: 'B', xProd: 'Item B', uCom: 'CX', qCom: '1', vUnCom: '1', vProd: '1', xPed: 'PC-ITEM', nItemPed: '3' },
          { nItem: 1, cProd: 'A', xProd: 'Item A', uCom: 'un', qCom: '1', vUnCom: '1', vProd: '1', nItemPed: 'x1' },
        ],
      }),
      'v.xml',
    );
    assert.deepEqual(nota.itens.map((i) => i.nItem), [1, 2]);
    assert.equal(nota.itens[0].numeroPedido, 'PC-CAB');
    assert.equal(nota.itens[0].itemPedido, null, 'nItemPed não numérico → null');
    assert.equal(nota.itens[0].unidade, 'UN');
    assert.equal(nota.itens[1].numeroPedido, 'PC-ITEM');
    assert.equal(nota.itens[1].itemPedido, 3);
  });

  test('entidade &amp; em xProd, EAN real, vDesc e decimais longos', () => {
    const { nota } = lerNfe(
      xmlNfe({ itens: [{ cProd: 'X', cEAN: '7891234567895', xProd: 'Cola &amp; Verniz', uCom: 'KG', qCom: '0.3333', vUnCom: '12.3456789012', vProd: '4.11', vDesc: '0.10' }] }),
      'e.xml',
    );
    const it = nota.itens[0];
    assert.equal(it.descricao, 'Cola & Verniz');
    assert.equal(it.ean, '7891234567895');
    assert.equal(it.desconto, 0.1);
    assert.equal(it.valorUnitario, 12.3456789012);
    assert.equal(it.quantidade, 0.3333);
  });

  test('avisos: versão ≠ 4.00, sem namespace, modelo 65, tpNF 0, protocolo rejeitado, DV da chave errado', () => {
    const ch = chave();
    const chaveErrada = ch.slice(0, 43) + String((Number(ch[43]) + 1) % 10);
    const { nota, avisos } = lerNfe(
      xmlNfe({ proc: true, versao: '3.10', semNamespace: true, mod: '65', tpNF: '0', cStat: '110', xMotivo: 'Uso Denegado', chave: chaveErrada }),
      'w.xml',
    );
    assert.equal(nota.chaveDvValido, false);
    const tudo = avisos.join('\n');
    assert.match(tudo, /versão 3\.10/);
    assert.match(tudo, /namespace/);
    assert.match(tudo, /NFC-e/);
    assert.match(tudo, /tpNF=0/);
    assert.match(tudo, /status 110 \(Uso Denegado\): nota pode não estar autorizada/);
    assert.match(tudo, /dígito verificador/);
    assert.equal(avisos.length, 6);
  });

  test('cStat 150 (autorizada fora de prazo) não gera aviso', () => {
    assert.deepEqual(lerNfe(xmlNfe({ proc: true, cStat: '150' }), 'x.xml').avisos, []);
  });

  test('dEmi (layout antigo) é aceito como data de emissão', () => {
    const xml = xmlNfe({ dhEmi: null }).replace('<ide>', '<ide><dEmi>2026-11-05</dEmi>');
    assert.equal(lerNfe(xml, 'd.xml').nota.dataEmissao, '2026-11-05');
  });
});

describe('lerNfe — erros claros', () => {
  test('DOCTYPE/ENTITY é recusado (segurança)', () => {
    const xml = '<?xml version="1.0"?><!DOCTYPE x [<!ENTITY a "aaaa">]><NFe>&a;</NFe>';
    const m = erroDe(() => lerNfe(xml, 'ruim.xml'));
    assert.match(m, /^ruim\.xml: XML com DOCTYPE não é NF-e/);
  });

  test('XML malformado → mensagem em português com linha e coluna (sem texto cru da biblioteca)', () => {
    const m = erroDe(() => lerNfe('<?xml version="1.0"?>\n<NFe>\n<infNFe>\n</NFe>', 'quebrado.xml'));
    assert.match(m, /^quebrado\.xml: XML malformado na linha 4, coluna \d+ — tag <infNFe> \(aberta na linha 3\) não foi fechada antes de <\/NFe>/);
    assert.doesNotMatch(m, /Expected|instead of|closing tag/);
    const cortado = erroDe(() => lerNfe('<NFe><infNFe>', 'cortado.xml'));
    assert.match(cortado, /tags <NFe>, <infNFe> não fechadas/);
    assert.match(erroDe(() => lerNfe('<NFe>A & B</NFe>', 'amp.xml')), /caractere "&" inesperado.*&amp;/);
    assert.match(erroDe(() => lerNfe('<NFe x="1" x="2"></NFe>', 'attr.xml')), /atributo "x" repetido/);
  });

  test('traduzirErroXml: mensagens conhecidas em PT; desconhecida vira texto genérico com o detalhe', () => {
    assert.equal(traduzirErroXml("Unclosed tag 'NFe'."), 'tag <NFe> não fechada (o arquivo parece cortado no meio)');
    assert.match(traduzirErroXml('Multiple possible root nodes found.'), /mais de um elemento principal/);
    assert.match(traduzirErroXml("char 't' is not expected."), /caractere "t" inesperado/);
    assert.match(traduzirErroXml('algo novo'), /^estrutura XML inválida \[detalhe técnico: algo novo\]$/);
  });

  test('arquivo vazio', () => {
    assert.match(erroDe(() => lerNfe('   ', 'vazio.xml')), /vazio/);
  });

  test('evento (procEventoNFe) e resumo (resNFe) → "ignorado: "', () => {
    const ev = '<?xml version="1.0"?><procEventoNFe xmlns="http://www.portalfiscal.inf.br/nfe" versao="1.00"><evento/></procEventoNFe>';
    assert.match(erroDe(() => lerNfe(ev, 'ev.xml')), /^ev\.xml: ignorado: evento/);
    const res = '<?xml version="1.0"?><resNFe xmlns="http://www.portalfiscal.inf.br/nfe"><chNFe>1</chNFe></resNFe>';
    assert.match(erroDe(() => lerNfe(res, 'res.xml')), /^res\.xml: ignorado: resumo/);
  });

  test('outra raiz → "não é um XML de NF-e (raiz <x>)"', () => {
    assert.match(erroDe(() => lerNfe('<?xml version="1.0"?><CTe><a>1</a></CTe>', 'cte.xml')), /não é um XML de NF-e \(raiz <CTe>\)/);
  });

  test('campos obrigatórios ausentes', () => {
    assert.match(erroDe(() => lerNfe(xmlNfe().replace(/ Id="[^"]*"/, ''), 'a.xml')), /chave de acesso/);
    assert.match(erroDe(() => lerNfe(xmlNfe({ chave: '123' }), 'a.xml')), /chave de acesso "NFe123" inválida/);
    assert.match(erroDe(() => lerNfe(xmlNfe({ dhEmi: null }), 'a.xml')), /data de emissão/);
    assert.match(erroDe(() => lerNfe(xmlNfe({ emitNome: null }), 'a.xml')), /emit\/xNome/);
    assert.match(erroDe(() => lerNfe(xmlNfe().replace(/<det[\s\S]*<\/det>/, ''), 'a.xml')), /sem itens/);
  });

  test('número inválido cita o campo e o item', () => {
    const m = erroDe(() => lerNfe(xmlNfe({ itens: [{ cProd: 'A', xProd: 'A', uCom: 'UN', qCom: '10,5', vUnCom: '1', vProd: '1' }] }), 'n.xml'));
    assert.match(m, /qCom no item 1 com valor inválido "10,5"/);
  });
});

describe('lerPastaNfe', () => {
  test('pasta do exemplo: 6 notas em ordem, 0 erros, 2 avisos (homologação consolidada + sem protocolo)', () => {
    const r = lerPastaNfe(XML_EXEMPLO);
    assert.deepEqual(r.notas.map((n) => n.arquivo), [
      'nf-1201-serraria-pinheiro-alto.xml',
      'nf-3301-embalagens-caixa-forte.xml',
      'nf-5530-ferragens-modelo.xml',
      'nf-77-ferragens-modelo-filial.xml',
      'nf-880-quimica-verniz-bom.xml',
      'reenvio-email/nf-3301-embalagens-caixa-forte.xml',
    ]);
    assert.deepEqual(r.erros, []);
    assert.equal(r.avisos.length, 2);
    assert.equal(r.avisos.filter((a) => /^6 nota\(s\) em ambiente de homologação \(sem valor fiscal\): /.test(a)).length, 1);
    assert.equal(r.avisos.filter((a) => /^nf-880-quimica-verniz-bom\.xml: sem protocolo/.test(a)).length, 1);
  });

  test('lote com arquivo ruim não derruba os outros; evento vira aviso; .XML maiúsculo; ignora não-XML; > 5 MB vai para erros', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'comprador-nfe-'));
    mkdirSync(path.join(dir, 'sub'));
    writeFileSync(path.join(dir, 'b-boa.xml'), xmlNfe({ proc: true, tpAmb: '1' }));
    writeFileSync(path.join(dir, 'sub', 'C-BOA.XML'), xmlNfe({ proc: true, tpAmb: '1', nNF: 11 }));
    writeFileSync(path.join(dir, 'a-quebrada.xml'), '<NFe><infNFe></NFe>');
    writeFileSync(path.join(dir, 'c-evento.xml'), '<procEventoNFe xmlns="http://www.portalfiscal.inf.br/nfe"/>');
    writeFileSync(path.join(dir, 'leia.txt'), 'não é xml');
    writeFileSync(path.join(dir, 'd-grande.xml'), Buffer.alloc(TAMANHO_MAXIMO_XML + 1, 32));
    writeFileSync(path.join(dir, 'e-ansi.xml'), Buffer.from(xmlNfe({ nNF: 12, tpAmb: '1', proc: true }).replace('Item teste', 'Item ç'), 'latin1'));
    const r = lerPastaNfe(dir);
    assert.deepEqual(r.notas.map((n) => n.arquivo), ['b-boa.xml', 'e-ansi.xml', 'sub/C-BOA.XML']);
    assert.equal(r.notas[1].itens[0].descricao, 'Item ç', 'fallback Windows-1252');
    assert.deepEqual(r.erros.map((e) => e.arquivo), ['a-quebrada.xml', 'd-grande.xml']);
    assert.match(r.erros[0].mensagem, /^XML malformado na linha/);
    assert.match(r.erros[1].mensagem, /limite de 5 MB/);
    assert.ok(r.avisos.some((a) => /^c-evento\.xml: ignorado: /.test(a)));
    assert.ok(r.avisos.some((a) => /^e-ansi\.xml: .*Windows-1252/.test(a)));
    assert.ok(!r.avisos.some((a) => /homologação/.test(a)), 'notas de produção não geram aviso de homologação');
  });

  test('pasta inexistente → notas [] + 1 aviso destacado (não cobrar sem os XMLs)', () => {
    const r = lerPastaNfe(path.join(tmpdir(), 'nao-existe-comprador-xyz'));
    assert.deepEqual(r.notas, []);
    assert.deepEqual(r.erros, []);
    assert.equal(r.avisos.length, 1);
    assert.match(r.avisos[0], /^ATENÇÃO: pasta de XMLs não encontrada/);
    assert.ok(r.avisos[0].includes(AVISO_SEM_NOTAS));
  });

  test('pasta xml/ vazia → 1 aviso destacado: NÃO envie cobranças antes de juntar os XMLs', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'comprador-nfe-vazia-'));
    writeFileSync(path.join(dir, 'leia.txt'), 'sem xml');
    const r = lerPastaNfe(dir);
    assert.deepEqual(r.notas, []);
    assert.equal(r.avisos.length, 1);
    assert.match(r.avisos[0], /^ATENÇÃO: nenhuma nota XML encontrada em xml\/\. .*'sem nota'.*NÃO envie cobranças antes de juntar os XMLs/);
  });

  test('só XMLs ruins (0 notas lidas) → mesmo aviso, citando os arquivos com erro', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'comprador-nfe-ruins-'));
    writeFileSync(path.join(dir, 'a.xml'), '<NFe>');
    const r = lerPastaNfe(dir);
    assert.equal(r.erros.length, 1);
    assert.equal(r.avisos.filter((a) => a.startsWith('ATENÇÃO: nenhuma nota XML pôde ser lida em xml/ (1 arquivo(s)')).length, 1);
  });

  test('não remove duplicadas (isso é da conferência)', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'comprador-nfe-dup-'));
    writeFileSync(path.join(dir, '1.xml'), xmlNfe());
    writeFileSync(path.join(dir, '2.xml'), xmlNfe());
    assert.equal(lerPastaNfe(dir).notas.length, 2);
  });

  test('aviso de limite: não valida assinatura digital', () => {
    assert.match(AVISO_LIMITE_NFE, /assinatura digital/);
  });
});
