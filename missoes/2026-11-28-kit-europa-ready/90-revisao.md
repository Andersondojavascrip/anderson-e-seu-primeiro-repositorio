# 90 · Revisão de Qualidade: Kit Europa-Ready

Revisor: crítico (QC). Data: 28/11/2026. Dois ciclos; o ciclo 2 é o final.

---

## Ciclo 1 (resumo)

**Veredito do ciclo 1: REPROVADO.**

| Critério | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|
| Nota | 8 | 8 | 6 | 9 | 8 | 5 | 8 |

Foram 10 correções obrigatórias:
1. Garantia: o 02 prometia devolução, e o 05 dizia "não reembolsável".
2. Preço: o 05 dizia "a partir de R$ 6.000"; o 02 tratava R$ 8.000 como tabela.
3. O 05 não usava a cláusula de limite do 03.
4. A conta "fechar até ~05/12 para entregar antes de 30/12" não fechava no calendário, e o enquadramento da EUDR estava errado.
5. O 02 dizia "3 semanas"; o 05, "2 a 3 semanas após os documentos".
6. O 05 usava "Pasta de origem" em vez de "dossiê" e não dizia o idioma de entrega.
7. O 03 não tinha campo para a DDS do importador nem informava o idioma de envio.
8. A proposta não cabia em 1 página.
9. O rodapé do HTML estava em PT e fixava a marca "Sem Filtro Studios".
10. No 01, a Caftor aparecia com 625 embarques e um telefone sem fonte.

---

## Ciclo 2 (final)

### Veredito
**APROVADO.** Todas as notas são ≥ 8.

### Verificação feita
- Reli 01 a 05, o HTML e o 04, e procurei por grep os termos que motivaram as correções. Não restou nenhum de "Pasta de origem", "a partir de R$", "~05/12", "não reembolsável", "625" nem "Sem Filtro" nas entregas. "Sem Filtro" só aparece no 00-plano, como opção de marca.
- Renderizei o HTML com Playwright a 390 px nos 3 idiomas. O resultado: scrollWidth = 390, 6 cards, 6 linhas de contêiner com as mesmas unidades (272/532/91/202/432/811), 4 etapas de rastreabilidade, `fBy` traduzido com placeholder ([YOUR BRAND] / [IHRE MARKE] / [SU MARCA]) e 0 erros de JS. A grade das etapas passou para 2 colunas a partir de 700 px e 4 colunas a partir de 1040 px, sem item sobrando.

### Conferência das 10 correções
| # | Status | Evidência |
|---|---|---|
| 1 Garantia | OK | A frase é idêntica no 05 (seção "Garantia" e Condição 6, "reembolsável apenas na hipótese da Garantia") e no 02 (Fechamento, l. 276). O 02 ainda diz "Não mude a frase na hora". |
| 2 Preço | OK | O 05 traz "R$ 8.000 (tabela)" e "Condição de fundador… R$ 6.000". O WhatsApp diz "R$ 8 mil de tabela; R$ 6 mil na condição de fundador". Tudo igual ao 02. |
| 3 Cláusula do 03 | OK | A Condição 3 do 05 traz a cláusula do 03 sem alteração, com os complementos (aprovação de preços e teto) separados. |
| 4 Prazo/EUDR | OK | A nota 2 do 05 diz que a data não é prazo de entrega do pacote; o corte para entrega em dezembro é assinatura até 01/12 (terça) e documentos até 04/12, o que dá entrega em até 25/12. A objeção 5 e o F2 do 02 trazem o mesmo argumento ("qualquer pedido novo"), e a tabela do "Nunca diga" ganhou "Dá pra entregar antes de 30/12". |
| 5 Prazo 2–3 semanas | OK | As objeções 3 e 4 e o Fechamento do 02 usam "2 a 3 semanas depois de receber os documentos e as fotos". A garantia usa "3 semanas" como teto, o que é coerente. |
| 6 Termo e idioma | OK | O 05 diz "Dossiê de origem da madeira (pasta de documentos), em inglês, com versão em português". O termo aparece igual nas Condições 2 e 4 e no WhatsApp. |
| 7 DDS no 03 | OK | O 03 tem o campo "Nº de referência da DDS (TRACES)", preenchido pelo importador, na capa (l. 74) e no registro de versões (l. 141). A versão em inglês com títulos bilíngues aparece nas l. 75 e 146. |
| 8 1 página | OK | A página 1 tem só o Pacote. A página 2 é opcional e traz o Funil Europa. A lista "O que preciso de você" foi enxugada para 3 itens. |
| 9 Rodapé HTML | OK | A chave `fBy` foi traduzida nos 3 idiomas, com a marca como placeholder. O 04 (passo 2) explica como trocar. |
| 10 Caftor | OK | O 01 traz "314 embarques para os EUA no perfil citado", o mesmo número que a checagem externa achou no Panjiva. O telefone sem fonte foi removido. |

Bônus aplicados das melhorias opcionais:
- A 4ª etapa do HTML traz as provas das letras g e h, nos 3 idiomas, com a terminologia correta.
- O HTML passou de "largest cluster", sem fonte, para "São Bento do Sul furniture cluster".
- O 04 avisa que `heroLead` e `s4` são promessas e devem ser ajustadas para cada fábrica real.
- O 02 recomenda não citar na conversa os compradores vistos no Panjiva.

### Notas por critério
| Critério | Nota | Evidência |
|---|---|---|
| 1. Lista ≥15 fábricas reais com fonte e critério explícito | **8** | São 22 fábricas reais, cada uma com link público, e o critério A/B/C está explícito. A Caftor foi corrigida. A nota não sobe porque o porte segue "n/d" em 21 de 22 fábricas, então o 3º eixo do critério depende da conversa (ver pendência P-1). |
| 2. Roteiro e mensagens prontos, português natural de SC, P3/P4 | **9** | O tom é local, as perguntas estão marcadas [P3]/[P4], há planilha e cortes de leitura, e preço, prazo e garantia estão alinhados ao 05. Desconto leve: a frase da objeção 3 ficou truncada ("a IA me ajuda a fazer em 2 a 3 semanas depois de receber os documentos e as fotos o que levaria 3 meses"). |
| 3. Proposta 1 página | **9** | A página 1 tem problema, entrega, prazo, preço [HIPÓTESE], garantia [HIPÓTESE], o que não inclui e próximos passos. O Funil Europa está separado na página 2. As Condições trazem a cláusula do 03 literal. |
| 4. Catálogo demo trilíngue, campos técnicos, mobile | **9** | Todos os campos pedidos estão presentes, os 3 idiomas estão corretos, o layout foi verificado a 390 px e a seção de rastreabilidade agora cobre a–h. |
| 5. Dossiê EUDR fiel + aviso de limite | **9** | O modelo cobre o Art. 9(1) a–h e a geolocalização no formato do TRACES, tem campo para a DDS do operador, versão em inglês, as seções "É / NÃO É" e a cláusula pronta. Os itens que não li no EUR-Lex seguem marcados com [CONFERIR]. |
| 6. Coerência entre peças | **9** | Preço (8.000 de tabela / 6.000 de fundador para 3 fábricas), prazo (2 a 3 semanas após os documentos), garantia (frase idêntica), limite ("organização documental, não certificação", com a cláusula do 03 no 05), termo ("dossiê de origem da madeira"), códigos HS dentro do Anexo I do 03 e marca como placeholder: tudo bate entre 02, 03, 04, 05 e HTML. |
| 7. Nada inventado; fontes; hipóteses marcadas | **9** | Não há dado pessoal nem dado de terceiro sem fonte. Nenhuma peça promete conformidade ou pedidos. Preço, garantia, códigos HS e números da demo estão marcados como [HIPÓTESE]. |

### Correções obrigatórias
Nenhuma.

### Pendências declaradas (não bloqueiam a entrega, mas precisam de dono e prazo)
| # | Pendência | Dono | Quando |
|---|---|---|---|
| P-1 | O porte (número de funcionários) de 21 das 22 fábricas é desconhecido. O critério A depende disso. | Fundador | Na hora de cada conversa (pergunta pronta no 01, "Lacunas"), ou antes, pela faixa de funcionários no LinkedIn. |
| P-2 | Validar com advogado as Condições 1 a 6, a garantia, a cláusula de limite, o "pedido originado" e a LGPD dos fornecedores pessoa física. | Fundador + advogado | Antes do 1º contrato assinado. |
| P-3 | Confirmar com o despachante os HS/NC de cada linha e se o assento de madeira (9401) tem prazo de 30/06/2027 para importador micro ou pequeno. | Fundador + despachante parceiro | Antes de publicar o catálogo de uma fábrica real. |
| P-4 | Conferir no EUR-Lex o Art. 9(1) vigente, o Anexo I após o Reg. Delegado 2026/2102 (as datas divergem entre fontes) e os campos do GeoJSON do TRACES. | Especialista EUDR | Antes da 1ª entrega de dossiê. |
| P-5 | Fechar o despachante parceiro: a ficha de cotação diz "conferida por despachante". | Fundador | Antes de enviar a 1ª proposta. |
| P-6 | Decidir a marca e trocar `[SUA MARCA]` / `fBy`. | Fundador | Antes da 1ª conversa (vale também para o cartão). |

### Melhorias opcionais
- 02, objeção 3: reescrever como "a IA me ajuda a fazer, em 2 a 3 semanas depois de receber os documentos e as fotos, o que levaria 3 meses".
- 02, planilha: incluir a coluna `hs_principal` (9401 × 9403).
- 05: o título interno "## Proposta (1 página)" e a nota "Revisão 2…" podem sair da versão impressa.
- HTML ES: "Solicite un presupuesto" soa mais natural na Espanha que "cotización".
