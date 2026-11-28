// MÓDULO traducao — dono: dev-catalogo.
// Contrato: `Traduzir` em src/contratos.js e ARQUITETURA.md §5.1.
//
// Ordem de prioridade por texto e idioma:
//   1. Glossário técnico (determinístico; vale com ou sem IA).
//   2. Tradução por IA (Claude, uma chamada em lote por fábrica), se houver cliente.
//   3. Pendente: fica o texto PT original, a chave entra em naoTraduzidas + aviso.
//
// Nunca rejeita por falha da API: qualquer problema (erro do SDK, refusal,
// max_tokens, JSON inválido) vira aviso e o módulo cai no glossário.

import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';

import { IDIOMAS, MODELO_TRADUCAO } from '../contratos.js';
import { mesclarGlossario, traduzirPorGlossario } from './glossario.js';

export { GLOSSARIO, traduzirPorGlossario, mesclarGlossario } from './glossario.js';

/** @typedef {import('../contratos.js').Idioma} Idioma */
/** @typedef {import('../contratos.js').TextoParaTraduzir} TextoParaTraduzir */

const NOME_IDIOMA_EN = { en: 'British English', de: 'German (Germany)', es: 'Spanish (Spain)' };

/** Beta do fallback do lado do servidor (lista de betas do SDK 1.14.0). */
export const BETA_FALLBACK = 'server-side-fallback-2026-07-01';

/** Quantas chaves citar por aviso antes de resumir com "e mais N". */
const MAX_CHAVES_NO_AVISO = 8;

/**
 * @param {TextoParaTraduzir[]} textos
 * @param {{idiomas: Idioma[], cliente?: import('../contratos.js').AnthropicLike|null, glossario?: Record<string, Partial<Record<Idioma,string>>>}} opcoes
 * @returns {Promise<import('../contratos.js').ResultadoTraducao>}
 */
export async function traduzir(textos, opcoes) {
  validarArgumentos(textos, opcoes);
  const idiomas = [...new Set(opcoes.idiomas)];
  const cliente = opcoes.cliente ?? null;
  const glossario = mesclarGlossario(opcoes.glossario);
  /** @type {string[]} */
  const avisos = [];

  // 1. Glossário (base) -------------------------------------------------------
  /** @type {Record<string, Record<string, string|null>>} */
  const porGlossario = {};
  for (const idioma of idiomas) {
    porGlossario[idioma] = {};
    for (const t of textos) porGlossario[idioma][t.chave] = traduzirPorGlossario(t.texto, idioma, glossario);
  }

  // 2. IA (só para o que o glossário não resolveu) ----------------------------
  /** @type {Record<string, Record<string, string>>} */
  let porIa = {};
  const faltando = textos.filter((t) => t.texto.trim() !== '' && idiomas.some((i) => porGlossario[i][t.chave] == null));
  if (cliente && faltando.length > 0) {
    const r = await traduzirComIa(faltando, idiomas, cliente, glossario);
    porIa = r.traducoes;
    avisos.push(...r.avisos);
  }

  // 3. Montagem: sempre completo ---------------------------------------------
  /** @type {Record<string, Record<string, string>>} */
  const traducoes = {};
  /** @type {Record<string, string[]>} */
  const naoTraduzidas = {};
  for (const idioma of idiomas) {
    traducoes[idioma] = {};
    naoTraduzidas[idioma] = [];
    for (const t of textos) {
      const valor = porGlossario[idioma][t.chave] ?? porIa[idioma]?.[t.chave] ?? null;
      if (valor != null) {
        traducoes[idioma][t.chave] = valor;
      } else {
        traducoes[idioma][t.chave] = t.texto;
        naoTraduzidas[idioma].push(t.chave);
      }
    }
  }
  // Um aviso por grupo de idiomas com a mesma lista pendente (evita repetir 3×).
  /** @type {Map<string, {idiomas: string[], pend: string[]}>} */
  const grupos = new Map();
  for (const idioma of idiomas) {
    const pend = naoTraduzidas[idioma];
    if (pend.length === 0) continue;
    const k = pend.join('\n');
    if (!grupos.has(k)) grupos.set(k, { idiomas: [], pend });
    grupos.get(k).idiomas.push(idioma.toUpperCase());
  }
  for (const { idiomas: ids, pend } of grupos.values()) {
    const lista = pend.slice(0, MAX_CHAVES_NO_AVISO).join(', ');
    const resto = pend.length > MAX_CHAVES_NO_AVISO ? ` e mais ${pend.length - MAX_CHAVES_NO_AVISO}` : '';
    avisos.push(
      `Tradução ${ids.join('/')}: ${pend.length} texto(s) ficaram em português, marcados como "pendente de tradução" (${lista}${resto}). Traduza com IA ou revise à mão antes de enviar ao comprador.`,
    );
  }

  return {
    traducoes: /** @type {any} */ (traducoes),
    avisos,
    naoTraduzidas: /** @type {any} */ (naoTraduzidas),
  };
}

function validarArgumentos(textos, opcoes) {
  if (!Array.isArray(textos)) throw new Error('traduzir: "textos" precisa ser uma lista de {chave, texto}.');
  const vistas = new Set();
  for (const [i, t] of textos.entries()) {
    if (!t || typeof t.chave !== 'string' || t.chave === '' || typeof t.texto !== 'string') {
      throw new Error(`traduzir: item ${i} de "textos" precisa ter "chave" e "texto" (texto).`);
    }
    if (vistas.has(t.chave)) throw new Error(`traduzir: chave repetida em "textos": ${t.chave}.`);
    vistas.add(t.chave);
  }
  if (!opcoes || !Array.isArray(opcoes.idiomas) || opcoes.idiomas.length === 0) {
    throw new Error(`traduzir: informe "idiomas" (um ou mais de ${IDIOMAS.join(', ')}).`);
  }
  for (const i of opcoes.idiomas) {
    if (!IDIOMAS.includes(i)) throw new Error(`traduzir: idioma não suportado: "${i}". Use ${IDIOMAS.join(', ')}.`);
  }
  if (opcoes.cliente != null && typeof opcoes.cliente?.beta?.messages?.create !== 'function') {
    throw new Error('traduzir: "cliente" precisa ter beta.messages.create() (instância do @anthropic-ai/sdk ou mock).');
  }
  if (opcoes.glossario != null && (typeof opcoes.glossario !== 'object' || Array.isArray(opcoes.glossario))) {
    throw new Error('traduzir: "glossario" precisa ser um objeto { termoPT: {en, de, es} }.');
  }
}

// =============================================================================
// Tradução por IA
// =============================================================================

/** JSON Schema da saída estruturada (output_config.format). */
export function schemaSaida(idiomas) {
  /** @type {Record<string, object>} */
  const props = { chave: { type: 'string' } };
  for (const i of idiomas) props[i] = { type: 'string' };
  return {
    type: 'object',
    properties: {
      traducoes: {
        type: 'array',
        items: { type: 'object', properties: props, required: ['chave', ...idiomas], additionalProperties: false },
      },
    },
    required: ['traducoes'],
    additionalProperties: false,
  };
}

/** Validação zod da resposta (mesma forma do JSON Schema). */
function zodSaida(idiomas) {
  /** @type {Record<string, z.ZodTypeAny>} */
  const forma = { chave: z.string().min(1) };
  for (const i of idiomas) forma[i] = z.string();
  return z.object({ traducoes: z.array(z.object(forma)) });
}

/** System prompt: papel, regras e glossário obrigatório. */
export function montarSystem(idiomas, glossario) {
  const linhasGlossario = Object.entries(glossario)
    .map(([pt, v]) => `- ${pt} → ${idiomas.map((i) => `${i.toUpperCase()}: ${v[i] ?? '—'}`).join(' | ')}`)
    .join('\n');
  return [
    'You are a technical translator for B2B furniture catalogues aimed at European importers and retailers.',
    `Translate Brazilian Portuguese source texts into: ${idiomas.map((i) => `${i} (${NOME_IDIOMA_EN[i]})`).join(', ')}.`,
    '',
    'Rules:',
    '- Use the established terminology of the furniture trade (product types, woods, finishes, packing, logistics).',
    '- The glossary below is mandatory: when a source term appears in it, use exactly the given translation.',
    '- Do not invent or add specifications, claims, certifications or features that are not in the source text.',
    '- Keep every number, measurement, unit, product code and proper name (brand, collection, city) exactly as written.',
    '- Keep the register concise and professional, suitable for a technical catalogue. Product names stay short.',
    '- Return one entry per input key, with the same key, and a translation for every requested language.',
    '',
    'Glossary (Portuguese → target):',
    linhasGlossario,
  ].join('\n');
}

/**
 * Chama a IA uma vez para todos os textos pendentes. Nunca lança.
 * @returns {Promise<{traducoes: Record<string, Record<string,string>>, avisos: string[]}>}
 */
async function traduzirComIa(textos, idiomas, cliente, glossario) {
  const avisos = [];
  const vazio = { traducoes: {}, avisos };
  const entrada = textos.map((t) => ({ chave: t.chave, texto: t.texto, ...(t.contexto ? { contexto: t.contexto } : {}) }));
  const params = {
    model: MODELO_TRADUCAO,
    max_tokens: 16000,
    system: montarSystem(idiomas, glossario),
    messages: [
      {
        role: 'user',
        content:
          `Translate each "texto" into ${idiomas.join(', ')}. "contexto" is a hint in Portuguese about what the text is.\n\n` +
          JSON.stringify({ textos: entrada }, null, 2),
      },
    ],
    output_config: { effort: 'low', format: { type: 'json_schema', schema: schemaSaida(idiomas) } },
    // Fallback do lado do servidor para recusas (recomendado para claude-opus-5-5):
    // se o modelo recusar, a API refaz o pedido num modelo alternativo na mesma
    // chamada. Conferido no SDK 1.14.0: MessageCreateParamsBase (beta) aceita
    // `betas`, `fallbacks` ('default' | lista) e `output_config`.
    betas: [BETA_FALLBACK],
    fallbacks: 'default',
  };

  let resposta;
  try {
    resposta = await cliente.beta.messages.create(params);
  } catch (e) {
    avisos.push(`Tradução por IA falhou (${descreverErro(e)}). Usei só o glossário; o resto ficou em português.`);
    return vazio;
  }

  if (resposta?.stop_reason === 'refusal') {
    const cat = resposta.stop_details?.category ? `, categoria "${resposta.stop_details.category}"` : '';
    // Com fallback ativo, "refusal" aqui significa que a cadeia inteira recusou.
    avisos.push(`Tradução por IA recusada pelo modelo, mesmo com o modelo alternativo (refusal${cat}). Usei só o glossário; o resto ficou em português.`);
    return vazio;
  }
  if (resposta?.stop_reason === 'max_tokens') {
    avisos.push(
      'Tradução por IA cortada no limite de tamanho da resposta (max_tokens). Usei só o glossário; tente com menos produtos por planilha.',
    );
    return vazio;
  }

  const texto = Array.isArray(resposta?.content)
    ? resposta.content
        .filter((b) => b?.type === 'text' && typeof b.text === 'string')
        .map((b) => b.text)
        .join('')
    : '';
  let json;
  try {
    json = JSON.parse(texto);
  } catch {
    avisos.push('Tradução por IA devolveu uma resposta que não é JSON válido. Usei só o glossário; o resto ficou em português.');
    return vazio;
  }
  const ok = zodSaida(idiomas).safeParse(json);
  if (!ok.success) {
    avisos.push('Tradução por IA devolveu JSON fora do formato esperado. Usei só o glossário; o resto ficou em português.');
    return vazio;
  }

  const pedidas = new Set(textos.map((t) => t.chave));
  /** @type {Record<string, Record<string,string>>} */
  const traducoes = {};
  for (const i of idiomas) traducoes[i] = {};
  let ignoradas = 0;
  for (const item of ok.data.traducoes) {
    if (!pedidas.has(item.chave)) {
      ignoradas++;
      continue;
    }
    for (const i of idiomas) {
      const v = item[i]?.trim();
      if (v) traducoes[i][item.chave] = v;
    }
  }
  if (ignoradas > 0) avisos.push(`Tradução por IA: ${ignoradas} item(ns) com chave desconhecida foram ignorados.`);
  const semResposta = textos.filter((t) => idiomas.some((i) => !traducoes[i][t.chave])).map((t) => t.chave);
  if (semResposta.length > 0) {
    avisos.push(
      `Tradução por IA não devolveu todos os textos (${semResposta.length} faltando, ex.: ${semResposta.slice(0, 3).join(', ')}).`,
    );
  }
  avisos.push('Traduções feitas por IA: peça revisão de um nativo (DE/ES) antes de enviar a um comprador real.');
  return { traducoes, avisos };
}

/** Mensagem em português para cada classe de erro do SDK (sem string matching). */
function descreverErro(e) {
  if (e instanceof Anthropic.AuthenticationError) return 'chave da API inválida ou sem permissão — confira ANTHROPIC_API_KEY';
  if (e instanceof Anthropic.PermissionDeniedError) return 'a chave não tem permissão para este modelo';
  if (e instanceof Anthropic.RateLimitError) return 'limite de uso da API atingido — tente de novo em alguns minutos';
  if (e instanceof Anthropic.BadRequestError) return `pedido recusado pela API (400): ${e.message}`;
  if (e instanceof Anthropic.APIConnectionError) return 'sem conexão com a API — confira a internet';
  if (e instanceof Anthropic.APIError) return `erro da API${e.status ? ` ${e.status}` : ''}: ${e.message}`;
  return `erro inesperado: ${e?.message ?? String(e)}`;
}
