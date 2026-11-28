# Plano da Missão: Motor de Entrega v0.1 — Sem Filtro Export

- **Slug:** 2026-11-28-motor-v01
- **Pedido original:** "Bora" — construir o sistema (motor de entrega) do Pacote Europa-Ready.
- **Status:** em execução
- **Base:** missoes/2026-11-28-kit-europa-ready/ (demo/catalogo-demo.html, 03-modelo-dossie-eudr.md, 04-catalogo-notas.md, 05-proposta.md)

## Objetivo final
Ao final teremos: um programa (CLI Node.js) em `motor/` que, a partir da planilha de produtos de uma fábrica, gera em minutos o catálogo trilíngue (EN/DE/ES), a ficha de contêiner/cotação e o dossiê de origem da madeira (EUDR) organizado em inglês.

## Entregável
Código em `motor/` com testes automatizados, planilha-modelo, dados de exemplo (fábrica fictícia) e README em português para o fundador usar sem ser programador.

## Critérios de sucesso
1. `npm test` passa (node:test) cobrindo os 3 módulos + leitura da planilha; os testes NÃO chamam a API real.
2. `node motor/cli.js gerar motor/exemplos/fabrica-exemplo` gera, sem chave de API, a pasta de saída com catálogo HTML (EN/DE/ES), ficha de cotação (HTML + CSV) e dossiê (HTML/MD + GeoJSON) — e avisa claramente o que ficou sem tradução por IA.
3. Com `ANTHROPIC_API_KEY`, a tradução usa o SDK oficial `@anthropic-ai/sdk` com o modelo `claude-opus-5-5`, saída estruturada (JSON validado com zod), tratamento de `stop_reason: "refusal"` e erros tipados — sem inventar API do SDK.
4. Cálculo de contêiner correto e verificável (m³ por volume, peças por 20'/40'/40'HC, limite de peso), validado por testes com números conhecidos (bater com a demo: 68 m³ úteis no 40'HC).
5. Validação de geolocalização EUDR: ponto para área ≤ 4 ha, polígono para > 4 ha, WGS84, 6 casas decimais, polígono fechado; erros claros em português.
6. Saídas mantêm os limites do kit: aviso "organização documental, não certificação" no dossiê e no catálogo; marca "Sem Filtro Export"; nenhum dado inventado de empresa real.
7. README em português simples: instalar, preencher a planilha, rodar, onde estão os arquivos, como usar na reunião.

## Premissas e restrições
- Node 22, ESM (`"type": "module"`), JS puro (sem build). Dependências mínimas: `@anthropic-ai/sdk` (1.x), `zod`.
- Entrada: CSV (o Excel salva como CSV) em pasta da fábrica: `fabrica.json`, `produtos.csv`, `lotes.csv`, `fornecedores.csv`.
- Sem chave de API neste ambiente: tradução por IA testada com cliente simulado (mock).
- Não publicar nada; tudo local.

## Domínios
Engenharia de software (Node), comércio exterior (contêiner/Incoterms), EUDR/GeoJSON, i18n/tradução técnica, integração Claude API.

## Time
| Codinome | Papel | Missão | Depende de | Entrega |
|---|---|---|---|---|
| arquiteto | Arquiteto de software sênior | Estrutura, contratos dos módulos, CLI, leitor CSV, planilha-modelo, exemplo | — | motor/ (esqueleto + ARQUITETURA.md) |
| dev-catalogo | Dev sênior front/i18n + Claude API | Gerador de catálogo + tradutor (IA + glossário) | arquiteto | motor/src/catalogo/*, motor/src/traducao/* + testes |
| dev-cotacao | Dev sênior + especialista logística | Calculadora de contêiner e ficha de cotação | arquiteto | motor/src/cotacao/* + testes |
| dev-dossie | Dev sênior + GIS/EUDR | Montador de dossiê + validador GeoJSON | arquiteto | motor/src/dossie/* + testes |
| critico | QC | Revisão, roda testes e CLI | todos | 90-revisao.md |

## Ondas
- Onda 1: arquiteto
- Onda 2: dev-catalogo, dev-cotacao, dev-dossie (paralelo)
- Onda 3: critico → correções
- Final: ENTREGA.md + README
