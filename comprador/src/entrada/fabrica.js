// Validação do fabrica.json com zod. Mensagens em português.
// "Fábrica" aqui = a empresa compradora (indústria, construtora, qualquer PME com setor de compras).

import { z } from 'zod';
import { PADROES_FABRICA } from '../contratos.js';
import { normalizarCnpj } from '../comum/normalizar.js';

const texto = (rotulo) => z.string({ error: `${rotulo} é obrigatório (texto)` }).trim().min(1, `${rotulo} não pode ficar vazio`);
const textoOpcional = z.string().trim().optional().nullable();
const pct = (rotulo) => z.number({ error: `${rotulo} deve ser número (ex.: 2 para 2%)` }).min(0, `${rotulo} não pode ser negativo`).max(100, `${rotulo} deve ser ≤ 100`);

export const esquemaFabrica = z
  .object({
    nome: texto('nome'),
    cidade: texto('cidade'),
    uf: z.string().trim().regex(/^[A-Za-z]{2}$/, 'UF deve ter 2 letras').transform((s) => s.toUpperCase()).optional().nullable(),
    cnpj: textoOpcional,
    comprador: z.object(
      {
        nome: texto('comprador.nome'),
        cargo: texto('comprador.cargo'),
        email: z.string().trim().regex(/^[^@\s]+@[^@\s]+\.[^@\s]+$/, 'e-mail inválido').optional().nullable(),
        telefone: textoOpcional,
      },
      { error: 'comprador é obrigatório: { "nome": "...", "cargo": "..." }' },
    ),
    assinatura: texto('assinatura'),
    toleranciaPrecoPct: pct('toleranciaPrecoPct').default(PADROES_FABRICA.toleranciaPrecoPct),
    toleranciaQuantidadePct: pct('toleranciaQuantidadePct').default(PADROES_FABRICA.toleranciaQuantidadePct),
    diasVenceEmBreve: z.number().int('diasVenceEmBreve deve ser inteiro').min(0).max(60).default(PADROES_FABRICA.diasVenceEmBreve),
    saudacao: z.string().trim().min(1).default(PADROES_FABRICA.saudacao),
  })
  .strict();

/**
 * Valida o objeto lido do fabrica.json e normaliza (nulls explícitos, CNPJ sem pontuação).
 * @param {unknown} json
 * @returns {{ok: true, fabrica: import('../contratos.js').Fabrica} | {ok: false, problemas: {campo: string, mensagem: string}[]}}
 */
export function validarFabrica(json) {
  const r = esquemaFabrica.safeParse(json);
  if (!r.success) {
    return {
      ok: false,
      problemas: r.error.issues.map((i) => ({ campo: i.path.join('.') || '(raiz)', mensagem: traduzirIssue(i) })),
    };
  }
  const f = r.data;
  let cnpj = null;
  if (f.cnpj) {
    try {
      cnpj = normalizarCnpj(f.cnpj);
    } catch (e) {
      return { ok: false, problemas: [{ campo: 'cnpj', mensagem: e.message }] };
    }
  }
  return {
    ok: true,
    fabrica: {
      nome: f.nome,
      cidade: f.cidade,
      uf: f.uf ?? null,
      cnpj,
      comprador: { nome: f.comprador.nome, cargo: f.comprador.cargo, email: f.comprador.email || null, telefone: f.comprador.telefone || null },
      assinatura: f.assinatura,
      toleranciaPrecoPct: f.toleranciaPrecoPct,
      toleranciaQuantidadePct: f.toleranciaQuantidadePct,
      diasVenceEmBreve: f.diasVenceEmBreve,
      saudacao: f.saudacao,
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
  if (i.code === 'unrecognized_keys') return `campo(s) desconhecido(s): ${i.keys.join(', ')} (confira a grafia)`;
  return i.message;
}
