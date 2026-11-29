# Revisão do Controle de Qualidade: Comprador Assistente v0.1

- **Data:** 29/11/2026
- **Revisor:** critico (QC)
- **Escopo:** `comprador/` inteiro (ARQUITETURA.md, src/, cli.js, test/, modelos/, exemplos/), executado de verdade.
- **Ambiente:** Node 22, Playwright 1.63 (chromium headless), saídas em scratchpad (`qc-comprador/`).

## Veredito
**REPROVADO**

O núcleo está bom: 147 testes passam, o exemplo bate 100% com o gabarito (10 divergências, 8 pedidos, 3 mensagens), o painel funciona a 390 px sem erro, a injeção de HTML e de CSV está bloqueada e a matemática fiscal está certa. A reprovação vem de 2 notas abaixo de 8:
- **Critério 5 (7):** 2 defeitos que o usuário vai encontrar na primeira semana. (a) Um apóstrofo no texto ("Caixa d'água", "D'Ávila") faz sumir o botão de e-mail. (b) O programa monta cobrança para um pedido que a filial do fornecedor já faturou (PC-2026-106 × NF 77) e não avisa nada.
- **Critério 7 (0):** o README não existe. Fica como correção do Diretor e não pesa nos outros critérios.

Há também 3 correções que não derrubam nota sozinhas, mas são obrigatórias. O painel esconde os avisos de leitura (XML com erro, nota **sem protocolo**). Uma pasta `xml/` vazia não gera aviso. A mensagem de XML malformado sai em inglês.

## Execução

| Verificação | Resultado |
|---|---|
| `npm test` | **147 testes, 29 suítes, 147 ok, 0 falhas** (~1,1 s). Inclui teste Playwright do painel. |
| `node cli.js rodar exemplos/fabrica-exemplo --hoje 2026-11-29 --saida …` | exit 0. Gera `painel.html`, `divergencias.csv`, `cobrancas.csv` e `mensagens.md`. |
| Divergências × gabarito §8 | **10/10 idênticas** em id, severidade, fornecedor, tipo, pedido/item e nota/nItem. Alta 6, Média 2, Baixa 0, Info 2. Sem NOTA_SEM_PEDIDO, DESTINATARIO_DIFERENTE ou UNIDADE_DIFERENTE. |
| Status dos 8 pedidos | 105 atrasado (−6) · 103 atrasado + parcial (−5) · 106 vence_em_breve (+2) · 104 entregue_parcial (+11) · 107 em_dia (+16) · 101 e 102 entregue · 108 cancelado. **Confere.** |
| Mensagens | 3, na ordem Química → Serraria → Ferragens. WhatsApp/e-mail conforme o gabarito (Química sem e-mail). **Confere.** |
| Avisos de NF-e | 1 consolidado de homologação (6 arquivos) + 1 "sem protocolo" (nf-880). **Confere.** |
| Painel a 390 px (Playwright) | scrollWidth = clientWidth = 390. Nenhum elemento fora da largura fora das `.rolagem`. 0 erros/avisos de console. **0 requisições não-`file:`**. "Copiar mensagem" grava na área de transferência e mostra "Copiado!". Texto do `wa.me` decodificado = texto do `<pre>`. `target=_blank rel="noopener noreferrer"`. Filtro "Info" mostra 2. Sem JS: as 10 divergências aparecem e os botões só-JS ficam ocultos. |

### Robustez (exemplo copiado e quebrado)

| Cenário | Resultado | Avaliação |
|---|---|---|
| XML malformado | Vai para erros: "XML malformado na linha 1: Invalid '[ "nfeProc", "NFe", "infNFe"]' found. (o arquivo pode estar…)" | Não derruba o lote. **Mensagem com miolo em inglês/JSON** → correção 5 |
| XML que não é NF-e (`<html>`) | "não é um XML de NF-e (raiz <html>)" | OK |
| DOCTYPE/ENTITY | "XML com DOCTYPE não é NF-e (recusado por segurança)" | OK |
| Arquivo .xml vazio | "arquivo vazio: não é um XML de NF-e" | OK |
| NF-e com 1 só `det` | NF 77 do exemplo + teste `nfe.test.js:124` | OK |
| pedidos.csv e fornecedores.csv em Windows-1252 | Aviso claro por arquivo; acentos corretos na saída | OK (só no terminal → correção 2) |
| CNPJ com zero cortado pelo Excel (13 dígitos) | Completa para 09.400.004/0001-31, avisa por linha e o vínculo funciona | OK |
| Data inexistente (31/02, 2026-13-45) | "pedidos.csv, linha 2, coluna data_pedido: "31/02/2026" não é uma data que exista", exit 1 | OK |
| `--hoje 2026-02-30` | exit 2, mensagem em PT | OK |
| Pasta inexistente | "pasta não encontrada", exit 1 | OK |
| `<script>`, `<img onerror>` e `=HYPERLINK(...)` em descrição (CSV e XML) e em nome de fornecedor | HTML: 1 único `<script>` (o do painel); `<img` aparece 0 vezes (tudo escapado). CSV: `'=HYPERLINK…` neutralizado em `fornecedor` e `descricao_item`. Markdown: escapado fora do bloco e literal dentro do bloco ` ```text `. Playwright: 0 erros, 0 requisições externas. | OK |
| Celular inválido ("123") | Aviso na entrada e na cobrança. Mensagem só com e-mail. | OK |
| Apóstrofo em descrição ("Caixa d'água 500 L") | **Botão "Abrir e-mail" some** do painel e o mailto some do mensagens.md. O único sinal é um aviso no terminal: "Link de e-mail de Serraria… não parece um mailto válido" | **Defeito** → correção 1 |
| Pasta `xml/` vazia | "0 nota(s) lida(s)", **nenhum aviso**. Saem 8 PEDIDO_SEM_NOTA_VENCIDO, 4 pedidos "atrasados" e 3 cobranças prontas para fornecedores que talvez já entregaram. "Tudo gerado.", exit 0. | **Defeito** → correção 3 |

### Correção fiscal (verificada com script próprio)

- **Tolerância de preço** (pedido R$ 14,90, 2%): 15,198, 15,20 e 15,203 → sem divergência. 15,204 e 15,21 → PRECO_ACIMA. 14,00 → nada. O limite é `preço × 1,02 + 0,005` (meio centavo). Correto.
- **Centavos:** crédito de preço R$ 350,00 (500 × 0,70) e crédito de contagem R$ 92,50 (50 × 1,85) estão certos. `arredondar` usa toPrecision(15) e há teste para 1,005 e soma de decimais.
- **Nota duplicada não soma:** com 3 cópias da NF 3301, PC-2026-104 fica com faturado 600 e saem 2 NOTA_DUPLICADA. Correto. A unicidade também vale por CNPJ + série + número com chave diferente (teste `conferencia.test.js:220`).
- **xPed/nItemPed:** xPed sem hífen no cabeçalho (`PC2026104`) casa com o pedido. nItemPed tem prioridade. A NF 77 da filial gera FORNECEDOR_DIFERENTE sem ITEM_NAO_PEDIDO.
- **Nota que bate 100%:** a NF 1201 sozinha não gera nenhuma divergência para a NF 1201 nem para o PC-2026-101. A contagem física passa pelo código interno MP-0101.
- **Ponto fraco (opcional, mas relevante):** um nItemPed errado vincula sem conferir código nem descrição. Forcei a corrediça (COR-450) para nItemPed=1 (dobradiça) e saíram QUANTIDADE_MAIOR, UNIDADE_DIFERENTE e PEDIDO_SEM_NOTA_VENCIDO falsos, sem nenhuma frase que diga "o nItemPed da nota parece errado". Ver melhorias.

### Mensagens e política do WhatsApp

- **Tom:** educado e objetivo. Até 7 dias de atraso pede "a nova data de entrega". Acima de 7 dias pede "um plano de entrega com data firme" e diz "Se houver algum impedimento, me avise hoje para combinarmos uma solução". É firme sem ameaça: não fala de multa, de cancelamento nem de cobrança jurídica. Testado com `--hoje 2026-12-08` (14 e 15 dias). Exatamente 7 dias fica no tom normal, como diz o código (`> LIMITE_TOM_FIRME`).
- **Genérico:** o modelo não tem jargão de setor. "m³", "Seu Arno" e "pinus" vêm dos dados do exemplo. Única sobra de jargão na interface: `ACAO_SUGERIDA.DESTINATARIO_DIFERENTE` fala em "CNPJ certo da **fábrica**".
- **Nada é enviado:** o código só monta texto e links `wa.me`/`mailto`. O envio exige clique humano. Não há child_process, rede nem API. O aviso "Nada foi enviado" aparece no painel, no mensagens.md e no terminal.
- **Avaliação "cobrança de dívidas":** o texto **não se enquadra**. É a empresa compradora (quem deve o pagamento) pedindo ao fornecedor a data de entrega de mercadoria já pedida. É um follow-up de entrega B2B: não cobra valor, não fala de débito, de juros nem de negativação, e não vai para pessoa física devedora. O texto enviado nem usa a palavra "cobrança". Além disso, o envio é manual pelo app (link click-to-chat), sem a API de mensagens e sem automação, então as regras de mensagens iniciadas pela empresa via API não se aplicam ao fluxo. **Risco residual:** a interface e os arquivos usam "cobrança"/"cobrancas.csv". Um leitor de fora (ou um revisor de política, se um dia o produto migrar para a API) pode entender como cobrança financeira. Resolvido pela correção obrigatória 6 (marca "Sem Filtro Compras" e rótulos "Acompanhamento de pedidos"). A avaliação vem da natureza do texto. Não citei a política palavra por palavra: o Diretor deve conferir o texto atual da política antes de qualquer integração via API.

### Segurança

- `grep` em src/ e cli.js não acha `child_process`, `eval`, `new Function`, `fetch`, `http`/`https` nem `net`. Imports externos: só `fast-xml-parser` e `zod`, com versões exatas.
- A leitura do XML recusa DOCTYPE/ENTITY e arquivo maior que 5 MB. `listarXmls` não segue links simbólicos (`Dirent.isFile()`/`isDirectory()` dão falso para symlink), então não há loop nem fuga da pasta.
- A escrita grava só 4 nomes fixos dentro de `--saida`. O painel tem CSP `default-src 'none'` e `referrer no-referrer`. Os links passam por lista branca (`wa.me` / `mailto:`).
- Dados do exemplo: CNPJs 99.x, nomes "(fictícia)", domínios `.example`, `tpAmb=2`. `saida/` está no `.gitignore`.

## Notas por critério

| Critério | Nota | Evidência |
|---|---|---|
| 1. `npm test` passa, sem rede | **10** | 147/147 ok em 1,1 s. Os testes usam fixtures locais e `file://`. Cobrem cada tipo de divergência, bordas de prazo (d=0, N, N+1), tolerância e o gabarito completo. |
| 2. CLI gera os 4 arquivos sem erro | **8** | Gera os 4, exit 0, e tudo bate com o gabarito. Desconto: o painel (o arquivo que o comprador abre e repassa) **não mostra nenhum aviso nem XML com erro**. Com 4 XMLs quebrados, `grep -c "quebrado\|protocolo\|homologa" painel.html` dá 0, e o terminal ainda diz "Tudo gerado." (cli.js:200). |
| 3. Leitura de NF-e 4.00 + vínculo | **9** | `src/nfe/index.js` lê nfeProc/NFe, prefixo `nfe:`, xPed no item ou no cabeçalho, nItemPed, `det` único, entidades, dEmi antigo e todos os campos pedidos. O vínculo provável usa código, depois descrição igual, depois descrição parecida (Dice ≥ 0,75 com medidas iguais), sempre marcado como VINCULO_PROVAVEL. Desconto: mensagem de malformado com texto cru da biblioteca em inglês. |
| 4. Conferência correta e testada | **8** | Os 6 cenários exigidos (e mais: destinatário, unidade, cancelado, contagem física) existem e são testados (`conferencia.test.js:213-438`). Gabarito exato, tolerância e centavos certos, duplicada não soma. Descontos: pasta `xml/` vazia sem aviso, o que gera alarme falso em massa; nItemPed não é conferido contra o código. |
| 5. Cobrança: classificação, mensagem, links, nada automático | **7** | Classificação §6.1/§6.2 exata. Mensagem bem escrita, com escalada de tom. Avisos de celular inválido ou sem e-mail. **Defeito 1:** `encodeURIComponent` não codifica `'`, e `linkEmailSeguro` (`/^mailto:[^\s<>"']+$/`) rejeita o link, então o botão de e-mail some por causa de um "d'água". **Defeito 2:** a mensagem para Ferragens pergunta "a entrega está mantida para o prazo?" sobre o PC-2026-106, que a filial já faturou (NF 77, D005). Nada no cartão nem no mensagens.md alerta o comprador. |
| 6. Segurança e dados | **9** | Escape HTML e neutralização de CSV verificados com ataque real. ANSI com aviso. CNPJ cortado completado com aviso. Exemplo claramente fictício. Sem rede nem child_process. Desconto: os avisos de leitura (ANSI, CNPJ completado, sem protocolo) só aparecem no terminal, o que pesa no critério 2 e na correção 2. |
| 7. README de usuário | **0** | Não existe `comprador/README.md`. Sem penalizar os demais: correção do Diretor. |

## Correções obrigatórias

| # | Agente responsável | Problema | Correção exata esperada |
|---|---|---|---|
| 1 | **dev-cobranca** (link) + **dev-painel** (teste) | Um apóstrofo em qualquer texto da mensagem (descrição, nome do contato, nome da empresa) derruba o botão "Abrir e-mail" do painel e o mailto do mensagens.md. Reproduzido com "Caixa d'água 500 L" no PC-2026-105. | Em `src/cobranca/index.js`, criar `codificar(s) = encodeURIComponent(s).replace(/[!'()*]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase())` e usar nos dois links (`text=`, `subject=`, `body=`). Manter `linkEmailSeguro` como está. Testes: em `test/cobranca.test.js`, item com "d'água" deve gerar `linkEmail` sem `'` cru. Em `test/painel.test.js`, mensagem cujo texto tem `'` deve gerar o botão "Abrir e-mail" e a linha `(<mailto:…>)`. |
| 2 | **arquiteto** (contrato `GerarSaidas` + cli.js) + **dev-painel** (seção) | O painel e o mensagens.md não mostram avisos nem XMLs com erro. Uma nota "sem protocolo de autorização" (talvez não autorizada) ou um XML de fornecedor corrompido só aparecem no terminal. Mesmo com XMLs rejeitados, o CLI termina com "Tudo gerado." | (a) Contrato: `gerarSaidas(..., opcoes)` recebe `opcoes.avisos: string[]` (entrada + NF-e + conferência + cobrança, sem repetição) e `opcoes.errosXml: {arquivo, mensagem}[]`. O `cli.js` repassa `avisos` (já calculado) e `leitura.erros`. (b) Painel: seção "Avisos da leitura" logo depois dos cartões. XMLs com erro em vermelho, com o nome do arquivo e o motivo. Demais avisos em lista. Tudo escapado. Cartão "notas lidas" com detalhe "N XML não lidos". Sem avisos, a seção não aparece. (c) `cli.js:200`: com `leitura.erros.length > 0`, a última linha vira "Gerado, mas N XML(s) não foram lidos: veja a lista acima e no painel." O exit continua 0. (d) Teste de painel com 1 erro de XML e 1 aviso "sem protocolo" escapados. |
| 3 | **dev-conferencia** (`lerPastaNfe`) | Pasta `xml/` vazia: nenhum aviso. Todos os pedidos vencidos viram PEDIDO_SEM_NOTA_VENCIDO e saem cobranças para fornecedores que podem já ter entregado. A pasta inexistente tem aviso, a vazia não. | Com 0 arquivos `.xml` na pasta (existente), adicionar o aviso: "Nenhum XML de NF-e na pasta xml/: todos os pedidos aparecem como sem nota. Coloque os XMLs das notas recebidas antes de enviar as cobranças." Teste em `test/nfe.test.js`. Com a correção 2, o aviso chega ao painel. |
| 4 | **dev-cobranca** + **arquiteto** (campo no contrato) + **dev-painel** (exibição) | O PC-2026-106 é cobrado ("a entrega está mantida para o prazo?") embora a NF 77 da filial cite o pedido (D005). O comprador pode mandar cobrança de mercadoria já faturada. | Contrato: `MensagemCobranca.alertas: string[]` (e `PedidoClassificado.alertas`). Em `classificarPedidos`, para cada divergência FORNECEDOR_DIFERENTE ou PEDIDO_CANCELADO com `numeroPedido` do pedido, gravar o alerta "NF 77 emitida por 99.200.002/0002-72 cita este pedido: confira com o fornecedor antes de cobrar." O alerta **não** entra no texto enviado. O painel mostra os alertas em destaque âmbar no cartão da mensagem, acima dos botões. O mensagens.md mostra `- Atenção: …`. O gabarito de 3 mensagens continua igual. Teste com o exemplo: a mensagem da Ferragens tem 1 alerta citando a NF 77. |
| 5 | **dev-conferencia** (`lerNfe`) | Mensagem de XML malformado com texto cru da biblioteca: `Invalid '[    "nfeProc",    "NFe",    "infNFe"]' found.` | Traduzir os códigos de `XMLValidator` (`InvalidTag`, `InvalidXml`, `InvalidAttr`, `InvalidChar`, tags não fechadas) para PT. Exemplo: "XML malformado na linha 1, coluna 45: as tags <nfeProc>, <NFe>, <infNFe> foram abertas e não foram fechadas (arquivo incompleto ou corrompido; baixe o XML de novo)." Para código desconhecido: "estrutura XML inválida", sem texto em inglês. Ajustar o teste `nfe.test.js:210` para checar que não há palavras em inglês. |
| 6 | **Diretor/arquiteto** (+ dev-painel nos textos) | Decisão da missão de produto: a marca e o título de "cobrança" mudam. Hoje: `MARCA = 'Sem Filtro Export'` (`src/contratos.js:16`) e o título `# Mensagens de cobrança — …` (`src/painel/textos.js:136`). | (a) `src/contratos.js:16`: `MARCA = 'Sem Filtro Compras'`. Atualizar também a descrição em `package.json:4`, o comentário em `cli.js:2` e as asserções em `test/painel.test.js:293`. (b) Título do mensagens.md: `# Acompanhamento de pedidos — {empresa}` (`textos.js:136` + `test/painel.test.js:497`). No mesmo espírito, trocar os rótulos de "cobrança" que o usuário vê: seção "Cobranças" do painel → "Acompanhamento de pedidos"; linhas do terminal em `cli.js:150,155-159,171,190` ("mensagens de cobrança" → "mensagens de acompanhamento"). Os nomes de arquivo (`cobrancas.csv`) e de módulo ficam a critério do arquiteto (mudar exige atualizar `ARQUIVOS_SAIDA`, a ARQUITETURA §7 e os testes). Rodar `npm test` e regerar o exemplo depois da troca. |
| 7 | **Diretor** | O README de usuário não existe (critério 7). | Criar `comprador/README.md` em português simples: como exportar os XMLs (pasta do e-mail, portal da SEFAZ/Ambiente Nacional, ERP, Qive/SIEG), como preencher as planilhas (remeter a `modelos/COMO-PREENCHER.md`, formatar CNPJ como Texto, salvar como CSV UTF-8), como rodar (`npm install`, `node cli.js rodar <pasta> [--hoje]`), como ler o painel (severidades, "o que fazer", cobranças e alertas, "nada foi enviado") e limites (não valida assinatura nem consulta a SEFAZ, sem conversão de unidade, prazos em dias corridos). |

## Melhorias opcionais

- **dev-conferencia:** quando xPed + nItemPed apontarem para um item cujo código **e** descrição não batem com o item da nota, mas existe outro item do mesmo pedido que bate por código, vincular pelo código e emitir VINCULO_PROVAVEL com a frase "o nº do item do pedido na nota (nItemPed=1) parece errado". Hoje um nItemPed errado gera uma cascata de divergências falsas (verificado).
- **dev-conferencia:** PRECO_ACIMA compara `vUnCom` bruto. Se o fornecedor dá desconto na linha (`vDesc`), pode sair falso positivo. Comparar `(vProd − vDesc) / qCom` ou ao menos citar o desconto na mensagem.
- **dev-painel:** a ordem das seções diverge do §7 (Mensagens vêm antes de "Pedidos por status"). Ou se ajusta o §7 (decisão do arquiteto), ou se ajusta o painel.
- **dev-painel:** trocar "CNPJ certo da fábrica" por "CNPJ certo da empresa" em `ACAO_SUGERIDA.DESTINATARIO_DIFERENTE` (produto genérico).
- **arquiteto (cli.js):** o resumo "Pedidos:" omite os cancelados. Incluir "· N cancelado(s)" para a soma fechar com o total de pedidos.
- **arquiteto (exemplo):** os celulares fictícios `(47) 90000-000x` têm formato de celular válido. Vale registrar no exemplo que são inventados, ou usar um padrão sem chance de existir.
