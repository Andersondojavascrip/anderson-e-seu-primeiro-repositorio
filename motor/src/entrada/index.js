// Leitor da pasta da fábrica → objeto `dados` normalizado (ver src/contratos.js).
//
// Pasta esperada:
//   fabrica.json       dados da fábrica
//   produtos.csv       1 linha por produto
//   lotes.csv          1 linha por talhão/lote de madeira
//   fornecedores.csv   1 linha por fornecedor de madeira
//   geo/*.geojson      (opcional) geometrias citadas em lotes.csv
//
// Estratégia: juntar TODOS os problemas e lançar um único ErroEntrada no fim,
// para a fábrica corrigir tudo de uma vez (e não um erro por rodada).

import { existsSync } from 'node:fs';
import path from 'node:path';
import { lerCsv, ErroCsv } from './csv.js';
import * as conv from './conversores.js';
import { ErroCampo } from './conversores.js';
import { lerCoordenadasPlanilha, geometriaDaPlanilha, lerArquivoGeojson } from './geo.js';
import { validarFabrica } from './fabrica.js';
import { lerTextoArquivo, caminhoDentroDaPasta } from './texto.js';

/**
 * @typedef {Object} Problema
 * @property {string} arquivo
 * @property {number|null} linha
 * @property {string|null} coluna
 * @property {string} mensagem
 */

/** Erro de entrada com a lista completa de problemas (mensagem já formatada em PT). */
export class ErroEntrada extends Error {
  /** @param {Problema[]} problemas */
  constructor(problemas) {
    const linhas = problemas.map(formatarProblema);
    super(`A planilha da fábrica tem ${problemas.length} problema(s):\n` + linhas.map((l) => `  - ${l}`).join('\n'));
    this.name = 'ErroEntrada';
    this.problemas = problemas;
  }
}

// Avisos de lacuna por lote que o dossiê também lista (o CLI usa para não repetir).
const AVISO_SEM_CAR = 'sem nº do CAR do imóvel — o dossiê vai listar como lacuna.';
const AVISO_SEM_NFE = 'sem NF-e informada — o dossiê vai listar como lacuna.';

/**
 * Se o aviso for um "sem CAR"/"sem NF-e" do leitor, devolve o id do lote; senão null.
 * @param {string} aviso
 * @returns {string|null}
 */
export function loteDoAvisoDeLacuna(aviso) {
  for (const fim of [AVISO_SEM_CAR, AVISO_SEM_NFE]) {
    if (aviso.startsWith('Lote ') && aviso.endsWith(`: ${fim}`)) return aviso.slice(5, -(fim.length + 2));
  }
  return null;
}

/** "produtos.csv, linha 3, coluna peso_bruto_kg: vazio" */
export function formatarProblema(p) {
  let s = p.arquivo;
  if (p.linha != null) s += `, linha ${p.linha}`;
  if (p.coluna) s += `, coluna ${p.coluna}`;
  return `${s}: ${p.mensagem}`;
}

// ---------------------------------------------------------------------------
// Especificação das colunas. `obrig` = obrigatória (célula não pode ser vazia).
// `conv` = conversor (recebe o texto não vazio). Coluna opcional vazia → null
// (ou [] para listas, via `vazio`).
// ---------------------------------------------------------------------------

const MONTAGEM = { kd: 'KD', desmontado: 'KD', montado: 'montado', 'ja montado': 'montado' };
const ICONES = {
  mesa: 'mesa',
  cadeira: 'cadeira',
  aparador: 'aparador',
  cama: 'cama',
  'criado-mudo': 'criado-mudo',
  'criado mudo': 'criado-mudo',
  criado: 'criado-mudo',
  banco: 'banco',
  outro: 'outro',
};
const TIPO_GEO = { ponto: 'ponto', point: 'ponto', poligono: 'poligono', polygon: 'poligono' };
const TIPO_FLORESTA = { plantada: 'plantada', 'floresta plantada': 'plantada', reflorestamento: 'plantada', nativa: 'nativa', 'floresta nativa': 'nativa' };
const txt = (t) => t;

/** @type {Record<string, {obrig: boolean, conv: (t: string) => any, vazio?: any}>} */
export const COLUNAS_PRODUTOS = {
  codigo: { obrig: true, conv: txt },
  nome_pt: { obrig: true, conv: txt },
  descricao_pt: { obrig: true, conv: txt },
  categoria: { obrig: true, conv: txt },
  madeira: { obrig: true, conv: txt },
  acabamento: { obrig: true, conv: txt },
  largura_cm: { obrig: true, conv: conv.positivo },
  profundidade_cm: { obrig: true, conv: conv.positivo },
  altura_cm: { obrig: true, conv: conv.positivo },
  peso_liquido_kg: { obrig: true, conv: conv.positivo },
  peso_bruto_kg: { obrig: true, conv: conv.positivo },
  montagem: { obrig: true, conv: (t) => conv.enumerado(t, MONTAGEM, '"KD" ou "montado"') },
  pecas_por_caixa: { obrig: true, conv: conv.inteiroPositivo },
  caixas_cm: { obrig: true, conv: conv.caixas },
  moq: { obrig: true, conv: conv.inteiroPositivo },
  hs: { obrig: true, conv: txt },
  preco_fob: { obrig: false, conv: conv.positivo },
  volume_madeira_m3: { obrig: false, conv: conv.positivo },
  icone: { obrig: false, conv: (t) => conv.enumerado(t, ICONES, 'mesa, cadeira, aparador, cama, criado-mudo, banco ou outro'), vazio: 'outro' },
  foto: { obrig: false, conv: txt }, // caminho relativo DENTRO da pasta (checado em lerPastaFabrica); o catálogo confere e embute
};

export const COLUNAS_FORNECEDORES = {
  id: { obrig: true, conv: txt },
  razao_social: { obrig: true, conv: txt },
  cnpj: { obrig: true, conv: cnpj },
  endereco: { obrig: true, conv: txt },
  municipio: { obrig: true, conv: txt },
  uf: { obrig: true, conv: uf },
  email: { obrig: true, conv: email },
  telefone: { obrig: false, conv: txt },
  tipo_floresta: { obrig: true, conv: (t) => conv.enumerado(t, TIPO_FLORESTA, '"plantada" ou "nativa"') },
  documentos: { obrig: false, conv: conv.documentos, vazio: [] },
};

export const COLUNAS_LOTES = {
  lote: { obrig: true, conv: txt },
  produtos: { obrig: true, conv: listaNaoVazia },
  especie_cientifica: { obrig: true, conv: txt },
  nome_comum: { obrig: true, conv: txt },
  fornecedor_id: { obrig: true, conv: txt },
  imovel: { obrig: true, conv: txt },
  municipio: { obrig: true, conv: txt },
  uf: { obrig: true, conv: uf },
  pais: { obrig: false, conv: (t) => t.toUpperCase(), vazio: 'BR' },
  car: { obrig: false, conv: txt },
  talhao: { obrig: true, conv: txt },
  area_ha: { obrig: true, conv: conv.positivo },
  tipo_geometria: { obrig: true, conv: (t) => conv.enumerado(t, TIPO_GEO, '"ponto" ou "poligono"') },
  coordenadas: { obrig: false, conv: txt }, // interpretadas depois (dependem do tipo)
  arquivo_geojson: { obrig: false, conv: txt },
  colheita_inicio: { obrig: true, conv: (t) => conv.data(t) },
  colheita_fim: { obrig: true, conv: (t) => conv.data(t, { fimDoMes: true }) },
  ano_plantio: { obrig: false, conv: ano },
  volume_m3: { obrig: false, conv: conv.positivo },
  nfe: { obrig: false, conv: conv.lista, vazio: [] },
  documentos: { obrig: false, conv: conv.documentos, vazio: [] },
  evidencia_livre_desmatamento: { obrig: false, conv: txt },
};

function cnpj(t) {
  if (t.replace(/\D/g, '').length !== 14) throw new ErroCampo(`CNPJ "${t}" deve ter 14 dígitos`);
  return t;
}
function uf(t) {
  if (!/^[A-Za-z]{2}$/.test(t)) throw new ErroCampo(`UF "${t}" deve ter 2 letras (ex.: SC)`);
  return t.toUpperCase();
}
function email(t) {
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(t)) throw new ErroCampo(`e-mail "${t}" inválido`);
  return t;
}
function ano(t) {
  const n = conv.inteiroPositivo(t);
  if (n < 1900 || n > 2100) throw new ErroCampo(`ano "${t}" fora do intervalo 1900–2100`);
  return n;
}
function listaNaoVazia(t) {
  const l = conv.lista(t);
  if (l.length === 0) throw new ErroCampo('lista vazia');
  return l;
}

// ---------------------------------------------------------------------------

/**
 * Lê um CSV e converte cada linha segundo a especificação.
 * @returns {{numero: number, v: Record<string, any>}[] & {todas?: Record<string,string>[]}}
 *   só as linhas sem erro de conversão; `.todas` = valores brutos de todas as linhas
 */
function lerTabela(pasta, arquivo, spec, problemas, avisos) {
  const caminho = path.join(pasta, arquivo);
  if (!existsSync(caminho)) {
    problemas.push({ arquivo, linha: null, coluna: null, mensagem: 'arquivo não encontrado na pasta da fábrica' });
    return [];
  }
  let csv;
  try {
    csv = lerCsv(lerTextoArquivo(caminho, arquivo, avisos), { arquivo });
  } catch (e) {
    if (!(e instanceof ErroCsv)) throw e;
    // A mensagem do leitor CSV já começa com "arquivo, linha N:"; tiramos o prefixo para não repetir.
    const mensagem = e.message.replace(/^[^:]*?: /, '');
    problemas.push({ arquivo, linha: e.linha, coluna: null, mensagem });
    return [];
  }
  const faltando = Object.entries(spec)
    .filter(([c, s]) => s.obrig && !csv.colunas.includes(c))
    .map(([c]) => c);
  if (faltando.length > 0) {
    problemas.push({ arquivo, linha: 1, coluna: null, mensagem: `faltam colunas obrigatórias no cabeçalho: ${faltando.join(', ')}` });
    return [];
  }
  const desconhecidas = csv.colunas.filter((c) => !(c in spec));
  if (desconhecidas.length > 0) {
    avisos.push(`${arquivo}: coluna(s) ignorada(s) por não fazerem parte do modelo: ${desconhecidas.join(', ')}.`);
  }
  const resultado = [];
  for (const l of csv.linhas) {
    const v = {};
    let ok = true;
    for (const [col, s] of Object.entries(spec)) {
      const bruto = l.valores[col] ?? '';
      if (bruto === '') {
        if (s.obrig) {
          problemas.push({ arquivo, linha: l.numero, coluna: col, mensagem: 'célula obrigatória vazia' });
          ok = false;
        }
        v[col] = 'vazio' in s ? s.vazio : null;
        continue;
      }
      try {
        v[col] = s.conv(bruto);
      } catch (e) {
        if (!(e instanceof ErroCampo)) throw e;
        problemas.push({ arquivo, linha: l.numero, coluna: col, mensagem: e.message });
        ok = false;
      }
    }
    if (ok) resultado.push({ numero: l.numero, v });
  }
  // Valores brutos de todas as linhas (inclusive as rejeitadas), para evitar
  // erro em cascata: um lote que cita um produto com erro não gera um 2º erro.
  resultado.todas = csv.linhas.map((l) => l.valores);
  return resultado;
}

/** Acusa identificadores repetidos numa coluna. */
function checarUnicos(linhas, coluna, arquivo, problemas) {
  const vistos = new Map();
  for (const l of linhas) {
    const id = l.v[coluna];
    if (vistos.has(id)) {
      problemas.push({ arquivo, linha: l.numero, coluna, mensagem: `"${id}" repetido (já aparece na linha ${vistos.get(id)})` });
    } else vistos.set(id, l.numero);
  }
}

/**
 * Transforma "Fábrica Exemplo Ltda." em "fabrica-exemplo-ltda".
 * @param {string} s
 */
export function slugificar(s) {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Lê e valida a pasta da fábrica.
 * @param {string} pasta  Caminho (relativo ao cwd ou absoluto).
 * @param {{hoje?: string}} [opcoes]  hoje = 'AAAA-MM-DD' (para testes); padrão = data local.
 * @returns {import('../contratos.js').Dados}
 * @throws {ErroEntrada} com TODOS os problemas encontrados.
 */
export function lerPastaFabrica(pasta, opcoes = {}) {
  const abs = path.resolve(pasta);
  /** @type {Problema[]} */
  const problemas = [];
  /** @type {string[]} */
  const avisos = [];

  if (!existsSync(abs)) {
    throw new ErroEntrada([{ arquivo: abs, linha: null, coluna: null, mensagem: 'pasta da fábrica não encontrada' }]);
  }

  // --- fabrica.json ---------------------------------------------------------
  let fabrica = null;
  const caminhoFabrica = path.join(abs, 'fabrica.json');
  if (!existsSync(caminhoFabrica)) {
    problemas.push({ arquivo: 'fabrica.json', linha: null, coluna: null, mensagem: 'arquivo não encontrado na pasta da fábrica' });
  } else {
    let json;
    try {
      json = JSON.parse(lerTextoArquivo(caminhoFabrica, 'fabrica.json', avisos));
    } catch (e) {
      problemas.push({ arquivo: 'fabrica.json', linha: null, coluna: null, mensagem: `JSON inválido (${e.message})` });
    }
    if (json !== undefined) {
      const r = validarFabrica(json);
      if (r.ok) fabrica = r.fabrica;
      else for (const p of r.problemas) problemas.push({ arquivo: 'fabrica.json', linha: null, coluna: p.campo, mensagem: p.mensagem });
    }
  }

  // --- produtos.csv ---------------------------------------------------------
  const linhasProd = lerTabela(abs, 'produtos.csv', COLUNAS_PRODUTOS, problemas, avisos);
  checarUnicos(linhasProd, 'codigo', 'produtos.csv', problemas);
  /** @type {import('../contratos.js').Produto[]} */
  const produtos = [];
  for (const { numero, v } of linhasProd) {
    if (v.caixas_cm.length > 1 && v.pecas_por_caixa !== 1) {
      problemas.push({
        arquivo: 'produtos.csv',
        linha: numero,
        coluna: 'pecas_por_caixa',
        mensagem: `peça embalada em ${v.caixas_cm.length} caixas deve ter pecas_por_caixa = 1 (veio ${v.pecas_por_caixa})`,
      });
      continue;
    }
    if (v.foto) {
      try {
        caminhoDentroDaPasta(abs, v.foto);
      } catch (e) {
        if (!(e instanceof ErroCampo)) throw e;
        problemas.push({ arquivo: 'produtos.csv', linha: numero, coluna: 'foto', mensagem: e.message });
        continue;
      }
    }
    if (v.peso_bruto_kg < v.peso_liquido_kg) {
      problemas.push({ arquivo: 'produtos.csv', linha: numero, coluna: 'peso_bruto_kg', mensagem: `peso bruto (${v.peso_bruto_kg}) menor que o líquido (${v.peso_liquido_kg})` });
      continue;
    }
    if (v.preco_fob == null) avisos.push(`Produto ${v.codigo}: sem preço FOB — sai como "sob consulta / on request".`);
    produtos.push({
      codigo: v.codigo,
      nome: v.nome_pt,
      descricao: v.descricao_pt,
      categoria: v.categoria,
      madeira: v.madeira,
      acabamento: v.acabamento,
      icone: v.icone,
      dimensoesCm: { largura: v.largura_cm, profundidade: v.profundidade_cm, altura: v.altura_cm },
      pesoLiquidoKg: v.peso_liquido_kg,
      pesoBrutoKg: v.peso_bruto_kg,
      montagem: v.montagem,
      pecasPorCaixa: v.pecas_por_caixa,
      caixas: v.caixas_cm,
      moq: v.moq,
      hs: v.hs,
      precoFob: v.preco_fob,
      volumeMadeiraM3: v.volume_madeira_m3,
      foto: v.foto,
      linhaOrigem: numero,
    });
  }
  if (linhasProd.length === 0 && !problemas.some((p) => p.arquivo === 'produtos.csv')) {
    problemas.push({ arquivo: 'produtos.csv', linha: null, coluna: null, mensagem: 'nenhum produto preenchido' });
  }

  // --- fornecedores.csv -----------------------------------------------------
  const linhasForn = lerTabela(abs, 'fornecedores.csv', COLUNAS_FORNECEDORES, problemas, avisos);
  checarUnicos(linhasForn, 'id', 'fornecedores.csv', problemas);
  /** @type {import('../contratos.js').Fornecedor[]} */
  const fornecedores = linhasForn.map(({ numero, v }) => ({
    id: v.id,
    razaoSocial: v.razao_social,
    cnpj: v.cnpj,
    endereco: v.endereco,
    municipio: v.municipio,
    uf: v.uf,
    email: v.email,
    telefone: v.telefone,
    tipoFloresta: v.tipo_floresta,
    documentos: v.documentos,
    linhaOrigem: numero,
  }));

  // --- lotes.csv ------------------------------------------------------------
  const linhasLote = lerTabela(abs, 'lotes.csv', COLUNAS_LOTES, problemas, avisos);
  checarUnicos(linhasLote, 'lote', 'lotes.csv', problemas);
  const codigos = new Set(produtos.map((p) => p.codigo));
  const idsForn = new Set(fornecedores.map((f) => f.id));
  // Códigos/ids que existem na planilha mas cuja linha foi rejeitada: o erro já foi dado lá.
  const codigosRejeitados = new Set((linhasProd.todas ?? []).map((l) => l.codigo).filter((c) => c && !codigos.has(c)));
  const idsRejeitados = new Set((linhasForn.todas ?? []).map((l) => l.id).filter((c) => c && !idsForn.has(c)));
  /** @type {import('../contratos.js').Lote[]} */
  const lotes = [];
  for (const { numero, v } of linhasLote) {
    const erro = (coluna, mensagem) => problemas.push({ arquivo: 'lotes.csv', linha: numero, coluna, mensagem });
    let ok = true;

    for (const c of v.produtos) {
      if (codigosRejeitados.has(c)) ok = false; // erro já apontado na linha do produto
      else if (!codigos.has(c)) {
        erro('produtos', `produto "${c}" não existe em produtos.csv`);
        ok = false;
      }
    }
    if (idsRejeitados.has(v.fornecedor_id)) ok = false; // erro já apontado na linha do fornecedor
    else if (!idsForn.has(v.fornecedor_id)) {
      erro('fornecedor_id', `fornecedor "${v.fornecedor_id}" não existe em fornecedores.csv`);
      ok = false;
    }
    if (v.colheita_fim < v.colheita_inicio) {
      erro('colheita_fim', `fim da colheita (${v.colheita_fim}) antes do início (${v.colheita_inicio})`);
      ok = false;
    }

    // Geolocalização: OU coordenadas na planilha OU arquivo GeoJSON (nunca os dois).
    /** @type {import('../contratos.js').GeoLote} */
    const geo = {
      tipoDeclarado: v.tipo_geometria,
      origem: 'planilha',
      geometria: null,
      casasDecimaisMin: null,
      arquivo: null,
      arquivoRelativo: null,
    };
    if (v.coordenadas && v.arquivo_geojson) {
      erro('coordenadas', 'preencha "coordenadas" OU "arquivo_geojson", não os dois');
      ok = false;
    } else if (!v.coordenadas && !v.arquivo_geojson) {
      erro('coordenadas', 'sem geolocalização: preencha "coordenadas" (lat, lon) ou "arquivo_geojson"');
      ok = false;
    } else if (v.coordenadas) {
      try {
        const { posicoes, casasDecimaisMin } = lerCoordenadasPlanilha(v.coordenadas);
        geo.geometria = geometriaDaPlanilha(v.tipo_geometria, posicoes);
        geo.casasDecimaisMin = casasDecimaisMin;
      } catch (e) {
        if (!(e instanceof ErroCampo)) throw e;
        erro('coordenadas', e.message);
        ok = false;
      }
    } else {
      geo.origem = 'arquivo';
      geo.arquivoRelativo = v.arquivo_geojson;
      try {
        geo.arquivo = caminhoDentroDaPasta(abs, v.arquivo_geojson);
        const r = lerArquivoGeojson(geo.arquivo, avisos);
        geo.geometria = r.geometria;
        geo.casasDecimaisMin = r.casasDecimaisMin;
      } catch (e) {
        if (!(e instanceof ErroCampo)) throw e;
        erro('arquivo_geojson', e.message);
        ok = false;
      }
    }

    if (!v.car) avisos.push(`Lote ${v.lote}: ${AVISO_SEM_CAR}`);
    if (v.nfe.length === 0) avisos.push(`Lote ${v.lote}: ${AVISO_SEM_NFE}`);
    if (!ok) continue;

    lotes.push({
      lote: v.lote,
      produtos: v.produtos,
      especieCientifica: v.especie_cientifica,
      nomeComum: v.nome_comum,
      fornecedorId: v.fornecedor_id,
      imovel: v.imovel,
      municipio: v.municipio,
      uf: v.uf,
      pais: v.pais,
      car: v.car,
      talhao: v.talhao,
      areaHa: v.area_ha,
      geo,
      colheitaInicio: v.colheita_inicio,
      colheitaFim: v.colheita_fim,
      anoPlantio: v.ano_plantio,
      volumeM3: v.volume_m3,
      nfe: v.nfe,
      documentos: v.documentos,
      evidenciaLivreDesmatamento: v.evidencia_livre_desmatamento,
      linhaOrigem: numero,
    });
  }

  // Produto sem nenhum lote: não impede catálogo/cotação, mas o dossiê fica incompleto.
  const comLote = new Set(linhasLote.flatMap((l) => l.v.produtos));
  for (const p of produtos) {
    if (!comLote.has(p.codigo)) avisos.push(`Produto ${p.codigo}: nenhum lote de madeira ligado em lotes.csv — origem fica em aberto no dossiê.`);
  }

  if (problemas.length > 0) throw new ErroEntrada(problemas);

  return {
    fabrica: /** @type {import('../contratos.js').Fabrica} */ (fabrica),
    produtos,
    lotes,
    fornecedores,
    pasta: abs,
    slug: slugificar(/** @type {any} */ (fabrica).nome),
    dataReferencia: opcoes.hoje ?? hojeLocal(),
    avisos,
  };
}

function hojeLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
