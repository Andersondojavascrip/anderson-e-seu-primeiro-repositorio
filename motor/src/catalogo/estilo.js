// CSS do catálogo (adaptado da demo do kit). Sem fonte web: usa fontes do
// sistema, então o arquivo abre offline igual. Tema claro/escuro automático
// (prefers-color-scheme) + botão que força claro/escuro (data-theme).

const CLARO = `
  --bg:#f6f2ec; --surface:#fffdf9; --surface-2:#efe7dc; --ink:#2a231c; --ink-2:#5f5348;
  --line:#ddd2c4; --accent:#7a4f2a; --accent-ink:#fffdf9; --wood:#c99a66; --wood-2:#e7cfae;
  --ok:#3f6b4a; --warn-bg:#fbf1dc; --warn-ink:#6b4d12;
  --shadow:0 1px 2px rgba(42,35,28,.06),0 6px 24px rgba(42,35,28,.06);
  color-scheme:light;`;

const ESCURO = `
  --bg:#16120e; --surface:#1f1a15; --surface-2:#2a231c; --ink:#f1e9df; --ink-2:#bfb1a2;
  --line:#3a3128; --accent:#e0a86e; --accent-ink:#1a140f; --wood:#b98a58; --wood-2:#3b2f24;
  --ok:#8cc49b; --warn-bg:#2e2516; --warn-ink:#efcf8f;
  --shadow:0 1px 2px rgba(0,0,0,.3),0 6px 24px rgba(0,0,0,.25);
  color-scheme:dark;`;

export const CSS = `
:root{${CLARO}
  --radius:14px;
  --serif:"Fraunces",Georgia,"Times New Roman",serif;
  --sans:"Inter",system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;
}
@media (prefers-color-scheme: dark){ :root:not([data-theme="light"]){${ESCURO}} }
:root[data-theme="dark"]{${ESCURO}}

/* idioma: só o painel do idioma ativo aparece (sem JS, fica o EN) */
html[data-lang="en"] [data-l]:not([data-l="en"]),
html[data-lang="de"] [data-l]:not([data-l="de"]),
html[data-lang="es"] [data-l]:not([data-l="es"]){display:none !important}

*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.55 var(--sans);overflow-x:hidden}
img,svg{max-width:100%;display:block}
a{color:var(--accent)}
.wrap{max-width:1120px;margin:0 auto;padding:0 16px}
h1,h2,h3{font-family:var(--serif);font-weight:600;line-height:1.15;margin:0}
h2{font-size:clamp(1.45rem,4.5vw,2rem);margin-bottom:.4rem}
.eyebrow{font-size:.75rem;letter-spacing:.14em;text-transform:uppercase;color:var(--ink-2);font-weight:600}
.muted{color:var(--ink-2)}
.pending-bar{background:var(--warn-bg);color:var(--warn-ink);font-size:.8rem;text-align:center;padding:6px 16px}
[data-pendente]{text-decoration:underline dotted;text-decoration-color:var(--warn-ink);text-underline-offset:3px}

header.top{position:sticky;top:0;z-index:5;background:color-mix(in srgb,var(--bg) 88%,transparent);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
.top .wrap{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:58px}
.brand{display:flex;align-items:center;gap:10px;min-width:0}
.brand-mark{width:34px;height:34px;flex:none;border-radius:9px;background:var(--accent);color:var(--accent-ink);display:grid;place-items:center;font-family:var(--serif);font-weight:600;font-size:1.05rem}
.brand-txt{min-width:0}
.brand-txt b{display:block;font-family:var(--serif);font-size:1.05rem;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.brand-txt span.sub{display:block;font-size:.72rem;color:var(--ink-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ctrl{display:flex;gap:6px;align-items:center;flex:none}
.lang{display:flex;border:1px solid var(--line);border-radius:999px;padding:3px;background:var(--surface)}
.lang button,.theme{all:unset;cursor:pointer;font-size:.8rem;font-weight:600;padding:6px 10px;border-radius:999px;color:var(--ink-2)}
.lang button[aria-pressed="true"]{background:var(--accent);color:var(--accent-ink)}
.theme{border:1px solid var(--line);background:var(--surface);padding:6px 9px;line-height:1}
.lang button:focus-visible,.theme:focus-visible{outline:2px solid var(--accent);outline-offset:2px}

.hero{padding-top:36px;padding-bottom:22px}
section{scroll-margin-top:64px;padding:30px 0}
.hero h1{font-size:clamp(2rem,8vw,3.4rem);letter-spacing:-.01em;max-width:18ch;overflow-wrap:anywhere}
.hero .by{margin:.4rem 0 0;color:var(--ink-2);font-weight:500}
.hero p.lead{font-size:1.05rem;color:var(--ink-2);max-width:60ch;margin:.8rem 0 0}
.facts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:22px}
.fact{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);padding:12px 14px;min-width:0}
.fact b{display:block;font-family:var(--serif);font-size:1.15rem;overflow-wrap:anywhere}
.fact span{font-size:.8rem;color:var(--ink-2)}
@media (min-width:760px){.facts{grid-template-columns:repeat(4,minmax(0,1fr))}}
nav.toc{display:flex;gap:8px;flex-wrap:wrap;margin:18px 0 0}
nav.toc a{font-size:.82rem;text-decoration:none;color:var(--ink);border:1px solid var(--line);padding:6px 12px;border-radius:999px;background:var(--surface)}
.sec-head{margin-bottom:18px}
.sec-head p{margin:.3rem 0 0;color:var(--ink-2);max-width:68ch}

.grid{display:grid;grid-template-columns:minmax(0,1fr);gap:16px}
@media (min-width:700px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (min-width:1040px){.grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
.card{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);box-shadow:var(--shadow);overflow:hidden;display:flex;flex-direction:column;min-width:0}
.ph{background:linear-gradient(135deg,var(--wood-2),color-mix(in srgb,var(--wood-2) 60%,var(--surface)));aspect-ratio:16/10;display:grid;place-items:center;color:var(--accent);position:relative}
.ph svg{width:62%;height:auto}
.ph img{width:100%;height:100%;object-fit:cover}
.ph .tag{position:absolute;left:10px;top:10px;font-size:.7rem;font-weight:600;background:var(--surface);color:var(--ink);padding:3px 8px;border-radius:999px;border:1px solid var(--line);max-width:calc(100% - 20px);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ph .ph-note{position:absolute;right:10px;bottom:8px;font-size:.65rem;color:var(--ink-2)}
.card-body{padding:14px 16px 16px;display:flex;flex-direction:column;gap:10px}
.card h3{font-size:1.25rem;overflow-wrap:anywhere}
.code{font:600 .75rem/1 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:var(--ink-2);letter-spacing:.04em}
.desc{margin:0;font-size:.9rem;color:var(--ink-2)}
dl.spec{display:grid;grid-template-columns:minmax(0,42%) minmax(0,1fr);margin:0;border-top:1px solid var(--line)}
dl.spec dt,dl.spec dd{padding:7px 0;border-bottom:1px solid var(--line);font-size:.84rem;margin:0}
dl.spec dt{color:var(--ink-2);padding-right:10px}
dl.spec dd{font-weight:500;overflow-wrap:anywhere}
.chip{display:inline-block;font-size:.72rem;font-weight:600;padding:2px 8px;border-radius:999px;background:var(--surface-2);margin:0 4px 2px 0}
.star{color:var(--accent);font-weight:700}
.small{font-size:.76rem;font-weight:400;color:var(--ink-2)}

.tbl-wrap{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);overflow-x:auto;-webkit-overflow-scrolling:touch}
table{border-collapse:collapse;width:100%;font-size:.84rem}
th,td{padding:10px 12px;text-align:left;border-bottom:1px solid var(--line);vertical-align:top}
th{font-size:.72rem;text-transform:uppercase;letter-spacing:.06em;color:var(--ink-2);font-weight:600;background:var(--surface-2)}
td.num,th.num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
tr:last-child td{border-bottom:0}
.calc{font-variant-numeric:tabular-nums;color:var(--ink-2)}
@media (max-width:620px){
  table.resp thead{display:none}
  table.resp,table.resp tbody,table.resp tr,table.resp td{display:block;width:100%}
  table.resp tr{padding:10px 14px;border-bottom:1px solid var(--line)}
  table.resp tr:last-child{border-bottom:0}
  table.resp td{border:0;padding:3px 0;display:flex;justify-content:space-between;gap:12px;text-align:right;white-space:normal}
  table.resp td::before{content:attr(data-th);color:var(--ink-2);text-align:left;font-size:.78rem}
  table.resp td.first{font-weight:600;text-align:left}
  table.resp td.first::before{content:none}
}
.note{font-size:.8rem;color:var(--ink-2);margin:.7rem 0 0}

.trace{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);padding:20px;box-shadow:var(--shadow)}
.steps{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;margin:16px 0 0;padding:0;list-style:none;counter-reset:s}
@media (min-width:700px){.steps{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (min-width:1040px){.steps{grid-template-columns:repeat(4,minmax(0,1fr))}}
.steps li{counter-increment:s;background:var(--surface-2);border-radius:12px;padding:14px 14px 14px 52px;position:relative;font-size:.88rem}
.steps li::before{content:counter(s);position:absolute;left:14px;top:13px;width:26px;height:26px;border-radius:50%;background:var(--accent);color:var(--accent-ink);display:grid;place-items:center;font-weight:600;font-size:.8rem}
.steps li b{display:block;margin-bottom:2px}
.dossier{margin-top:16px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;border:1px dashed var(--accent);border-radius:12px;padding:14px}
.btn{display:inline-block;text-decoration:none;background:var(--accent);color:var(--accent-ink);font-weight:600;font-size:.88rem;padding:10px 16px;border-radius:10px}
.disclaimer{margin-top:14px;font-size:.8rem;background:var(--warn-bg);color:var(--warn-ink);border-radius:10px;padding:10px 12px}
.disclaimer .en{display:block;margin-top:6px;opacity:.85}

.terms{display:grid;grid-template-columns:minmax(0,1fr);gap:12px}
@media (min-width:700px){.terms{grid-template-columns:repeat(2,minmax(0,1fr))}}
.term{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);padding:14px 16px}
.term h3{font-size:1.02rem;margin-bottom:4px}
.term p{margin:0;font-size:.88rem;color:var(--ink-2)}

.contact{background:var(--accent);color:var(--accent-ink);border-radius:var(--radius);padding:22px}
.contact h2{color:inherit}
.contact p{margin:.3rem 0 0;opacity:.92;overflow-wrap:anywhere}
.contact a{color:inherit}

footer{padding:26px 0 34px;font-size:.75rem;color:var(--ink-2);text-align:center}
footer p{margin:.2rem 0}
@media print{header.top{position:static}.ctrl{display:none}}
`;
