// Renderização do dossiê: o conteúdo é montado UMA vez como lista de seções com
// blocos simples, e este arquivo transforma em HTML (imprimível, offline) ou Markdown.
// Assim as duas saídas têm sempre o mesmo conteúdo.
//
// Blocos aceitos:
//   {t:'p', text}            parágrafo
//   {t:'aviso', text}        caixa de destaque (aviso de limite)
//   {t:'kv', rows:[[k,v]]}   tabela de 2 colunas (campo / valor)
//   {t:'table', head, rows}  tabela
//   {t:'list', items}        lista com marcadores
//   {t:'pre', text}          texto pré-formatado (mapa da cadeia)
//   {t:'quote', text, lang}  citação (cláusula)
//
// Seção: {id, num, pt, en, blocos}. Título no formato do 03: "PT / EN".

/** Escapa texto para HTML (todo dado interpolado passa por aqui). */
export function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Célula de tabela Markdown: sem quebra de linha e com | escapado. */
function celMd(s) {
  return txtMd(s).replace(/\r?\n/g, ' ').replace(/\|/g, '\\|');
}

/** Texto para Markdown: escapa < > & para um visualizador permissivo não renderizar HTML da planilha. */
function txtMd(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/**
 * @param {{titulo: string, subtitulo: string, secoes: any[], rodape: string, lang?: string}} doc
 * @returns {string}
 */
export function paraMarkdown(doc) {
  const out = [`# ${txtMd(doc.titulo)}`, '', `_${txtMd(doc.subtitulo)}_`, ''];
  out.push('## Contents / Sumário', '');
  for (const s of doc.secoes) out.push(`- ${s.num}. ${s.pt} / ${s.en}`);
  out.push('');
  for (const s of doc.secoes) {
    out.push(`## ${s.num}. ${s.pt} / _${s.en}_`, '');
    for (const b of s.blocos) {
      switch (b.t) {
        case 'p':
          out.push(txtMd(b.text), '');
          break;
        case 'aviso':
          out.push(`> **${txtMd(b.text)}**`, '');
          break;
        case 'quote':
          out.push(...txtMd(b.text).split('\n').map((l) => `> ${l}`), '');
          break;
        case 'pre':
          out.push('```text', b.text, '```', '');
          break;
        case 'list':
          for (const it of b.items) out.push(`- ${txtMd(it)}`);
          out.push('');
          break;
        case 'kv':
          out.push('| Field / Campo | Value / Valor |', '|---|---|');
          for (const [k, v] of b.rows) out.push(`| ${celMd(k)} | ${celMd(v)} |`);
          out.push('');
          break;
        case 'table':
          out.push(`| ${b.head.map(celMd).join(' | ')} |`, `|${b.head.map(() => '---').join('|')}|`);
          for (const r of b.rows) out.push(`| ${r.map(celMd).join(' | ')} |`);
          if (b.rows.length === 0) out.push(`| ${b.vazio ?? '—'} |${b.head.slice(1).map(() => ' |').join('')}`);
          out.push('');
          break;
        default:
          throw new Error(`bloco desconhecido: ${b.t}`);
      }
    }
  }
  out.push('---', '', txtMd(doc.rodape), '');
  return out.join('\n');
}

const CSS = `
:root{--bg:#fff;--fg:#1d2327;--muted:#5b6670;--line:#d5dade;--soft:#f3f5f6;--accent:#2f5d50;--warn-bg:#fff6e0;--warn-line:#c98a00;--bad:#a4262c;--good:#2f6b3a}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#15191c;--fg:#e6e9eb;--muted:#9aa5ad;--line:#333b41;--soft:#1e2428;--accent:#8fc2b0;--warn-bg:#2d2410;--warn-line:#d9a634;--bad:#ff8a8f;--good:#8fd19e}}
:root[data-theme="dark"]{--bg:#15191c;--fg:#e6e9eb;--muted:#9aa5ad;--line:#333b41;--soft:#1e2428;--accent:#8fc2b0;--warn-bg:#2d2410;--warn-line:#d9a634;--bad:#ff8a8f;--good:#8fd19e}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.5 "Inter","Segoe UI",system-ui,-apple-system,Roboto,Helvetica,Arial,sans-serif}
main{max-width:980px;margin:0 auto;padding:24px 16px 48px}
header.capa{border-bottom:3px solid var(--accent);padding-bottom:16px;margin-bottom:8px}
.marca{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--accent);font-weight:700}
h1{font-size:26px;line-height:1.2;margin:6px 0 4px}
.sub{color:var(--muted);margin:0}
nav{background:var(--soft);border:1px solid var(--line);border-radius:8px;padding:10px 16px;margin:16px 0}
nav ol{margin:0;padding-left:20px;columns:2;column-gap:24px}
nav a{color:inherit}
section{margin-top:28px;break-inside:auto}
h2{font-size:19px;margin:0 0 10px;padding-bottom:4px;border-bottom:1px solid var(--line)}
h2 em{color:var(--muted);font-weight:500}
p{margin:0 0 10px}
.aviso{border-left:4px solid var(--warn-line);background:var(--warn-bg);padding:10px 14px;border-radius:4px;margin:0 0 12px;font-weight:600}
blockquote{margin:0 0 12px;padding:10px 14px;border-left:4px solid var(--line);background:var(--soft);border-radius:4px}
blockquote .lang{display:block;font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);margin-bottom:4px}
pre{background:var(--soft);border:1px solid var(--line);border-radius:6px;padding:10px 12px;overflow-x:auto;font:13px/1.45 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;white-space:pre}
.tw{overflow-x:auto;margin:0 0 12px;border:1px solid var(--line);border-radius:6px}
table{border-collapse:collapse;width:100%;font-size:13.5px}
th,td{text-align:left;vertical-align:top;padding:6px 8px;border-bottom:1px solid var(--line)}
th{background:var(--soft);font-weight:600;white-space:nowrap}
tr:last-child td{border-bottom:0}
table.kv th{width:34%;white-space:normal}
ul{margin:0 0 12px;padding-left:20px}
.sev-bloqueia{color:var(--bad);font-weight:700}
.sev-importante{color:var(--warn-line);font-weight:700}
.ok{color:var(--good);font-weight:600}
.falta{color:var(--bad);font-weight:600}
footer{margin-top:36px;padding-top:12px;border-top:1px solid var(--line);color:var(--muted);font-size:12.5px}
@media (max-width:600px){nav ol{columns:1}h1{font-size:22px}}
@media print{
  :root{--bg:#fff;--fg:#000;--muted:#444;--line:#bbb;--soft:#f2f2f2;--warn-bg:#fff;--accent:#000}
  body{font-size:10.5pt}
  main{max-width:none;padding:0}
  nav{display:none}
  section{break-inside:avoid-page}
  h2{break-after:avoid}
  .tw{overflow:visible;border:0}
  table{font-size:9pt}
  tr{break-inside:avoid}
  a{color:inherit;text-decoration:none}
  @page{size:A4;margin:16mm 14mm}
}`;

/** Marca severidade/estado com classe (só valores conhecidos, nunca dado do usuário como classe). */
const CLASSES = {
  'BLOCKING / bloqueia': 'sev-bloqueia',
  'IMPORTANT / importante': 'sev-importante',
};

function celHtml(v) {
  const s = String(v ?? '');
  const cls = CLASSES[s] ?? (/^(Valid|Provided)\b/.test(s) ? 'ok' : /^(INVALID|MISSING)\b/.test(s) ? 'falta' : '');
  return cls ? `<span class="${cls}">${esc(s)}</span>` : esc(s);
}

/**
 * @param {{titulo: string, subtitulo: string, secoes: any[], rodape: string, lang?: string}} doc
 * @returns {string}
 */
export function paraHtml(doc) {
  const h = [];
  h.push('<!doctype html>', `<html lang="${esc(doc.lang ?? 'en')}">`, '<head>', '<meta charset="utf-8">');
  h.push('<meta name="viewport" content="width=device-width, initial-scale=1">');
  h.push(`<title>${esc(doc.titulo)}</title>`, `<style>${CSS}</style>`, '</head>', '<body>', '<main>');
  h.push('<header class="capa">', `<div class="marca">${esc(doc.marca ?? '')}</div>`);
  h.push(`<h1>${esc(doc.titulo)}</h1>`, `<p class="sub">${esc(doc.subtitulo)}</p>`, '</header>');
  h.push('<nav aria-label="Contents"><ol>');
  for (const s of doc.secoes) h.push(`<li><a href="#${esc(s.id)}">${esc(s.pt)} / ${esc(s.en)}</a></li>`);
  h.push('</ol></nav>');
  for (const s of doc.secoes) {
    h.push(`<section id="${esc(s.id)}">`, `<h2>${esc(s.num)}. ${esc(s.pt)} / <em>${esc(s.en)}</em></h2>`);
    for (const b of s.blocos) {
      switch (b.t) {
        case 'p':
          h.push(`<p>${esc(b.text)}</p>`);
          break;
        case 'aviso':
          h.push(`<p class="aviso" role="note">${esc(b.text)}</p>`);
          break;
        case 'quote':
          h.push(
            `<blockquote lang="${esc(b.lang ?? 'en')}">${b.rotulo ? `<span class="lang">${esc(b.rotulo)}</span>` : ''}${esc(b.text)}</blockquote>`,
          );
          break;
        case 'pre':
          h.push(`<pre>${esc(b.text)}</pre>`);
          break;
        case 'list':
          h.push('<ul>', ...b.items.map((it) => `<li>${esc(it)}</li>`), '</ul>');
          break;
        case 'kv':
          h.push('<div class="tw"><table class="kv"><tbody>');
          for (const [k, v] of b.rows) h.push(`<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`);
          h.push('</tbody></table></div>');
          break;
        case 'table':
          h.push('<div class="tw"><table>', '<thead><tr>', ...b.head.map((c) => `<th scope="col">${esc(c)}</th>`), '</tr></thead><tbody>');
          for (const r of b.rows) h.push(`<tr>${r.map((c) => `<td>${celHtml(c)}</td>`).join('')}</tr>`);
          if (b.rows.length === 0) h.push(`<tr><td colspan="${b.head.length}">${esc(b.vazio ?? '—')}</td></tr>`);
          h.push('</tbody></table></div>');
          break;
        default:
          throw new Error(`bloco desconhecido: ${b.t}`);
      }
    }
    h.push('</section>');
  }
  h.push(`<footer>${esc(doc.rodape)}</footer>`, '</main>', '</body>', '</html>', '');
  return h.join('\n');
}
