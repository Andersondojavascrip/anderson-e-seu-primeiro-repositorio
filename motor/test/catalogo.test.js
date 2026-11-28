// Testes do gerador de catálogo. Grava só em pasta temporária; sem rede.
// Rodar: npm test

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { gerarCatalogo, esc } from '../src/catalogo/index.js';
import { traduzir } from '../src/traducao/index.js';
import { lerPastaFabrica } from '../src/entrada/index.js';
import { coletarTextos } from '../src/textos.js';
import { AVISO_LIMITE_EN, CONTAINERS, MARCA, TIPOS_CONTAINER } from '../src/contratos.js';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const EXEMPLO = path.join(AQUI, '..', 'exemplos', 'fabrica-exemplo');
const IDIOMAS = ['en', 'de', 'es'];

const tmp = () => mkdtempSync(path.join(tmpdir(), 'motor-catalogo-'));
const dadosExemplo = () => lerPastaFabrica(EXEMPLO, { hoje: '2026-11-28' });

/** Peças no 40HC da tabela de referência (ARQUITETURA.md §5.3). */
const REF_40HC = { 'SR-T180': 272, 'SR-C10': 532, 'SR-S160': 91, 'SR-B160': 202, 'SR-N50': 432, 'SR-BN140': 811 };

/**
 * Cargas de teste no formato ResultadoContainer, montadas à mão (o catálogo
 * não depende do módulo cotacao). Só o 40HC usa os números de referência.
 */
function cargasFalsas(dados, { limitadoPorPeso = [] } = {}) {
  const cargas = {};
  for (const p of dados.produtos) {
    cargas[p.codigo] = {};
    const m3PorCaixa = p.caixas.map((c) => (c.comprimento * c.largura * c.altura) / 1e6);
    const m3PorJogo = m3PorCaixa.reduce((a, b) => a + b, 0);
    for (const tipo of TIPOS_CONTAINER) {
      const { volumeUtilM3, cargaUtilKg } = CONTAINERS[tipo];
      const jogos = Math.floor(volumeUtilM3 / m3PorJogo + 1e-9);
      const pecasPorVolume = jogos * p.pecasPorCaixa;
      const pecas = tipo === '40HC' ? REF_40HC[p.codigo] : pecasPorVolume;
      cargas[p.codigo][tipo] = {
        tipo,
        volumeUtilM3,
        cargaUtilKg,
        m3PorCaixa,
        m3PorJogo,
        m3PorPeca: m3PorJogo / p.pecasPorCaixa,
        jogosPorVolume: jogos,
        pecasPorVolume,
        pecasPorPeso: pecasPorVolume,
        pecas,
        limitante: limitadoPorPeso.includes(p.codigo) ? 'peso' : 'volume',
        caixas: (pecas / p.pecasPorCaixa) * p.caixas.length,
        volumeUsadoM3: (pecas / p.pecasPorCaixa) * m3PorJogo,
        pesoBrutoTotalKg: pecas * p.pesoBrutoKg,
      };
    }
  }
  return cargas;
}

async function gerar(dados, extra = {}) {
  const tr = await traduzir(coletarTextos(dados), { idiomas: IDIOMAS, cliente: null });
  const saida = tmp();
  const r = await gerarCatalogo(dados, {
    traducoes: tr.traducoes,
    naoTraduzidas: tr.naoTraduzidas,
    cargas: cargasFalsas(dados),
    saida,
    ...extra,
  });
  return { r, saida, html: readFileSync(r.arquivos[0], 'utf8'), tr };
}

describe('gerarCatalogo', () => {
  test('gera um único catalogo.html autocontido na pasta de saída', async () => {
    const { r, saida, html } = await gerar(dadosExemplo());
    assert.deepEqual(r.arquivos, [path.join(saida, 'catalogo.html')]);
    assert.ok(path.isAbsolute(r.arquivos[0]));
    assert.match(html, /^<!doctype html>/);
    assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1">/);
    assert.ok(html.trimEnd().endsWith('</html>'));
    // offline: nenhum recurso externo carregado (só links clicáveis)
    assert.doesNotMatch(html, /<link[^>]+href="https?:/);
    assert.doesNotMatch(html, /<script[^>]+src=/);
    assert.doesNotMatch(html, /<img[^>]+src="https?:/);
    // IDs únicos (cada idioma tem os seus)
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, 'IDs duplicados no HTML');
  });

  test('contém os 3 idiomas, seletor e suporte a #lang=xx', async () => {
    const { html } = await gerar(dadosExemplo());
    for (const i of IDIOMAS) {
      assert.match(html, new RegExp(`<div data-l="${i}" lang="${i}">`));
      assert.match(html, new RegExp(`<button type="button" data-lang="${i}"`));
    }
    assert.match(html, /<html lang="en" data-lang="en">/, 'sem JS abre em inglês');
    assert.match(html, /lang=\(en\|de\|es\)/, 'lê #lang=xx');
    // textos fixos de cada idioma
    assert.match(html, /Products &amp; specifications/);
    assert.match(html, /Produkte &amp; technische Daten/);
    assert.match(html, /Productos y fichas técnicas/);
    // glossário aplicado por idioma
    assert.match(html, /Massivholz Plantagenkiefer, technisch getrocknet \(8–12 %\)/);
    assert.match(html, /Madera maciza de pino de plantación/);
    assert.match(html, /Solid plantation pine, kiln-dried/);
  });

  test('dados da planilha: capa, contêiner, HS, preço, certificação, aviso e marca', async () => {
    const { html } = await gerar(dadosExemplo());
    assert.match(html, /<h1>Linha Serra<\/h1>/);
    assert.match(html, /Fábrica Exemplo/);
    assert.match(html, /São Bento do Sul/);
    for (const [codigo, n] of Object.entries(REF_40HC)) {
      assert.match(html, new RegExp(`data-codigo="${codigo}"`));
      assert.match(html, new RegExp(`40&#39; HC: ${n.toLocaleString('en-GB')} pcs`));
    }
    assert.match(html, /180 × 90 × 76 cm/);
    assert.match(html, /70\.9 × 35\.4 × 29\.9 in/);
    assert.match(html, /9403\.60 <span class="star"/);
    assert.match(html, /must be confirmed by the customs broker/);
    assert.match(html, /On request/);
    assert.match(html, /To be stated by the factory/);
    assert.ok(html.includes(esc(AVISO_LIMITE_EN)), 'AVISO_LIMITE_EN visível');
    assert.equal(html.split(esc(AVISO_LIMITE_EN)).length - 1, 3, 'aviso EN aparece nos 3 painéis');
    assert.match(html, new RegExp(`Catalogue prepared by ${MARCA}`));
    assert.match(html, new RegExp(`Katalog erstellt von ${MARCA}`));
    assert.match(html, new RegExp(`Catálogo preparado por ${MARCA}`));
    // nada de promessa de conformidade
    assert.doesNotMatch(html, /compliant|certified by|EUDR[- ]approved|garant/i);
  });

  test('não quebra sem tradução por IA: pendências marcadas + aviso', async () => {
    const { r, html, tr } = await gerar(dadosExemplo());
    assert.ok(tr.naoTraduzidas.en.length > 0);
    assert.match(html, /data-pendente="pt" lang="pt"/);
    assert.match(html, /<span data-pendente="pt"[^>]*>Mesa de jantar Serra 180<\/span>/);
    assert.match(html, /translation pending/);
    assert.ok(r.avisos.some((a) => /pendente de tradução/.test(a)));
  });

  test('com traduções completas (como da IA), não marca pendência', async () => {
    const dados = dadosExemplo();
    const textos = coletarTextos(dados);
    const traducoes = Object.fromEntries(IDIOMAS.map((i) => [i, Object.fromEntries(textos.map((t) => [t.chave, `${i}:${t.texto}`]))]));
    const naoTraduzidas = { en: [], de: [], es: [] };
    const saida = tmp();
    const r = await gerarCatalogo(dados, { traducoes, naoTraduzidas, cargas: cargasFalsas(dados), saida });
    const html = readFileSync(r.arquivos[0], 'utf8');
    assert.doesNotMatch(html, /data-pendente=/);
    assert.doesNotMatch(html, /class="pending-bar"/);
    assert.match(html, /de:Mesa de jantar Serra 180/);
    assert.ok(!r.avisos.some((a) => /pendente/.test(a)));
  });

  test('escapa HTML malicioso vindo da planilha', async () => {
    const dados = dadosExemplo();
    const ataque = '<script>alert(1)</script><img src=x onerror=alert(2)>';
    const p = { ...dados.produtos[0], codigo: 'X"><b>1', nome: ataque, hs: '<b>9403</b>' };
    const fabrica = { ...dados.fabrica, linha: `Linha ${ataque}`, nome: `"'><svg onload=alert(3)>`, umidadeMadeira: '<i>8%</i>' };
    const d2 = { ...dados, fabrica, produtos: [p, ...dados.produtos.slice(1)] };
    const tr = await traduzir(coletarTextos(d2), { idiomas: IDIOMAS });
    // tradução "da IA" com HTML também é escapada
    tr.traducoes.de[`produto.${p.codigo}.descricao`] = '</script><script>alert(4)</script>';
    const r = await gerarCatalogo(d2, { ...tr, cargas: cargasFalsas(d2), saida: tmp() });
    const html = readFileSync(r.arquivos[0], 'utf8');
    assert.doesNotMatch(html, /<script>alert/);
    assert.doesNotMatch(html, /<img src=x/);
    assert.doesNotMatch(html, /<svg onload/);
    assert.doesNotMatch(html, /<b>9403<\/b>/);
    assert.doesNotMatch(html, /<i>8%<\/i>/);
    assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
    assert.match(html, /data-codigo="X&quot;&gt;&lt;b&gt;1"/);
    // só existe 1 <script> (o do seletor) e o JSON embutido não fecha a tag
    assert.equal((html.match(/<script>/g) ?? []).length, 1);
    assert.equal((html.match(/<\/script>/g) ?? []).length, 1);
  });

  test('sem cargas ou com carga faltando: mostra "—" e avisa, sem quebrar', async () => {
    const dados = dadosExemplo();
    const tr = await traduzir(coletarTextos(dados), { idiomas: IDIOMAS });
    const r1 = await gerarCatalogo(dados, { ...tr, cargas: undefined, saida: tmp() });
    const h1 = readFileSync(r1.arquivos[0], 'utf8');
    assert.match(h1, /40&#39; HC: —/);
    assert.ok(r1.avisos.some((a) => /contêiner não recebido/.test(a)));

    const cargas = cargasFalsas(dados);
    delete cargas['SR-N50'];
    const r2 = await gerarCatalogo(dados, { ...tr, cargas, saida: tmp() });
    assert.ok(r2.avisos.some((a) => /SR-N50/.test(a) && /—/.test(a)));
  });

  test('limite por peso aparece no cálculo; preço e certificação informados aparecem', async () => {
    const dados = dadosExemplo();
    const produtos = dados.produtos.map((p, i) => (i === 0 ? { ...p, precoFob: 120.5 } : p));
    const fabrica = { ...dados.fabrica, certificacoes: [{ tipo: 'FSC COC', codigo: 'FSC-C000000', validade: '2028-01-31' }] };
    const d2 = { ...dados, produtos, fabrica };
    const tr = await traduzir(coletarTextos(d2), { idiomas: IDIOMAS });
    const r = await gerarCatalogo(d2, { ...tr, cargas: cargasFalsas(d2, { limitadoPorPeso: ['SR-T180'] }), saida: tmp() });
    const html = readFileSync(r.arquivos[0], 'utf8');
    assert.match(html, /limited by payload \(26,000 kg\)/);
    assert.match(html, /US\$120\.50/);
    assert.match(html, /FSC COC FSC-C000000/);
    assert.ok(!r.avisos.some((a) => /certificação/.test(a)));
  });

  test('embute foto local como data URI quando o produto tiver `foto`', async () => {
    const dados = dadosExemplo();
    const pasta = tmp();
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');
    writeFileSync(path.join(pasta, 'mesa.png'), png);
    const produtos = dados.produtos.map((p, i) => (i === 0 ? { ...p, foto: 'mesa.png' } : i === 1 ? { ...p, foto: 'nao-existe.jpg' } : p));
    const d2 = { ...dados, pasta, produtos };
    const tr = await traduzir(coletarTextos(d2), { idiomas: IDIOMAS });
    const r = await gerarCatalogo(d2, { ...tr, cargas: cargasFalsas(d2), saida: tmp() });
    const html = readFileSync(r.arquivos[0], 'utf8');
    assert.ok(html.includes(`<img src="data:image/png;base64,${png.toString('base64')}"`));
    assert.ok(r.avisos.some((a) => /SR-C10/.test(a) && /não encontrada/.test(a)));
  });

  test('rejeita argumentos inválidos', async () => {
    const dados = dadosExemplo();
    await assert.rejects(gerarCatalogo(null, { traducoes: {}, saida: tmp() }), /dados/);
    await assert.rejects(gerarCatalogo(dados, { traducoes: {} }), /saida/);
    await assert.rejects(gerarCatalogo(dados, { saida: tmp() }), /traducoes/);
  });
});
