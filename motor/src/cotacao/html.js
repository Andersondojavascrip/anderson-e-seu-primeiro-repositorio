// Ficha de contêiner / cotação em HTML (inglês, para o comprador).
// Arquivo único, offline (fontes do sistema), imprimível, legível em 390 px.

import { MARCA } from '../contratos.js';

/** Escapa texto para interpolar em HTML. */
export function esc(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const fmt = (n, casas = 0) =>
  Number(n).toLocaleString('en-US', { minimumFractionDigits: casas, maximumFractionDigits: casas });

const NOTA_TEORICA = 'Theoretical figures; final quantities depend on the stuffing plan.';
const A_PREENCHER = 'to be filled with freight forwarder';

const CSS = `
:root{
  --bg:#f6f2ec;--surface:#fffdf9;--surface-2:#efe7dc;--ink:#2a231c;--ink-2:#5f5348;
  --line:#ddd2c4;--accent:#7a4f2a;--accent-ink:#fffdf9;--warn-bg:#fbf1dc;--warn-ink:#6b4d12;
  --radius:12px;
  --serif:Georgia,"Times New Roman",serif;
  --sans:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;
}
@media (prefers-color-scheme:dark){:root{
  --bg:#16120e;--surface:#1f1a15;--surface-2:#2a231c;--ink:#f1e9df;--ink-2:#bfb1a2;
  --line:#3a3128;--accent:#e0a86e;--accent-ink:#1a140f;--warn-bg:#2e2516;--warn-ink:#efcf8f;
}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 var(--sans)}
a{color:var(--accent)}
.wrap{max-width:1080px;margin:0 auto;padding:24px 16px 48px}
h1,h2,h3{font-family:var(--serif);font-weight:600;line-height:1.15;margin:0}
h1{font-size:clamp(1.6rem,6vw,2.4rem)}
h2{font-size:clamp(1.2rem,4.5vw,1.55rem);margin:2rem 0 .4rem}
h3{font-size:1.05rem;margin:1.2rem 0 .4rem}
p{margin:.4rem 0}
.muted{color:var(--ink-2)}
.eyebrow{font-size:.72rem;letter-spacing:.14em;text-transform:uppercase;color:var(--ink-2);font-weight:600}
.brand{display:flex;align-items:center;gap:10px;margin-bottom:18px}
.mark{width:34px;height:34px;border-radius:9px;background:var(--accent);color:var(--accent-ink);display:grid;place-items:center;font-family:var(--serif);font-weight:600}
.brand b{font-family:var(--serif);font-size:1.05rem}
.facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin:18px 0 0}
.fact{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);padding:10px 12px}
.fact span{display:block;font-size:.75rem;color:var(--ink-2);text-transform:uppercase;letter-spacing:.08em}
.fact b{font-weight:600}
.note{background:var(--warn-bg);color:var(--warn-ink);border-radius:var(--radius);padding:10px 14px;margin:14px 0;font-size:.9rem}
.tbl{overflow-x:auto;-webkit-overflow-scrolling:touch;border:1px solid var(--line);border-radius:var(--radius);background:var(--surface)}
table{border-collapse:collapse;width:100%;font-size:.88rem;font-variant-numeric:tabular-nums}
th,td{padding:8px 10px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top;white-space:nowrap}
td.wrapcell{white-space:normal;min-width:12ch}
th{background:var(--surface-2);font-weight:600;font-size:.8rem}
tr:last-child td{border-bottom:0}
.num{text-align:right}
.tag{display:inline-block;font-size:.7rem;font-weight:600;padding:1px 6px;border-radius:999px;border:1px solid var(--line);color:var(--ink-2)}
.tag.w{background:var(--warn-bg);color:var(--warn-ink);border-color:transparent}
.blank{display:inline-block;min-width:9ch;border-bottom:1px solid var(--ink-2);color:var(--ink-2);font-style:italic;font-size:.8rem}
ul{padding-left:1.2rem;margin:.4rem 0}
footer{margin-top:36px;padding-top:14px;border-top:1px solid var(--line);font-size:.82rem;color:var(--ink-2)}
@media print{
  :root{--bg:#fff;--surface:#fff;--surface-2:#f1ece4;--ink:#000;--ink-2:#444;--line:#bbb;--warn-bg:#f6efe0;--warn-ink:#4a3a10}
  body{font-size:11px}
  .wrap{padding:0;max-width:none}
  .tbl{overflow:visible;border-radius:0}
  section,table{break-inside:avoid}
  th,td{padding:4px 6px}
}
`;

/**
 * @param {import('../contratos.js').Dados} dados
 * @param {{tipos: string[], premissas: Record<string, {nome: string, volumeUtilM3: number, cargaUtilKg: number}>,
 *          resultados: Record<string, Record<string, any>>, nomeDe?: (p: any) => string}} ctx
 *   nomeDe: nome do produto para o comprador (EN quando traduzido). Padrão: p.nome.
 */
export function montarHtml(dados, { tipos, premissas, resultados, nomeDe = (p) => p.nome }) {
  const f = dados.fabrica;
  const moeda = f.moeda;
  const preco = (v) => (v == null ? '<span class="muted">on request</span>' : `${esc(moeda)} ${fmt(v, 2)}`);
  const nomeTipo = (t) => esc(premissas[t].nome);
  const temPreco = dados.produtos.some((p) => p.precoFob != null);

  // Tabela-resumo: unidades por contêiner.
  const resumo = dados.produtos
    .map((p) => {
      const celulas = tipos
        .map((t) => {
          const r = resultados[p.codigo][t];
          const w = r.limitante === 'peso' ? ' <span class="tag w" title="limited by weight">W</span>' : '';
          return `<td class="num">${fmt(r.pecas)}${w}</td>`;
        })
        .join('');
      return `<tr><td><b>${esc(p.codigo)}</b></td><td class="wrapcell">${esc(nomeDe(p))}</td>` +
        `<td class="num">${fmt(p.moq)}</td><td class="num">${fmt(resultados[p.codigo][tipos[0]].m3PorPeca, 4)}</td>` +
        `${celulas}<td class="num">${preco(p.precoFob)}</td><td>${esc(p.hs)}</td></tr>`;
    })
    .join('\n');

  // Detalhe por tipo de contêiner (contêiner cheio de 1 só produto).
  const detalhes = tipos
    .map((t) => {
      const c = premissas[t];
      const linhas = dados.produtos
        .map((p) => {
          const r = resultados[p.codigo][t];
          const valor = p.precoFob == null ? '<span class="muted">on request</span>' : `${esc(moeda)} ${fmt(p.precoFob * r.pecas, 2)}`;
          return `<tr><td><b>${esc(p.codigo)}</b></td><td class="num">${fmt(r.pecas)}</td><td class="num">${fmt(r.caixas)}</td>` +
            `<td class="num">${fmt(r.volumeUsadoM3, 2)}</td><td class="num">${fmt(r.ocupacaoVolumePct, 1)} %</td>` +
            `<td class="num">${fmt(r.pesoBrutoTotalKg, 1)}</td><td class="num">${fmt(r.ocupacaoPesoPct, 1)} %</td>` +
            `<td>${r.limitante === 'peso' ? '<span class="tag w">weight</span>' : '<span class="tag">volume</span>'}</td>` +
            `<td class="num">${valor}</td></tr>`;
        })
        .join('\n');
      return `<h3>${nomeTipo(t)} <span class="muted" style="font-family:var(--sans);font-size:.8rem;font-weight:400">· assumed ${fmt(c.volumeUtilM3)} m³ usable, ${fmt(c.cargaUtilKg)} kg payload</span></h3>
<div class="tbl"><table>
<thead><tr><th>Code</th><th class="num">Units</th><th class="num">Cartons</th><th class="num">CBM used</th><th class="num">Volume fill</th><th class="num">Gross kg</th><th class="num">Payload used</th><th>Limited by</th><th class="num">FOB value, full container</th></tr></thead>
<tbody>
${linhas}
</tbody></table></div>`;
    })
    .join('\n');

  // FOB → CIF: campos em branco para o despachante (nunca inventamos frete).
  const cif = tipos
    .map(
      (t) => `<tr><td><b>${nomeTipo(t)}</b></td><td>see table above (per product)</td>` +
        `<td><span class="blank">${A_PREENCHER}</span></td><td><span class="blank">${A_PREENCHER}</span></td>` +
        `<td><span class="blank">FOB + freight + insurance</span></td></tr>`,
    )
    .join('\n');

  const premissasLinhas = tipos
    .map((t) => `<tr><td>${nomeTipo(t)}</td><td class="num">${fmt(premissas[t].volumeUtilM3, 1)}</td><td class="num">${fmt(premissas[t].cargaUtilKg)}</td></tr>`)
    .join('\n');

  const lista = (xs) => (xs.length ? xs.map(esc).join(', ') : '<span class="muted">to be stated</span>');
  const pm = f.pedidoMinimo;
  const contato = f.contato;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Container Quotation Sheet</title>
<style>${CSS}</style>
</head>
<body>
<div class="wrap">
<div class="brand"><div class="mark" aria-hidden="true">SF</div><div><b>${esc(MARCA)}</b><div class="muted" style="font-size:.75rem">Container &amp; quotation sheet</div></div></div>

<p class="eyebrow">${esc(f.nome)} · ${esc(f.linha)} · ${esc(f.anoCatalogo)}</p>
<h1>Container loading &amp; FOB quotation</h1>
<p class="muted">Prepared on ${esc(dados.dataReferencia)}. Prices in ${esc(moeda)}, per unit, FOB Brazilian port of loading.</p>

<div class="facts">
  <div class="fact"><span>Incoterms</span><b>${lista(f.incoterms)}</b></div>
  <div class="fact"><span>Ports of loading</span><b>${lista(f.portosEmbarque)}</b></div>
  <div class="fact"><span>Destination examples</span><b>${lista(f.portosDestino)}</b></div>
  <div class="fact"><span>Lead time</span><b>${fmt(f.leadTimeDias.min)}–${fmt(f.leadTimeDias.max)} days</b></div>
  <div class="fact"><span>Minimum order</span><b>${fmt(pm.containers)} × ${esc(premissas[pm.tipo]?.nome ?? pm.tipo)}${pm.mistoPermitido ? ', mixed products allowed' : ', single product'}</b></div>
</div>

<div class="note"><b>${NOTA_TEORICA}</b> Each figure assumes a container filled with a single product, whole cartons only. Usable volume and payload are assumptions to be confirmed with the freight forwarder.</div>

<section>
<h2>Units per container</h2>
<p class="muted">CBM/unit = carton volume per unit (sum of all cartons of one unit). <span class="tag w">W</span> = limited by weight, not by volume.</p>
<div class="tbl"><table>
<thead><tr><th>Code</th><th>Product</th><th class="num">MOQ</th><th class="num">CBM/unit</th>${tipos.map((t) => `<th class="num">${nomeTipo(t)}</th>`).join('')}<th class="num">FOB / unit</th><th>HS (indicative)</th></tr></thead>
<tbody>
${resumo}
</tbody></table></div>
</section>

<section>
<h2>Full-container detail</h2>
<p class="muted">Gross weight and FOB value of one full container per product.${temPreco ? '' : ' Prices are on request: FOB values will be filled in once prices are confirmed.'}</p>
${detalhes}
</section>

<section>
<h2>From FOB to CIF</h2>
<p class="muted">Freight and insurance are not estimated here. They depend on the carrier, the date and the destination port and are ${A_PREENCHER}.</p>
<div class="tbl"><table>
<thead><tr><th>Container</th><th>FOB value</th><th>Ocean freight</th><th>Insurance</th><th>CIF</th></tr></thead>
<tbody>
${cif}
</tbody></table></div>
</section>

<section>
<h2>Assumptions &amp; notes</h2>
<div class="tbl"><table>
<thead><tr><th>Container</th><th class="num">Usable volume (m³)</th><th class="num">Payload assumed (kg)</th></tr></thead>
<tbody>
${premissasLinhas}
</tbody></table></div>
<ul>
  <li>${NOTA_TEORICA} Real loads are usually a little lower than the theoretical maximum.</li>
  <li>Usable volume and payload are working assumptions, to be confirmed with the freight forwarder. The legal road weight limit at origin or destination may be lower than the container payload.</li>
  <li>HS codes are indicative and must be confirmed by the customs broker.</li>
  <li>“On request” means the price is quoted per order.</li>
  <li>Unit dimensions, weights and cartons as declared by the factory.</li>
</ul>
</section>

<footer>
  <p><b>${esc(f.nome)}</b> · ${esc(f.cidade)}/${esc(f.uf)}, ${esc(f.pais)} · ${esc(contato.nome)}, ${esc(contato.cargo)} · <a href="mailto:${esc(contato.email)}">${esc(contato.email)}</a> · ${esc(contato.telefone)}</p>
  <p>Prepared by ${esc(MARCA)}.</p>
</footer>
</div>
</body>
</html>
`;
}
