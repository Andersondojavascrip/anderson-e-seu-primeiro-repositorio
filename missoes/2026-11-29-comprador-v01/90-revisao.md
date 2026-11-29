# Revisão do Controle de Qualidade: Comprador Assistente v0.1

- **Data:** 29/11/2026
- **Revisor:** critico (QC)
- **Escopo:** `comprador/` inteiro (ARQUITETURA.md, README.md, src/, cli.js, test/, modelos/, exemplos/), executado de verdade nos 2 ciclos.
- **Ambiente:** Node 22, Playwright 1.63 (chromium headless), saídas em scratchpad (`qc-comprador/`).

## Veredito
**APROVADO (ciclo 2, final).** Todas as notas são 8 ou mais. As 7 correções obrigatórias do ciclo 1 foram verificadas executando. Restam só pendências menores, declaradas no fim, que não bloqueiam a entrega.

## Notas por critério (ciclo 2)

| Critério | Ciclo 1 | Ciclo 2 | Evidência (ciclo 2) |
|---|---|---|---|
| 1. `npm test` passa, sem rede | 10 | **10** | **159/159** ok (eram 147). Testes novos: apóstrofo, alertas, pasta xml vazia, malformado em PT. |
| 2. CLI gera os 4 arquivos sem erro | 8 | **9** | Exemplo com exit 0 e 4 arquivos. `divergencias.csv` e `cobrancas.csv` **byte a byte iguais** às do ciclo 1, que batiam com o gabarito. Com 4 XMLs quebrados, o CLI diz "Gerado, mas 4 XML(s) não foram lidos: veja a lista acima e no painel (seção "Avisos da leitura")…", e o painel lista os 4 arquivos com o motivo, mais "sem protocolo" e homologação. O resumo agora conta os cancelados ("Pedidos (8): … · 1 cancelado(s)"). |
| 3. Leitura de NF-e 4.00 + vínculo | 9 | **9** | Malformado agora em PT: "XML malformado na linha 1, coluna 1 — tags <nfeProc>, <NFe>, <infNFe> não fechadas (o arquivo parece cortado no meio). Peça o XML de novo ao fornecedor…". DOCTYPE, raiz <html> e arquivo vazio continuam claros. |
| 4. Conferência correta e testada | 8 | **9** | Gabarito 10/10 idêntico. O script fiscal próprio dá o mesmo resultado do ciclo 1: tolerância (15,203 não dispara, 15,204 dispara), centavos, duplicada não soma (3 cópias → 600) e NF 1201 sem divergência. **nItemPed errado agora vira VINCULO_PROVAVEL#2 pelo código**, sem a cascata de QUANTIDADE_MAIOR, UNIDADE_DIFERENTE e PEDIDO_SEM_NOTA falsos. Pasta `xml/` vazia gera um aviso "ATENÇÃO: nenhuma nota XML encontrada em xml/… NÃO envie … antes de juntar os XMLs", que aparece no terminal e no painel. |
| 5. Classificação, mensagem e links; nada automático | 7 | **9** | Apóstrofo ("Caixa d'água 500 L"): o painel tem 2 botões "Abrir e-mail" (Serraria e Ferragens) e o mensagens.md tem 2 mailto. No cenário de injeção também passou de 1 para 2 botões. O PC-2026-106 tem um alerta no cartão ("Atenção antes de enviar: a NF 77, emitida por 99.200.002/0002-72 … cita o pedido PC-2026-106 … (ver D005)") e no mensagens.md (`- **Atenção:** …`). O alerta **não entra** no texto enviado: o bloco ` ```text ` é idêntico ao do ciclo 1. |
| 6. Segurança e dados | 9 | **9** | Repeti a injeção (`<script>`, `<img onerror>`, `=HYPERLINK` em planilha e XML): 1 `<script>` (o do painel), 0 `<img`, 0 células CSV começando com `=`. Playwright: 0 erros de console e 0 requisições externas em todos os painéis testados. |
| 7. README de usuário | 0 | **8** | `comprador/README.md` (70 linhas, PT simples). Tem: o que gera, instalar, testar com o exemplo, usar com empresa real (modelos, CSV UTF-8, CNPJ como Texto), de onde tirar os XMLs (e-mail, contador, ERP, portal da NF-e, Qive/SIEG), como ler o painel (incluindo alertas e Avisos da leitura), alerta de pasta xml vazia e limites (assinatura/SEFAZ, LGPD, API do WhatsApp). Desconto: a afirmação "as mensagens tratam só de prazo de entrega **e envio do XML**" não é verdadeira, porque o texto gerado não pede o XML. Ver pendência P1. |

### Verificações do ciclo 2

| Caso | Ciclo 1 | Ciclo 2 |
|---|---|---|
| Gabarito do exemplo (10 divergências, 8 status, 3 mensagens) | ok | **ok**: CSVs idênticos. No mensagens.md mudam só a marca, o título, o alerta da Ferragens e os links (agora com `( )` codificados). |
| Painel a 390 px (exemplo, XML quebrado, injeção) | ok | **ok** nos 3: scrollWidth 390, nada fora da largura, Copiar → "Copiado!", texto do wa.me = texto exibido, filtro ok, sem JS ok, 0 erros, 0 externas. |
| Apóstrofo | botão de e-mail sumia | **corrigido** |
| Pasta `xml/` vazia | silêncio | **ATENÇÃO** no terminal e no painel |
| XML quebrado | só no terminal, em inglês | **PT, com linha/coluna, no painel**, e o CLI não diz "Tudo gerado." |
| PC-2026-106 × NF 77 da filial | sem alerta | **alerta fora do texto enviado** |
| Marca e títulos | "Sem Filtro Export", "Mensagens de cobrança" | **"Sem Filtro Compras"** no painel, no md e no rodapé. **"Acompanhamento de pedidos"** no título do md e na seção do painel. CLI: "mensagens de acompanhamento". `grep "Sem Filtro Export"` no código, nos testes e nos docs: 0 ocorrências. |
| README | ausente | **presente** (ver nota 7) |

## Avaliação de política do WhatsApp (mantida do ciclo 1)
O texto enviado **não se enquadra como cobrança de dívidas**. É a empresa compradora (quem deve o pagamento) pedindo ao fornecedor a data de entrega de mercadoria já pedida. É um follow-up de entrega B2B: não fala de valor, débito, juros nem negativação, e não se dirige a pessoa física devedora. O envio é manual pelo link click-to-chat, sem a API e sem automação. Com a troca de rótulos para "Acompanhamento de pedidos", o risco de leitura errada caiu. A avaliação vem da natureza do texto. Não citei a política palavra por palavra: antes de qualquer envio via API, confirmar com um provedor oficial (o README já diz isso).

## Ciclo 1 (resumo)
- **Veredito:** REPROVADO. Notas 10 / 8 / 9 / 8 / **7** / 9 / **0**.
- **Pontos fortes já no ciclo 1:** 147 testes; gabarito 100%; painel a 390 px limpo; injeção HTML/CSV bloqueada; tolerância, centavos e duplicadas corretos; sem rede nem child_process; DOCTYPE recusado.
- **7 correções obrigatórias, todas verificadas no ciclo 2:**
  1. dev-cobranca: apóstrofo derrubava o mailto. **OK**
  2. arquiteto + dev-painel: avisos e XMLs com erro no painel; CLI sem "Tudo gerado." com XML não lido. **OK**
  3. dev-conferencia: aviso de pasta `xml/` vazia. **OK**
  4. dev-cobranca + arquiteto + dev-painel: `alertas` para pedido citado por nota de outro CNPJ ou por item cancelado. **OK**
  5. dev-conferencia: XML malformado com mensagem em PT. **OK**
  6. Diretor/arquiteto: marca "Sem Filtro Compras" e "Acompanhamento de pedidos". **OK**
  7. Diretor: README. **OK** (nota 8)
- **Opcionais aplicados:** nItemPed errado → vínculo pelo código sem cascata (verificado), cancelados no resumo (verificado), "empresa" nas ações.

## Correções obrigatórias
Nenhuma. Ciclo final: o que segue fica como pendência declarada.

## Pendências declaradas (não bloqueiam a v0.1)

| # | Responsável | Pendência | Correção sugerida |
|---|---|---|---|
| P1 | Diretor | O README diz que as mensagens tratam de "prazo de entrega **e envio do XML**", mas o texto gerado não pede o XML. | Tirar "e envio do XML", ou incluir no modelo da mensagem um pedido opcional do XML. |
| P2 | arquiteto (entrada), dev-conferencia (nfe), dev-cobranca (alerta) | A palavra "cobrança" sobrou em textos que o usuário vê, contra a decisão de produto. Locais: `src/entrada/index.js:321` ("a cobrança de X sai sem link"), `:346` ("a cobrança sai s…"), `:350` ("mensagem de cobrança"); `src/nfe/index.js:33` ("NÃO envie cobranças"); alertas em `src/cobranca/index.js:51,53` ("antes de cobrar"). O arquivo `cobrancas.csv` mantém o nome, o que é aceitável por compatibilidade. | Trocar por "mensagem de acompanhamento" / "antes de enviar a mensagem". Ajustar os testes que casam esses textos. |
| P3 | arquiteto (cli.js) | Com a pasta `xml/` vazia, o aviso ATENÇÃO aparece, mas a última linha continua "Tudo gerado. Abra o painel.html no navegador." | Quando houver aviso ATENÇÃO, terminar com "Gerado, mas sem notas: não envie mensagens antes de juntar os XMLs." |
| P4 | dev-conferencia | PRECO_ACIMA compara `vUnCom` bruto. Desconto na linha (`vDesc`) pode gerar falso positivo. | Comparar `(vProd − vDesc) / qCom`, ou citar o desconto na mensagem. |
| P5 | arquiteto (exemplo) | Os celulares fictícios `(47) 90000-000x` têm formato válido. | Registrar no exemplo que são inventados, ou usar um padrão sem chance de existir. |
