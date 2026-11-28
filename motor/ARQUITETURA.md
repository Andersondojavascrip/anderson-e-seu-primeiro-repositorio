# Motor de entrega v0.1: arquitetura e contratos

> **Para quem é:** os 3 devs (catálogo + tradução, cotação, dossiê) que trabalham em paralelo.
> **Regra:** este arquivo e `src/contratos.js` bastam para cada um implementar o seu módulo sem precisar conversar com os outros.
> Mudar um contrato (tipos, nomes de arquivo, assinaturas) é decisão do arquiteto/Diretor. Se você precisar, registre em "Dúvidas abertas" da sua entrega.

## 1. Visão geral

CLI Node.js 22 (ESM, JS puro, sem build). O fluxo parte da pasta de uma fábrica (o Excel salva os CSVs) e gera 3 entregáveis da marca **Sem Filtro Export**:

```
pasta da fábrica ──► [entrada] lerPastaFabrica() ──► dados (normalizado, validado)
                                │
             coletarTextos(dados) ─► [traducao] traduzir() ─► traducoes EN/DE/ES
                                │
          [cotacao] calcularContainer() × produto × 20DV/40DV/40HC ─► cargas
                                │
  [catalogo] gerarCatalogo(dados, {traducoes, naoTraduzidas, cargas, saida}) ─► catalogo.html
  [cotacao]  gerarCotacao(dados, {saida, traducoes, naoTraduzidas}) ─► cotacao.html + cotacao.csv + cotacao-br.csv
  [dossie]   gerarDossie(dados, {saida})   ─► dossie-eudr.html|.md + geo/lotes.geojson + dossie-lacunas.csv
                                │
                      resumo em português (arquivos, avisos, o que revisar)
```

O CLI (`cli.js`) só orquestra. Quando uma etapa falha, ela é registrada e as etapas independentes seguem. O catálogo depende da tradução e do cálculo de contêiner. A cotação e o dossiê dependem só de `dados`. No resumo, o CLI junta os avisos sem repetir (`consolidarAvisos` em `cli.js`): a pendência de tradução aparece uma vez (o aviso do módulo tradução, com o motivo "IA desligada" na frente), e os avisos "sem CAR/sem NF-e" do leitor somem quando o dossiê foi gerado e já cita o lote. O código de saída é 0 se tudo foi gerado, 1 se alguma etapa falhou ou se a planilha tem erro, e 2 se o uso estiver errado.

```bash
cd motor
npm install
npm test
node cli.js gerar exemplos/fabrica-exemplo            # saída: motor/saida/fabrica-exemplo/
node cli.js gerar <pasta> --saida /tmp/x --sem-ia
```

A IA entra só quando `ANTHROPIC_API_KEY` está definida e não há `--sem-ia`. Nesse caso o CLI cria `new Anthropic()` (do `@anthropic-ai/sdk`) e passa a instância como `cliente`. Sem a chave, `cliente = null` e a tradução cai no fallback.

## 2. Estrutura de pastas

```
motor/
├── cli.js                      orquestrador (exporta executar(argv, io) para testes)
├── package.json                ESM; scripts: test = node --test, gerar = node cli.js gerar
├── ARQUITETURA.md              este arquivo
├── src/
│   ├── contratos.js            constantes + typedefs JSDoc + assinaturas (FONTE DA VERDADE)
│   ├── textos.js               coletarTextos(dados): textos PT → chaves de tradução
│   ├── entrada/                [arquiteto] leitor da pasta da fábrica
│   │   ├── index.js            lerPastaFabrica(), ErroEntrada, slugificar(), specs de colunas
│   │   ├── csv.js              lerCsv() próprio (; ou ,, aspas, BOM, comentários #)
│   │   ├── conversores.js      número BR, data, lista "|", caixas "CxLxA", documentos
│   │   ├── geo.js              coordenadas da planilha / arquivo GeoJSON (leitura estrutural)
│   │   └── fabrica.js          validação do fabrica.json (zod)
│   ├── traducao/index.js       [dev-catalogo] traduzir()
│   ├── catalogo/index.js       [dev-catalogo] gerarCatalogo()
│   ├── cotacao/index.js        [dev-cotacao]  calcularContainer(), gerarCotacao()
│   └── dossie/index.js         [dev-dossie]   validarGeometria(), gerarDossie()
├── test/
│   ├── entrada.test.js         [arquiteto] 30 testes do leitor
│   └── <modulo>.test.js        cada dev cria o seu (traducao, catalogo, cotacao, dossie)
├── exemplos/fabrica-exemplo/   "Fábrica Exemplo / Linha Serra" (fictícia; 6 produtos da demo)
├── modelos/                    planilha-modelo vazia para enviar à fábrica
└── saida/                      gerado (no .gitignore)
```

Cada dev pode criar mais arquivos **dentro da própria pasta** (ex.: `src/catalogo/template.js`, `src/traducao/glossario.js`), mas o ponto de entrada é sempre o `index.js` com as exportações abaixo.

## 3. Formato de entrada (pasta da fábrica)

```
<pasta>/fabrica.json
<pasta>/produtos.csv
<pasta>/lotes.csv
<pasta>/fornecedores.csv
<pasta>/geo/*.geojson     (opcional, referenciado em lotes.csv)
```

### Regras gerais dos CSV
- O separador `;` (padrão do Excel PT-BR) ou `,` é detectado pelo cabeçalho. O leitor aceita campos com aspas (`""` escapa aspas, quebra de linha dentro de aspas), UTF-8 com ou sem BOM, e `\r\n`, `\n` ou `\r`.
- Os nomes de coluna são normalizados: sem acento, minúsculos, espaço vira `_` (`Peso líquido (kg)` vira `peso_liquido_kg`). Coluna desconhecida gera aviso e é ignorada. Coluna obrigatória ausente é erro.
- Linha vazia é ignorada. Linha cuja **1ª célula começa com `#`** é comentário (usado na planilha-modelo).
- Codificação: UTF-8 (com ou sem BOM). Se os bytes não forem UTF-8 válido ("CSV" comum do Excel PT-BR = ANSI/Windows-1252), o leitor decodifica como Windows-1252 e emite um aviso pedindo "CSV UTF-8" da próxima vez. Vale para os CSV, o `fabrica.json` e os GeoJSON.
- Caminhos na planilha (`foto`, `arquivo_geojson`) são relativos e precisam ficar **dentro** da pasta da fábrica: caminho absoluto ou com `..` saindo da pasta é erro.
- Um lote que cita um produto/fornecedor cuja linha já foi rejeitada não gera um 2º erro ("não existe"): a mensagem fica só na linha de origem.
- Os números aceitam formato BR ou internacional: `3,2`, `1.234,5`, `8.5`, `US$ 120`. Com só um ponto, ele é sempre decimal (`1.234` = 1,234).
- Listas são separadas por `|`: `SR-T180 | SR-BN140`.
- Documentos seguem o formato `TIPO: identificador`, separados por `|`: `CAR: SC-123 | NF-e: 4567 | Licença`.
- Datas: `dd/mm/aaaa`, `aaaa-mm-dd` ou `mm/aaaa`. Em `colheita_fim`, `mm/aaaa` vira o último dia do mês; nos demais campos, o dia 1.
- Os erros são juntados (todos de uma vez) e saem em português, no formato `arquivo, linha N, coluna X: mensagem`. A linha é a linha física do arquivo (1 = cabeçalho).

### `fabrica.json` (validado com zod em `src/entrada/fabrica.js`)
| Campo | Tipo | Obrig. | Exemplo |
|---|---|---|---|
| nome | texto | sim | "Fábrica Exemplo" (gera o slug da pasta de saída) |
| razaoSocial, cnpj (14 dígitos), endereco, cidade | texto | sim | |
| uf | 2 letras | sim | "SC" |
| pais | ISO-2 | não (BR) | "BR" |
| linha | texto | sim | "Linha Serra" |
| descricaoLinha | texto PT | não | vai para a tradução (`fabrica.descricaoLinha`) |
| contato.{nome,cargo,email,telefone} / contato.whatsapp | texto | sim / não | |
| certificacoes[] {tipo, codigo, validade AAAA-MM-DD?} | lista | não ([]) | vazio = "a informar pela fábrica" |
| incoterms | lista (maiúsc.) | sim, ≥1 | ["FOB","CFR","CIF"] |
| portosEmbarque | lista | sim, ≥1 | ["Itajaí","São Francisco do Sul"] |
| portosDestino | lista | não ([]) | ["Rotterdam", ...] |
| moeda | ISO-4217 | não (USD) | "USD" |
| leadTimeDias {min,max} | inteiros | sim | {60, 75} |
| amostraDias | inteiro | não | 30 |
| umidadeMadeira | texto | não | "8–12 %" |
| pedidoMinimo {containers, tipo 20DV/40DV/40HC, mistoPermitido} | objeto | não ({1,40HC,true}) | |
| anoCatalogo | inteiro | sim | 2027 |

### `produtos.csv`: 1 linha por produto
| Coluna | Obrig. | Formato | Vira em `Produto` |
|---|---|---|---|
| codigo | sim | texto único | codigo |
| nome_pt, descricao_pt, categoria, madeira, acabamento | sim | texto PT | nome, descricao, categoria, madeira, acabamento |
| largura_cm, profundidade_cm, altura_cm | sim | nº > 0 | dimensoesCm |
| peso_liquido_kg, peso_bruto_kg | sim | nº > 0, bruto ≥ líquido | pesoLiquidoKg, pesoBrutoKg (**por peça**) |
| montagem | sim | `KD`/`desmontado` ou `montado` | montagem: 'KD' ou 'montado' |
| pecas_por_caixa | sim | inteiro ≥ 1 | pecasPorCaixa |
| caixas_cm | sim | `CxLxA`, várias com `\|` | caixas[] {comprimento, largura, altura} |
| moq | sim | inteiro ≥ 1 | moq |
| hs | sim | texto | hs |
| preco_fob | não | nº > 0 | precoFob (null = "sob consulta", gera aviso) |
| volume_madeira_m3 | não | nº > 0 | volumeMadeiraM3 |
| icone | não (outro) | mesa, cadeira, aparador, cama, criado-mudo, banco, outro | icone |
| foto | não | caminho relativo à pasta da fábrica (ex.: `fotos/SR-T180.jpg`) | foto (texto como escrito; o catálogo resolve, embute como data URI e avisa se faltar) |

**Embalagem: dois casos.** Se várias peças vão numa caixa, a linha tem 1 caixa e `pecas_por_caixa ≥ 1` (cadeira: `2`, `98x50x52`). Se uma peça vai em várias caixas, a linha tem `pecas_por_caixa = 1` e várias caixas (cama: `176x12x106 | 208x30x18`). Misturar os dois casos é erro. O conjunto de caixas é um **"jogo"** e contém `pecasPorCaixa` peças.

### `fornecedores.csv`: 1 linha por fornecedor de madeira
| Coluna | Obrig. | Formato | Vira em `Fornecedor` |
|---|---|---|---|
| id | sim | texto único | id |
| razao_social, endereco, municipio | sim | texto | razaoSocial, endereco, municipio |
| cnpj | sim | 14 dígitos (o dígito verificador não é checado) | cnpj |
| uf | sim | 2 letras | uf |
| email | sim | e-mail | email |
| telefone | não | texto | telefone |
| tipo_floresta | sim | `plantada`/`reflorestamento`/`nativa` | tipoFloresta |
| documentos | não | `TIPO: id \| ...` | documentos[] |

### `lotes.csv`: 1 linha por talhão/lote
| Coluna | Obrig. | Formato | Vira em `Lote` |
|---|---|---|---|
| lote | sim | texto único | lote |
| produtos | sim | códigos com `\|` (devem existir) | produtos[] |
| especie_cientifica, nome_comum | sim | texto | especieCientifica, nomeComum |
| fornecedor_id | sim | deve existir em fornecedores.csv | fornecedorId |
| imovel, municipio, talhao | sim | texto | imovel, municipio, talhao |
| uf / pais | sim / não (BR) | 2 letras | uf / pais |
| car | não (gera aviso) | texto | car |
| area_ha | sim | nº > 0 | areaHa |
| tipo_geometria | sim | `ponto` ou `poligono` | geo.tipoDeclarado |
| coordenadas | **um dos dois** | `lat, lon` com **ponto decimal**, vértices com `\|` | geo.geometria (origem 'planilha') |
| arquivo_geojson | **um dos dois** | caminho relativo à pasta, 1 geometria | geo.geometria (origem 'arquivo') |
| colheita_inicio, colheita_fim | sim | data; fim ≥ início | colheitaInicio, colheitaFim (AAAA-MM-DD) |
| ano_plantio | não | 1900–2100 | anoPlantio |
| volume_m3 | não | nº > 0 | volumeM3 |
| nfe | não (gera aviso) | lista `\|` | nfe[] |
| documentos | não | `TIPO: id \| ...` | documentos[] |
| evidencia_livre_desmatamento | não | texto | evidenciaLivreDesmatamento |

**Geolocalização: a divisão de responsabilidades é proposital.**
- O **leitor** (`src/entrada/geo.js`) faz só a leitura estrutural. Ele converte `lat, lon` da planilha para a ordem GeoJSON `[lon, lat]` e monta `Point` (exige 1 coordenada) ou `Polygon` com 1 anel (exige ≥ 3 vértices). Também lê o GeoJSON (Geometry, Feature ou FeatureCollection com 1 Feature, nos tipos Point, Polygon ou MultiPolygon) e conta as **casas decimais no texto original** (`geo.casasDecimaisMin`, então `-49.100000` conta 6).
- O leitor **não fecha** polígonos, **não arredonda** e **não confere** faixa WGS84 nem a regra dos 4 ha. Tudo isso é de `validarGeometria` (dev-dossie). Assim o erro "polígono não fechado" chega ao usuário.

## 4. Objeto `dados` (o que todos recebem)

Os tipos exatos estão em `src/contratos.js` (`Dados`, `Fabrica`, `Produto`, `Caixa`, `Lote`, `GeoLote`, `Geometria`, `Fornecedor`, `Documento`). Resumo:

```js
dados = {
  fabrica: Fabrica,          // tudo do fabrica.json, com nulls explícitos nos opcionais
  produtos: Produto[],       // ordem da planilha
  lotes: Lote[],             // ordem da planilha; produtos/fornecedor já conferidos
  fornecedores: Fornecedor[],
  pasta: '/abs/da/fabrica',
  slug: 'fabrica-exemplo',
  dataReferencia: '2026-11-28',
  avisos: string[],          // avisos da leitura (o CLI soma com os dos módulos)
}
```

Garantias quando `lerPastaFabrica` retorna sem erro: todos os campos obrigatórios estão preenchidos e tipados; opcional vazio vira `null` (listas viram `[]`); todo `lote.produtos[i]` existe em `produtos`; todo `lote.fornecedorId` existe em `fornecedores`; `geo.geometria` nunca é null; os códigos e ids são únicos. Ninguém altera `dados`, que é tratado como **somente leitura**.

Para fixture de teste, use `lerPastaFabrica('exemplos/fabrica-exemplo', {hoje: '2026-11-28'})` ou monte um objeto à mão seguindo os typedefs.

## 5. Contratos dos módulos

Convenções para todos os módulos:
- `avisos` é `string[]` em português, com frase completa e citando o item (`"Lote L-2026-04: sem CAR — listado em Gaps & risks."`).
- `arquivos` são caminhos **absolutos** dos arquivos gravados. O gerador cria `saida` (e subpastas) com `mkdir({recursive:true})`.
- Os nomes de arquivo vêm de `ARQUIVOS_SAIDA` (em `contratos.js`) e cada módulo grava só os seus.
- Problema de dado que permite continuar vira aviso. Argumento inválido ou bug vira `throw new Error(...)`.
- Os geradores são `async`. `calcularContainer` e `validarGeometria` são **puras e síncronas**.

### 5.1 traducao (dev-catalogo): `src/traducao/index.js`
```js
export async function traduzir(textos, { idiomas, cliente, glossario }) // → { traducoes, avisos, naoTraduzidas }
```
- `textos`: `{chave, texto, contexto?}[]`, gerado por `coletarTextos(dados)` (`src/textos.js`). As chaves são `fabrica.descricaoLinha` e `produto.<codigo>.{nome|descricao|categoria|madeira|acabamento}`.
- `idiomas`: subconjunto de `['en','de','es']`.
- `cliente`: instância de `new Anthropic()` ou um **mock** com `beta.messages.create(params) → Promise<BetaMessage>`. A tradução usa a API beta (`cliente.beta.messages.create`) com fallback de modelo do lado do servidor. Com `null` ou ausente, o módulo opera sem IA.
- O retorno `traducoes[idioma][chave]` é **sempre completo**. Sem tradução, o valor fica igual ao texto PT original e a chave entra em `naoTraduzidas[idioma]`, com um aviso claro.
- **Nunca rejeita** por falha da API (rede, `stop_reason: "refusal"`, JSON inválido): a falha vira aviso e o módulo cai no fallback. Só rejeita por argumento inválido.
- Requisitos do plano: modelo `MODELO_TRADUCAO` (`claude-opus-5-5`), saída estruturada validada com zod, tratamento de `refusal` e erros tipados do SDK (`Anthropic.APIError` e subclasses), sem inventar API do SDK. Glossário de termos fixos (DE: Massivholz, zerlegt, Holzfeuchte, Zolltarifnummer, Lieferzeit; ES: madera maciza, desmontado, plazo de entrega, código arancelario).

### 5.2 catalogo (dev-catalogo): `src/catalogo/index.js`
```js
export async function gerarCatalogo(dados, { traducoes, naoTraduzidas, cargas, saida }) // → { arquivos, avisos }
```
- Grava `saida/catalogo.html`: um HTML **único e offline**, com seletor EN/DE/ES e `#lang=de` abrindo direto no idioma. O visual-base é `missoes/2026-11-28-kit-europa-ready/demo/catalogo-demo.html` (cards, tabela de contêiner 40' HC, seção Traceability & EUDR, condições, contato, tema claro/escuro, 390 px sem scroll horizontal).
- Os textos variáveis vêm de `traducoes[idioma][chave]`. Os textos fixos da interface ficam em dicionários do próprio módulo (como `T.en/de/es` da demo). Ao interpolar, escape HTML.
- `cargas[codigo]['40HC']` (tipo `ResultadoContainer`) alimenta a coluna "Units / 40' HC". O catálogo **não** importa o módulo cotacao: recebe as cargas prontas.
- O catálogo exibe o `AVISO_LIMITE_EN` (e o equivalente DE/ES) e a marca `MARCA` no rodapé. Mostra o HS como indicativo ("confirmar com despachante") e o preço como "on request" quando `precoFob` é null. Certificação vazia aparece como "to be stated by the factory".
- Os itens em `naoTraduzidas` ganham marcação discreta no HTML (ex.: `data-pendente`) e um aviso.

### 5.3 cotacao (dev-cotacao): `src/cotacao/index.js`
```js
export function calcularContainer(produto, tipoContainer) // → ResultadoContainer (puro, síncrono)
export async function gerarCotacao(dados, { saida, traducoes?, naoTraduzidas? }) // → { arquivos, avisos }
```
- As premissas ficam em `CONTAINERS` (`contratos.js`): 40HC = 68 m³ úteis (premissa da demo). Os pesos máximos são [HIPÓTESE]. Se o dev mudar um valor, precisa citar a fonte e avisar.
- O algoritmo exigido usa os campos de `ResultadoContainer`, sem arredondar nada no meio:
  - `m3PorCaixa[i] = C×L×A/1e6`
  - `m3PorJogo = Σ m3PorCaixa`
  - `m3PorPeca = m3PorJogo / pecasPorCaixa`
  - `jogosPorVolume = floor(volumeUtilM3 / m3PorJogo + 1e-9)`
  - `pecasPorVolume = jogosPorVolume × pecasPorCaixa`
  - `pecasPorPeso = floor(floor(cargaUtilKg / pesoBrutoKg) / pecasPorCaixa) × pecasPorCaixa`
  - `pecas = min(pecasPorVolume, pecasPorPeso)`
  - `limitante = 'peso'` só se `pecasPorPeso < pecasPorVolume`
  - `caixas = (pecas / pecasPorCaixa) × caixas.length`
  - `volumeUsadoM3 = (pecas / pecasPorCaixa) × m3PorJogo`
  - `pesoBrutoTotalKg = pecas × pesoBrutoKg`
- **Valores de referência obrigatórios nos testes** (40HC, 68 m³, dados de `exemplos/fabrica-exemplo`):

  | Código | m³/jogo | peças/40HC | peso bruto total |
  |---|---|---|---|
  | SR-T180 | 0,249984 | 272 | 11.968 kg |
  | SR-C10 | 0,2548 (2 peças) | 532 | 4.522 kg |
  | SR-S160 | 0,745008 | 91 | 6.370 kg |
  | SR-B160 | 0,336192 (2 caixas) | 202 | 13.332 kg |
  | SR-N50 | 0,157136 | 432 | 7.344 kg |
  | SR-BN140 | 0,083804 | 811 | 11.759,5 kg |

- **Nome do produto para o comprador:** o CLI passa `traducoes` e `naoTraduzidas` da etapa de tradução. A cotação usa `traducoes.en['produto.<codigo>.nome']` quando a chave existe e não está em `naoTraduzidas.en`; senão, o nome PT. No HTML esse nome aparece na tabela; no CSV vai na coluna `name` (a coluna `name_pt` continua). Sem as opções, sai tudo em PT.
- `gerarCotacao` grava `saida/cotacao.html`, `saida/cotacao.csv` (comprador internacional) e `saida/cotacao-br.csv` (mesmas colunas, para o fundador/fábrica abrirem no Excel PT-BR: separador `;`, vírgula decimal, UTF-8 com BOM). O HTML e o `cotacao.csv` são em inglês, voltados ao comprador. O CSV segue o RFC 4180: separador `,`, ponto decimal, UTF-8 com BOM, 1 linha por produto × tipo de contêiner. As colunas mínimas são: `code,name_pt,container,units,cartons,cbm_per_unit,cbm_used,gross_kg_total,limited_by,moq,hs_indicative,fob_price,currency`. A ficha mostra os Incoterms e portos de `fabrica`, o preço "on request" quando null e a nota "theoretical figures; final quantities depend on the stuffing plan".

### 5.4 dossie (dev-dossie): `src/dossie/index.js`
```js
export function validarGeometria(lote)              // → { ok, erros, avisos } (puro, síncrono)
export async function gerarDossie(dados, { saida }) // → { arquivos, avisos }
```
- Regras de `validarGeometria`, com erros em português que citam o lote e a linha (`lote.linhaOrigem`):
  - `areaHa ≤ 4` aceita Point ou polígono. `areaHa > 4` **exige** Polygon ou MultiPolygon.
  - `geo.tipoDeclarado` precisa ser coerente com `geometria.type` (ponto ↔ Point; poligono ↔ Polygon/MultiPolygon).
  - Faixa WGS84: lon entre −180 e 180, lat entre −90 e 90 (fora = erro).
  - Lote com `pais = BR`: toda posição precisa cair na caixa do Brasil (lat −34..6, lon −74..−28). Fora dela é **erro bloqueante** (`ok=false`, o lote sai do GeoJSON), não aviso. Se trocar lat↔lon cair no Brasil, a mensagem diz "latitude e longitude parecem trocadas"; senão, "ponto fora do Brasil".
  - Exige `geo.casasDecimaisMin ≥ 6`.
  - Cada anel precisa ter ≥ 4 posições e ser **fechado** (1ª === última). A mensagem explica: "repita o primeiro ponto no final".
  - A comparação da área calculada com `areaHa` vale como **aviso** se for implementada.
- `gerarDossie` grava `saida/dossie-eudr.html` (ou `.md`), `saida/geo/lotes.geojson` (FeatureCollection só com os lotes válidos) e `saida/dossie-lacunas.csv` (`ARQUIVOS_SAIDA.dossieLacunas`, em PT para a fábrica, `;` e BOM). Pode gravar também `geo/<lote>.geojson`. As properties seguem o modelo do arquivo 03: `ProducerName`, `ProducerCountry`, `ProductionPlace`, `Area`.
- O dossiê sai em inglês, com títulos bilíngues PT/EN e as seções do `missoes/2026-11-28-kit-europa-ready/03-modelo-dossie-eudr.md` (capa, ficha do produto, mapa da cadeia, tabela de lotes, evidência livre de desmatamento, legalidade, lacunas, versões). Ele mostra o `AVISO_LIMITE_EN` e a cláusula de limite de forma visível, sem dizer "certifica" ou "compliant". Lotes inválidos e lacunas (sem CAR, sem NF-e, sem evidência) vão para "Gaps & risks" e também viram avisos.
- O módulo usa `fornecedores` por `lote.fornecedorId` e liga produto → lotes por `lote.produtos`.

## 6. Regras para os devs

1. **ESM** (`import`/`export`), Node 22, JS puro com JSDoc. Sem TypeScript, sem build e sem frameworks.
2. **Sem dependências novas** além de `@anthropic-ai/sdk` e `zod`. Use os módulos `node:` (fs, path, util, test). Se precisar de outra dependência, justifique na entrega.
3. **Testes** ficam em `motor/test/<modulo>.test.js` (`traducao`, `catalogo`, `cotacao`, `dossie`), com `node:test` + `node:assert/strict`, e rodam com `npm test`, a partir de `motor/`.
4. **Nada de chamar a API real nem a rede nos testes.** A tradução é testada com um cliente mock (`{beta:{messages:{create: async () => ({...})}}}`), cobrindo sucesso, `refusal`, JSON inválido e erro do SDK.
5. Arquivos de teste gravam em `mkdtempSync(os.tmpdir())`, nunca em `motor/saida/`.
6. Cada dev mexe só na própria pasta `src/<modulo>/` e no próprio teste. `contratos.js`, `entrada/`, `textos.js` e `cli.js` são do arquiteto: proponha a mudança em vez de editar.
7. HTML gerado: arquivo único, abre offline (fonte web com fallback do sistema), escape de todo dado interpolado, legível no celular (390 px).
8. Não use dados de empresa real. O exemplo é fictício (CNPJs com dígitos repetidos, domínios `.invalid`, CAR `SC-FICTICIO-…`).
9. Comentários em português onde ajudam. As mensagens ao usuário saem em português; as saídas para o comprador, em inglês (o catálogo também em DE/ES).

## 7. Estado atual (v0.1, integração)

- Os 4 módulos estão implementados e `npm test` passa 119 de 119.
- `node cli.js gerar exemplos/fabrica-exemplo --sem-ia` gera 12 arquivos em `saida/fabrica-exemplo/` e sai com código 0.
- Ajustes de integração: coluna `foto` em produtos.csv; nome EN na cotação (`traducoes`/`naoTraduzidas` opcionais em `gerarCotacao`); `ARQUIVOS_SAIDA.dossieLacunas`; cliente de tradução via `cliente.beta.messages.create`; avisos sem repetição no resumo do CLI.
