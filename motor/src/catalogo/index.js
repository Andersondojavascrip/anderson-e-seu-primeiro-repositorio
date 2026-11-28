// MÓDULO catalogo — dono: dev-catalogo.
// Contrato: `GerarCatalogo` em src/contratos.js e ARQUITETURA.md §5.2.
//
// Gera UM arquivo HTML autocontido (offline, sem dependência externa) com os
// três idiomas já renderizados no servidor. Cada idioma é um painel
// [data-l="xx"]; o CSS mostra só o painel de <html data-lang>. Sem JS, abre
// em inglês. Com JS: seletor EN/DE/ES, `#lang=de` e idioma lembrado.
//
// Segurança: TODO texto vindo da planilha passa por `esc()` antes de entrar
// no HTML (conteúdo e atributos). O JSON embutido no <script> é escapado
// contra "</script>".

import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

import { ARQUIVOS_SAIDA, AVISO_LIMITE_EN, CONTAINERS, IDIOMAS, MARCA, TIPOS_CONTAINER } from '../contratos.js';
import { T } from './textos-ui.js';
import { CSS } from './estilo.js';
import { icone } from './icones.js';

/** @typedef {import('../contratos.js').Idioma} Idioma */
/** @typedef {import('../contratos.js').Produto} Produto */

/** Campos de produto que vêm de `traducoes` (chaves de src/textos.js). */
const CAMPOS = ['nome', 'descricao', 'categoria', 'madeira', 'acabamento'];

const TIPOS_FOTO = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const MAX_FOTO_BYTES = 3 * 1024 * 1024;

/** Escape HTML para conteúdo e atributos. */
export function esc(v) {
  return String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

/** Preenche {marcadores} de um texto fixo. Os valores DEVEM vir já escapados. */
function fmt(modelo, valores = {}) {
  return String(modelo).replace(/\{(\w+)\}/g, (m, k) => (k in valores ? String(valores[k]) : m));
}

/**
 * @param {import('../contratos.js').Dados} dados
 * @param {{traducoes: import('../contratos.js').Traducoes, naoTraduzidas?: Record<Idioma, string[]>, cargas: import('../contratos.js').Cargas, saida: string}} opcoes
 * @returns {Promise<{arquivos: string[], avisos: string[]}>}
 */
export async function gerarCatalogo(dados, opcoes) {
  if (!dados || !dados.fabrica || !Array.isArray(dados.produtos)) {
    throw new Error('gerarCatalogo: "dados" inválido (esperado o objeto de lerPastaFabrica).');
  }
  if (!opcoes || typeof opcoes.saida !== 'string' || opcoes.saida === '') {
    throw new Error('gerarCatalogo: informe "saida" (pasta onde gravar o catálogo).');
  }
  if (!opcoes.traducoes || typeof opcoes.traducoes !== 'object') {
    throw new Error('gerarCatalogo: informe "traducoes" (resultado de traduzir()).');
  }

  /** @type {string[]} */
  const avisos = [];
  const ctx = montarContexto(dados, opcoes, avisos);
  ctx.fotos = await carregarFotos(dados, avisos);

  const html = montarHtml(ctx);
  const saida = path.resolve(opcoes.saida);
  await mkdir(saida, { recursive: true });
  const arquivo = path.join(saida, ARQUIVOS_SAIDA.catalogo);
  await writeFile(arquivo, html, 'utf8');

  // Avisos de resumo (um por assunto, citando os itens) ----------------------
  const pend = IDIOMAS.map((i) => [i, ctx.pendentes[i].size]).filter(([, n]) => n > 0);
  if (pend.length > 0) {
    avisos.push(
      `Catálogo: há textos em português marcados como "pendente de tradução" (${pend.map(([i, n]) => `${i.toUpperCase()}: ${n}`).join(', ')}). Revise antes de enviar ao comprador.`,
    );
  }
  const semPreco = dados.produtos.filter((p) => p.precoFob == null).map((p) => p.codigo);
  if (semPreco.length > 0) {
    avisos.push(`Catálogo: ${semPreco.length} produto(s) sem preço FOB aparecem como "on request" (${semPreco.join(', ')}).`);
  }
  if (dados.fabrica.certificacoes.length === 0) {
    avisos.push('Catálogo: nenhuma certificação informada — aparece "to be stated by the factory".');
  }
  return { arquivos: [arquivo], avisos };
}

// =============================================================================
// Preparação dos dados
// =============================================================================

function montarContexto(dados, opcoes, avisos) {
  const traducoes = opcoes.traducoes;
  const cargas = opcoes.cargas && typeof opcoes.cargas === 'object' ? opcoes.cargas : {};
  if (!opcoes.cargas) avisos.push('Catálogo: cálculo de contêiner não recebido — colunas de contêiner aparecem como "—".');

  /** @type {Record<string, Set<string>>} */
  const pendentes = {};
  /** @type {Record<string, Set<string>>} */
  const marcadas = {};
  for (const i of IDIOMAS) {
    pendentes[i] = new Set();
    marcadas[i] = new Set(opcoes.naoTraduzidas?.[i] ?? []);
  }
  const semTraducaoIdioma = IDIOMAS.filter((i) => !traducoes[i] || typeof traducoes[i] !== 'object');
  if (semTraducaoIdioma.length > 0) {
    avisos.push(
      `Catálogo: sem traduções para ${semTraducaoIdioma.map((i) => i.toUpperCase()).join(', ')} — textos da planilha aparecem em português nesse(s) idioma(s).`,
    );
  }

  /**
   * Texto variável já em HTML. Sem tradução (ou chave em naoTraduzidas) →
   * texto PT original com marcação discreta `data-pendente`.
   */
  function tx(idioma, chave, original) {
    const v = traducoes[idioma]?.[chave];
    const pendente = v == null || marcadas[idioma].has(chave);
    const texto = v ?? original ?? '';
    if (!pendente) return esc(texto);
    if (String(texto).trim() === '') return '';
    pendentes[idioma].add(chave);
    return `<span data-pendente="pt" lang="pt" title="${esc(T[idioma].pendingTitle)}">${esc(texto)}</span>`;
  }

  const faltaCarga = [];
  for (const p of dados.produtos) {
    const c = cargas[p.codigo];
    const faltam = TIPOS_CONTAINER.filter((t) => !c?.[t] || typeof c[t].pecas !== 'number');
    if (faltam.length > 0 && opcoes.cargas) faltaCarga.push(`${p.codigo} (${faltam.join(', ')})`);
  }
  if (faltaCarga.length > 0) {
    avisos.push(`Catálogo: sem cálculo de contêiner para ${faltaCarga.join('; ')} — aparece "—".`);
  }

  return { dados, cargas, tx, pendentes, fotos: {} };
}

/**
 * Fotos: se o produto tiver `foto` (caminho local relativo à pasta da fábrica),
 * embute como data URI. Hoje `produtos.csv` não tem essa coluna no contrato
 * (ver Dúvidas abertas); o código já aceita o campo quando ele existir.
 */
async function carregarFotos(dados, avisos) {
  /** @type {Record<string, string>} */
  const fotos = {};
  for (const p of dados.produtos) {
    const foto = /** @type {any} */ (p).foto;
    if (typeof foto !== 'string' || foto.trim() === '') continue;
    const caminho = path.resolve(dados.pasta ?? '.', foto.trim());
    const tipo = TIPOS_FOTO[path.extname(caminho).toLowerCase()];
    if (!tipo) {
      avisos.push(`Produto ${p.codigo}: foto "${foto}" com formato não suportado (use PNG, JPG, WEBP ou SVG) — usei o desenho.`);
      continue;
    }
    if (!existsSync(caminho)) {
      avisos.push(`Produto ${p.codigo}: foto "${foto}" não encontrada — usei o desenho.`);
      continue;
    }
    const buf = await readFile(caminho);
    if (buf.length > MAX_FOTO_BYTES) {
      avisos.push(`Produto ${p.codigo}: foto "${foto}" tem mais de 3 MB — reduza o arquivo; usei o desenho.`);
      continue;
    }
    fotos[p.codigo] = `data:${tipo};base64,${buf.toString('base64')}`;
  }
  return fotos;
}

// =============================================================================
// Formatação
// =============================================================================

function formatadores(idioma) {
  const loc = T[idioma].locale;
  const cache = new Map();
  const nf = (n, casas = 0, max = casas) => {
    const k = `${casas}-${max}`;
    if (!cache.has(k)) cache.set(k, new Intl.NumberFormat(loc, { minimumFractionDigits: casas, maximumFractionDigits: max }));
    return cache.get(k).format(n);
  };
  return {
    nf,
    /** Número com até 1 casa, sem ",0" sobrando. */
    n1: (n) => nf(n, 0, 1),
    moeda: (v, moeda) => {
      try {
        return new Intl.NumberFormat(loc, { style: 'currency', currency: moeda }).format(v);
      } catch {
        return `${moeda} ${nf(v, 2)}`;
      }
    },
    data: (iso) => {
      const d = new Date(`${iso}T00:00:00Z`);
      return Number.isNaN(d.getTime()) ? iso : new Intl.DateTimeFormat(loc, { dateStyle: 'long', timeZone: 'UTC' }).format(d);
    },
    lista: (itens) => {
      try {
        return new Intl.ListFormat(loc, { style: 'long', type: 'conjunction' }).format(itens);
      } catch {
        return itens.join(', ');
      }
    },
  };
}

function nomePais(idioma, pais) {
  return T[idioma].pais[pais] ?? pais;
}

// =============================================================================
// HTML
// =============================================================================

function montarHtml(ctx) {
  const { dados } = ctx;
  const f = dados.fabrica;
  const titulos = Object.fromEntries(IDIOMAS.map((i) => [i, `${f.linha} – ${T[i].docTitle}`]));
  const inicial = esc((f.linha || f.nome || 'S').trim().charAt(0).toUpperCase());

  const paineis = IDIOMAS.map((i) => painel(ctx, i)).join('\n');
  const subs = IDIOMAS.map(
    (i) => `<span class="sub" data-l="${i}">${esc(f.nome)} · ${esc(f.cidade)}, ${esc(f.uf)} · ${esc(nomePais(i, f.pais))}</span>`,
  ).join('');
  const botoes = IDIOMAS.map(
    (i) =>
      `<button type="button" data-lang="${i}" lang="${i}" aria-pressed="${i === 'en'}" title="${esc(T[i].nomeIdioma)}">${i.toUpperCase()}</button>`,
  ).join('');

  return `<!doctype html>
<html lang="en" data-lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulos.en)}</title>
<meta name="description" content="${esc(`${f.linha} – ${f.nome}: technical catalogue (EN/DE/ES)`)}">
<meta name="generator" content="${esc(MARCA)} – motor v0.1">
<style>${CSS}</style>
</head>
<body>
<header class="top">
  <div class="wrap">
    <div class="brand">
      <div class="brand-mark" aria-hidden="true">${inicial}</div>
      <div class="brand-txt"><b>${esc(f.linha)}</b>${subs}</div>
    </div>
    <div class="ctrl">
      <div class="lang" role="group" aria-label="Language / Sprache / Idioma">${botoes}</div>
      <button type="button" class="theme" aria-label="${esc(T.en.themeLabel)}" title="${esc(T.en.themeLabel)}">&#9680;</button>
    </div>
  </div>
</header>
${paineis}
<script>
(function(){
  var IDS = ["en","de","es"], KEY = "catalogo-lang", TKEY = "catalogo-tema";
  var TIT = ${jsonSeguro(titulos)};
  var root = document.documentElement;
  function escolher(l, gravarHash){
    if (IDS.indexOf(l) < 0) l = "en";
    root.setAttribute("data-lang", l);
    root.setAttribute("lang", l);
    document.title = TIT[l];
    var bs = document.querySelectorAll(".lang button");
    for (var i = 0; i < bs.length; i++) bs[i].setAttribute("aria-pressed", bs[i].getAttribute("data-lang") === l ? "true" : "false");
    try { localStorage.setItem(KEY, l); } catch (e) {}
    if (gravarHash) { try { history.replaceState(null, "", "#lang=" + l); } catch (e) { location.hash = "lang=" + l; } }
  }
  function doHash(){ var m = location.hash.match(/lang=(en|de|es)/); return m ? m[1] : null; }
  var l = doHash();
  if (!l) { try { l = localStorage.getItem(KEY); } catch (e) {} }
  escolher(l || "en", false);
  var bs = document.querySelectorAll(".lang button");
  for (var i = 0; i < bs.length; i++) bs[i].addEventListener("click", function(){ escolher(this.getAttribute("data-lang"), true); });
  window.addEventListener("hashchange", function(){ var h = doHash(); if (h) escolher(h, false); });
  var tb = document.querySelector(".theme");
  try { var t = localStorage.getItem(TKEY); if (t === "light" || t === "dark") root.setAttribute("data-theme", t); } catch (e) {}
  tb.addEventListener("click", function(){
    var atual = root.getAttribute("data-theme");
    if (!atual) atual = window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    var novo = atual === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", novo);
    try { localStorage.setItem(TKEY, novo); } catch (e) {}
  });
})();
</script>
</body>
</html>
`;
}

/** JSON seguro dentro de <script> (sem "</script>", sem U+2028/2029). */
function jsonSeguro(v) {
  return JSON.stringify(v)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

/** Painel completo de um idioma (main + footer). */
function painel(ctx, i) {
  const { dados, tx } = ctx;
  const f = dados.fabrica;
  const t = T[i];
  const fm = formatadores(i);
  const id = (s) => `${s}-${i}`;

  // Produtos e tabela antes do banner: só assim sabemos se há pendências.
  const cards = dados.produtos.map((p) => card(ctx, p, i, fm)).join('\n');
  const tabela = tabelaContainer(ctx, i, fm);
  const lead = f.descricaoLinha ? `<p class="lead">${tx(i, 'fabrica.descricaoLinha', f.descricaoLinha)}</p>` : '';
  const banner = ctx.pendentes[i].size > 0 ? `<div class="pending-bar" role="note">${esc(t.pendingBanner)}</div>` : '';

  const facts = [];
  if (f.umidadeMadeira) facts.push([esc(f.umidadeMadeira), esc(t.factMoisture)]);
  const pm = f.pedidoMinimo;
  facts.push([
    `${esc(fm.nf(pm.containers))} × ${esc(CONTAINERS[pm.tipo]?.nome ?? pm.tipo)}`,
    esc(pm.mistoPermitido ? `${t.factMinOrder} · ${t.factMixed}` : t.factMinOrder),
  ]);
  facts.push([esc(f.incoterms.join(' · ')), esc(t.factIncoterms)]);
  facts.push([esc(fmt(t.factLeadV, { min: fm.nf(f.leadTimeDias.min), max: fm.nf(f.leadTimeDias.max) })), esc(t.factLead)]);
  if (facts.length < 4) facts.push([esc(fm.nf(dados.produtos.length)), esc(t.factItems)]);

  const disclaimerEn = i === 'en' ? '' : `<span class="en" lang="en">${esc(AVISO_LIMITE_EN)}</span>`;

  return `<div data-l="${i}" lang="${i}">
${banner}
<main>
  <div class="wrap hero">
    <div class="eyebrow">${esc(fmt(t.heroEyebrow, { ano: f.anoCatalogo }))}</div>
    <h1>${esc(f.linha)}</h1>
    <p class="by">${esc(fmt(t.heroBy, { fabrica: f.nome }))} · ${esc(f.cidade)}, ${esc(f.uf)} · ${esc(nomePais(i, f.pais))}</p>
    ${lead}
    <div class="facts">${facts.map(([b, s]) => `<div class="fact"><b>${b}</b><span>${s}</span></div>`).join('')}</div>
    <nav class="toc" aria-label="${esc(t.navProducts)}">
      <a href="#${id('products')}">${esc(t.navProducts)}</a>
      <a href="#${id('loading')}">${esc(t.navLoading)}</a>
      <a href="#${id('traceability')}">${esc(t.navTrace)}</a>
      <a href="#${id('terms')}">${esc(t.navTerms)}</a>
      <a href="#${id('contact')}">${esc(t.navContact)}</a>
    </nav>
  </div>

  <section id="${id('products')}">
    <div class="wrap">
      <div class="sec-head">
        <div class="eyebrow">${esc(t.prodEyebrow)}</div>
        <h2>${esc(t.prodTitle)}</h2>
        <p>${esc(t.prodLead)}</p>
      </div>
      <div class="grid">
${cards}
      </div>
      <p class="note"><span class="star">*</span> ${esc(t.hsNote)}</p>
    </div>
  </section>

  <section id="${id('loading')}">
    <div class="wrap">
      <div class="sec-head">
        <div class="eyebrow">${esc(t.loadEyebrow)}</div>
        <h2>${esc(t.loadTitle)}</h2>
        <p>${esc(fmt(t.loadLead, volumes(ctx, fm)))}</p>
      </div>
${tabela}
      <p class="note">${esc(t.loadNote)}</p>
    </div>
  </section>

  <section id="${id('traceability')}">
    <div class="wrap">
      <div class="trace">
        <div class="eyebrow">${esc(t.trEyebrow)}</div>
        <h2>${esc(t.trTitle)}</h2>
        <p class="muted">${esc(t.trLead)}</p>
        <ul class="steps">
          <li><b>${esc(t.s1b)}</b><span>${esc(t.s1t)}</span></li>
          <li><b>${esc(t.s2b)}</b><span>${esc(t.s2t)}</span></li>
          <li><b>${esc(t.s3b)}</b><span>${esc(t.s3t)}</span></li>
          <li><b>${esc(t.s4b)}</b><span>${esc(t.s4t)}</span></li>
        </ul>
        <div class="dossier">
          <div>
            <b>${esc(t.dosTitle)}</b>
            <div class="muted" style="font-size:.85rem">${esc(t.dosText)}</div>
          </div>
          <a class="btn" href="#${id('contact')}">${esc(t.dosBtn)}</a>
        </div>
        <p class="disclaimer" data-aviso-limite>${esc(t.trDisc)}${disclaimerEn}</p>
      </div>
    </div>
  </section>

  <section id="${id('terms')}">
    <div class="wrap">
      <div class="sec-head">
        <div class="eyebrow">${esc(t.tEyebrow)}</div>
        <h2>${esc(t.tTitle)}</h2>
      </div>
      <div class="terms">
${condicoes(ctx, i, fm)}
      </div>
    </div>
  </section>

  <section id="${id('contact')}">
    <div class="wrap">
      <div class="contact">
        <h2>${esc(t.cTitle)}</h2>
        <p>${esc(t.cText)}</p>
        ${contato(f)}
      </div>
    </div>
  </section>
</main>
<footer>
  <div class="wrap">
    <p>${esc(f.razaoSocial)} · ${esc(f.endereco)} · ${esc(f.cidade)}, ${esc(f.uf)} · ${esc(nomePais(i, f.pais))}</p>
    <p>${esc(fmt(t.fGen, { data: fm.data(dados.dataReferencia) }))}</p>
    <p data-marca>${esc(fmt(t.fBy, { marca: MARCA }))}</p>
  </div>
</footer>
</div>`;
}

function volumes(ctx, fm) {
  // Volumes do próprio cálculo, se houver; senão das premissas do contrato.
  const primeiro = Object.values(ctx.cargas)[0] ?? {};
  const v = (tipo) => fm.n1(primeiro[tipo]?.volumeUtilM3 ?? CONTAINERS[tipo].volumeUtilM3);
  return { v20: v('20DV'), v40: v('40DV'), v40hc: v('40HC') };
}

function rotuloContainer(tipo) {
  return { '20DV': "20'", '40DV': "40'", '40HC': "40' HC" }[tipo] ?? tipo;
}

/** @param {Produto} p */
function card(ctx, p, i, fm) {
  const { tx, cargas, fotos, dados } = ctx;
  const t = T[i];
  const L = t.L;
  const f = dados.fabrica;
  const k = (campo) => `produto.${p.codigo}.${campo}`;
  const [nome, descricao, categoria, madeira, acabamento] = CAMPOS.map((c) => tx(i, k(c), p[c]));

  const d = p.dimensoesCm;
  const dims = [d.largura, d.profundidade, d.altura];
  const cm = dims.map((x) => fm.n1(x)).join(' × ');
  const pol = dims.map((x) => fm.nf(x / 2.54, 1)).join(' × ');

  const caixasTxt = p.caixas.map((c) => `${[c.comprimento, c.largura, c.altura].map((x) => fm.n1(x)).join(' × ')} cm`).join(' + ');
  const nCx = p.caixas.length;
  const embalagem =
    `${p.montagem === 'KD' ? t.kd : t.asm}. ${nCx} ${nCx > 1 ? t.cartons : t.carton}: ${caixasTxt}` +
    (p.pecasPorCaixa > 1 ? ` (${fmt(t.perCartonTxt, { n: fm.nf(p.pecasPorCaixa) })})` : '');

  const c = cargas[p.codigo] ?? {};
  const r40 = c['40HC'];
  const cbm = typeof r40?.m3PorPeca === 'number' ? `${esc(fm.nf(r40.m3PorPeca, 3))} m³` : '—';
  const porCont = TIPOS_CONTAINER.map((tipo) => {
    const r = c[tipo];
    const n = typeof r?.pecas === 'number' ? `${fm.nf(r.pecas)} ${t.pcs}` : '—';
    return `<span class="chip">${esc(rotuloContainer(tipo))}: ${esc(n)}</span>`;
  }).join('');
  const porContNota = TIPOS_CONTAINER.some((tipo) => typeof c[tipo]?.pecas !== 'number')
    ? `<br><span class="small">${esc(t.noLoad)}</span>`
    : '';

  const preco =
    p.precoFob == null ? esc(t.onRequest) : `${esc(fm.moeda(p.precoFob, f.moeda))} <span class="small">${esc(t.fob)}</span>`;
  const certs =
    f.certificacoes.length === 0
      ? esc(t.certNone)
      : f.certificacoes
          .map(
            (ce) =>
              `${esc(ce.tipo)} ${esc(ce.codigo)}${ce.validade ? ` <span class="small">(${esc(fmt(t.certValid, { data: fm.data(ce.validade) }))})</span>` : ''}`,
          )
          .join('<br>');

  const midia = fotos[p.codigo]
    ? `<img src="${esc(fotos[p.codigo])}" alt="${esc(p.nome)}">`
    : `${icone(p.icone)}<span class="ph-note">${esc(t.photo)}</span>`;

  return `        <article class="card" data-codigo="${esc(p.codigo)}">
          <div class="ph">${midia}<span class="tag">${categoria}</span></div>
          <div class="card-body">
            <div><div class="code">${esc(p.codigo)}</div><h3>${nome}</h3></div>
            <p class="desc">${descricao}</p>
            <dl class="spec">
              <dt>${esc(L.dim)}</dt><dd>${esc(cm)} cm<br><span class="muted">${esc(pol)} in</span></dd>
              <dt>${esc(L.wood)}</dt><dd>${madeira}</dd>
              <dt>${esc(L.finish)}</dt><dd>${acabamento}</dd>
              <dt>${esc(L.weight)}</dt><dd>${esc(fm.n1(p.pesoLiquidoKg))} / ${esc(fm.n1(p.pesoBrutoKg))} kg</dd>
              <dt>${esc(L.pack)}</dt><dd>${esc(embalagem)}</dd>
              <dt>${esc(L.cbm)}</dt><dd>${cbm}</dd>
              <dt>${esc(L.perCont)}</dt><dd>${porCont}${porContNota}</dd>
              <dt>${esc(L.moq)}</dt><dd>${esc(fm.nf(p.moq))} ${esc(t.pcs)}</dd>
              <dt>${esc(L.hs)}</dt><dd>${esc(p.hs)} <span class="star" title="${esc(t.hsShort)}">*</span></dd>
              <dt>${esc(L.price)}</dt><dd>${preco}</dd>
              <dt>${esc(L.inco)}</dt><dd>${f.incoterms.map((x) => `<span class="chip">${esc(x)}</span>`).join('')}</dd>
              <dt>${esc(L.lead)}</dt><dd>${esc(fmt(t.factLeadV, { min: fm.nf(f.leadTimeDias.min), max: fm.nf(f.leadTimeDias.max) }))}</dd>
              <dt>${esc(L.cert)}</dt><dd>${certs}</dd>
            </dl>
          </div>
        </article>`;
}

function tabelaContainer(ctx, i, fm) {
  const { dados, cargas, tx } = ctx;
  const t = T[i];
  const linhas = dados.produtos
    .map((p) => {
      const c = cargas[p.codigo] ?? {};
      const r = c['40HC'];
      const ok = typeof r?.pecas === 'number';
      let calc = '—';
      if (ok) {
        calc = `${fm.n1(r.volumeUtilM3)} ÷ ${fm.nf(r.m3PorJogo, 3)} = ${fm.nf(r.volumeUtilM3 / r.m3PorJogo, 1)} → ${fm.nf(r.jogosPorVolume)}`;
        if (p.pecasPorCaixa > 1) calc += ` ${t.cartonSets} × ${fm.nf(p.pecasPorCaixa)} = ${fm.nf(r.pecasPorVolume)}`;
        if (r.limitante === 'peso') calc += ` · ${fmt(t.byWeight, { kg: fm.nf(r.cargaUtilKg) })} → ${fm.nf(r.pecas)}`;
        calc += ` (${fm.nf(r.volumeUsadoM3, 2)} m³)`;
      }
      const celulas = TIPOS_CONTAINER.map((tipo) => {
        const rt = c[tipo];
        const v = typeof rt?.pecas === 'number' ? fm.nf(rt.pecas) : '—';
        const val = tipo === '40HC' ? `<b>${esc(v)}</b>` : esc(v);
        return `<td class="num" data-th="${esc(rotuloContainer(tipo))}">${val}</td>`;
      }).join('');
      return `          <tr>
            <td class="first">${esc(p.codigo)} · ${tx(i, `produto.${p.codigo}.nome`, p.nome)}</td>
            <td class="num" data-th="${esc(t.thCbm)}">${ok ? esc(fm.nf(r.m3PorPeca, 3)) : '—'}</td>
            <td class="calc" data-th="${esc(t.thCalc)}">${esc(calc)}</td>
            ${celulas}
            <td class="num" data-th="${esc(t.thWeight)}">${ok ? `${esc(fm.n1(r.pesoBrutoTotalKg))} kg` : '—'}</td>
          </tr>`;
    })
    .join('\n');
  const thTipos = TIPOS_CONTAINER.map((tipo) => `<th class="num">${esc(rotuloContainer(tipo))}</th>`).join('');
  return `      <div class="tbl-wrap">
        <table class="resp">
          <thead><tr><th>${esc(t.thProduct)}</th><th class="num">${esc(t.thCbm)}</th><th>${esc(t.thCalc)}</th>${thTipos}<th class="num">${esc(t.thWeight)}</th></tr></thead>
          <tbody>
${linhas}
          </tbody>
        </table>
      </div>`;
}

function condicoes(ctx, i, fm) {
  const f = ctx.dados.fabrica;
  const t = T[i];
  const blocos = [];
  let t1 = fmt(t.t1p, { incoterms: esc(f.incoterms.join(' · ')), portos: esc(fm.lista(f.portosEmbarque)) });
  if (f.portosDestino.length > 0) t1 += ' ' + fmt(t.t1dest, { destinos: esc(fm.lista(f.portosDestino)) });
  blocos.push([t.t1h, t1]);
  const pm = f.pedidoMinimo;
  blocos.push([
    t.t2h,
    fmt(t.t2p, { n: esc(fm.nf(pm.containers)), container: esc(CONTAINERS[pm.tipo]?.nome ?? pm.tipo) }) +
      ' ' +
      esc(pm.mistoPermitido ? t.t2mixed : t.t2notMixed),
  ]);
  let t3 = fmt(t.t3p, { min: esc(fm.nf(f.leadTimeDias.min)), max: esc(fm.nf(f.leadTimeDias.max)) });
  if (f.amostraDias != null) t3 += ' ' + fmt(t.t3sample, { n: esc(fm.nf(f.amostraDias)) });
  blocos.push([t.t3h, t3]);
  const comPreco = ctx.dados.produtos.filter((p) => p.precoFob != null).length;
  const total = ctx.dados.produtos.length;
  const t5 = comPreco === 0 ? t.t5pNone : comPreco === total ? t.t5pAll : t.t5pSome;
  blocos.push([t.t5h, fmt(t5, { moeda: esc(f.moeda) })]);
  if (f.umidadeMadeira) blocos.push([t.t6h, fmt(t.t6p, { umidade: esc(f.umidadeMadeira) })]);
  // Títulos são fixos do módulo (seguros); corpos já montados com valores escapados.
  return blocos.map(([h, p]) => `        <div class="term"><h3>${esc(h)}</h3><p>${p}</p></div>`).join('\n');
}

function contato(f) {
  const c = f.contato;
  const tel = (s) => String(s).replace(/[^\d+]/g, '');
  const partes = [
    `<b>${esc(c.nome)}</b>${c.cargo ? ` · ${esc(c.cargo)}` : ''}`,
    `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>`,
    `<a href="tel:${esc(tel(c.telefone))}">${esc(c.telefone)}</a>`,
  ];
  if (c.whatsapp) partes.push(`WhatsApp <a href="https://wa.me/${esc(tel(c.whatsapp).replace(/^\+/, ''))}">${esc(c.whatsapp)}</a>`);
  return `<p style="margin-top:.8rem">${partes.join(' · ')}</p>`;
}
