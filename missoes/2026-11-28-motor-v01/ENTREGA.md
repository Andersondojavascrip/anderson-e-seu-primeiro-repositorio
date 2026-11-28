# ENTREGA: Motor de Entrega v0.1, Sem Filtro Export

## Resumo executivo
O programa está em `motor/`. Ele lê a planilha de produtos, lotes e fornecedores de uma fábrica e gera em segundos:
**catálogo EN/DE/ES**, **ficha de cotação de contêiner** (HTML + CSV internacional + CSV para Excel PT-BR) e
**dossiê de origem da madeira EUDR** (HTML/MD + GeoJSON + lista de lacunas para a fábrica).
São **130 testes automatizados** passando. Foi construído por 4 agentes (arquiteto e 3 desenvolvedores em paralelo) e
reprovado pelo crítico no ciclo 1 (acentos do Excel, coordenadas trocadas, CAR, injeção de fórmula). Após as correções, foi aprovado no ciclo 2.

## Como usar (resumo; guia completo em `motor/README.md`)
```
cd motor
npm install                                  # uma vez
node cli.js gerar exemplos/fabrica-exemplo   # testar
node cli.js gerar fabricas/<nome-da-fabrica> # fábrica real (copie modelos/ e preencha)
```
Saída em `motor/saida/<fabrica>/`.

## O que o motor faz
| Módulo | Faz | Proteções |
|---|---|---|
| Entrada | Lê CSV com `;` ou `,`, BOM, aspas, UTF-8 ou ANSI (converte e avisa), valida tudo com erro em PT por arquivo/linha/coluna | Caminhos só dentro da pasta da fábrica; sem erro em cascata |
| Tradução | Glossário técnico PT→EN/DE/ES; textos livres via Claude (`claude-opus-5-5`, saída estruturada validada, fallback do servidor em caso de recusa) | Sem chave ou com falha: nunca traduz por chute, marca "pendente" |
| Catálogo | HTML único, offline, celular, claro/escuro, seletor EN/DE/ES, fotos opcionais | Escape de HTML (testado com `<script>`); aviso EUDR; HS "confirm with forwarder" |
| Cotação | Peças por 20'/40'/40'HC por volume **e** peso, ocupação, FOB por contêiner | Frete/seguro nunca inventados; capacidades configuráveis [HIPÓTESE]; CSV anti-fórmula |
| Dossiê | Estrutura do modelo do kit, CAR por talhão, prova pós-31/12/2020, legalidade, lacunas automáticas | Validação GeoJSON (ponto ≤ 4 ha, polígono fechado, 6 casas, área ±10 %, lat/lon trocadas = erro); cláusula de limite literal; nenhuma promessa de conformidade |

## Avaliação de qualidade (crítico)
| Critério | Ciclo 1 | Final |
|---|---|---|
| 1. Testes | 9 | 9 |
| 2. CLI gera tudo e avisa | 7 | 9 |
| 3. Tradução por IA com o SDK oficial | 9 | 9 |
| 4. Cálculo de contêiner | 10 | 10 |
| 5. Validação de geolocalização | 7 | 9 |
| 6. Limites do kit e dados | 7 | 9 |
| 7. README | 8 | 9 |

## Pendências e riscos
- **A tradução por IA não foi testada contra a API real**, porque não há chave neste ambiente. O código foi conferido contra o SDK instalado e testado com respostas simuladas. A primeira execução com a chave precisa ser acompanhada.
- **As capacidades dos contêineres** (20DV 28 m³ / 40DV 58 m³ / 40HC 68 m³ e pesos máximos) são [HIPÓTESE]. O despachante confirma e você ajusta em `src/contratos.js`.
- **O glossário DE/ES** precisa de revisão por falante nativo (ex.: "Massivholz Plantagenkiefer").
- Melhorias opcionais para a v0.2:
  - dividir a chamada de IA em lotes, para fábricas grandes;
  - corrigir o HS que perde o zero no Excel em inglês;
  - ajustar o texto do aviso de ANSI para os arquivos JSON;
  - criar um teste ponta a ponta do CLI;
  - definir um nome padrão para a pasta de saída.
- O dossiê continua sendo organização documental, não certificação. Os limites jurídicos do kit seguem valendo (advogado antes do 1º contrato).

## Próximos passos
1. **Rodar no seu computador** com a fábrica de exemplo e abrir os 3 HTML (10 minutos).
2. **Criar a chave da API** (console.anthropic.com) e rodar uma vez com IA, para validar a tradução real.
3. **Usar na primeira reunião:** preencher 2 ou 3 produtos da fábrica ao vivo e mostrar o catálogo dela em alemão.

## Arquivos da missão
00-plano.md · prompts/ · 90-revisao.md · código em `motor/` (README.md, ARQUITETURA.md, src/, test/, modelos/, exemplos/)
