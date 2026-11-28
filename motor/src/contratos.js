// =============================================================================
// CONTRATOS DO MOTOR — fonte única da verdade entre os módulos.
//
// Este arquivo NÃO tem lógica de negócio. Ele define:
//   1. Constantes compartilhadas (idiomas, contêineres, nomes de arquivos, marca).
//   2. Os tipos (JSDoc) do objeto `dados` que o leitor de entrada devolve.
//   3. As assinaturas que cada módulo DEVE exportar (traducao, catalogo,
//      cotacao, dossie), com entradas, saídas e regras.
//
// Regra de ouro: um módulo só conversa com outro através destes tipos.
// Se precisar mudar algo aqui, avise o arquiteto/Diretor (é contrato).
// =============================================================================

/** Marca que assina as saídas (rodapé, capa do dossiê). */
export const MARCA = 'Sem Filtro Export';

/** Idiomas do catálogo, na ordem em que aparecem no seletor. */
export const IDIOMAS = /** @type {const} */ (['en', 'de', 'es']);

/** Modelo Claude usado pela tradução por IA (critério 3 do plano). */
export const MODELO_TRADUCAO = 'claude-opus-5-5';

/**
 * Aviso de limite obrigatório (critério 6 do plano). O catálogo e o dossiê
 * DEVEM exibir este texto (em inglês) de forma visível. O catálogo pode
 * mostrar também as versões DE/ES equivalentes (ver demo, chave `trDisc`).
 */
export const AVISO_LIMITE_EN =
  'This file organises supplier documentation. It is not a certification and does not replace ' +
  'the due diligence statement, which remains the responsibility of the EU operator placing the goods on the market.';

/** Versão em português do mesmo aviso (para resumo do CLI e cópia interna). */
export const AVISO_LIMITE_PT =
  'Organização documental, não certificação. Não substitui a declaração de due diligence, ' +
  'que é responsabilidade do operador (importador) da UE.';

/**
 * Tipos de contêiner suportados e suas premissas.
 * - volumeUtilM3: volume que dá para ocupar na prática (não o volume interno).
 *   40HC = 68 m³ é a premissa da demo (04-catalogo-notas.md).
 * - cargaUtilKg: peso máximo de carga. [HIPÓTESE] valores típicos; o exato
 *   depende do contêiner e do armador — o dev-cotacao pode ajustar com fonte.
 * @type {Readonly<Record<TipoContainer, {nome: string, volumeUtilM3: number, cargaUtilKg: number}>>}
 */
export const CONTAINERS = Object.freeze({
  '20DV': Object.freeze({ nome: "20' Dry", volumeUtilM3: 28, cargaUtilKg: 28000 }), // [HIPÓTESE]
  '40DV': Object.freeze({ nome: "40' Dry", volumeUtilM3: 58, cargaUtilKg: 26500 }), // [HIPÓTESE]
  '40HC': Object.freeze({ nome: "40' High Cube", volumeUtilM3: 68, cargaUtilKg: 26000 }), // 68 m³ = premissa da demo; peso [HIPÓTESE]
});

/** Ordem padrão de exibição dos contêineres. */
export const TIPOS_CONTAINER = /** @type {const} */ (['20DV', '40DV', '40HC']);

/**
 * Nomes FIXOS dos arquivos de saída, relativos à pasta `saida`.
 * Cada módulo grava SOMENTE os seus arquivos (sem colisão entre devs).
 */
export const ARQUIVOS_SAIDA = Object.freeze({
  catalogo: 'catalogo.html', // HTML único com seletor EN/DE/ES e suporte a #lang=xx
  cotacaoHtml: 'cotacao.html',
  cotacaoCsv: 'cotacao.csv',
  cotacaoCsvBr: 'cotacao-br.csv',
  dossieHtml: 'dossie-eudr.html', // ou .md — ver gerarDossie
  dossieMd: 'dossie-eudr.md',
  geojson: 'geo/lotes.geojson', // FeatureCollection com todos os lotes válidos
  geoPasta: 'geo', // GeoJSON por lote opcional: geo/<lote>.geojson
  dossieLacunas: 'dossie-lacunas.csv', // lacunas em PT para a fábrica (; e BOM, Excel PT-BR)
});

// =============================================================================
// TIPOS DE ENTRADA NORMALIZADA — o que `lerPastaFabrica()` devolve
// (implementação: src/entrada/index.js). Todos os números já são `number`
// (vírgula decimal convertida), todas as datas são 'AAAA-MM-DD'.
// =============================================================================

/** @typedef {'en'|'de'|'es'} Idioma */
/** @typedef {'20DV'|'40DV'|'40HC'} TipoContainer */

/**
 * @typedef {Object} Contato
 * @property {string} nome
 * @property {string} cargo
 * @property {string} email
 * @property {string} telefone
 * @property {string|null} whatsapp
 */

/**
 * @typedef {Object} Certificacao
 * @property {string} tipo        Ex.: 'FSC FM', 'FSC COC', 'PEFC'.
 * @property {string} codigo      Ex.: 'FSC-C000000'.
 * @property {string|null} validade 'AAAA-MM-DD' ou null.
 */

/**
 * Dados da fábrica (de `fabrica.json`).
 * @typedef {Object} Fabrica
 * @property {string} nome              Nome curto/fantasia. Ex.: 'Fábrica Exemplo'.
 * @property {string} razaoSocial
 * @property {string} cnpj              Como digitado (com ou sem máscara).
 * @property {string} linha             Nome da linha de produtos. Ex.: 'Linha Serra'.
 * @property {string|null} descricaoLinha Texto de apresentação em PT (vai para tradução).
 * @property {string} endereco
 * @property {string} cidade
 * @property {string} uf                Sigla, 2 letras maiúsculas.
 * @property {string} pais              ISO-3166 alfa-2. Padrão 'BR'.
 * @property {Contato} contato
 * @property {Certificacao[]} certificacoes  Vazio = "a informar pela fábrica".
 * @property {string[]} incoterms       Ex.: ['FOB','CFR','CIF'] (maiúsculas).
 * @property {string[]} portosEmbarque  Ex.: ['Itajaí','São Francisco do Sul'].
 * @property {string[]} portosDestino   Exemplos de destino (pode ser vazio).
 * @property {string} moeda             ISO-4217. Ex.: 'USD'.
 * @property {{min: number, max: number}} leadTimeDias
 * @property {number|null} amostraDias
 * @property {string|null} umidadeMadeira Ex.: '8–12 %'.
 * @property {{containers: number, tipo: TipoContainer, mistoPermitido: boolean}} pedidoMinimo
 * @property {number} anoCatalogo        Ex.: 2027.
 */

/**
 * Uma caixa de exportação. Medidas em cm, na ordem comprimento × largura × altura.
 * @typedef {Object} Caixa
 * @property {number} comprimento
 * @property {number} largura
 * @property {number} altura
 */

/**
 * Produto (uma linha de `produtos.csv`).
 *
 * Embalagem — dois casos (nunca os dois ao mesmo tempo):
 *  - várias peças numa caixa: `caixas.length === 1` e `pecasPorCaixa >= 1`
 *    (ex.: 2 cadeiras numa caixa).
 *  - uma peça em várias caixas: `caixas.length > 1` e `pecasPorCaixa === 1`
 *    (ex.: cama em 2 volumes).
 * O conjunto `caixas` = "jogo" de embalagem, que contém `pecasPorCaixa` peças.
 *
 * @typedef {Object} Produto
 * @property {string} codigo          Único. Ex.: 'SR-T180'.
 * @property {string} nome            Em PT.
 * @property {string} descricao       Em PT.
 * @property {string} categoria       Em PT. Ex.: 'Sala de jantar'.
 * @property {string} madeira         Em PT. Ex.: 'Pinus maciço de reflorestamento'.
 * @property {string} acabamento      Em PT.
 * @property {'mesa'|'cadeira'|'aparador'|'cama'|'criado-mudo'|'banco'|'outro'} icone
 * @property {{largura: number, profundidade: number, altura: number}} dimensoesCm  Medidas do móvel montado.
 * @property {number} pesoLiquidoKg   Por peça.
 * @property {number} pesoBrutoKg     Por peça, embalada (inclui a fração da caixa).
 * @property {'KD'|'montado'} montagem
 * @property {number} pecasPorCaixa   Inteiro >= 1.
 * @property {Caixa[]} caixas         >= 1 caixa.
 * @property {number} moq             Pedido mínimo por item (peças), inteiro >= 1.
 * @property {string} hs              Como digitado. Ex.: '9403.60'. Sempre "a confirmar com despachante".
 * @property {number|null} precoFob   Por peça, na `fabrica.moeda`. null = "sob consulta".
 * @property {number|null} volumeMadeiraM3  Madeira por peça (para o dossiê), opcional.
 * @property {string|null} foto      Caminho da foto RELATIVO à pasta da fábrica, como escrito na
 *   planilha (ex.: 'fotos/SR-T180.jpg'). O leitor não abre o arquivo; o catálogo resolve com
 *   path.resolve(dados.pasta, foto), embute como data URI (PNG/JPG/WEBP/SVG, até 3 MB) e avisa se faltar.
 * @property {number} linhaOrigem     Nº da linha no CSV (para mensagens de erro).
 */

/**
 * Documento citado em lotes/fornecedores. Na planilha: "TIPO: identificador",
 * separados por "|". Ex.: "CAR: SC-123 | NF-e: 4567".
 * @typedef {Object} Documento
 * @property {string} tipo            Ex.: 'CAR', 'NF-e', 'Licença de operação'.
 * @property {string} identificador   Ex.: 'SC-4215802-...'. Pode ser '' se não informado.
 */

/**
 * Fornecedor de madeira (uma linha de `fornecedores.csv`).
 * @typedef {Object} Fornecedor
 * @property {string} id              Único. Referenciado por `Lote.fornecedorId`.
 * @property {string} razaoSocial
 * @property {string} cnpj
 * @property {string} endereco
 * @property {string} municipio
 * @property {string} uf
 * @property {string} email
 * @property {string|null} telefone
 * @property {'plantada'|'nativa'} tipoFloresta
 * @property {Documento[]} documentos
 * @property {number} linhaOrigem
 */

/**
 * Geometria GeoJSON (RFC 7946). Coordenadas SEMPRE em [longitude, latitude].
 * O leitor já converte o "lat, lon" da planilha para esta ordem.
 * @typedef {{type: 'Point', coordinates: [number, number]}
 *         | {type: 'Polygon', coordinates: Array<Array<[number, number]>>}
 *         | {type: 'MultiPolygon', coordinates: Array<Array<Array<[number, number]>>>}} Geometria
 */

/**
 * Geolocalização de um lote, como veio da entrada. O leitor só faz a leitura
 * estrutural (números, JSON). As regras EUDR (ponto ≤ 4 ha, polígono > 4 ha,
 * WGS84, 6 casas, polígono fechado) são de `validarGeometria` (módulo dossie).
 *
 * @typedef {Object} GeoLote
 * @property {'ponto'|'poligono'} tipoDeclarado  O que a fábrica declarou na coluna tipo_geometria.
 * @property {'planilha'|'arquivo'} origem       De onde veio a geometria.
 * @property {Geometria|null} geometria          null se não deu para ler (aí há erro de entrada).
 * @property {number|null} casasDecimaisMin      Menor nº de casas decimais entre TODAS as
 *   coordenadas, contado no TEXTO original (−49.100000 conta 6). null se não houver coordenadas.
 * @property {string|null} arquivo               Caminho ABSOLUTO do GeoJSON, se origem='arquivo'.
 * @property {string|null} arquivoRelativo       Como escrito na planilha (para citar no dossiê).
 */

/**
 * Lote de madeira (uma linha de `lotes.csv`).
 * @typedef {Object} Lote
 * @property {string} lote                Identificador único. Ex.: 'L-2026-01'.
 * @property {string[]} produtos          Códigos de produto (existem em `dados.produtos`).
 * @property {string} especieCientifica   Ex.: 'Pinus taeda'.
 * @property {string} nomeComum           Ex.: 'pinus'.
 * @property {string} fornecedorId        Existe em `dados.fornecedores`.
 * @property {string} imovel              Nome da propriedade rural.
 * @property {string} municipio
 * @property {string} uf
 * @property {string} pais                ISO alfa-2, padrão 'BR'.
 * @property {string|null} car            Nº do CAR do imóvel.
 * @property {string} talhao              Ex.: 'T-03'.
 * @property {number} areaHa              Área do talhão em hectares (> 0).
 * @property {GeoLote} geo
 * @property {string} colheitaInicio      'AAAA-MM-DD'.
 * @property {string} colheitaFim         'AAAA-MM-DD' (>= início).
 * @property {number|null} anoPlantio     Ajuda na prova "livre de desmatamento" (plantio ≤ 2020).
 * @property {number|null} volumeM3
 * @property {string[]} nfe               Nºs de NF-e que ligam o lote à fábrica.
 * @property {Documento[]} documentos
 * @property {string|null} evidenciaLivreDesmatamento  Texto livre (ex.: 'Imagem de satélite 2020 anexa').
 * @property {number} linhaOrigem
 */

/**
 * Objeto `dados` normalizado — o que TODOS os módulos recebem.
 * @typedef {Object} Dados
 * @property {Fabrica} fabrica
 * @property {Produto[]} produtos         Na ordem da planilha.
 * @property {Lote[]} lotes               Na ordem da planilha.
 * @property {Fornecedor[]} fornecedores  Na ordem da planilha.
 * @property {string} pasta               Caminho absoluto da pasta da fábrica.
 * @property {string} slug                Ex.: 'fabrica-exemplo' (usado na pasta de saída).
 * @property {string} dataReferencia      'AAAA-MM-DD' — data de geração (capa do dossiê etc.).
 * @property {string[]} avisos            Avisos não fatais da leitura (em português).
 */

// =============================================================================
// CONTRATOS DOS MÓDULOS
// Todo `avisos` é string[] em português, frase completa, citando o item
// (ex.: "Produto SR-C10: preço FOB vazio — aparece 'on request'.").
// Todo `arquivos` é string[] com caminhos ABSOLUTOS dos arquivos gravados.
// Os geradores criam a pasta `saida` se não existir (fs.mkdir recursive).
// Erro de programação/entrada impossível = lançar Error; problema de dado
// que permite continuar = aviso.
// =============================================================================

/**
 * Item a traduzir. As chaves são estáveis e geradas por `coletarTextos(dados)`
 * (src/textos.js). Formato das chaves:
 *   'fabrica.descricaoLinha'
 *   'produto.<codigo>.nome' | '.descricao' | '.categoria' | '.madeira' | '.acabamento'
 * @typedef {Object} TextoParaTraduzir
 * @property {string} chave
 * @property {string} texto       Original em português.
 * @property {string} [contexto]  Dica curta para o tradutor (ex.: 'nome de produto, móvel').
 */

/**
 * `traducoes[idioma][chave]` = texto traduzido. SEMPRE completo: toda chave de
 * `textos` aparece em todo idioma pedido. Sem tradução disponível → valor é o
 * texto original em PT e a chave entra em `naoTraduzidas[idioma]`.
 * @typedef {Record<Idioma, Record<string, string>>} Traducoes
 */

/**
 * @typedef {Object} ResultadoTraducao
 * @property {Traducoes} traducoes
 * @property {string[]} avisos
 * @property {Record<Idioma, string[]>} naoTraduzidas  Chaves que ficaram em PT (ou só glossário), por idioma.
 */

/**
 * MÓDULO traducao — src/traducao/index.js
 *
 * @callback Traduzir
 * @param {TextoParaTraduzir[]} textos
 * @param {{idiomas: Idioma[], cliente?: AnthropicLike|null, glossario?: Record<string, Partial<Record<Idioma,string>>>}} opcoes
 *   - cliente: instância de `new Anthropic()` (@anthropic-ai/sdk) OU um mock com
 *     a mesma forma. A tradução chama `cliente.beta.messages.create(params)` (API beta,
 *     com fallback server-side de modelo); o mock precisa expor `beta.messages.create`.
 *     null/undefined = modo sem IA (glossário + texto original, com avisos).
 *   - glossario: termos fixos opcionais (chave = termo PT em minúsculas).
 * @returns {Promise<ResultadoTraducao>}  NUNCA rejeita por falha da API: falha
 *   vira aviso + fallback. Só rejeita por argumento inválido.
 */

/**
 * Forma mínima do cliente que a tradução usa (compatível com @anthropic-ai/sdk 1.x):
 * `cliente.beta.messages.create(params) => Promise<BetaMessage>`.
 * @typedef {{beta: {messages: {create: (params: object) => Promise<object>}}}} AnthropicLike
 */

/**
 * Resultado do cálculo de um produto num tipo de contêiner.
 * Regras: sem arredondamento intermediário (use os m³ exatos), arredondar só
 * na exibição. jogos = floor(volumeUtilM3 / m3PorJogo + 1e-9).
 * @typedef {Object} ResultadoContainer
 * @property {TipoContainer} tipo
 * @property {number} volumeUtilM3      De CONTAINERS[tipo].
 * @property {number} cargaUtilKg       De CONTAINERS[tipo].
 * @property {number[]} m3PorCaixa      Um valor por caixa (C×L×A / 1e6).
 * @property {number} m3PorJogo         Soma de m3PorCaixa.
 * @property {number} m3PorPeca         m3PorJogo / pecasPorCaixa.
 * @property {number} jogosPorVolume    floor(volumeUtilM3 / m3PorJogo).
 * @property {number} pecasPorVolume    jogosPorVolume × pecasPorCaixa.
 * @property {number} pecasPorPeso      floor(cargaUtilKg / pesoBrutoKg), arredondado para baixo
 *                                      a múltiplo de pecasPorCaixa (só jogos completos).
 * @property {number} pecas             min(pecasPorVolume, pecasPorPeso).
 * @property {'volume'|'peso'} limitante 'peso' só se pecasPorPeso < pecasPorVolume.
 * @property {number} caixas            (pecas / pecasPorCaixa) × caixas.length.
 * @property {number} volumeUsadoM3     (pecas / pecasPorCaixa) × m3PorJogo.
 * @property {number} pesoBrutoTotalKg  pecas × pesoBrutoKg.
 */

/**
 * MÓDULO cotacao — src/cotacao/index.js
 *
 * @callback CalcularContainer
 * @param {Produto} produto
 * @param {TipoContainer} tipoContainer
 * @returns {ResultadoContainer}  Função PURA e síncrona. Lança Error se o tipo não existir.
 *
 * Referência obrigatória para testes (40HC, 68 m³, demo):
 *   SR-T180 272 · SR-C10 532 · SR-S160 91 · SR-B160 202 · SR-N50 432 · SR-BN140 811
 */

/**
 * Mapa de cargas pré-calculadas que o CLI entrega ao catálogo:
 * `cargas[codigoProduto][tipoContainer]`.
 * @typedef {Record<string, Record<TipoContainer, ResultadoContainer>>} Cargas
 */

/**
 * MÓDULO cotacao — gera a ficha de contêiner/cotação.
 * Grava ARQUIVOS_SAIDA.cotacaoHtml e ARQUIVOS_SAIDA.cotacaoCsv (em inglês,
 * para o comprador). Usa calcularContainer internamente para os 3 tipos.
 *
 * Nome do produto na cotação: `traducoes.en['produto.<codigo>.nome']` quando existe e
 * NÃO está em `naoTraduzidas.en`; senão o nome PT. (Coluna CSV `name`; `name_pt` continua.)
 *
 * @callback GerarCotacao
 * @param {Dados} dados
 * @param {{saida: string, traducoes?: Traducoes, naoTraduzidas?: Record<Idioma, string[]>}} opcoes
 *   saida = pasta absoluta. traducoes/naoTraduzidas = saída de traduzir() (opcionais).
 * @returns {Promise<{arquivos: string[], avisos: string[]}>}
 */

/**
 * MÓDULO catalogo — src/catalogo/index.js
 * Grava ARQUIVOS_SAIDA.catalogo: HTML único, offline, seletor EN/DE/ES,
 * `#lang=de` abre direto no idioma, visual-base = demo/catalogo-demo.html.
 * Textos variáveis vêm de `traducoes`; textos fixos da interface ficam em
 * dicionários do próprio módulo. Itens em `naoTraduzidas` devem ser
 * sinalizados (aviso + marcação discreta no HTML).
 *
 * @callback GerarCatalogo
 * @param {Dados} dados
 * @param {{traducoes: Traducoes, naoTraduzidas?: Record<Idioma, string[]>, cargas: Cargas, saida: string}} opcoes
 * @returns {Promise<{arquivos: string[], avisos: string[]}>}
 */

/**
 * MÓDULO dossie — src/dossie/index.js
 *
 * @callback ValidarGeometria
 * @param {Lote} lote
 * @returns {{ok: boolean, erros: string[], avisos: string[]}}
 *   Função PURA e síncrona. Erros em português citando o lote. Regras:
 *   - areaHa ≤ 4 → aceita Point (ou polígono); areaHa > 4 → exige Polygon/MultiPolygon.
 *   - tipoDeclarado coerente com geometria.type.
 *   - WGS84: −180 ≤ lon ≤ 180, −90 ≤ lat ≤ 90 → senão ERRO.
 *   - Lote com `pais === 'BR'`: TODA posição precisa cair na caixa do Brasil
 *     (lat −34..6, lon −74..−28). Fora dela é ERRO bloqueante (ok=false), não aviso:
 *     se trocar lat↔lon cair dentro do Brasil, a mensagem diz "latitude e longitude
 *     parecem trocadas"; senão, "ponto fora do Brasil". O lote sai do GeoJSON.
 *   - geo.casasDecimaisMin ≥ 6.
 *   - polígono: anel com ≥ 4 posições e primeira posição === última (fechado).
 *   - geometria null → ok=false.
 */

/**
 * MÓDULO dossie — gera o dossiê de origem EUDR em INGLÊS (títulos PT/EN).
 * Grava ARQUIVOS_SAIDA.dossieHtml (ou dossieMd) + ARQUIVOS_SAIDA.geojson.
 * Inclui o AVISO_LIMITE_EN de forma visível. Lotes com geometria inválida
 * ficam fora do GeoJSON e entram em "Gaps & risks" + avisos.
 *
 * @callback GerarDossie
 * @param {Dados} dados
 * @param {{saida: string}} opcoes
 * @returns {Promise<{arquivos: string[], avisos: string[]}>}
 */

