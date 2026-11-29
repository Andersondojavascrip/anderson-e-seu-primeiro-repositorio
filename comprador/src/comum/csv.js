// Leitor CSV próprio, pequeno e sem dependências.
// COPIADO de motor/src/entrada/csv.js (os produtos são independentes; não importe do motor).
//
// Aceita o que o Excel brasileiro (e o LibreOffice/Google Planilhas) salvam:
//  - separador ';' (padrão do Excel em PT-BR) ou ',' — detectado pelo cabeçalho;
//  - campos entre aspas duplas, com aspas escapadas como "" e quebras de linha dentro;
//  - UTF-8 com ou sem BOM; finais de linha \r\n, \n ou \r;
//  - linhas totalmente vazias são ignoradas;
//  - linhas cuja PRIMEIRA célula começa com '#' são comentários (planilha-modelo).

/**
 * @typedef {Object} LinhaCsv
 * @property {number} numero   Nº da linha física no arquivo (1 = cabeçalho), para mensagens.
 * @property {Record<string, string>} valores  coluna normalizada → texto (já sem espaços nas pontas).
 */

/**
 * @typedef {Object} CsvLido
 * @property {';'|','} separador
 * @property {string[]} colunas          Nomes normalizados (ver normalizarColuna), na ordem do arquivo.
 * @property {string[]} colunasOriginais Como escritos no arquivo.
 * @property {LinhaCsv[]} linhas
 */

/** Erro de formato do CSV; `linha` = linha física (ou null). */
export class ErroCsv extends Error {
  /** @param {string|null} linha @param {string} mensagem */
  constructor(linha, mensagem) {
    super(mensagem);
    this.name = 'ErroCsv';
    this.linha = linha;
  }
}

/**
 * Normaliza o nome de uma coluna: minúsculas, sem acento, espaços/hífens → '_'.
 * "Descrição PT" → "descricao_pt"; "Peso líquido (kg)" → "peso_liquido_kg".
 * @param {string} nome
 * @returns {string}
 */
export function normalizarColuna(nome) {
  return nome
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[()]/g, ' ')
    .trim()
    .replace(/[\s\-/.]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '');
}

/**
 * Descobre o separador olhando a primeira linha (fora de aspas):
 * ganha o que aparecer mais vezes; empate → ';'.
 * @param {string} texto
 * @returns {';'|','}
 */
export function detectarSeparador(texto) {
  let pv = 0;
  let vg = 0;
  let emAspas = false;
  for (const ch of texto) {
    if (ch === '"') emAspas = !emAspas;
    else if (!emAspas && (ch === '\n' || ch === '\r')) break;
    else if (!emAspas && ch === ';') pv++;
    else if (!emAspas && ch === ',') vg++;
  }
  return vg > pv ? ',' : ';';
}

/**
 * Quebra o texto em registros (arrays de células), respeitando aspas.
 * Devolve também a linha física onde cada registro começa.
 * @param {string} texto
 * @param {string} sep
 * @param {string} arquivo  Só para a mensagem de erro.
 * @returns {{celulas: string[], linha: number}[]}
 */
function tokenizar(texto, sep, arquivo) {
  const registros = [];
  let celulas = [];
  let celula = '';
  let emAspas = false;
  let linhaAtual = 1;
  let inicioRegistro = 1;
  let inicioAspas = 0;

  for (let i = 0; i < texto.length; i++) {
    const ch = texto[i];
    if (emAspas) {
      if (ch === '"') {
        if (texto[i + 1] === '"') {
          celula += '"';
          i++;
        } else {
          emAspas = false;
        }
      } else {
        if (ch === '\n' || (ch === '\r' && texto[i + 1] !== '\n')) linhaAtual++;
        celula += ch;
      }
      continue;
    }
    if (ch === '"') {
      emAspas = true;
      inicioAspas = linhaAtual;
    } else if (ch === sep) {
      celulas.push(celula);
      celula = '';
    } else if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && texto[i + 1] === '\n') i++;
      celulas.push(celula);
      registros.push({ celulas, linha: inicioRegistro });
      celulas = [];
      celula = '';
      linhaAtual++;
      inicioRegistro = linhaAtual;
    } else {
      celula += ch;
    }
  }
  if (emAspas) {
    throw new ErroCsv(inicioAspas, `${arquivo}, linha ${inicioAspas}: aspas abertas e não fechadas (") — confira o texto dessa célula.`);
  }
  if (celula !== '' || celulas.length > 0) {
    celulas.push(celula);
    registros.push({ celulas, linha: inicioRegistro });
  }
  return registros;
}

/**
 * Lê um CSV em memória.
 * @param {string} texto     Conteúdo do arquivo (BOM é removido aqui).
 * @param {{arquivo?: string}} [opcoes]  Nome do arquivo para mensagens de erro.
 * @returns {CsvLido}
 * @throws {ErroCsv} se o arquivo estiver vazio, sem cabeçalho, com coluna repetida ou aspas abertas.
 */
export function lerCsv(texto, opcoes = {}) {
  const arquivo = opcoes.arquivo ?? 'CSV';
  if (texto.charCodeAt(0) === 0xfeff) texto = texto.slice(1);
  const separador = detectarSeparador(texto);
  const registros = tokenizar(texto, separador, arquivo).filter(
    (r) => r.celulas.some((c) => c.trim() !== ''),
  );
  if (registros.length === 0) throw new ErroCsv(null, `${arquivo}: arquivo vazio (falta a linha de cabeçalho).`);

  const [cab, ...resto] = registros;
  const colunasOriginais = cab.celulas.map((c) => c.trim());
  const colunas = colunasOriginais.map(normalizarColuna);
  const vistas = new Set();
  colunas.forEach((c, i) => {
    if (c === '') throw new ErroCsv(cab.linha, `${arquivo}, linha ${cab.linha}: a coluna ${i + 1} do cabeçalho está sem nome.`);
    if (vistas.has(c)) throw new ErroCsv(cab.linha, `${arquivo}, linha ${cab.linha}: a coluna "${colunasOriginais[i]}" aparece duas vezes.`);
    vistas.add(c);
  });

  const linhas = [];
  for (const r of resto) {
    if (r.celulas[0].trim().startsWith('#')) continue; // comentário
    const extras = r.celulas.slice(colunas.length).filter((c) => c.trim() !== '');
    if (extras.length > 0) {
      throw new ErroCsv(
        r.linha,
        `${arquivo}, linha ${r.linha}: tem ${r.celulas.length} células, mas o cabeçalho tem ${colunas.length} colunas. ` +
          `Provável separador "${separador}" dentro de um texto sem aspas.`,
      );
    }
    /** @type {Record<string,string>} */
    const valores = {};
    colunas.forEach((c, i) => {
      valores[c] = (r.celulas[i] ?? '').trim();
    });
    linhas.push({ numero: r.linha, valores });
  }
  return { separador, colunas, colunasOriginais, linhas };
}
