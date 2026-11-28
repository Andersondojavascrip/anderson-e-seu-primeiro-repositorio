// Validação do fabrica.json com zod. Mensagens em português.

import { z } from 'zod';

const texto = (rotulo) => z.string({ error: `${rotulo} é obrigatório (texto)` }).trim().min(1, `${rotulo} não pode ficar vazio`);
const textoOpcional = z.string().trim().optional().nullable();
const dataIso = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'use o formato AAAA-MM-DD');

export const esquemaFabrica = z.object({
  nome: texto('nome'),
  razaoSocial: texto('razaoSocial'),
  cnpj: texto('cnpj').refine((v) => v.replace(/\D/g, '').length === 14, 'CNPJ deve ter 14 dígitos'),
  linha: texto('linha'),
  descricaoLinha: textoOpcional,
  endereco: texto('endereco'),
  cidade: texto('cidade'),
  uf: z.string().trim().regex(/^[A-Za-z]{2}$/, 'UF deve ter 2 letras').transform((s) => s.toUpperCase()),
  pais: z.string().trim().regex(/^[A-Za-z]{2}$/, 'país deve ser o código de 2 letras (ex.: BR)').transform((s) => s.toUpperCase()).default('BR'),
  contato: z.object({
    nome: texto('contato.nome'),
    cargo: texto('contato.cargo'),
    email: z.string().trim().regex(/^[^@\s]+@[^@\s]+\.[^@\s]+$/, 'e-mail inválido'),
    telefone: texto('contato.telefone'),
    whatsapp: textoOpcional,
  }),
  certificacoes: z
    .array(
      z.object({
        tipo: texto('certificacoes[].tipo'),
        codigo: texto('certificacoes[].codigo'),
        validade: dataIso.optional().nullable(),
      }),
    )
    .default([]),
  incoterms: z
    .array(z.string().trim().transform((s) => s.toUpperCase()))
    .min(1, 'informe pelo menos 1 Incoterm (ex.: ["FOB"])'),
  portosEmbarque: z.array(z.string().trim().min(1)).min(1, 'informe pelo menos 1 porto de embarque'),
  portosDestino: z.array(z.string().trim().min(1)).default([]),
  moeda: z.string().trim().regex(/^[A-Za-z]{3}$/, 'moeda deve ser o código de 3 letras (ex.: USD)').transform((s) => s.toUpperCase()).default('USD'),
  leadTimeDias: z
    .object({ min: z.number().int().positive(), max: z.number().int().positive() })
    .refine((v) => v.max >= v.min, 'leadTimeDias.max deve ser ≥ min'),
  amostraDias: z.number().int().positive().optional().nullable(),
  umidadeMadeira: textoOpcional,
  pedidoMinimo: z
    .object({
      containers: z.number().int().positive().default(1),
      tipo: z.enum(['20DV', '40DV', '40HC'], { error: 'pedidoMinimo.tipo deve ser "20DV", "40DV" ou "40HC"' }).default('40HC'),
      mistoPermitido: z.boolean().default(true),
    })
    .default({ containers: 1, tipo: '40HC', mistoPermitido: true }),
  anoCatalogo: z.number().int().min(2020).max(2100),
});

/**
 * Valida o objeto lido do fabrica.json e normaliza (nulls explícitos).
 * @param {unknown} json
 * @returns {{ok: true, fabrica: import('../contratos.js').Fabrica} | {ok: false, problemas: {campo: string, mensagem: string}[]}}
 */
export function validarFabrica(json) {
  const r = esquemaFabrica.safeParse(json);
  if (!r.success) {
    return {
      ok: false,
      problemas: r.error.issues.map((i) => ({
        campo: i.path.join('.') || '(raiz)',
        mensagem: traduzirIssue(i),
      })),
    };
  }
  const f = r.data;
  return {
    ok: true,
    fabrica: {
      ...f,
      descricaoLinha: f.descricaoLinha || null,
      contato: { ...f.contato, whatsapp: f.contato.whatsapp || null },
      certificacoes: f.certificacoes.map((c) => ({ ...c, validade: c.validade ?? null })),
      amostraDias: f.amostraDias ?? null,
      umidadeMadeira: f.umidadeMadeira || null,
    },
  };
}

/** Mensagens padrão do zod (em inglês) → português, quando não customizadas. */
function traduzirIssue(i) {
  if (i.code === 'invalid_type') {
    if (i.input === undefined) return 'campo obrigatório ausente';
    const esperado = { string: 'texto', number: 'número', boolean: 'true/false', array: 'lista [ ]', object: 'objeto { }' }[i.expected] ?? i.expected;
    return `deveria ser ${esperado}`;
  }
  if (i.code === 'too_small' && i.origin === 'number') return `deve ser ≥ ${i.minimum}`;
  if (i.code === 'too_big' && i.origin === 'number') return `deve ser ≤ ${i.maximum}`;
  if (i.code === 'unrecognized_keys') return `campo(s) desconhecido(s): ${i.keys.join(', ')}`;
  return i.message;
}
