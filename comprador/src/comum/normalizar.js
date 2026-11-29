// Normalizações compartilhadas por TODOS os módulos (entrada, nfe, conferencia,
// cobranca, painel). Use estas funções em vez de reinventar: é assim que
// "PC-2026-0101" da planilha encontra "PC20260101" do xPed da nota.

import { ErroCampo } from './conversores.js';

/**
 * Valor de um caractere de CNPJ/chave no cálculo do DV: código ASCII − 48.
 * Para dígitos dá 0–9 (regra tradicional); para letras A–Z dá 17–42
 * (regra do CNPJ alfanumérico, IN RFB 2.229/2024, em vigor desde jul/2026).
 */
const valorChar = (c) => c.charCodeAt(0) - 48;

/** DV módulo 11 com pesos 2..9 da direita para a esquerda (CNPJ e chave NF-e). */
function dvMod11(base) {
  let soma = 0;
  let peso = 2;
  for (let i = base.length - 1; i >= 0; i--) {
    soma += valorChar(base[i]) * peso;
    peso = peso === 9 ? 2 : peso + 1;
  }
  const resto = soma % 11;
  return resto < 2 ? 0 : 11 - resto;
}

/**
 * Normaliza um CNPJ: tira pontuação/espaços, maiúsculas. Aceita o numérico
 * (14 dígitos) e o ALFANUMÉRICO (12 letras/dígitos + 2 dígitos de DV).
 * Se vier só com dígitos e 12–13 de comprimento (o Excel comeu os zeros à
 * esquerda), completa com zeros e avisa via `avisos` (se fornecido).
 * NÃO valida o DV (ver cnpjDvValido) — DV errado é aviso, não erro.
 * "12.345.678/0001-95" → "12345678000195".
 * @param {string} texto
 * @param {{avisos?: string[], onde?: string}} [op]  onde = "pedidos.csv, linha 3" (para o aviso)
 * @returns {string} 14 caracteres [A-Z0-9]{12}\d{2}
 * @throws {ErroCampo}
 */
export function normalizarCnpj(texto, op = {}) {
  const bruto = String(texto).trim();
  if (/e\+?\d+$/i.test(bruto)) {
    throw new ErroCampo(`CNPJ "${bruto}" virou notação científica no Excel; formate a coluna como Texto e digite de novo`);
  }
  let c = bruto.replace(/[.\-/\s]/g, '').toUpperCase();
  if (/^\d{12,13}$/.test(c)) {
    const antes = c;
    c = c.padStart(14, '0');
    op.avisos?.push(`${op.onde ? op.onde + ': ' : ''}CNPJ "${antes}" tinha ${antes.length} dígitos; completei com zeros à esquerda (${formatarCnpj(c)}). Formate a coluna como Texto no Excel.`);
  }
  if (!/^[A-Z0-9]{12}\d{2}$/.test(c)) {
    throw new ErroCampo(`CNPJ "${bruto}" deve ter 14 caracteres (ex.: 12.345.678/0001-95)`);
  }
  return c;
}

/**
 * Confere os 2 dígitos verificadores (numérico ou alfanumérico).
 * Rejeita CNPJ com todos os caracteres iguais.
 * @param {string} cnpj  Já normalizado (14 caracteres).
 * @returns {boolean}
 */
export function cnpjDvValido(cnpj) {
  if (!/^[A-Z0-9]{12}\d{2}$/.test(cnpj) || /^(.)\1{13}$/.test(cnpj)) return false;
  const d1 = dvMod11(cnpj.slice(0, 12));
  const d2 = dvMod11(cnpj.slice(0, 12) + d1);
  return cnpj.slice(12) === `${d1}${d2}`;
}

/**
 * Calcula o CNPJ completo a partir da base de 12 caracteres (útil em testes/exemplos).
 * @param {string} base12
 * @returns {string}
 */
export function completarCnpj(base12) {
  const d1 = dvMod11(base12);
  return `${base12}${d1}${dvMod11(base12 + d1)}`;
}

/** "12345678000195" → "12.345.678/0001-95" (para exibir). */
export function formatarCnpj(cnpj) {
  if (!/^[A-Z0-9]{14}$/.test(cnpj)) return cnpj;
  return `${cnpj.slice(0, 2)}.${cnpj.slice(2, 5)}.${cnpj.slice(5, 8)}/${cnpj.slice(8, 12)}-${cnpj.slice(12)}`;
}

/**
 * Formato da chave de acesso da NF-e (44 caracteres):
 * cUF(2) AAMM(4) CNPJ emitente(14, pode ser alfanumérico) modelo(2) série(3)
 * nNF(9) tpEmis(1) cNF(8) cDV(1).
 */
export const REGEX_CHAVE_NFE = /^\d{6}[A-Z0-9]{12}\d{26}$/;

/**
 * Normaliza uma chave de acesso (tira espaços/pontuação, maiúsculas) e confere formato + DV.
 * @param {string} texto
 * @returns {string} 44 caracteres
 * @throws {ErroCampo}
 */
export function normalizarChaveNfe(texto) {
  const c = String(texto).replace(/[\s.\-/]/g, '').replace(/^NFE/i, '').toUpperCase();
  if (!REGEX_CHAVE_NFE.test(c)) throw new ErroCampo(`chave de acesso "${texto}" deve ter 44 caracteres (só a chave, sem "NFe" na frente)`);
  if (!chaveNfeDvValido(c)) throw new ErroCampo(`chave de acesso "${texto}" tem dígito verificador errado; confira se foi digitada/copiada certa`);
  return c;
}

/** Confere o DV (último caractere) da chave de 44. [HIPÓTESE] letras do CNPJ alfanumérico valem ASCII−48, como no CNPJ. */
export function chaveNfeDvValido(chave) {
  return REGEX_CHAVE_NFE.test(chave) && String(dvMod11(chave.slice(0, 43))) === chave[43];
}

/** Calcula o DV e devolve a chave completa a partir dos 43 primeiros caracteres (exemplos/testes). */
export function completarChaveNfe(base43) {
  return base43 + dvMod11(base43);
}

/**
 * Chave de comparação de número de pedido (planilha × xPed da nota):
 * maiúsculas, sem acento, só [A-Z0-9]; se sobrar só dígitos, sem zeros à esquerda.
 * "PC-2026-0101" → "PC20260101" · "pc 2026/0101" → "PC20260101" · "000450" → "450".
 * @param {string|null|undefined} s
 * @returns {string}  '' se vazio
 */
export function chavePedido(s) {
  if (s == null) return '';
  const t = String(s)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  return /^\d+$/.test(t) ? t.replace(/^0+(?=\d)/, '') : t;
}

/**
 * Número da NF como texto sem zeros à esquerda: "000001201" → "1201".
 * @param {string|number} s
 * @returns {string}
 * @throws {ErroCampo} se não for só dígitos
 */
export function normalizarNumeroNf(s) {
  const t = String(s).trim().replace(/[.\s]/g, '');
  if (!/^\d{1,9}$/.test(t)) throw new ErroCampo(`número de NF "${s}" deve ter só dígitos (até 9)`);
  return t.replace(/^0+(?=\d)/, '');
}

/**
 * Texto para comparação (descrição de item, código):
 * minúsculas, sem acento, não-alfanumérico vira espaço, espaços colapsados.
 * "Dobradiça  35mm C/ Amortecedor" → "dobradica 35mm c amortecedor".
 * @param {string|null|undefined} s
 * @returns {string}
 */
export function normalizarTexto(s) {
  if (s == null) return '';
  return String(s)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * Código de item para comparação: maiúsculas, só [A-Z0-9], zeros à esquerda
 * removidos se for só dígitos. "dob-35" → "DOB35" · "000123" → "123".
 * @param {string|null|undefined} s
 */
export function normalizarCodigo(s) {
  return chavePedido(s);
}

/** Sinônimos de unidade comercial → forma canônica (uCom da NF-e é livre, até 6 caracteres). */
const UNIDADES = {
  UN: 'UN', UND: 'UN', UNID: 'UN', UNIDADE: 'UN', U: 'UN',
  PC: 'PC', PCS: 'PC', PECA: 'PC', PECAS: 'PC',
  KG: 'KG', KGS: 'KG', QUILO: 'KG',
  G: 'G', GR: 'G',
  L: 'L', LT: 'L', LTS: 'L', LITRO: 'L', LITROS: 'L',
  ML: 'ML', // cuidado: em madeira "ML" às vezes é metro linear; não convertemos
  M: 'M', MT: 'M', METRO: 'M',
  M2: 'M2', 'M²': 'M2',
  M3: 'M3', 'M³': 'M3', MC: 'M3',
  CX: 'CX', CAIXA: 'CX',
  PAR: 'PAR', PR: 'PAR', PARES: 'PAR',
  CENTO: 'CENTO', CT: 'CENTO',
  MIL: 'MIL', MILHEIRO: 'MIL',
  RL: 'RL', ROLO: 'RL',
  GL: 'GL', GALAO: 'GL',
  BD: 'BD', BALDE: 'BD',
  FD: 'FD', FARDO: 'FD',
  JG: 'JG', JOGO: 'JG',
};

/**
 * Unidade comercial canônica: "Unid." → "UN", "m³" → "M3", "pç" → "PC".
 * Desconhecida → maiúsculas sem acento/pontuação (ex.: "TB").
 * @param {string|null|undefined} s
 * @returns {string}
 */
export function normalizarUnidade(s) {
  if (s == null) return '';
  const t = String(s)
    .trim()
    .toUpperCase()
    .replace(/[³]/g, '3')
    .replace(/[²]/g, '2')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Z0-9]/g, '');
  return UNIDADES[t] ?? t;
}

/**
 * Celular → número para wa.me (só dígitos, com 55 na frente).
 * Aceita "(47) 99999-0001", "47999990001", "+55 47 99999-0001".
 * 10 dígitos (fixo) ou 11 (celular) após o DDD → prefixa 55.
 * @param {string} texto
 * @returns {string} ex.: "5547999990001"
 * @throws {ErroCampo}
 */
export function celularWhatsapp(texto) {
  let d = String(texto).replace(/\D/g, '');
  if (d.startsWith('0')) d = d.replace(/^0+/, ''); // "047 ..." (discagem com 0)
  if ((d.length === 12 || d.length === 13) && d.startsWith('55')) return d;
  if (d.length === 10 || d.length === 11) return `55${d}`;
  throw new ErroCampo(`celular "${texto}" deve ter DDD + número (ex.: (47) 99999-0001)`);
}
