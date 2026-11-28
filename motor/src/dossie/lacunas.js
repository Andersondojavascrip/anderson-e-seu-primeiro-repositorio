// Detecção automática de lacunas ("o que falta pedir") a partir do que está
// vazio na planilha. Cada lacuna tem texto em PT (para a fábrica) e em EN
// (para o importador, seção "Gaps & risks" do dossiê).
//
// Severidade:
//   'bloqueia'    — sem isso o importador não consegue declarar o lote (Art. 9(1)).
//   'importante'  — enfraquece a prova de legalidade ou de "livre de desmatamento".
//   'recomendado' — boa prática do checklist do kit (03-modelo-dossie-eudr.md).

/**
 * @typedef {Object} Lacuna
 * @property {'bloqueia'|'importante'|'recomendado'} severidade
 * @property {'lote'|'fornecedor'|'imovel'|'produto'|'fabrica'} elo
 * @property {string} referencia     Ex.: 'L-2026-04', 'FORN-02', 'SR-T180'.
 * @property {string} lacunaPt
 * @property {string} lacunaEn
 * @property {string} acaoPt
 * @property {string} acaoEn
 * @property {'Fornecedor'|'Fábrica'|'Importador'} responsavel
 */

/** Data de corte da EUDR (Art. 2(13) do Reg. 2023/1115). */
export const DATA_CORTE = '2020-12-31';

const temDoc = (docs, re) => (docs ?? []).some((d) => re.test(d.tipo) && String(d.identificador ?? '').trim() !== '');
const RE_CAR = /^\s*CAR\b/i;
const RE_NFE = /NF-?e|nota fiscal/i;
const RE_CORTE = /corte|plantio|supress/i;
const RE_DOF = /\bDOF\b|sinaflor|AUTEX|autoriza[cç][aã]o de explora/i;
const RE_USO = /matr[ií]cula|arrendamento|contrato|escritura|t[ií]tulo/i;
const RE_LICENCA = /licen[cç]a|\bLAO\b|\bLO\b/i;
const RE_SOCIAL = /\bCND|certid[aã]o|trabalho escravo|lista suja/i;
export const RE_A_INFORMAR = /^(a informar|pendente|n[aã]o informado|-|—|\?)/i;

/**
 * @param {import('../contratos.js').Dados} dados
 * @param {Record<string, {ok: boolean, erros: string[], avisos: string[]}>} validacoes  por id de lote
 * @returns {Lacuna[]}
 */
export function detectarLacunas(dados, validacoes) {
  /** @type {Lacuna[]} */ const lac = [];
  const add = (severidade, elo, referencia, lacunaPt, lacunaEn, acaoPt, acaoEn, responsavel = 'Fornecedor') =>
    lac.push({ severidade, elo, referencia, lacunaPt, lacunaEn, acaoPt, acaoEn, responsavel });
  const fornecedorPorId = new Map(dados.fornecedores.map((f) => [f.id, f]));

  // --- Lotes ------------------------------------------------------------------
  for (const l of dados.lotes) {
    const v = validacoes[l.lote];
    const f = fornecedorPorId.get(l.fornecedorId);
    const docs = l.documentos ?? [];

    if (v && !v.ok) {
      add(
        'bloqueia', 'lote', l.lote,
        `Geolocalização inválida: ${v.erros.map(semPrefixo).join(' / ')}`,
        'Geolocation not usable (see the error list sent to the factory); the plot is left out of the GeoJSON file.',
        'Corrigir as coordenadas/arquivo GeoJSON do lote e gerar o dossiê de novo.',
        'Factory to correct the plot geolocation and reissue the dossier.',
        'Fábrica',
      );
    }
    for (const a of v?.avisos ?? []) {
      add(
        'importante', 'lote', l.lote,
        `Geolocalização com ressalva: ${semPrefixo(a)}`,
        'Geolocation flagged for review (precision, area or position check).',
        'Conferir com o fornecedor e corrigir se for o caso.',
        'Supplier to confirm or correct the plot coordinates.',
      );
    }
    if (!l.car && !temDoc(docs, RE_CAR)) {
      add(
        'bloqueia', 'lote', l.lote,
        `Sem nº do CAR do imóvel "${l.imovel}".`,
        'No CAR (Rural Environmental Registry) number for the property of origin.',
        `Pedir a ${f?.razaoSocial ?? l.fornecedorId} o nº do CAR (e o recibo/demonstrativo do SICAR) do imóvel.`,
        'Request the CAR number and SICAR receipt for the property from the supplier.',
      );
    }
    if ((l.nfe ?? []).length === 0 && !temDoc(docs, RE_NFE)) {
      add(
        'bloqueia', 'lote', l.lote,
        'Sem NF-e que ligue o lote do fornecedor à fábrica.',
        'No NF-e (Brazilian electronic invoice) linking this lot to the factory.',
        'Pedir ao fornecedor o(s) nº(s) de NF-e da venda da madeira deste talhão.',
        'Request the invoice number(s) that link this lot to the factory.',
      );
    }
    if (!l.evidenciaLivreDesmatamento) {
      add(
        'bloqueia', 'lote', l.lote,
        `Sem evidência de "livre de desmatamento" (situação do talhão em ${fmtData(DATA_CORTE)}).`,
        'No evidence provided on deforestation-free status at the 31 Dec 2020 cut-off date.',
        'Pedir imagem de satélite datada de 2020 ou antes, histórico do CAR ou mapa do plano de manejo do talhão.',
        'Request dated satellite imagery (2020 or earlier), CAR history or management-plan map for the plot.',
      );
    }
    if (l.anoPlantio == null) {
      add(
        'importante', 'lote', l.lote,
        'Ano de plantio não informado.',
        'Planting year not stated.',
        'Pedir ao fornecedor o ano de plantio do talhão (ajuda a mostrar o uso do solo antes de 31/12/2020).',
        'Request the planting year of the plot.',
      );
    } else if (l.anoPlantio > 2020) {
      add(
        'bloqueia', 'lote', l.lote,
        `Plantio em ${l.anoPlantio}, depois da data de corte: é preciso provar que a área não era floresta em 31/12/2020.`,
        `Planted in ${l.anoPlantio}, after the cut-off date: land use on 31 Dec 2020 must be evidenced.`,
        'Pedir evidência do uso do solo em 31/12/2020 (imagem de satélite, CAR) antes do plantio.',
        'Request evidence of land use on 31 Dec 2020 before planting.',
      );
    }
    if (l.volumeM3 == null) {
      add(
        'importante', 'lote', l.lote,
        'Volume do lote (m³) não informado.',
        'Lot volume (m³) not stated.',
        'Pedir o volume colhido/vendido do talhão.',
        'Request the harvested/sold volume for the plot.',
      );
    }
    if (f?.tipoFloresta === 'nativa') {
      if (!temDoc([...docs, ...(f.documentos ?? [])], RE_DOF)) {
        add(
          'bloqueia', 'lote', l.lote,
          'Madeira nativa sem DOF+ / autorização no Sinaflor informados.',
          'Native timber: no DOF+ / Sinaflor harvesting authorisation stated.',
          'Pedir o DOF+ e a autorização de exploração (Sinaflor/IBAMA) do lote.',
          'Request the DOF+ and the Sinaflor harvesting authorisation for the lot.',
        );
      }
    } else if (!temDoc([...docs, ...(f?.documentos ?? [])], RE_CORTE)) {
      add(
        'importante', 'lote', l.lote,
        'Floresta plantada sem declaração/cadastro de corte ou de plantio informado.',
        'Planted forest: no harvesting/plantation declaration stated.',
        'Pedir a declaração de corte ou o cadastro de plantio (ex.: IMA-SC), quando exigido.',
        'Request the harvesting declaration or plantation registration, where required.',
      );
    }
  }

  // --- Imóveis: direito de uso da terra (uma vez por imóvel) ------------------
  const imoveis = new Map();
  for (const l of dados.lotes) {
    const chave = `${l.fornecedorId}|${l.imovel}`;
    if (!imoveis.has(chave)) imoveis.set(chave, { imovel: l.imovel, lotes: [], docs: [] });
    const im = imoveis.get(chave);
    im.lotes.push(l.lote);
    im.docs.push(...(l.documentos ?? []), ...(fornecedorPorId.get(l.fornecedorId)?.documentos ?? []));
  }
  for (const im of imoveis.values()) {
    if (!temDoc(im.docs, RE_USO)) {
      add(
        'importante', 'imovel', im.imovel,
        `Sem matrícula ou contrato de uso/arrendamento do imóvel (lotes ${im.lotes.join(', ')}).`,
        `No land title or lease contract stated for the property (lots ${im.lotes.join(', ')}).`,
        'Pedir a matrícula do imóvel ou o contrato de arrendamento/parceria.',
        'Request the land registry record or lease contract.',
      );
    }
  }

  // --- Fornecedores -----------------------------------------------------------
  for (const f of dados.fornecedores) {
    const docs = f.documentos ?? [];
    if (!temDoc(docs, RE_LICENCA)) {
      add(
        'importante', 'fornecedor', f.id,
        `${f.razaoSocial}: sem licença ambiental de operação informada.`,
        'No environmental operating licence stated for the supplier.',
        'Pedir a licença ambiental de operação vigente (número e validade).',
        'Request the current environmental operating licence (number and expiry).',
      );
    }
    for (const d of docs) {
      const id = String(d.identificador ?? '').trim();
      if (id === '' || RE_A_INFORMAR.test(id)) {
        add(
          'importante', 'fornecedor', f.id,
          `${f.razaoSocial}: documento "${d.tipo}" citado sem número.`,
          `Document "${d.tipo}" is mentioned without an identifier.`,
          `Pedir o número/código e a validade de "${d.tipo}", ou retirar da lista se não existir.`,
          'Request the identifier and expiry date, or remove the item if it does not exist.',
        );
      }
    }
    if (!temDoc(docs, RE_SOCIAL)) {
      add(
        'recomendado', 'fornecedor', f.id,
        `${f.razaoSocial}: sem CNDs nem consulta à lista do trabalho escravo.`,
        'No tax/labour clearance certificates or forced-labour list check on file.',
        'Pedir CND federal e trabalhista e anexar a consulta à lista do MTE.',
        'Request federal and labour clearance certificates; attach the forced-labour list check.',
      );
    }
  }

  // --- Produtos ---------------------------------------------------------------
  for (const p of dados.produtos) {
    const lotesDoProduto = dados.lotes.filter((l) => l.produtos.includes(p.codigo));
    if (lotesDoProduto.length === 0) {
      add(
        'bloqueia', 'produto', p.codigo,
        `Produto ${p.codigo} sem nenhum lote de madeira ligado.`,
        'No timber lot is linked to this product.',
        'Informar na coluna "produtos" de lotes.csv de quais lotes vem a madeira deste produto.',
        'Factory to link the product to its timber lots.',
        'Fábrica',
      );
    } else if (lotesDoProduto.every((l) => validacoes[l.lote] && !validacoes[l.lote].ok)) {
      add(
        'bloqueia', 'produto', p.codigo,
        `Produto ${p.codigo}: todos os lotes ligados têm geolocalização inválida.`,
        'All lots linked to this product have unusable geolocation.',
        'Corrigir a geolocalização dos lotes deste produto.',
        'Factory to correct the geolocation of the linked lots.',
        'Fábrica',
      );
    }
    if (p.volumeMadeiraM3 == null) {
      add(
        'recomendado', 'produto', p.codigo,
        `Produto ${p.codigo}: volume de madeira por peça (m³) não informado.`,
        'Timber volume per unit (m³) not stated.',
        'Preencher volume_madeira_m3 em produtos.csv.',
        'Factory to state the timber volume per unit.',
        'Fábrica',
      );
    }
  }

  // --- Fábrica ----------------------------------------------------------------
  add(
    'importante', 'fabrica', dados.fabrica.nome,
    'Códigos HS/NCM são indicativos e ainda não foram confirmados pelo despachante.',
    'HS codes are indicative and still to be confirmed by the customs broker.',
    'Confirmar NCM (8) / HS (6) / NC (8) de cada produto com o despachante e registrar quem confirmou e quando.',
    'Factory to confirm each code with its customs broker and record who confirmed it and when.',
    'Fábrica',
  );

  const ordem = { bloqueia: 0, importante: 1, recomendado: 2 };
  return lac
    .map((x, i) => ({ x, i }))
    .sort((a, b) => ordem[a.x.severidade] - ordem[b.x.severidade] || a.i - b.i)
    .map(({ x }) => x);
}

/** Tira o "Lote X (lotes.csv, linha N): " do começo das mensagens de validação. */
function semPrefixo(m) {
  return m.replace(/^Lote .*?\): /, '');
}

/** 'AAAA-MM-DD' → 'dd/mm/aaaa'. */
export function fmtData(iso) {
  const [a, m, d] = String(iso).split('-');
  return d ? `${d}/${m}/${a}` : iso;
}
