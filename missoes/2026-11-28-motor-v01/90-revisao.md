# Revisão de QC: Motor de Entrega v0.1

- **Revisor:** critico (QC)
- **Data:** 2026-11-28
- **Escopo:** `motor/` inteiro (ARQUITETURA.md, cli.js, src/*, test/*, modelos/*, exemplos/*, README.md), saídas reais do CLI, renderização em navegador (Playwright/Chromium) e testes de robustez com entradas ruins.

## Veredito
**APROVADO** no Ciclo 2 (final). Todas as notas são ≥ 8. As 5 correções obrigatórias do Ciclo 1 foram aplicadas, e eu as verifiquei executando os testes e o CLI, não só lendo o código. As pendências de nota < 8: nenhuma. Os itens em aberto são opcionais (ver "Pendências declaradas").

---

## Ciclo 1 (resumo): REPROVADO

O que já estava bom:
- 119/119 testes passavam.
- Os números do 40'HC estavam corretos (272/532/91/202/432/811).
- O CSV-BR estava certo (BOM, `;` e vírgula decimal).
- O GeoJSON era válido, com 6 casas.
- O escape de HTML resistiu a `<script>`, `onerror`, `onload` e `javascript:`.
- O SDK era usado corretamente, conferido contra os `.d.ts` 1.14.0.
- As páginas não tinham scroll horizontal a 390 px e a troca de idioma funcionava.

| Critério | Nota C1 |
|---|---|
| 1. Testes | 9 |
| 2. CLI gera tudo e avisa | 7 |
| 3. IA / SDK | 9 |
| 4. Contêiner | 10 |
| 5. Geolocalização | 7 |
| 6. Limites e dados | 7 |
| 7. README | 8 (fora do veredito) |

Correções obrigatórias do Ciclo 1:
1. CSV em Windows-1252 virava `�` em silêncio.
2. O COMO-PREENCHER e o README mandavam salvar no "CSV" comum, que sai em ANSI.
3. Lat/lon trocadas ou ponto fora do Brasil eram só ressalva, e o lote entrava no GeoJSON.
4. O mapa da cadeia atribuía o CAR de T-12 a T-15.
5. Havia injeção de fórmula (`=HYPERLINK`) nos 3 CSVs.

Também houve melhorias opcionais: erro em cascata, caminhos `../`, HTML cru no .md, rótulos do dossiê e outras.

---

## Ciclo 2 (final)

### O que foi reexecutado (evidência)

| Verificação | Resultado |
|---|---|
| `npm test` | **130 testes, 130 passam, 0 falham.** Testes novos: decodificação 1252 (`entrada.test.js:364`), CSV injection (`cotacao.test.js:293`, `dossie.test.js:397`), lat/lon trocadas e fora do Brasil fora do GeoJSON (`dossie.test.js:159, 354`) e CAR por talhão (`dossie.test.js:383-384`). |
| CLI no exemplo (`--sem-ia`) | Exit 0, "Tudo gerado.". O 40'HC continua 272/532/91/202/432/811. O `cotacao-br.csv` é **idêntico byte a byte** ao do Ciclo 1 (a neutralização não afetou dados legítimos, e os 3 CSVs do exemplo têm 0 campos com `'`). |
| #1 CSV em Windows-1252 | Com `produtos.csv` gravado em cp1252, o resumo avisa: "Arquivo produtos.csv estava em ANSI (Windows-1252); convertido para UTF-8. Da próxima vez salve como "CSV UTF-8 (delimitado por vírgulas)" no Excel.". Há **0 `�`** nos 3 HTML, no .md e nos 3 CSVs, e o catálogo mostra "Pernas removíveis". `fabrica.json` em cp1252 também é convertido com aviso. |
| #2 Documentação | `modelos/COMO-PREENCHER.md:6-8` e `README.md:41` mandam usar "CSV UTF-8 (delimitado por vírgulas)", com o caminho Arquivo → Salvar como → Tipo. |
| #3 Lat/lon trocadas ou fora do Brasil | L-2026-01 com `-49.553862, -26.284517` e L-2026-04 com `26.297841, 49.418273`: os dois **saem de `lotes.geojson`** (0 ocorrências) e não ganham arquivo por lote (só existem `L-2026-02/03.geojson`). O dossiê mostra `INVALID — excluded from GeoJSON (see section 6)`, e `dossie-lacunas.csv` tem `bloqueia;lote;L-2026-01;"Geolocalização inválida: as coordenadas parecem com latitude e longitude trocadas…"`. |
| #4 CAR por talhão | `dossie-eudr.md:64`: `Sítio Exemplo Beta (fictício), São Bento do Sul/SC; plot T-12 (CAR SC-FICTICIO-0000003), plot T-15 (CAR MISSING)`. A contradição com as seções 3 e 6 acabou. |
| #5 Injeção de fórmula | `=HYPERLINK(…)`, `+1+1` e `@SUM(A1)` no nome do produto e `-Sitio=cmd` no imóvel saem como `'=HYPERLINK…`, `'+1+1`, `'@SUM(A1)` e `'-Sitio=cmd` em cotacao.csv, cotacao-br.csv e dossie-lacunas.csv. Números negativos e decimais não mudam. |
| Caminho `../` | `foto=../../../../etc/x.png` e `arquivo_geojson=../../ansi/geo/…` dão erro claro: "aponta para fora da pasta da fábrica; coloque o arquivo dentro dela" (exit 1). |
| Erro em cascata | Com `altura_cm` 0 sai **1 problema** (antes eram 4, com "produto não existe"). |
| XSS (regressão) | Nos 3 HTML: 0 diálogos, 0 elementos injetados e só o `<script>` próprio do catálogo. O `.md` agora escapa HTML (`&lt;script&gt;`). |
| Playwright 390 / 1280 px (regressão) | Nenhuma página tem scroll horizontal, não há erros de console nem requisições externas. EN→DE→ES troca o painel, o `lang`, o título e o `#lang`, e o idioma persiste após o reload. |
| Segurança (regressão) | Não há `child_process`, `eval` nem segredo no código. A leitura agora fica restrita à pasta da fábrica (`src/entrada/texto.js`). |

### Notas por critério (Ciclo 2)

| Critério | Nota | Evidência |
|---|---|---|
| 1. `npm test` passa, cobre 3 módulos + leitura, sem API real | **9** | 130/130, cobrindo todas as correções. A tradução usa mock e não chama a rede. Continua sem teste ponta a ponta de `executar()` (opcional). |
| 2. CLI gera tudo sem chave e avisa o que ficou sem IA | **9** | Exit 0 e 12 arquivos no exemplo, com aviso de tradução consolidado. O caminho real (Excel pt-BR em ANSI) agora funciona e avisa. Os erros de planilha vêm sem cascata. |
| 3. IA com SDK oficial, `claude-opus-5-5`, zod, refusal, erros tipados | **9** | Sem mudança desde o C1 (já correto contra os `.d.ts`). Com a API inacessível, o CLI avisa e segue. Continua tudo numa chamada única, e um `max_tokens` descarta a tradução inteira (opcional). |
| 4. Cálculo de contêiner correto e verificável | **10** | Números da demo idênticos e CSV byte a byte igual ao C1. Premissas marcadas `[HIPÓTESE]`. |
| 5. Validação de geolocalização EUDR | **9** | Os erros bloqueantes agora cobrem também lat/lon trocadas e ponto fora do país. Lote inválido não entra em nenhum GeoJSON. As mensagens em PT são acionáveis. A seção 3 rotula `lat …, lon …`. |
| 6. Limites do kit, marca e nenhum dado inventado | **9** | A cláusula é literal, o aviso aparece em EN/DE/ES, a marca está presente e os dados são fictícios. O CAR agora vem por talhão, sem atribuição indevida. Não há "compliant" nem "certified". |
| 7. README em português simples | **9** | Cobre instalar, exemplo, fábrica real com "CSV UTF-8", IA opcional sem pôr a chave em arquivo, roteiro da reunião e o que conferir. |

### Correções obrigatórias
Nenhuma.

### Pendências declaradas (opcionais, nenhuma bloqueia a entrega)
- **arquiteto (`src/entrada/texto.js:26`):** o aviso de ANSI é o mesmo para qualquer arquivo. Para `fabrica.json` e `.geojson`, ele diz "salve como CSV UTF-8 … no Excel", o que não se aplica. Usar um texto por tipo, por exemplo "salve em UTF-8 no Bloco de Notas" para JSON.
- **dev-catalogo (`src/traducao`):** dividir a chamada de IA em lotes (~25 produtos) para que um `max_tokens` não descarte a tradução de fábricas grandes.
- **dev-catalogo (glossário DE):** "Massivholz Plantagenkiefer" soa como etiqueta. A forma usual é "Kiefer massiv" ou "massive Plantagenkiefer". Revisão de nativo, que já está nos avisos.
- **dev-cotacao:** em `cotacao.csv`, o HS `9403.60` vira `9403.6` no Excel en-US.
- **arquiteto:** criar um teste ponta a ponta de `executar()` (exit 0, 12 arquivos, números do 40'HC). Também dar um slug de fallback quando o nome da fábrica não tem letras nem números.
