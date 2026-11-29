# 90 — Revisão do Controle de Qualidade

- **Revisor:** critico (QC) · **Data:** 29/11/2026 · **Ciclos:** 2 (o 2º é o final)
- **Lido no ciclo 2:** `01-dores.md`, `02-segmentos.md`, `03-concorrencia.md` e `04-produto.md`, versões corrigidas.
- **Executado no ciclo 2:**
  - `npm test` em `comprador/`: **147 testes, 147 passam, 0 falham**. Confere com o 04.
  - Contagem de caracteres por script nas mensagens do 04: móveis 357, roteiro construtora 389, metalúrgica 373, contador 367. Todas conferem com o declarado e ficam abaixo de 450.
  - Conferência das somas da tabela /35 do 02, linha a linha: **todas corretas**.

---

## Veredito
**APROVADO.** No ciclo 2, todas as notas ficaram em 8 ou mais.

Ficaram 4 pendências menores de coerência e 5 validações externas. Elas estão declaradas no fim deste arquivo e devem constar na ENTREGA.

---

## Ciclo 1 (resumo)

**Veredito: REPROVADO.**

| Critério | Nota |
|---|---|
| C1. Dores com fonte | 8 |
| C2. Segmentos com critério | 6 |
| C3. Concorrentes e gaps | 7 |
| C4. Núcleo, módulos e v0.1 | 7 |
| C5. Anúncios e mensagens | 6 |
| C6. Coerência com a validação | 6 |

**Problemas centrais:**
1. **Construtora em 1º sem base.** O Sienge GO já disputa a construtora pequena, o Planalto Norte não tem entidade de construção e a aderência estava inflada.
2. **Carga subestimada.** O 04 previa 6–10 h/mês por cliente, e a conta com as tarefas descritas dá 25–40 h. O teto de 5 mensais contradizia o teto de 28/11.
3. **Clientes inventados nas mensagens.** Frases como "Trabalho com indústrias da região" e "Ajudo fábricas" falavam de clientes que não existem, e a prospecção era por WhatsApp frio.
4. **Estado do código desatualizado no 04.**
5. **Contradições entre agentes:** 6x1 e âncora CLT.

Foram emitidas 15 correções obrigatórias: #1–#14 para os agentes e #15 para o Diretor.

**Checagens na web do ciclo 1:**
- EC 141/2026 promulgada em 16/10/2026: [Movimento Econômico](https://movimentoeconomico.com.br/trabalho/2026/10/16/congresso-promulga-emenda-do-fim-da-6x1-e-escala-5x2-comeca-em-60-dias/) e [Canal Rural](https://www.canalrural.com.br/politica/congresso-promulga-fim-da-6x1-novas-regras-comecam-a-valer-em-60-dias/).
- "Debt collection" é categoria proibida na política do WhatsApp Business: [business.whatsapp.com/policy](https://business.whatsapp.com/policy).
- Sienge GO para construtora pequena: [Sienge](https://sienge.com.br/blog/funcionario-digital-sienge-go/) e [Sienge](https://sienge.com.br/blog/erp-para-pequenas-construtoras/).

---

## Ciclo 2: verificação das correções

| # | Arquivo | Correção | Status | Evidência |
|---|---|---|---|---|
| 1 | 02 | Aderência: construtora 4, móveis 5 | Feita | Tabela /35 e notas de mudança (linhas 125–129) |
| 2 | 02 | Alcance da construtora 3; refazer ranking | Feita | Móveis 29, Metalúrgica 28, Construtora 27. Desempate escrito (Dor, depois Alcance) |
| 3 | 02 | Colunas Concorrência local e Quem decide/paga | Feita | Critérios com escala de 1 a 5 e tabela de evidência por nota. A construtora leva Concorrência 2 por causa do Sienge GO |
| 4 | 03 | Sienge GO com link; ajustar gap 2 e ameaças | Feita | Linha na categoria 3, leitura atualizada e "Exceção em construção" no gap 2 |
| 5 | 03 | EC 141/2026 promulgada | Feita | Linha 113: 42 h em 60 dias, 40 h 12 meses depois |
| 6 | 01 | 76% marcado; 15.022 descartado; contagem corrigida | Feita | Linha 26 com "[dado antigo... não usar como argumento central]". 15.022 riscado como "NÃO USAR". Lançamento = 5, e a nota * explica a vaga 1 |
| 7 | 04 | Estado real do código; semana 1 = testar com XML real | Feita | "Estado verificado" com 147 testes; v0.1 marcada como "existe" |
| 8 | 04 | Móveis em 1º, construtora tática, metalúrgica depois do dia 45 | Feita | "Ordem de ataque"; nota explícita sobre o descarte de 28/11 e o Sienge GO; teste de até 5 contatos com critério de parada |
| 9 | 04 | Carga de 25–40 h, teto de 2 mensais, sem Ampliado, abatimento ou desconto | Feita | Tabela de horas por tarefa; teto ligado ao teto de 28/11; faixa acima de 250 só com operador júnior; regra de "nunca os dois" com contas |
| 10 | 04 | Meta de 2 Raio-X; anúncios só depois do 1º Raio-X | Feita | Critério de validação e sequência de 30 dias |
| 11 | 04 | Sem clientes inventados | Feita | Todas as peças dizem "Estou começando" ou "É um serviço novo". Remessa e retorno: "ainda não oferecemos" |
| 12 | 04 | Tirar "quase sempre" e "Nenhum" | Feita | "Analisei trechos de 16 anúncios... Nas 5 vagas..."; "Não encontrei nenhum anunciando..." |
| 13 | 04 | Número separado; sem WhatsApp frio | Feita | "Regras de WhatsApp (escritas, não opcionais)"; construtora vira roteiro de ligação ou e-mail |
| 14 | 04 | Prazo do Raio-X e limite de responsabilidade | Feita | "a partir do recebimento dos XMLs e dos pedidos"; cláusula de limite no valor do mês, a validar com advogado |
| 15 | ENTREGA (Diretor) | Âncora CLT única | **Pendente (integração)** | O 01, o 03 e o 04 já usam R$ 3.500–4.500. **O 02 ainda traz o fator 1,7–2× e "~R$ 4–5 mil/mês"** (linha 26, "Âncora de custo") |

---

## Notas por critério (ciclo 2)

| Critério | Nota | Evidência |
|---|---|---|
| **C1. Cada dor tem fonte ou [HIPÓTESE]** | **9** | As 12 tarefas têm link ou [HIPÓTESE]. Os dados frágeis agora estão sinalizados: o 76% como antigo, o 15.022 como "NÃO USAR" e a vaga da Implantec como não indexada, com a contagem sem ela. Âncora e 6x1 estão alinhadas com o 03. Resta algo cosmético: a nota * foi inserida no meio da tabela de contagem, o que quebra a renderização das linhas seguintes em Markdown. E o item 2 de "O que isso mostra" ainda chama a vaga de compras de "pacote fixo", mais forte que a evidência. |
| **C2. ≥ 8 segmentos com critério explícito** | **8** | São 13 segmentos e 7 critérios com escala definida, incluindo os dois que faltavam (Concorrência local e Quem decide/paga). As somas conferem e o desempate está escrito. O Top 3 explica por que a construtora caiu. Muitas notas de Concorrência local são [HIPÓTESE] (marcadas). A linha 26 mantém a âncora de R$ 4–5 mil, o que contradiz o 03 (pendência P1). |
| **C3. Concorrentes reais com link e gap para PME** | **9** | O Sienge GO entrou com 2 links e muda a leitura do gap 2 para construtora. A 6x1 está corrigida com fonte. A âncora usa o fator 1,27 e explica por quê. A ressalva de que todas as fontes do GO são do próprio fornecedor está declarada. Falta o preço do GO ("não público"), o que é aceitável. |
| **C4. Núcleo comum + módulos + v0.1 sobre `comprador/` e `motor/`** | **8** | Núcleo N1–N5 claro. O estado do código foi verificado e confere com a minha execução (147/147). A v0.1 é declarada pronta e a semana 1 é de teste com dado real, o que é coerente. A ponte com o `motor/` agora diz qual arquivo vira qual mensagem. Resíduo: a tabela "Módulos por segmento" ainda cita as notas antigas do 02 (Móveis 21, Construtoras 23, Metalúrgica 21, Plástico 20) em vez do total /35 (pendência P2). |
| **C5. Anúncios e mensagens prontos, sem promessa vazia nem dado inventado** | **8** | Os 3 segmentos têm gancho, dor, oferta e CTA. Os textos estão no presente honesto ("Estou começando", "É um serviço novo"), sem % de economia, com fontes listadas e caracteres conferidos. Não há WhatsApp frio: a construtora usa roteiro de ligação, e as mensagens de móveis e metalúrgica só saem depois de visita ou indicação. O post de móveis ("Nas conversas que tenho tido") só é liberado depois do 1º Raio-X, quando será verdade. Resíduo: em "Defesa contra os ERPs", o item 1 ainda abre com o 76%, que o 01 manda não usar como argumento central (pendência P3). É texto interno, não peça de anúncio, por isso não derruba a nota. |
| **C6. Coerência com o plano de validação (MVP mínimo + critério)** | **8** | O MVP mínimo e o critério passa/confirma/para estão escritos, e nada novo é construído antes da venda. A capacidade agora fecha: 2 Raio-X (~24–40 h) mais ~12 conversas, a maioria dentro das visitas do Europa-Ready, cabem em ~40% do mês. O teto de 2 mensais está amarrado ao teto de 28/11, e o checkpoint do dia 45 do Europa-Ready é preservado. O risco "Compras dilui o Europa-Ready" está declarado com mitigação. Ressalva: a divisão 60/40 e a produtividade em dezembro (Natal) seguem como [HIPÓTESE], com plano de estender até 10/01/2027 sem baixar a meta. |

**Resposta direta aos focos do Diretor (ciclo 2):**
- **Construtora em 1º:** resolvido. A construtora agora é teste tático limitado e com critério de parada, e o descarte de 28/11 foi reconhecido por escrito.
- **Preço e horas:** coerentes. O Raio-X sai a R$ 75–125/h e o Padrão a R$ 57–92/h, abaixo da âncora CLT de R$ 3.500–4.500. O Ampliado saiu.
- **WhatsApp:** tratado com prudência. Números separados, texto ao fornecedor só sobre prazo e XML, BSP antes da API.
- **Peças:** prontas e sem cliente inventado.
- **Dados sem fonte:** marcados.
- **Foco do fundador:** realista para 30 dias, porque Compras anda dentro das visitas do Europa-Ready.

---

## Pendências declaradas (para a ENTREGA)

| # | Responsável | Pendência | O que fazer na integração |
|---|---|---|---|
| P1 | Diretor (#15) | O 02 (linha 26) ainda usa fator 1,7–2× e "~R$ 4–5 mil/mês" | Na ENTREGA, usar só R$ 3.500–4.500 (03) com a nota: "01 e 02 usaram fator 1,7–2,0 não verificado; substituído". Se der tempo, corrigir a linha 26 do 02 |
| P2 | Diretor | A tabela "Módulos por segmento" do 04 cita as notas antigas do 02 (21/23/21/20) | Na ENTREGA, citar o total /35 (Móveis 29, Metalúrgica 28, Construtora 27, Plástico 27) |
| P3 | Diretor | O 04, em "Defesa contra os ERPs", item 1, abre com o 76% (dado antigo) | Na ENTREGA, abrir a defesa pelo item 2 (agentes só dentro do ERP, 03) e deixar o 76% como apoio com a ressalva "ano não confirmado" |
| P4 | Diretor (cosmético) | A nota * quebra a tabela de contagem do 01; o 01 ainda diz "pacote fixo" | Ao copiar, mover a nota * para depois da tabela e trocar "pacote fixo" por "padrão recorrente nas 5 vagas de compras" |
| V1 | Fundador | Enquadramento do acompanhamento a fornecedor na política do WhatsApp | Confirmar com um BSP antes de usar a API (P5 de 28/11) |
| V2 | Fundador | Limite de responsabilidade, garantia e LGPD no contrato | Mesma consulta com advogado do P5 de 28/11 |
| V3 | Fundador | Comissão a contador × Código de Ética (NBC PG 01) | Validar antes de pôr a proposta no papel |
| V4 | Fundador | A carga de 25–40 h/mês por cliente é [HIPÓTESE] | Medir as horas dos 2 primeiros clientes e reprecificar se passar de 40 h |
| V5 | Fundador | Volume real de construtoras e fábricas no Planalto Norte | Contagem CNAE × município pelos dados abertos de CNPJ (Dúvida 1 do 02) antes de anúncio pago fora de móveis |

## Melhorias opcionais
- O 04 tem ~4.900 palavras. O tamanho não prejudica a clareza, porque as seções são escaneáveis e as peças estão separadas por segmento. Mesmo assim, na ENTREGA vale resumir "Defesa contra os ERPs" e o "Teste dos 30 dias" em 5 linhas.
- Pedir o preço do Sienge GO como cliente oculto. Isso fecha o tamanho real do nicho "construtora sem ERP de obra".
- Antes de mostrar a um cliente, trocar `MARCA` em `comprador/src/contratos.js` e o título "Mensagens de cobrança" do `mensagens.md`. O 04 já prevê isso na semana 1.
