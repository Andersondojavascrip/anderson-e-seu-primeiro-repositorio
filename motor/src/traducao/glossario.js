// Glossário técnico PT → EN/DE/ES do comércio de móveis de madeira.
//
// Uso duplo:
//  1. Base determinística: um texto (ou cada trecho dele, separado por vírgula,
//     travessão ou ponto e vírgula) que esteja no glossário é traduzido sem IA.
//  2. Referência obrigatória para a IA: o glossário vai no system prompt.
//
// Regra: só termos com tradução consagrada no setor. O que não está aqui fica
// "pendente de tradução" (texto PT + aviso). Nada é traduzido por chute.
//
// Chave = termo PT normalizado (minúsculas, apóstrofo reto, espaços simples).
// Valores em caixa "de meio de frase"; quem monta a frase põe a 1ª letra em maiúscula.
// Termos fixos exigidos pelo plano: DE Massivholz, zerlegt, Holzfeuchte,
// Zolltarifnummer, Lieferzeit; ES madera maciza, desmontado, plazo de entrega,
// código arancelario.

/** @typedef {import('../contratos.js').Idioma} Idioma */

/** @type {Readonly<Record<string, Readonly<Record<Idioma, string>>>>} */
export const GLOSSARIO = Object.freeze({
  // --- Madeiras e matéria-prima ---------------------------------------------
  'madeira maciça': { en: 'solid wood', de: 'Massivholz', es: 'madera maciza' },
  'madeira de reflorestamento': { en: 'plantation timber', de: 'Plantagenholz', es: 'madera de plantación' },
  'madeira certificada': { en: 'certified timber', de: 'zertifiziertes Holz', es: 'madera certificada' },
  reflorestamento: { en: 'plantation', de: 'Plantage', es: 'plantación' },
  pinus: { en: 'pine', de: 'Kiefer', es: 'pino' },
  pinho: { en: 'pine', de: 'Kiefer', es: 'pino' },
  'pinus maciço': { en: 'solid pine', de: 'Massivholz Kiefer', es: 'pino macizo' },
  'pinus de reflorestamento': { en: 'plantation pine', de: 'Plantagenkiefer', es: 'pino de plantación' },
  'pinus maciço de reflorestamento': {
    en: 'solid plantation pine',
    de: 'Massivholz Plantagenkiefer',
    es: 'madera maciza de pino de plantación',
  },
  eucalipto: { en: 'eucalyptus', de: 'Eukalyptus', es: 'eucalipto' },
  'eucalipto maciço': { en: 'solid eucalyptus', de: 'Massivholz Eukalyptus', es: 'eucalipto macizo' },
  teca: { en: 'teak', de: 'Teak', es: 'teca' },
  'teca maciça': { en: 'solid teak', de: 'Massivholz Teak', es: 'teca maciza' },
  carvalho: { en: 'oak', de: 'Eiche', es: 'roble' },
  mdf: { en: 'MDF', de: 'MDF', es: 'MDF' },
  mdp: { en: 'particleboard', de: 'Spanplatte', es: 'aglomerado' },
  aglomerado: { en: 'particleboard', de: 'Spanplatte', es: 'aglomerado' },
  compensado: { en: 'plywood', de: 'Sperrholz', es: 'contrachapado' },
  'lâmina de madeira': { en: 'wood veneer', de: 'Holzfurnier', es: 'chapa de madera' },
  'seco em estufa': { en: 'kiln-dried', de: 'technisch getrocknet', es: 'secado en cámara' },
  'umidade da madeira': { en: 'moisture content', de: 'Holzfeuchte', es: 'humedad de la madera' },

  // --- Acabamentos ----------------------------------------------------------
  verniz: { en: 'lacquer', de: 'Lack', es: 'barniz' },
  "verniz à base d'água": { en: 'water-based lacquer', de: 'Wasserlack', es: 'laca al agua' },
  "verniz base d'água": { en: 'water-based lacquer', de: 'Wasserlack', es: 'laca al agua' },
  'verniz pu': { en: 'PU lacquer', de: 'PU-Lack', es: 'barniz de poliuretano' },
  laca: { en: 'lacquer', de: 'Lack', es: 'laca' },
  'óleo-cera duro': { en: 'hard-wax oil', de: 'Hartwachsöl', es: 'aceite-cera duro' },
  'óleo cera duro': { en: 'hard-wax oil', de: 'Hartwachsöl', es: 'aceite-cera duro' },
  óleo: { en: 'oil', de: 'Öl', es: 'aceite' },
  cera: { en: 'wax', de: 'Wachs', es: 'cera' },
  tingido: { en: 'stained', de: 'gebeizt', es: 'teñido' },
  'sem acabamento': { en: 'unfinished', de: 'unbehandelt', es: 'sin acabado' },
  fosco: { en: 'matt', de: 'matt', es: 'mate' },
  acetinado: { en: 'satin', de: 'seidenmatt', es: 'satinado' },
  brilhante: { en: 'gloss', de: 'glänzend', es: 'brillante' },
  natural: { en: 'natural', de: 'natur', es: 'natural' },
  branco: { en: 'white', de: 'weiß', es: 'blanco' },
  preto: { en: 'black', de: 'schwarz', es: 'negro' },
  'natural ou branco': { en: 'natural or white', de: 'natur oder weiß', es: 'natural o blanco' },

  // --- Categorias / ambientes ------------------------------------------------
  'sala de jantar': { en: 'dining room', de: 'Esszimmer', es: 'comedor' },
  'sala de estar': { en: 'living room', de: 'Wohnzimmer', es: 'salón' },
  quarto: { en: 'bedroom', de: 'Schlafzimmer', es: 'dormitorio' },
  'quarto infantil': { en: "children's room", de: 'Kinderzimmer', es: 'dormitorio infantil' },
  cozinha: { en: 'kitchen', de: 'Küche', es: 'cocina' },
  escritório: { en: 'home office', de: 'Arbeitszimmer', es: 'despacho' },
  'área externa': { en: 'outdoor', de: 'Outdoor', es: 'exterior' },
  banheiro: { en: 'bathroom', de: 'Badezimmer', es: 'baño' },

  // --- Tipos de móvel ---------------------------------------------------------
  mesa: { en: 'table', de: 'Tisch', es: 'mesa' },
  'mesa de jantar': { en: 'dining table', de: 'Esstisch', es: 'mesa de comedor' },
  'mesa de centro': { en: 'coffee table', de: 'Couchtisch', es: 'mesa de centro' },
  cadeira: { en: 'chair', de: 'Stuhl', es: 'silla' },
  'cadeira de jantar': { en: 'dining chair', de: 'Esszimmerstuhl', es: 'silla de comedor' },
  aparador: { en: 'sideboard', de: 'Sideboard', es: 'aparador' },
  cama: { en: 'bed', de: 'Bett', es: 'cama' },
  'criado-mudo': { en: 'bedside table', de: 'Nachttisch', es: 'mesita de noche' },
  banco: { en: 'bench', de: 'Sitzbank', es: 'banco' },
  estante: { en: 'bookcase', de: 'Regal', es: 'estantería' },
  cômoda: { en: 'chest of drawers', de: 'Kommode', es: 'cómoda' },
  'guarda-roupa': { en: 'wardrobe', de: 'Kleiderschrank', es: 'armario' },
  escrivaninha: { en: 'desk', de: 'Schreibtisch', es: 'escritorio' },
  rack: { en: 'TV unit', de: 'TV-Lowboard', es: 'mueble de TV' },

  // --- Embalagem e montagem ---------------------------------------------------
  desmontado: { en: 'knock-down (KD)', de: 'zerlegt', es: 'desmontado' },
  kd: { en: 'knock-down (KD)', de: 'zerlegt (KD)', es: 'desmontado (KD)' },
  montado: { en: 'assembled', de: 'montiert', es: 'montado' },
  caixa: { en: 'carton', de: 'Karton', es: 'caja' },
  'caixa de papelão': { en: 'cardboard carton', de: 'Wellpappkarton', es: 'caja de cartón' },
  embalagem: { en: 'packing', de: 'Verpackung', es: 'embalaje' },
  ferragens: { en: 'hardware', de: 'Beschläge', es: 'herrajes' },

  // --- Comércio exterior ------------------------------------------------------
  'código hs': { en: 'HS code', de: 'Zolltarifnummer', es: 'código arancelario' },
  'prazo de entrega': { en: 'lead time', de: 'Lieferzeit', es: 'plazo de entrega' },
  'pedido mínimo': { en: 'minimum order', de: 'Mindestbestellmenge', es: 'pedido mínimo' },
  'peso líquido': { en: 'net weight', de: 'Nettogewicht', es: 'peso neto' },
  'peso bruto': { en: 'gross weight', de: 'Bruttogewicht', es: 'peso bruto' },
  dimensões: { en: 'dimensions', de: 'Maße', es: 'medidas' },
});

/** Normaliza um termo PT para consulta no glossário. */
export function normalizarTermo(s) {
  return String(s)
    .normalize('NFC')
    .replace(/[‘’´`]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/** Trecho que é só número/unidade/medida: fica igual em qualquer idioma. */
function soNumeros(s) {
  const t = String(s).trim();
  return /\d/.test(t) && /^[\d\s.,:/+\-–—%×x*°"]+(?:\s?(?:cm|mm|m³|m3|kg|in|m))?$/i.test(t);
}

/** Separa o texto em trechos e separadores (mantidos no resultado). */
const SEPARADORES = /(\s*[,;]\s*|\s+[–—-]\s+|\s*\([^()]*\)\s*)/;

function maiusculaInicial(s) {
  return s ? s.charAt(0).toLocaleUpperCase() + s.slice(1) : s;
}

/**
 * Traduz um texto só com o glossário. Devolve null se QUALQUER trecho não
 * estiver no glossário (aí o texto inteiro fica pendente: nada de tradução
 * parcial ou por chute).
 * @param {string} texto
 * @param {Idioma} idioma
 * @param {Record<string, Partial<Record<Idioma,string>>>} glossario  já mesclado
 * @returns {string|null}
 */
export function traduzirPorGlossario(texto, idioma, glossario) {
  if (typeof texto !== 'string') return null;
  if (texto.trim() === '') return texto;
  const inteiro = glossario[normalizarTermo(texto)]?.[idioma];
  if (inteiro) return ajustarCaixa(texto, inteiro);

  const partes = texto.split(SEPARADORES);
  let algumTermo = false;
  const saida = [];
  for (let i = 0; i < partes.length; i++) {
    const parte = partes[i];
    if (parte === '' || parte === undefined) continue;
    const ehSeparador = i % 2 === 1;
    if (ehSeparador) {
      const m = parte.match(/^(\s*)\(([^()]*)\)(\s*)$/);
      if (m) {
        const dentro = m[2];
        if (soNumeros(dentro)) {
          saida.push(parte);
        } else {
          const t = glossario[normalizarTermo(dentro)]?.[idioma];
          if (!t) return null;
          algumTermo = true;
          saida.push(`${m[1]}(${t})${m[3]}`);
        }
      } else {
        saida.push(parte);
      }
      continue;
    }
    if (parte.trim() === '' || soNumeros(parte)) {
      saida.push(parte);
      continue;
    }
    const t = glossario[normalizarTermo(parte)]?.[idioma];
    if (!t) return null;
    algumTermo = true;
    saida.push(t);
  }
  if (!algumTermo) return null;
  return ajustarCaixa(texto, saida.join(''));
}

/** Se o original começa com maiúscula, a tradução também começa. */
function ajustarCaixa(original, traduzido) {
  const c = original.trim().charAt(0);
  return c && c === c.toLocaleUpperCase() && c !== c.toLocaleLowerCase() ? maiusculaInicial(traduzido) : traduzido;
}

/**
 * Junta o glossário padrão com termos extras (opcoes.glossario). Os extras
 * vencem. As chaves são normalizadas.
 * @param {Record<string, Partial<Record<Idioma,string>>>} [extra]
 */
export function mesclarGlossario(extra) {
  /** @type {Record<string, Partial<Record<Idioma,string>>>} */
  const g = {};
  for (const [k, v] of Object.entries(GLOSSARIO)) g[normalizarTermo(k)] = { ...v };
  if (extra) {
    for (const [k, v] of Object.entries(extra)) {
      const n = normalizarTermo(k);
      g[n] = { ...(g[n] ?? {}), ...v };
    }
  }
  return g;
}
