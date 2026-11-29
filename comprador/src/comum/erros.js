// Classes de erro compartilhadas. Mensagens SEMPRE em português, prontas para o usuário.

/**
 * @typedef {Object} Problema
 * @property {string} arquivo
 * @property {number|null} linha
 * @property {string|null} coluna
 * @property {string} mensagem
 */

/** "pedidos.csv, linha 3, coluna quantidade: vazio" */
export function formatarProblema(p) {
  let s = p.arquivo;
  if (p.linha != null) s += `, linha ${p.linha}`;
  if (p.coluna) s += `, coluna ${p.coluna}`;
  return `${s}: ${p.mensagem}`;
}

/** Erro de entrada com a lista completa de problemas (mensagem já formatada em PT). */
export class ErroEntrada extends Error {
  /** @param {Problema[]} problemas */
  constructor(problemas) {
    const linhas = problemas.map(formatarProblema);
    super(`A planilha da empresa tem ${problemas.length} problema(s):\n` + linhas.map((l) => `  - ${l}`).join('\n'));
    this.name = 'ErroEntrada';
    this.problemas = problemas;
  }
}

/** Erro ao ler 1 XML de NF-e. `arquivo` = nome/caminho relativo do XML. */
export class ErroNfe extends Error {
  /** @param {string} arquivo @param {string} mensagem  (sem o prefixo do arquivo; o construtor põe) */
  constructor(arquivo, mensagem) {
    super(`${arquivo}: ${mensagem}`);
    this.name = 'ErroNfe';
    this.arquivo = arquivo;
  }
}

/** Erro lançado pelos módulos ainda não implementados (stubs da onda 1). */
export class ErroNaoImplementado extends Error {
  /** @param {string} oque  ex.: "nfe.lerNfe" */
  constructor(oque) {
    super(`não implementado: ${oque}`);
    this.name = 'ErroNaoImplementado';
  }
}
