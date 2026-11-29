# Comprador Assistente v0.1: arquitetura e contratos

> **Para quem é:** os 3 devs da onda 2 (dev-conferencia: `nfe` + `conferencia`; dev-cobranca: `cobranca`; dev-painel: `painel`), que trabalham em paralelo.
> **Regra:** este arquivo e `src/contratos.js` bastam para cada um implementar o seu módulo sem precisar conversar com os outros. Os tipos exatos estão em JSDoc em `src/contratos.js`. Este arquivo traz os **algoritmos** e as **decisões**.
> Mudar um contrato (tipos, enums, nomes de arquivo, assinaturas) é decisão do arquiteto ou do Diretor. Se precisar mudar, registre em "Dúvidas abertas" da sua entrega.

**Público do produto:** qualquer PME com setor de compras que recebe NF-e de fornecedores (indústria, construtora, oficina, distribuidora). Textos de interface, mensagens e README ficam **genéricos**, sem jargão de nenhum setor. O exemplo (`exemplos/fabrica-exemplo`) é uma fábrica de móveis só para ter dados concretos. No código, "fábrica" (`fabrica.json`, `lerPastaFabrica`) quer dizer "empresa compradora". O nome ficou por paralelismo com o `motor/`.

## 1. Visão geral

CLI Node.js 22 (ESM, JS puro, sem build).

```
pasta da empresa ──► [entrada] lerPastaFabrica(pasta) ──► dados            (PRONTO)
                                    │
              [nfe] lerPastaNfe(dados.pastaXml) ──► {notas, erros, avisos}  (dev-conferencia)
                                    │
     [conferencia] conferir(dados, notas, {hoje}) ──► conferencia           (dev-conferencia)
                                    │
 [cobranca] classificarPedidos(dados, conferencia, {hoje}) ──► classificacao (dev-cobranca)
            gerarMensagens(dados, classificacao) ──► {mensagens}
                                    │
 [painel] gerarSaidas(dados, conferencia, {pedidos, mensagens}, {saida, hoje})  (dev-painel)
          ──► painel.html, divergencias.csv, cobrancas.csv, mensagens.md
                                    │
                      resumo em português no terminal (cli.js)
```

`cli.js` só orquestra. As etapas são **em cadeia**: se uma falha, as seguintes são puladas com o motivo e o código de saída é 1. Códigos: 0 = tudo gerado; 1 = planilha com erro ou etapa falhou; 2 = uso errado (comando, opção, `--hoje` inválido).

```
node cli.js rodar <pastaEmpresa> [--saida <pasta>] [--hoje AAAA-MM-DD]
npm run rodar -- exemplos/fabrica-exemplo --hoje 2026-11-29
```

Padrões: `--saida` = `comprador/saida/<dados.slug>/` (o CLI cria a pasta antes do painel); `--hoje` = data local do computador.

**Todas as funções dos módulos são SÍNCRONAS e PURAS** (sem disco, sem relógio, sem rede), exceto `lerPastaNfe`, que lê disco, e `gerarSaidas` (async), que grava. A data "hoje" chega sempre por parâmetro. **Nunca** use `new Date()` para decidir prazo.

## 2. Estrutura de pastas

```
comprador/
  cli.js                    orquestração + resumo (PRONTO)
  package.json              ESM, "test": "node --test", "rodar": "node cli.js rodar"
  src/
    contratos.js            enums, constantes, tipos JSDoc, assinaturas (PRONTO)
    comum/                  utilitários compartilhados (PRONTO; use, não duplique)
      csv.js                leitor CSV (copiado do motor)
      texto.js              UTF-8 com fallback Windows-1252 + aviso (copiado do motor)
      csv-seguro.js         neutralizarFormula, campoCsv, formatarNumeroCsv, montarCsv
      html.js               escaparHtml
      conversores.js        numero, positivo, naoNegativo, inteiroPositivo, data, enumerado, ErroCampo
      normalizar.js         CNPJ, chave NF-e, nº de pedido/NF, código, texto, unidade, celular
      datas.js              hojeLocal, dataIsoValida, diasEntre, formatarDataBr
      erros.js              ErroEntrada, ErroNfe, ErroNaoImplementado, formatarProblema
    entrada/                leitores da planilha (PRONTO)
      index.js              lerPastaFabrica, ARQUIVOS_ENTRADA, COLUNAS_*, slugificar
      fabrica.js            validação zod do fabrica.json
    nfe/index.js            STUB → dev-conferencia
    conferencia/index.js    STUB → dev-conferencia
    cobranca/index.js       STUB → dev-cobranca
    painel/index.js         STUB → dev-painel
  test/entrada.test.js      testes dos leitores e utilitários (PRONTO)
  exemplos/fabrica-exemplo/ exemplo fictício completo (§8 = gabarito)
  exemplos/ferramentas/gerar-xmls-exemplo.py   regera os XMLs do exemplo
  modelos/                  planilhas em branco + COMO-PREENCHER.md
```

Cada dev cria os seus testes em `test/<modulo>.test.js` (node:test, sem rede). Arquivos internos do módulo ficam livres dentro da própria pasta (`src/nfe/*.js` etc.).

## 3. Decisões

| Decisão | Por quê |
|---|---|
| **`fast-xml-parser` 5.12.1** para a NF-e | XML de NF-e tem namespace, atributos (`Id`, `nItem`, `versao`), entidades (`&amp;` em `xProd`), CDATA ocasional, quebras de linha e assinatura. Um parser próprio "por regex" quebra nesses casos. A biblioteca é pura JS, sem dependências nativas, madura e rápida, e tem validador (`XMLValidator`) que dá linha e coluna do erro. |
| **`zod` 4.6.7** só para `fabrica.json` | O mesmo do motor: mensagens por campo. Os CSVs usam a tabela `COLUNAS_*` + conversores, como no motor. |
| Versões **exatas** no package.json | Reprodutibilidade. Atualizar é decisão explícita. |
| `comum/` **copiado** do motor | Os produtos são independentes (pedido do Diretor). Origem citada no cabeçalho de cada arquivo. |
| **CNPJ alfanumérico** aceito | A Receita passou a emitir CNPJ com letras a partir de jul/2026 (IN RFB 2.229/2024). `normalizarCnpj` aceita `[A-Z0-9]{12}\d{2}`; o numérico é um caso particular. O prompt pedia "só dígitos"; a mudança é para o programa não quebrar com fornecedor novo. A regra do DV (ASCII−48) está testada com o exemplo oficial `12.ABC.345/01DE-35`. |
| DV de CNPJ errado = **aviso**, não erro | A planilha não deve travar por digitação. A conferência compara o CNPJ como está. |
| DV de chave errado em `recebimentos.csv` = **erro** | Chave digitada errada nunca casa com nada. Melhor avisar na hora. |
| Exemplo com **`tpAmb=2` (homologação)** e "(FICTICIA)" no nome | É o jeito oficial de marcar "sem valor fiscal". CNPJs `99.x` inventados, com DV válido para exercitar o código. |
| Tudo síncrono e puro (menos disco) | Testes simples, determinísticos. |
| Painel offline, 1 arquivo | Abre por duplo clique, vai por e-mail/WhatsApp, sem CDN. |

## 4. Entrada (PRONTO, `src/entrada/`)

`lerPastaFabrica(pasta) → Dados` (tipo em `contratos.js`). Junta **todos** os problemas e lança um único `ErroEntrada` (`.problemas: {arquivo, linha, coluna, mensagem}[]`). Avisos não bloqueiam e vão em `dados.avisos`.

| Arquivo | Obrigatório | Regras do leitor |
|---|---|---|
| `fabrica.json` | sim | zod estrito (campo desconhecido = erro). Padrões em `PADROES_FABRICA`. `cnpj` opcional e normalizado. |
| `pedidos.csv` | sim | 1 linha por item; agrupa por `numero_pedido` (ordem da 1ª aparição; itens ordenados por `item_seq`). Erro se: mesmo pedido com CNPJ ou data diferentes; `item_seq` repetido; `prazo_entrega < data_pedido`; dois textos de pedido que dão a mesma `chavePedido` (ex.: `PC-1` e `PC 1`). Nome do fornecedor diferente entre linhas = aviso. |
| `fornecedores.csv` | sim | CNPJ único. Celular inválido = aviso (e `whatsapp = null`). Sem celular e sem e-mail = aviso. Pedido de CNPJ sem cadastro = aviso. |
| `recebimentos.csv` | não | Cada linha precisa de `chave_nfe` OU (`numero_nf` e `fornecedor_cnpj`). |
| `xml/` | não | Não é lida aqui. `dados.pastaXml` aponta para ela. |

Colunas: ver `COLUNAS_PEDIDOS`, `COLUNAS_FORNECEDORES` e `COLUNAS_RECEBIMENTOS` em `src/entrada/index.js` e `modelos/COMO-PREENCHER.md`. Coluna a mais = aviso. Coluna opcional ausente = `null`.

Exemplo real do objeto (`lerPastaFabrica('exemplos/fabrica-exemplo')`, cortado):

```js
{
  fabrica: { nome: 'Fábrica Exemplo Móveis', cidade: 'São Bento do Sul', uf: 'SC', cnpj: '99000000000159',
    comprador: { nome: 'Marta Exemplo', cargo: 'Compradora', email: 'compras@fabrica-exemplo.example', telefone: '(47) 3000-0000' },
    assinatura: '{comprador}\n{cargo} — {fabrica}', toleranciaPrecoPct: 2, toleranciaQuantidadePct: 0,
    diasVenceEmBreve: 3, saudacao: 'Olá, {contato}, tudo bem?' },
  pedidos: [{ numero: 'PC-2026-101', chave: 'PC2026101', dataPedido: '2026-11-03', fornecedorCnpj: '99100001000175',
    fornecedorNome: 'Serraria Pinheiro Alto (fictícia)', prazoEntrega: '2026-11-20', cancelado: false, valorTotal: 31800, linhas: [2, 3],
    itens: [{ numeroPedido: 'PC-2026-101', itemSeq: 1, codigoItem: 'MP-0101', codigoFornecedor: 'PIN-2510',
      descricao: 'Pinus serrado seco 2,5x10x300 cm', unidade: 'M3', unidadeOriginal: 'm³', quantidade: 12,
      precoUnitario: 1450, valorTotal: 17400, prazoEntrega: '2026-11-20', statusManual: null, observacao: null, linhaOrigem: 2 }, /* ... */] }, /* ... */],
  fornecedores: [{ cnpj: '99100001000175', nome: 'Serraria Pinheiro Alto (fictícia)', contatoNome: 'Seu Arno',
    celular: '(47) 90000-0001', whatsapp: '5547900000001', email: 'vendas@serraria-pinheiro.example', observacao: 'prefere WhatsApp', linhaOrigem: 2 }, /* ... */],
  recebimentos: [{ chaveNfe: '42261199200002000191550010000055301100000020', numeroNf: null, fornecedorCnpj: null,
    codigoItem: 'DOB-35', quantidadeRecebida: 1950, dataRecebimento: '2026-11-22', observacao: '...', linhaOrigem: 2 }, /* ... */],
  pasta: '/abs/exemplos/fabrica-exemplo', pastaXml: '/abs/exemplos/fabrica-exemplo/xml',
  slug: 'fabrica-exemplo-moveis', avisos: []
}
```

## 5. NF-e e conferência (dev-conferencia)

### 5.1 `lerNfe(xmlTexto, nomeArquivo)` e `lerPastaNfe(pasta)`

Configuração recomendada (testada com os XMLs do exemplo):

```js
import { XMLParser, XMLValidator } from 'fast-xml-parser';
const parser = new XMLParser({
  ignoreAttributes: false, attributeNamePrefix: '@_', removeNSPrefix: true,
  parseTagValue: false, parseAttributeValue: false, trimValues: true,   // TUDO texto: preserva zeros de cProd/CNPJ
  isArray: (nome) => nome === 'det' || nome === 'detPag',
});
```

Passos de `lerNfe`:
1. **Segurança:** se o texto tiver `<!DOCTYPE` ou `<!ENTITY`, lance `ErroNfe` ("XML com DOCTYPE não é NF-e"). Isso evita expansão de entidades. `lerPastaNfe` recusa arquivo maior que 5 MB (vai para `erros`).
2. `XMLValidator.validate(texto)`: se não for `true`, lance `ErroNfe` com a linha e a mensagem ("XML malformado na linha N: ...").
3. Raiz: `nfeProc.NFe.infNFe` ou `NFe.infNFe`. Se a raiz for `procEventoNFe`/`evento`/`resNFe`/`resEvento`, lance `ErroNfe` com a mensagem que começa por `"ignorado: "`. `lerPastaNfe` manda essas para **avisos**, não para erros. Outra raiz: `ErroNfe("não é um XML de NF-e (raiz <x>)")`.
4. `infNFe@versao` ≠ `VERSAO_NFE` → aviso (segue lendo). Namespace: com `removeNSPrefix` o prefixo some. Não exija o namespace (há ERPs que o omitem), mas avise se faltar `xmlns` = `NAMESPACE_NFE` no texto.
5. Converta números com `Number()` (o XML usa ponto). Valor inválido → `ErroNfe` citando o campo e o `nItem`.
6. `chave` = `@_Id` sem `NFe`. Valide com `REGEX_CHAVE_NFE`. Para o DV use `chaveNfeDvValido`: DV errado vira aviso, não erro.
7. `numeroPedido` do item = `det.prod.xPed` ?? `infNFe.compra.xPed` ?? `null`. `itemPedido` = `parseInt(nItemPed)` se for só dígitos, senão `null`.
8. CNPJ do emitente/destinatário via `normalizarCnpj`. `unidade` via `normalizarUnidade`. `ean` `'SEM GTIN'` → `null`.
9. Avisos de `lerNfe`: versão diferente, `mod` = 65, `tpNF` = 0 (nota de entrada emitida pela própria empresa), sem `protNFe` ("sem protocolo de autorização: confira na SEFAZ se a nota foi autorizada"), `cStat` ≠ 100/150 ("protocolo com status X: nota pode não estar autorizada"), DV da chave inválido.

`lerPastaNfe`: leitura recursiva, só `*.xml` (sem diferenciar maiúsculas), ordem por **comparação simples de string** do caminho relativo com `/` (`a < b`, não `localeCompare`). Use `lerTextoArquivo` de `comum/texto.js`. Os avisos de homologação (`tpAmb=2`) saem **consolidados em 1 só**: "N nota(s) em ambiente de homologação (sem valor fiscal): a.xml, b.xml". Os demais avisos de `lerNfe` saem prefixados com o arquivo.

### 5.2 `conferir(dados, notas, {hoje})`: algoritmo

**Passo 0. Índices.** `pedidosPorChave` (Pedido.chave), `itensAtivosPorCnpj` (itens de pedidos não cancelados, por fornecedorCnpj), `fornecedorPorCnpj`. Tolerâncias: `tp = fabrica.toleranciaPrecoPct / 100`, `tq = fabrica.toleranciaQuantidadePct / 100`.

**Passo 1. Duplicadas.** Percorra `notas` na ordem. A chave de unicidade é `chave` e também `emitente.cnpj + serie + numero`. Se já vista → `NOTA_DUPLICADA` (arquivo = o da cópia; a mensagem cita o arquivo da 1ª). A cópia fica **fora** dos passos seguintes.

**Passo 2. Destinatário.** Se `fabrica.cnpj` estiver preenchido e `destinatario.cnpj` ≠ `fabrica.cnpj` → `DESTINATARIO_DIFERENTE` (1 por nota). A nota continua sendo conferida.

**Passo 3. Vínculo de cada item da nota**, nesta ordem:

1. Com `numeroPedido`: procure `pedidosPorChave.get(chavePedido(numeroPedido))`.
   - Achou e `pedido.fornecedorCnpj !== emitente.cnpj` → `FORNECEDOR_DIFERENTE` (numeroPedido = esse pedido). O item **não é vinculado** e **não** gera `ITEM_NAO_PEDIDO`. Vá para o próximo item.
   - Achou, mesmo CNPJ → procure o item **dentro do pedido**: (a) `itemSeq === itemPedido`; (b) `normalizarCodigo(cProd)` igual a `normalizarCodigo(codigoFornecedor)` ou a `normalizarCodigo(codigoItem)`; (c) `normalizarTexto(xProd) === normalizarTexto(descricao)`. Achou → vínculo **`'pedido'`**. Não achou → `ITEM_NAO_PEDIDO` (numeroPedido = esse pedido).
   - **nItemPed errado:** se (a) aponta para um item cujo código **e** descrição não batem com o item da nota, mas outro item do mesmo pedido bate por (b) ou (c), vincule a esse outro item como **`'provavel'`** e emita `VINCULO_PROVAVEL` dizendo que "o nº do item do pedido na nota (nItemPed=N) parece errado".
   - Não achou o pedido → `PEDIDO_NAO_ENCONTRADO` (1 por nota + número citado) e siga para o item 2.
2. Sem `numeroPedido` (ou pedido não encontrado): **vínculo provável** entre `itensAtivosPorCnpj.get(emitente.cnpj)`, com o mesmo critério (b) e depois (c). Se houver vários candidatos, escolha o que ainda tem saldo, depois o de menor `prazoEntrega`, depois o menor `numeroPedido`/`itemSeq`. Achou → vínculo **`'provavel'`** + `VINCULO_PROVAVEL` (info). Não achou → `ITEM_NAO_PEDIDO`.
3. Item vinculado a item com `statusManual === 'cancelado'` → `PEDIDO_CANCELADO`. Ele entra mesmo assim em `entregas`, para aparecer.
4. Para cada vínculo: `PRECO_ACIMA` se `vUnCom > precoUnitario × (1 + tp) + 0.005`. `UNIDADE_DIFERENTE` se as unidades canônicas diferirem.
5. **NOTA_SEM_PEDIDO:** se nenhum item da nota foi vinculado, não houve `FORNECEDOR_DIFERENTE` na nota e o emitente não tem itens ativos → 1 `NOTA_SEM_PEDIDO` **no lugar** dos `ITEM_NAO_PEDIDO` dessa nota.

> Use os itens vinculados **antes** de procurar o provável: o saldo considera as notas anteriores na ordem de `notas` (sem as duplicadas).

**Passo 4. Recebimentos.** Para cada `Recebimento`, ache a nota: por `chaveNfe`, ou por `normalizarNumeroNf(numero) === numeroNf` e `emitente.cnpj === fornecedorCnpj`. Dentro da nota, ache o item por `normalizarCodigo(cProd) === normalizarCodigo(codigoItem)`. Se não achar, procure um item vinculado cujo `codigoItem` do pedido seja igual. Some as contagens por item de nota (`Entrega.quantidadeRecebida`). Nota ou item não achado → `RECEBIMENTO_SEM_NOTA` (a mensagem cita a linha do CSV). Compare a soma com `qCom`: menor → `RECEBIDO_MENOR`; maior → `RECEBIDO_MAIOR` (comparação exata, `> 1e-9`; a contagem não usa tolerância).

**Passo 5. Agregado por item de pedido** (`ResultadoItem`, 1 por item de `dados.pedidos`, inclusive cancelados): `quantidadeFaturada = Σ entregas.quantidade`, `saldo = max(0, pedida − faturada)`. Depois:
- `faturada > pedida × (1 + tq) + 1e-9` → `QUANTIDADE_MAIOR`;
- `0 < faturada < pedida × (1 − tq) − 1e-9` → `QUANTIDADE_MENOR` (a mensagem cita o saldo e diz "entrega parcial");
- `faturada === 0`, não cancelado, `statusManual !== 'entregue'`, `prazoEntrega < hoje` → `PEDIDO_SEM_NOTA_VENCIDO`.

Nesses três tipos agregados, `chaveNfe`, `numeroNota`, `arquivo` e `nItemNota` ficam `null`.

### 5.3 Campos da divergência

- `fornecedorCnpj`/`fornecedorNome`: o do **pedido** quando houver pedido envolvido (inclusive em `FORNECEDOR_DIFERENTE`, `ITEM_NAO_PEDIDO` com pedido citado e `NOTA_DUPLICADA` cujo xPed casa com um pedido); senão o do emitente. Nome: `fornecedores.csv` → nome do pedido → `emitente.nome`.
- `esperado`/`encontrado`/`diferencaPct`: preenchidos em PRECO_ACIMA (preços), QUANTIDADE_* (pedida × faturada), RECEBIDO_* (qCom × contada). Nos outros tipos ficam `null`.
- `mensagem`: 1 frase em PT, com números formatados à brasileira (`R$ 15,60`, `+4,70%`, `600 de 1.000 UN`). Exemplos:
  - `PRECO_ACIMA`: "NF 5530 (Ferragens Modelo): Corrediça telescópica 450 mm a R$ 15,60; no pedido PC-2026-102 item 2 é R$ 14,90 (+4,70%, tolerância 2%)."
  - `FORNECEDOR_DIFERENTE`: "NF 77 emitida por 99.200.002/0002-72 (FERRAGENS MODELO LTDA - FILIAL) cita o pedido PC-2026-106, que é de 99.200.002/0001-91 (Ferragens Modelo). Confirme antes de lançar."

### 5.4 Ordenação e numeração

Ordene por: `SEVERIDADES` (alta → info), depois `fornecedorNome` (`localeCompare(_, 'pt')`), depois `numeroPedido` (null por último), depois `numeroNota` numérico (null por último), depois `nItemNota`, depois a ordem em `TIPOS_DIVERGENCIA`. Numere `D001`, `D002`, ... **depois** de ordenar.

## 6. Cobrança (dev-cobranca)

### 6.1 Status de cada item (`ItemClassificado.status`)

Dados de `conferencia.resultados`. `d = diasEntre(hoje, prazoEntrega)`, `N = fabrica.diasVenceEmBreve`, `tq` como acima.

```
statusManual === 'cancelado'                          → cancelado
statusManual === 'entregue'                           → entregue
faturada ≥ pedida × (1 − tq) − 1e-9                   → entregue
d < 0                                                 → atrasado
d ≤ N   (inclui vence hoje, d = 0)                    → vence_em_breve
faturada > 0                                          → entregue_parcial
senão                                                 → em_dia
```

### 6.2 Status do pedido (`PedidoClassificado`)

Ignore os itens cancelados. Se todos forem cancelados → `cancelado`. Entre os demais:
- algum `atrasado` → `atrasado`;
- senão algum `vence_em_breve` → `vence_em_breve`;
- senão todos `entregue` → `entregue`;
- senão, se algum item tem `faturada > 0` ou status `entregue` → `entregue_parcial`;
- senão → `em_dia`.

`parcial = true` quando, entre os itens não cancelados, algum tem `faturada > 0` ou status `entregue` **e** algum tem status atrasado, vence_em_breve, entregue_parcial ou em_dia. `prazoReferencia` = menor prazo entre os itens com esses 4 status. `valorPendente = Σ saldo × precoUnitario` desses itens. `fornecedorNome` = o de `fornecedores.csv` se existir.

### 6.3 Mensagens (`gerarMensagens`)

1 mensagem por fornecedor com pelo menos 1 pedido `cobrar`. Inclua **só** os pedidos `cobrar` e, em cada pedido, **só** os itens com status atrasado ou vence_em_breve. Tom: educado, objetivo, sem ameaça e sem jargão de setor. O texto precisa ter, nesta ordem:

1. Saudação: `fabrica.saudacao` com os marcadores trocados (`MARCADORES_MENSAGEM`). `{contato}` = `contatoNome` ou, sem contato, o nome do fornecedor.
2. Uma linha de contexto: "Estou acompanhando os pedidos abaixo da {fabrica}:".
3. Por pedido: número, data do pedido, prazo (dd/mm/aaaa) e situação ("atrasado há 6 dias", "vence hoje", "vence em 2 dias"; com `parcial`, acrescente "(entrega parcial)"). Por item: descrição e "faltam {saldo} {unidadeOriginal}" (número BR, até 3 casas, sem zeros à direita).
4. Pedido claro: atrasado → "Pode me confirmar a nova data de entrega?"; só vencendo → "Pode me confirmar se a entrega está mantida para o prazo?".
5. Agradecimento + `fabrica.assinatura` com os marcadores trocados.

`assuntoEmail`: "Pedido PC-2026-105 — previsão de entrega ({fabrica.nome})" (com 2 ou mais pedidos: "Pedidos A, B e C — ..."). `corpoEmail` = `texto`. Links conforme `contratos.js` (`encodeURIComponent` + escape de `! ' ( ) *`, para o link não ter apóstrofo cru). Nada é enviado.

**Alertas ao operador** (`PedidoClassificado.alertas` e `MensagemCobranca.alertas`): para cada divergência `FORNECEDOR_DIFERENTE` ou `PEDIDO_CANCELADO` com `numeroPedido` do pedido, 1 frase curta ("NF 77 emitida por 99.200.002/0002-72 cita este pedido: confira com o fornecedor antes de cobrar."). Os alertas **nunca** entram em `texto`/`corpoEmail`. No exemplo, a mensagem da Ferragens tem 1 alerta (NF 77).

## 7. Saídas (dev-painel)

`gerarSaidas(dados, conferencia, cobranca, {saida, hoje, avisos, errosXml})` grava os 4 arquivos de `ARQUIVOS_SAIDA` em `opcoes.saida`. O CLI passa em `avisos` os avisos de leitura, NF-e, conferência e cobrança (sem repetição) e em `errosXml` os `lerPastaNfe().erros`. A função devolve os caminhos absolutos nessa ordem. **Todo** texto vindo de planilha ou XML passa por `escaparHtml` (HTML) ou `montarCsv` (CSV, que já neutraliza fórmulas). Os CSVs usam `montarCsv` de `comum/csv-seguro.js` (`;`, vírgula decimal, BOM, CRLF). Datas no formato dd/mm/aaaa e CNPJ com `formatarCnpj`.

**`divergencias.csv`**: 1 linha por divergência, na ordem de `conferencia.divergencias`. Colunas exatas:
`id;severidade;tipo;tipo_descricao;fornecedor;fornecedor_cnpj;pedido;item_pedido;nota;chave_nfe;arquivo_xml;item_nota;codigo_item;descricao_item;esperado;encontrado;diferenca_pct;mensagem`
(`severidade` = `ROTULO_SEVERIDADE`, `tipo` = código do enum, `tipo_descricao` = `ROTULO_DIVERGENCIA`, `diferenca_pct` com 2 casas).

**`cobrancas.csv`**: 1 linha por **item** com status atrasado, vence_em_breve, entregue_parcial ou em_dia, na ordem de `cobranca.pedidos` e depois de `itemSeq`. Colunas exatas:
`status;pedido;data_pedido;fornecedor;fornecedor_cnpj;item;codigo_item;descricao;unidade;quantidade_pedida;quantidade_faturada;saldo;prazo_entrega;dias_para_prazo;valor_pendente_item;cobrar;contato;celular;email`
(`status` = `ROTULO_STATUS` do **item**; `cobrar` = sim/não do **pedido**).

**`mensagens.md`**: título com empresa e data de referência, e o aviso "Nada foi enviado: revise e envie você mesmo". Depois, 1 seção por mensagem: `## {fornecedor} ({cnpj})`, situação, pedidos, link do WhatsApp ou "sem celular cadastrado", e-mail e assunto, e o texto num bloco de código ` ```text ` (se o texto contiver ` ``` `, use `~~~~`). Título: `# Acompanhamento de pedidos — {empresa}`. Alertas da mensagem em linhas `- **Atenção:** …` **fora** do bloco de texto. Sem mensagens: "Nenhum pedido para acompanhar hoje.".

**`painel.html`**: um único arquivo, offline, **sem nenhum recurso externo** (CSS e JS inline, sem CDN e sem fontes externas), com `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:">`, `lang="pt-BR"`, legível no celular e imprimível. Seções, nesta ordem:
1. Cabeçalho: `PRODUTO`, empresa, data de referência e momento de geração.
2. Cartões: notas lidas (com o detalhe "N XML não lidos" quando houver), divergências por severidade, pedidos atrasados, vencendo em breve e mensagens prontas.
3. **Avisos da leitura** (`id="avisos"`): XMLs não lidos em vermelho, com arquivo e motivo, e os demais avisos em lista. Tudo escapado. Sem avisos nem erros, a seção não aparece.
4. Divergências: tabela com severidade colorida e mensagem; filtro por severidade opcional (a página precisa funcionar **sem JS**).
5. **Acompanhamento de pedidos** (`id="cobrancas"`): 1 cartão por mensagem, com texto, alertas em destaque âmbar **acima** dos botões e botões "Abrir WhatsApp" e "Abrir e-mail" (`target="_blank" rel="noopener noreferrer"`). Sem link, mostre só o texto para copiar.
6. Pedidos por status, com dias para o prazo e valor pendente.
7. Notas lidas (`conferencia.notas`) e pedido × entregas (`conferencia.resultados`).
8. Rodapé: `MARCA` ("Sem Filtro Compras") e "Nada foi enviado automaticamente."

Cores: severidade alta = vermelho, média = âmbar, baixa = cinza, info = azul. Status atrasado = vermelho, vence_em_breve = âmbar, parcial = azul, em_dia/entregue = verde, cancelado = cinza. O contraste precisa ser legível também na impressão.

## 8. Gabarito do exemplo (`--hoje 2026-11-29`)

Use nos testes de integração. Tolerâncias do exemplo: preço 2%, quantidade 0%, aviso com 3 dias.

| Pedido | Fornecedor | Cenário | Nota(s) |
|---|---|---|---|
| PC-2026-101 | Serraria Pinheiro Alto | **bate 100%** (xPed + nItemPed; contagem física confere, via código interno MP-0101) | NF 1201 |
| PC-2026-102 | Ferragens Modelo (0001) | preço acima (corrediça 15,60 × 14,90), item não pedido (puxador alça), contagem física 1950 × 2000 | NF 5530 |
| PC-2026-103 | Química Verniz Bom | **sem xPed** (vínculo provável: cola por `codigo_fornecedor`, verniz por descrição; `LT` = `L`), quantidade a menor 180 × 200, NFe **sem protocolo** | NF 880 |
| PC-2026-104 | Embalagens Caixa Forte | **entrega parcial** 600 × 1000 dentro do prazo; xPed só no cabeçalho (`compra/xPed` = `PC2026104`, sem hífen) | NF 3301 + **duplicada** em `reenvio-email/` |
| PC-2026-105 | Serraria Pinheiro Alto | **atrasado sem nota** (prazo 23/11) | — |
| PC-2026-106 | Ferragens Modelo (0001) | **vence em breve** (01/12); nota da **filial 0002** cita este pedido → CNPJ diferente | NF 77 (série 2) |
| PC-2026-107 | Química Verniz Bom | em dia (15/12) | — |
| PC-2026-108 | Embalagens Caixa Forte | cancelado (status_manual) | — |

**Divergências esperadas (10), já na ordem §5.4:**

| id | sev. | fornecedor | tipo | pedido/item | nota/nItem |
|---|---|---|---|---|---|
| D001 | alta | Embalagens Caixa Forte | NOTA_DUPLICADA | PC-2026-104 / — | 3301 / — (arquivo `reenvio-email/nf-3301-embalagens-caixa-forte.xml`) |
| D002 | alta | Ferragens Modelo | RECEBIDO_MENOR | PC-2026-102 / 1 | 5530 / 1 (2000 → 1950) |
| D003 | alta | Ferragens Modelo | PRECO_ACIMA | PC-2026-102 / 2 | 5530 / 2 (14,90 → 15,60) |
| D004 | alta | Ferragens Modelo | ITEM_NAO_PEDIDO | PC-2026-102 / — | 5530 / 4 |
| D005 | alta | Ferragens Modelo | FORNECEDOR_DIFERENTE | PC-2026-106 / — | 77 / 1 |
| D006 | alta | Serraria Pinheiro Alto | PEDIDO_SEM_NOTA_VENCIDO | PC-2026-105 / 1 | — |
| D007 | media | Embalagens Caixa Forte | QUANTIDADE_MENOR | PC-2026-104 / 1 | — (1000 → 600) |
| D008 | media | Química Verniz Bom | QUANTIDADE_MENOR | PC-2026-103 / 2 | — (200 → 180) |
| D009 | info | Química Verniz Bom | VINCULO_PROVAVEL | PC-2026-103 / 1 | 880 / 1 |
| D010 | info | Química Verniz Bom | VINCULO_PROVAVEL | PC-2026-103 / 2 | 880 / 2 |

Por severidade: alta 6, média 2, baixa 0, info 2. Não deve haver `NOTA_SEM_PEDIDO` (a NF 77 já tem `FORNECEDOR_DIFERENTE`), `DESTINATARIO_DIFERENTE` nem `UNIDADE_DIFERENTE`. Situação das notas: 1201 ok · 3301 ok · 5530 com_divergencia · 77 com_divergencia · 880 ok (só info) · cópia em `reenvio-email/` duplicada.

**Avisos esperados de `lerPastaNfe`:** 1 consolidado de homologação (6 arquivos) + 1 de "sem protocolo" (`nf-880-quimica-verniz-bom.xml`).

**Classificação esperada (ordem de `ResultadoClassificacao.pedidos` em contratos.js):** PC-2026-105 atrasado (−6) · PC-2026-103 atrasado, parcial (−5) · PC-2026-106 vence_em_breve (+2) · PC-2026-104 entregue_parcial (+11) · PC-2026-107 em_dia (+16) · PC-2026-101 entregue · PC-2026-102 entregue · PC-2026-108 cancelado.
O PC-2026-102 fica `entregue` porque o status usa a quantidade **faturada**. A falta física aparece em D002.

**Mensagens esperadas (3, ordem: piorStatus, depois nome):** Química Verniz Bom (PC-2026-103, WhatsApp sim, e-mail não) · Serraria Pinheiro Alto (PC-2026-105, WhatsApp e e-mail) · Ferragens Modelo (PC-2026-106, WhatsApp e e-mail). Embalagens Caixa Forte não é cobrada (o PC-104 está parcial, mas dentro do prazo).

## 9. Utilitários comuns: use estes

| Precisa de | Use |
|---|---|
| casar xPed × pedido | `chavePedido` (`"PC-2026-0101"` → `"PC20260101"`) |
| casar código | `normalizarCodigo` · descrição: `normalizarTexto` · unidade: `normalizarUnidade` |
| CNPJ | `normalizarCnpj`, `cnpjDvValido`, `formatarCnpj` |
| chave | `normalizarChaveNfe`, `chaveNfeDvValido`, `REGEX_CHAVE_NFE` · nº NF: `normalizarNumeroNf` |
| datas | `diasEntre(hoje, prazo)`, `formatarDataBr` |
| saída | `escaparHtml`, `montarCsv`, `formatarNumeroCsv` |
| erros | `ErroNfe(arquivo, msg)` (`comum/erros.js`) |

Formatação monetária para texto (mensagens e painel): `n.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})`. O Node 22 traz ICU completo. Cada módulo pode ter o seu helper local.

## 10. Testes

- `npm test` roda tudo (`node --test`), sem rede.
- dev-conferencia: unitários de `lerNfe` (nfeProc, NFe sem proc, prefixo `nfe:`, DOCTYPE recusado, malformado, evento ignorado, `det` único vira array) e de `conferir` (1 caso por tipo de divergência) + o gabarito §8 completo.
- dev-cobranca: tabela §6.1 com bordas (d = 0, d = N, d = N+1, tolerância) + agregação §6.2 + texto com marcadores + links codificados + gabarito §8.
- dev-painel: monte objetos `conferencia`/`cobranca` à mão a partir dos tipos (não dependa dos outros módulos). Teste o cabeçalho exato dos CSVs, a injeção `=cmd` neutralizada, `<script>` escapado no HTML e a ausência de `http(s)://` externo no HTML (fora dos links wa.me e mailto).

## 11. Fora do escopo da v0.1

Manifestação do destinatário na SEFAZ, consulta de autorização ou cancelamento online, eventos de cancelamento e carta de correção (só avisados), CT-e/frete, impostos (IPI/ST no custo), conversão de unidade (ex.: CX ↔ UN), envio automático de mensagem, IA.
