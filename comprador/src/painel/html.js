// painel.html: um arquivo único, offline, sem nenhum recurso externo.
// Contrato: ARQUITETURA.md §7. Dono: dev-painel.
// REGRA: todo texto vindo de planilha/XML passa por `e()` (escaparHtml) — sem exceção.

import { escaparHtml } from '../comum/html.js';
import { formatarDataBr } from '../comum/datas.js';
import { formatarCnpj } from '../comum/normalizar.js';
import {
  MARCA, PRODUTO, SEVERIDADES, ROTULO_SEVERIDADE, ROTULO_DIVERGENCIA, ROTULO_STATUS, STATUS_COBRANCA,
} from '../contratos.js';
import {
  brl, qtd, pct, textoDias, plural, ordenarPorSeveridade, linkWhatsappSeguro, linkEmailSeguro,
  ACAO_SUGERIDA, valorDaDivergencia, textoAlerta,
} from './formatos.js';

const e = escaparHtml;

export const CSP = "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:";

/** Símbolo + texto: a informação nunca depende só da cor. */
const SIMBOLO_SEV = { alta: '▲', media: '◆', baixa: '●', info: 'ℹ' };
const SIMBOLO_STATUS = {
  atrasado: '⚠', vence_em_breve: '⏰', entregue_parcial: '◐', em_dia: '✓', entregue: '✓', cancelado: '✕',
};
const ROTULO_SITUACAO_NOTA = { ok: 'OK', com_divergencia: 'Com divergência', duplicada: 'Duplicada (ignorada)' };
const CLASSE_SITUACAO_NOTA = { ok: 'verde', com_divergencia: 'vermelho', duplicada: 'cinza' };
const CLASSE_SEV = { alta: 'vermelho', media: 'ambar', baixa: 'cinza', info: 'azul' };
const CLASSE_STATUS = {
  atrasado: 'vermelho', vence_em_breve: 'ambar', entregue_parcial: 'azul', em_dia: 'verde', entregue: 'verde', cancelado: 'cinza',
};

const selo = (classe, simbolo, texto) =>
  `<span class="selo ${classe}"><span aria-hidden="true">${simbolo}</span> ${e(texto)}</span>`;
const seloSev = (s) => selo(CLASSE_SEV[s] ?? 'cinza', SIMBOLO_SEV[s] ?? '•', ROTULO_SEVERIDADE[s] ?? s);
const seloStatus = (s) => selo(CLASSE_STATUS[s] ?? 'cinza', SIMBOLO_STATUS[s] ?? '•', ROTULO_STATUS[s] ?? s);
const cnpj = (c) => (c ? e(formatarCnpj(c)) : '—');

/**
 * Números do topo do painel (exportado para teste e para o resumo).
 * @param {import('../contratos.js').ResultadoConferencia} conferencia
 * @param {import('../contratos.js').ResultadoCobranca} cobranca
 */
export function calcularNumeros(conferencia, cobranca) {
  const porSeveridade = Object.fromEntries(SEVERIDADES.map((s) => [s, 0]));
  let valorEmDivergencia = 0;
  for (const d of conferencia.divergencias) {
    if (d.severidade in porSeveridade) porSeveridade[d.severidade]++;
    valorEmDivergencia += valorDaDivergencia(d, conferencia) ?? 0;
  }
  const notas = conferencia.notas ?? [];
  const porStatus = Object.fromEntries(STATUS_COBRANCA.map((s) => [s, 0]));
  for (const p of cobranca.pedidos) if (p.status in porStatus) porStatus[p.status]++;
  return {
    notasLidas: notas.length,
    notasDuplicadas: notas.filter((n) => n.situacao === 'duplicada').length,
    notasComDivergencia: notas.filter((n) => n.situacao === 'com_divergencia').length,
    divergencias: conferencia.divergencias.length,
    porSeveridade,
    valorEmDivergencia: Math.round(valorEmDivergencia * 100) / 100,
    atrasados: porStatus.atrasado,
    vencendo: porStatus.vence_em_breve,
    porStatus,
    mensagens: (cobranca.mensagens ?? []).length,
    valorPendente: cobranca.pedidos
      .filter((p) => p.status !== 'cancelado' && p.status !== 'entregue')
      .reduce((s, p) => s + (Number.isFinite(p.valorPendente) ? p.valorPendente : 0), 0),
  };
}

/** Frase de abertura: o que fazer primeiro (lida em 5 segundos). */
function fraseDoDia(n) {
  const partes = [];
  if (n.porSeveridade.alta > 0) {
    partes.push(
      `<strong>${n.porSeveridade.alta} ${plural(n.porSeveridade.alta, 'problema grave', 'problemas graves')}</strong> nas notas: não pague antes de resolver`,
    );
  }
  if (n.atrasados > 0) partes.push(`<strong>${n.atrasados} ${plural(n.atrasados, 'pedido atrasado', 'pedidos atrasados')}</strong> para acompanhar com o fornecedor`);
  if (n.vencendo > 0) partes.push(`${n.vencendo} ${plural(n.vencendo, 'pedido vence', 'pedidos vencem')} nos próximos dias`);
  if (partes.length === 0) return 'Tudo em ordem hoje: nenhuma divergência grave e nenhum pedido atrasado.';
  return `Hoje: ${partes.join('; ')}.`;
}

function cartao(numero, rotulo, classe = '', detalhe = '') {
  return `<div class="cartao ${classe}"><div class="num">${numero}</div><div class="rot">${rotulo}</div>${
    detalhe ? `<div class="det">${detalhe}</div>` : ''
  }</div>`;
}

function secaoCartoes(n, errosXml = []) {
  const sev = SEVERIDADES.map((s) => `${SIMBOLO_SEV[s]} ${ROTULO_SEVERIDADE[s]} ${n.porSeveridade[s]}`).join(' · ');
  const detNotas = [
    n.notasComDivergencia ? `${n.notasComDivergencia} com divergência` : '',
    n.notasDuplicadas ? `${n.notasDuplicadas} ${plural(n.notasDuplicadas, 'duplicada', 'duplicadas')}` : '',
    errosXml.length ? `${errosXml.length} XML não ${plural(errosXml.length, 'lido', 'lidos')}` : '',
  ].filter(Boolean).join(' · ');
  return `<section aria-label="Resumo em números" class="cartoes">
${cartao(n.notasLidas, plural(n.notasLidas, 'nota lida', 'notas lidas'), errosXml.length ? 'c-vermelho' : '', e(detNotas))}
${cartao(n.porSeveridade.alta, 'divergências graves', n.porSeveridade.alta ? 'c-vermelho' : 'c-verde', e(`${n.divergencias} no total: ${sev}`))}
${cartao(n.porSeveridade.media, 'divergências médias', n.porSeveridade.media ? 'c-ambar' : '')}
${cartao(n.atrasados, plural(n.atrasados, 'pedido atrasado', 'pedidos atrasados'), n.atrasados ? 'c-vermelho' : 'c-verde')}
${cartao(n.vencendo, 'vencendo em breve', n.vencendo ? 'c-ambar' : '')}
${cartao(e(brl(n.valorEmDivergencia)), 'em divergência', n.valorEmDivergencia > 0 ? 'dinheiro c-vermelho' : 'dinheiro', 'o que pode ser pago a mais')}
${cartao(n.mensagens, plural(n.mensagens, 'mensagem pronta', 'mensagens prontas'), '', 'nada foi enviado')}
</section>`;
}

/**
 * Seção "Avisos da leitura": XMLs não lidos (vermelho) + demais avisos (lista).
 * Sem nada a mostrar, devolve '' (a seção não aparece).
 * @param {string[]} avisos
 * @param {{arquivo: string, mensagem: string}[]} errosXml
 */
export function secaoAvisos(avisos = [], errosXml = []) {
  if (avisos.length === 0 && errosXml.length === 0) return '';
  const erros = errosXml.length
    ? `<div class="aviso-erros"><p><strong>${errosXml.length} ${plural(errosXml.length, 'XML não foi lido', 'XMLs não foram lidos')}</strong>: as notas abaixo ficaram fora da conferência. Baixe o XML de novo e rode outra vez.</p>
<ul>${errosXml.map((x) => `<li><span class="arq">${e(x.arquivo)}</span>: ${e(x.mensagem)}</li>`).join('')}</ul></div>`
    : '';
  const lista = avisos.length
    ? `<ul class="lista-avisos">${avisos.map((a) => `<li>${e(a)}</li>`).join('')}</ul>`
    : '';
  return `<section id="avisos"><h2>Avisos da leitura <span class="cont">${errosXml.length + avisos.length}</span></h2>
<p class="ajuda">Problemas encontrados ao ler a planilha e os XMLs. Confira antes de confiar nos números acima.</p>
${erros}${lista}</section>`;
}

/** @param {import('../contratos.js').Divergencia} d */
function itemDivergencia(d, conferencia) {
  const valor = valorDaDivergencia(d, conferencia);
  const ref = [
    d.numeroPedido ? `Pedido ${e(d.numeroPedido)}${d.itemSeq != null ? ` item ${e(d.itemSeq)}` : ''}` : '',
    d.numeroNota ? `NF ${e(d.numeroNota)}${d.nItemNota != null ? ` item ${e(d.nItemNota)}` : ''}` : '',
    d.diferencaPct != null && Number.isFinite(d.diferencaPct) ? `diferença ${e(pct(d.diferencaPct))}` : '',
    valor ? `<strong>${e(brl(valor))}</strong> em jogo` : '',
  ].filter(Boolean).join(' · ');
  return `<li class="div sev-${e(d.severidade)}" data-sev="${e(d.severidade)}">
<div class="div-topo">${seloSev(d.severidade)} <span class="tipo">${e(ROTULO_DIVERGENCIA[d.tipo] ?? d.tipo)}</span> <span class="id">${e(d.id)}</span></div>
<p class="msg">${e(d.mensagem)}</p>
<p class="acao"><span class="acao-rot">O que fazer:</span> ${e(ACAO_SUGERIDA[d.tipo] ?? 'Confira com o fornecedor antes de lançar.')}</p>
<p class="meta">${d.fornecedorNome ? `${e(d.fornecedorNome)}` : ''}${ref ? `${d.fornecedorNome ? ' · ' : ''}${ref}` : ''}${
    d.arquivo ? `<br><span class="arq">${e(d.arquivo)}</span>` : ''
  }</p>
</li>`;
}

function secaoDivergencias(conferencia, n) {
  const lista = ordenarPorSeveridade(conferencia.divergencias);
  if (lista.length === 0) {
    return `<section id="divergencias"><h2>Divergências</h2><p class="vazio">Nenhuma divergência: pedidos e notas batem.</p></section>`;
  }
  const filtros = [
    `<button type="button" data-filtro="todas" aria-pressed="true">Todas (${lista.length})</button>`,
    ...SEVERIDADES.filter((s) => n.porSeveridade[s] > 0).map(
      (s) => `<button type="button" data-filtro="${s}" aria-pressed="false">${SIMBOLO_SEV[s]} ${ROTULO_SEVERIDADE[s]} (${n.porSeveridade[s]})</button>`,
    ),
  ].join('');
  return `<section id="divergencias"><h2>Divergências <span class="cont">${lista.length}</span></h2>
<p class="ajuda">Da mais grave para a mais branda. <strong>Alta</strong>: não lance nem pague a nota sem resolver.</p>
<div class="filtros so-js" role="group" aria-label="Filtrar por severidade">${filtros}</div>
<ul class="lista-div" data-ver="todas">
${lista.map((d) => itemDivergencia(d, conferencia)).join('\n')}
</ul></section>`;
}

/** @param {import('../contratos.js').MensagemCobranca} m */
function cartaoMensagem(m, i, pedidosPorNumero) {
  const id = `msg-${i + 1}`;
  const wa = linkWhatsappSeguro(m.linkWhatsapp);
  const mail = linkEmailSeguro(m.linkEmail);
  const linhasPedidos = m.pedidos
    .map((num) => {
      const p = pedidosPorNumero.get(num);
      if (!p) return `<li>${e(num)}</li>`;
      return `<li>${seloStatus(p.status)} <strong>${e(p.numero)}</strong> · ${e(textoDias(p.diasParaPrazo))}${
        p.prazoReferencia ? ` (prazo ${e(formatarDataBr(p.prazoReferencia))})` : ''
      } · ${e(brl(p.valorPendente))} pendente</li>`;
    })
    .join('');
  const botoes = [
    wa
      ? `<a class="botao whats" href="${e(wa)}" target="_blank" rel="noopener noreferrer">Abrir WhatsApp</a>`
      : `<span class="sem-link">Sem celular cadastrado</span>`,
    `<button type="button" class="botao so-js" data-copiar="${id}">Copiar mensagem</button>`,
    mail ? `<a class="botao" href="${e(mail)}" target="_blank" rel="noopener noreferrer">Abrir e-mail</a>` : '',
  ].filter(Boolean).join(' ');
  return `<article class="msg-card st-${e(m.piorStatus)}">
<h3>${e(m.fornecedorNome)}</h3>
<p class="meta">${seloStatus(m.piorStatus)} ${cnpj(m.fornecedorCnpj)}${m.contatoNome ? ` · contato: ${e(m.contatoNome)}` : ''}</p>
<ul class="peds">${linhasPedidos}</ul>
${(m.alertas ?? []).length ? `<div class="alertas" role="note"><strong>Atenção antes de enviar:</strong><ul>${m.alertas.map((a) => `<li>${e(textoAlerta(a))}</li>`).join('')}</ul></div>` : ''}
<div class="botoes">${botoes} <span class="copiado" role="status" aria-live="polite"></span></div>
<details><summary>Ver a mensagem</summary>
<pre id="${id}" class="texto-msg">${e(m.texto)}</pre>
${m.email ? `<p class="meta">E-mail: ${e(m.email)} · assunto: ${e(m.assuntoEmail)}</p>` : ''}
</details>
</article>`;
}

function secaoCobrancas(cobranca) {
  const msgs = cobranca.mensagens ?? [];
  const pedidosPorNumero = new Map(cobranca.pedidos.map((p) => [p.numero, p]));
  const corpo = msgs.length
    ? msgs.map((m, i) => cartaoMensagem(m, i, pedidosPorNumero)).join('\n')
    : '<p class="vazio">Nenhum pedido para acompanhar hoje.</p>';
  return `<section id="cobrancas"><h2>Acompanhamento de pedidos <span class="cont">${msgs.length}</span></h2>
<p class="ajuda">Uma mensagem por fornecedor, juntando os pedidos atrasados ou perto do prazo. <strong>Nada foi enviado</strong>: revise e clique para enviar.</p>
${corpo}</section>`;
}

function secaoPedidos(cobranca) {
  if (cobranca.pedidos.length === 0) {
    return '<section id="pedidos"><h2>Pedidos</h2><p class="vazio">Nenhum pedido na planilha.</p></section>';
  }
  const linhas = cobranca.pedidos
    .map(
      (p) => `<tr class="st-${e(p.status)}"><td>${seloStatus(p.status)}${p.parcial && p.status !== 'entregue_parcial' ? ' <span class="nota-p">parcial</span>' : ''}</td>
<td><strong>${e(p.numero)}</strong></td><td>${e(p.fornecedorNome)}</td>
<td>${p.prazoReferencia ? e(formatarDataBr(p.prazoReferencia)) : '—'}</td>
<td>${p.status === 'entregue' || p.status === 'cancelado' ? '—' : e(textoDias(p.diasParaPrazo))}</td>
<td class="n">${p.valorPendente > 0 ? e(brl(p.valorPendente)) : '—'}</td></tr>`,
    )
    .join('\n');
  return `<section id="pedidos"><h2>Pedidos <span class="cont">${cobranca.pedidos.length}</span></h2>
<div class="rolagem" tabindex="0" role="region" aria-label="Tabela de pedidos (role para o lado)"><table>
<thead><tr><th>Situação</th><th>Pedido</th><th>Fornecedor</th><th>Prazo</th><th>Dias</th><th class="n">Pendente</th></tr></thead>
<tbody>
${linhas}
</tbody></table></div></section>`;
}

function secaoNotasEEntregas(conferencia) {
  const notas = conferencia.notas ?? [];
  const linhasNotas = notas
    .map(
      (n) => `<tr><td><strong>${e(n.numero)}</strong>/${e(n.serie)}</td><td>${e(n.emitenteNome)}<br><span class="arq">${cnpj(n.emitenteCnpj)}</span></td>
<td>${e(formatarDataBr(n.dataEmissao))}</td><td class="n">${e(brl(n.valorTotal))}</td><td class="n">${e(n.itensVinculados)}/${e(n.itens)}</td>
<td>${n.pedidos.length ? n.pedidos.map(e).join(', ') : '—'}</td>
<td>${selo(CLASSE_SITUACAO_NOTA[n.situacao] ?? 'cinza', n.situacao === 'ok' ? '✓' : n.situacao === 'duplicada' ? '✕' : '▲', ROTULO_SITUACAO_NOTA[n.situacao] ?? n.situacao)}</td>
<td><span class="arq">${e(n.arquivo)}</span></td></tr>`,
    )
    .join('\n');
  const linhasRes = (conferencia.resultados ?? [])
    .map((r) => {
      const ent = r.entregas.length
        ? r.entregas
            .map((x) => `NF ${e(x.numeroNota)} (${e(qtd(x.quantidade))}${x.vinculo === 'provavel' ? ', vínculo provável' : ''}${
              x.quantidadeRecebida != null ? `, contado ${e(qtd(x.quantidadeRecebida))}` : ''
            })`)
            .join('<br>')
        : '—';
      return `<tr><td><strong>${e(r.numeroPedido)}</strong> / ${e(r.itemSeq)}</td><td>${e(r.descricao)}${r.statusManual ? ` <span class="nota-p">${e(r.statusManual)}</span>` : ''}</td>
<td class="n">${e(qtd(r.quantidadePedida))} ${e(r.unidade)}</td><td class="n">${e(qtd(r.quantidadeFaturada))}</td><td class="n">${e(qtd(r.saldo))}</td><td>${ent}</td></tr>`;
    })
    .join('\n');
  return `<section id="notas"><h2>Notas lidas e entregas</h2>
<details><summary>Notas lidas (${notas.length})</summary>
${notas.length ? `<div class="rolagem" tabindex="0" role="region" aria-label="Tabela de notas lidas"><table>
<thead><tr><th>NF/série</th><th>Emitente</th><th>Emissão</th><th class="n">Valor</th><th class="n">Itens ligados</th><th>Pedidos</th><th>Situação</th><th>Arquivo</th></tr></thead>
<tbody>
${linhasNotas}
</tbody></table></div>` : '<p class="vazio">Nenhuma nota na pasta xml/.</p>'}
</details>
<details><summary>Pedido × entregas, item a item (${(conferencia.resultados ?? []).length})</summary>
<div class="rolagem" tabindex="0" role="region" aria-label="Tabela de pedido por entregas"><table>
<thead><tr><th>Pedido/item</th><th>Descrição</th><th class="n">Pedido</th><th class="n">Faturado</th><th class="n">Saldo</th><th>Notas</th></tr></thead>
<tbody>
${linhasRes}
</tbody></table></div>
</details></section>`;
}

const CSS = `
:root{color-scheme:light dark;--fundo:#f4f5f7;--papel:#fff;--texto:#1b1f24;--suave:#57606a;--borda:#d0d7de;
--vermelho-f:#fde7e7;--vermelho-t:#8b1a1a;--vermelho-b:#c62828;--ambar-f:#fff3d6;--ambar-t:#6b4400;--ambar-b:#b26a00;
--verde-f:#e3f5e8;--verde-t:#11552b;--verde-b:#2e7d32;--azul-f:#e3eefc;--azul-t:#123f7a;--azul-b:#1f5fbf;
--cinza-f:#eceef1;--cinza-t:#3b4249;--cinza-b:#6e7781;--whats:#11613a;--link:#0b57b0}
@media (prefers-color-scheme:dark){:root{--fundo:#0f1216;--papel:#181c22;--texto:#e6e9ed;--suave:#a3acb6;--borda:#353c45;
--vermelho-f:#3a1414;--vermelho-t:#ffb4b4;--vermelho-b:#ef5350;--ambar-f:#3a2a08;--ambar-t:#ffd98a;--ambar-b:#f0a020;
--verde-f:#10301b;--verde-t:#9be3b0;--verde-b:#4caf50;--azul-f:#102540;--azul-t:#a9cbff;--azul-b:#5b9bf0;
--cinza-f:#262b31;--cinza-t:#c9d1d9;--cinza-b:#8b949e;--whats:#1f8a54;--link:#8cc2ff}}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--fundo);color:var(--texto);font:16px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;overflow-wrap:anywhere}
.pagina{max-width:1100px;margin:0 auto;padding:16px}
header h1{margin:0;font-size:1.5rem}
header .empresa{margin:.15rem 0 0;font-size:1.1rem;font-weight:600}
header .quando{margin:.15rem 0 0;color:var(--suave);font-size:.9rem}
.frase{margin:12px 0 0;padding:12px 14px;border-radius:10px;background:var(--papel);border-left:6px solid var(--azul-b)}
.frase.grave{border-left-color:var(--vermelho-b)}
.cartoes{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:14px 0}
.cartao{background:var(--papel);border:1px solid var(--borda);border-radius:12px;padding:12px;min-width:0}
.cartao .num{font-size:2rem;font-weight:800;line-height:1.1;white-space:nowrap;overflow-wrap:normal}
.cartao.dinheiro .num{font-size:1.45rem}
.cartao .rot{font-weight:600}
.cartao .det{color:var(--suave);font-size:.8rem;margin-top:2px}
.c-vermelho{border-left:6px solid var(--vermelho-b)}.c-vermelho .num{color:var(--vermelho-t)}
.c-ambar{border-left:6px solid var(--ambar-b)}.c-ambar .num{color:var(--ambar-t)}
.c-verde{border-left:6px solid var(--verde-b)}
section{margin:22px 0}
h2{font-size:1.25rem;margin:0 0 6px;display:flex;align-items:center;gap:8px}
h2 .cont{font-size:.85rem;background:var(--cinza-f);color:var(--cinza-t);border-radius:99px;padding:1px 9px}
.ajuda{margin:0 0 10px;color:var(--suave);font-size:.92rem}
.vazio{background:var(--papel);border:1px dashed var(--borda);border-radius:10px;padding:12px}
.selo{display:inline-block;border-radius:6px;padding:1px 8px;font-size:.85rem;font-weight:700;border:1px solid;white-space:nowrap}
.vermelho{background:var(--vermelho-f);color:var(--vermelho-t);border-color:var(--vermelho-b)}
.ambar{background:var(--ambar-f);color:var(--ambar-t);border-color:var(--ambar-b)}
.verde{background:var(--verde-f);color:var(--verde-t);border-color:var(--verde-b)}
.azul{background:var(--azul-f);color:var(--azul-t);border-color:var(--azul-b)}
.cinza{background:var(--cinza-f);color:var(--cinza-t);border-color:var(--cinza-b)}
.lista-div{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.div{background:var(--papel);border:1px solid var(--borda);border-left:6px solid var(--cinza-b);border-radius:10px;padding:10px 12px}
.sev-alta{border-left-color:var(--vermelho-b)}.sev-media{border-left-color:var(--ambar-b)}.sev-info{border-left-color:var(--azul-b)}
.div-topo{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.div .tipo{font-weight:700}.div .id{color:var(--suave);font-size:.8rem;margin-left:auto}
.div p{margin:6px 0 0}
.acao{background:var(--fundo);border-radius:8px;padding:6px 8px}
.acao-rot{font-weight:700}
.meta{color:var(--suave);font-size:.88rem}
.arq{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.8rem;color:var(--suave)}
.filtros{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}
.filtros button{font:inherit;font-size:.9rem;padding:6px 10px;border-radius:99px;border:1px solid var(--borda);background:var(--papel);color:var(--texto);cursor:pointer;min-height:36px}
.filtros button[aria-pressed="true"]{background:var(--texto);color:var(--papel);border-color:var(--texto)}
.lista-div[data-ver="alta"] .div:not([data-sev="alta"]),.lista-div[data-ver="media"] .div:not([data-sev="media"]),
.lista-div[data-ver="baixa"] .div:not([data-sev="baixa"]),.lista-div[data-ver="info"] .div:not([data-sev="info"]){display:none}
html:not(.js) .so-js{display:none!important}
.msg-card{background:var(--papel);border:1px solid var(--borda);border-left:6px solid var(--ambar-b);border-radius:12px;padding:12px;margin:0 0 10px}
.msg-card.st-atrasado{border-left-color:var(--vermelho-b)}
.msg-card h3{margin:0;font-size:1.1rem}
.msg-card .meta{margin:4px 0}
.peds{margin:6px 0;padding-left:18px}.peds li{margin:3px 0}
.botoes{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}
.botao{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:8px 14px;border-radius:10px;border:1px solid var(--borda);background:var(--papel);color:var(--link);font:inherit;font-weight:700;text-decoration:none;cursor:pointer}
.botao.whats{background:var(--whats);color:#fff;border-color:var(--whats)}
.sem-link{color:var(--suave);font-size:.9rem}
.copiado{color:var(--verde-t);font-size:.9rem;font-weight:600}
.alertas{background:var(--ambar-f);color:var(--ambar-t);border:1px solid var(--ambar-b);border-radius:8px;padding:8px 10px;margin:8px 0}
.alertas ul{margin:4px 0 0;padding-left:18px}
.aviso-erros{background:var(--vermelho-f);color:var(--vermelho-t);border:1px solid var(--vermelho-b);border-radius:10px;padding:8px 12px;margin:0 0 10px}
.aviso-erros p{margin:0}.aviso-erros ul{margin:6px 0 0;padding-left:18px}.aviso-erros .arq{color:inherit}
.lista-avisos{background:var(--papel);border:1px solid var(--borda);border-radius:10px;margin:0;padding:10px 12px 10px 30px}
.lista-avisos li{margin:3px 0}
details{margin:6px 0}summary{cursor:pointer;font-weight:600;padding:6px 0;min-height:32px}
.texto-msg{white-space:pre-wrap;overflow-wrap:anywhere;background:var(--fundo);border:1px solid var(--borda);border-radius:8px;padding:10px;font:14px/1.45 ui-monospace,Menlo,Consolas,monospace;margin:6px 0}
.rolagem{max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;border:1px solid var(--borda);border-radius:10px;background:var(--papel)}
table{border-collapse:collapse;width:100%;min-width:640px;font-size:.92rem}
th,td{text-align:left;vertical-align:top;padding:8px 10px;border-bottom:1px solid var(--borda);overflow-wrap:normal}
th{background:var(--fundo);font-size:.82rem;color:var(--suave);white-space:nowrap}
td.n,th.n{text-align:right;white-space:nowrap}
tr.st-atrasado td:first-child{box-shadow:inset 4px 0 var(--vermelho-b)}
tr.st-vence_em_breve td:first-child{box-shadow:inset 4px 0 var(--ambar-b)}
.nota-p{font-size:.78rem;color:var(--suave);border:1px solid var(--borda);border-radius:5px;padding:0 5px}
footer{margin:28px 0 8px;padding-top:12px;border-top:1px solid var(--borda);color:var(--suave);font-size:.88rem}
footer strong{color:var(--texto)}
a{color:var(--link)}
:focus-visible{outline:3px solid var(--azul-b);outline-offset:2px}
@media (max-width:420px){.cartao .num{font-size:1.7rem}.cartao.dinheiro .num{font-size:1.3rem}header h1{font-size:1.3rem}}
@media print{:root{--fundo:#fff;--papel:#fff;--texto:#000;--suave:#333;--borda:#999;--vermelho-t:#7a0000;--ambar-t:#5a3a00;--verde-t:#0b4020;--azul-t:#0a3366;--cinza-t:#222}
body{font-size:11pt}.pagina{max-width:none;padding:0}.so-js,.botoes{display:none!important}
.rolagem{overflow:visible;border:0}table{min-width:0}.cartao,.div,.msg-card{break-inside:avoid}
.lista-div .div{display:block!important}}
`;

const JS = `
(function(){
  document.documentElement.classList.add('js');
  function avisar(botao, texto){
    var alvo = botao.parentNode && botao.parentNode.querySelector('.copiado');
    if (alvo) { alvo.textContent = texto; setTimeout(function(){ alvo.textContent = ''; }, 4000); }
  }
  function copiarAntigo(texto){
    var t = document.createElement('textarea');
    t.value = texto; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.top = '-1000px'; t.style.opacity = '0';
    document.body.appendChild(t); t.select(); t.setSelectionRange(0, texto.length);
    var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(t); return ok;
  }
  function selecionar(el){
    var d = el.closest('details'); if (d) d.open = true;
    var r = document.createRange(); r.selectNodeContents(el);
    var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
  }
  function copiar(botao){
    var el = document.getElementById(botao.getAttribute('data-copiar'));
    if (!el) return;
    var texto = el.textContent;
    function falhou(){
      if (copiarAntigo(texto)) { avisar(botao, 'Copiado!'); return; }
      selecionar(el); avisar(botao, 'Texto selecionado: use Copiar do celular (ou Ctrl+C).');
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(texto).then(function(){ avisar(botao, 'Copiado!'); }, falhou);
    } else { falhou(); }
  }
  function filtrar(botao){
    var lista = document.querySelector('.lista-div'); if (!lista) return;
    lista.setAttribute('data-ver', botao.getAttribute('data-filtro'));
    var bs = botao.parentNode.querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) bs[i].setAttribute('aria-pressed', bs[i] === botao ? 'true' : 'false');
  }
  document.addEventListener('click', function(ev){
    var b = ev.target.closest && ev.target.closest('[data-copiar],[data-filtro]');
    if (!b) return;
    if (b.hasAttribute('data-copiar')) copiar(b); else filtrar(b);
  });
})();
`;

/**
 * Monta o HTML completo do painel.
 * @param {import('../contratos.js').Dados} dados
 * @param {import('../contratos.js').ResultadoConferencia} conferencia
 * @param {import('../contratos.js').ResultadoCobranca} cobranca
 * @param {{hoje: string, geradoEm?: Date, avisos?: string[], errosXml?: {arquivo: string, mensagem: string}[]}} opcoes
 * @returns {string}
 */
export function montarPainelHtml(dados, conferencia, cobranca, opcoes) {
  const n = calcularNumeros(conferencia, cobranca);
  const geradoEm = (opcoes.geradoEm ?? new Date()).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
  const empresa = dados.fabrica?.nome ?? '';
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="referrer" content="no-referrer">
<title>${e(PRODUTO)} — ${e(empresa)} — ${e(formatarDataBr(opcoes.hoje))}</title>
<style>${CSS}</style>
</head>
<body>
<div class="pagina">
<header>
<h1>${e(PRODUTO)}</h1>
<p class="empresa">${e(empresa)}</p>
<p class="quando">Data de referência: <strong>${e(formatarDataBr(opcoes.hoje))}</strong> · gerado em ${e(geradoEm)}</p>
<p class="frase${n.porSeveridade.alta || n.atrasados ? ' grave' : ''}">${fraseDoDia(n)}</p>
</header>
<main>
${secaoCartoes(n, opcoes.errosXml ?? [])}
${secaoAvisos(opcoes.avisos ?? [], opcoes.errosXml ?? [])}
${secaoDivergencias(conferencia, n)}
${secaoCobrancas(cobranca)}
${secaoPedidos(cobranca)}
${secaoNotasEEntregas(conferencia)}
</main>
<footer>
<p><strong>${e(PRODUTO)} — ${e(MARCA)}</strong></p>
<p>Data de referência: ${e(formatarDataBr(opcoes.hoje))}. Nada foi enviado automaticamente.</p>
<p>Valor em divergência = diferença de preço acima do pedido + quantidade faturada a maior + falta na contagem física + valor das notas duplicadas ou sem pedido (outros tipos não entram na soma).</p>
</footer>
</div>
<script>${JS}</script>
</body>
</html>
`;
}
