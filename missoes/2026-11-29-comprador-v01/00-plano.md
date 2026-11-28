# Plano da Missão: Comprador Assistente v0.1 — Sem Filtro Export

- **Slug:** 2026-11-29-comprador-v01
- **Pedido original:** "Agora pode criar o sistema depois do de móveis" (Ideia 2 do ranking: Comprador assistente, plano B vendido às mesmas fábricas)
- **Status:** em execução
- **Base:** missoes/2026-11-28-advogado-do-diabo-ideias/ENTREGA.md (Ideia 2), padrões de código de `motor/`

## Objetivo final
Ao final teremos: um programa (CLI Node.js) em `comprador/` que, a partir da planilha de pedidos de compra de uma fábrica e da pasta de XMLs de NF-e recebidas, confere pedido × nota, aponta divergências, lista pedidos atrasados/perto do prazo com a mensagem de cobrança pronta por fornecedor e gera um painel HTML único.

## Entregável
Código em `comprador/` com testes, planilha-modelo, exemplo fictício (pedidos + XMLs de NF-e fictícios) e README em português.

## Critérios de sucesso
1. `npm test` passa (node:test), sem rede.
2. `node cli.js rodar exemplos/fabrica-exemplo [--hoje AAAA-MM-DD]` gera `painel.html`, `divergencias.csv`, `cobrancas.csv` e `mensagens.md` sem erro.
3. Leitura de NF-e (layout 4.00, `nfeProc`/`NFe`/`infNFe`): emitente (CNPJ, nome), número/série, data de emissão, itens (cProd, xProd, NCM, CFOP, uCom, qCom, vUnCom, vProd) e vínculo com pedido via `xPed`/`nItemPed` quando existirem; fallback de vínculo por fornecedor + código/descrição do item, marcado como "vínculo provável".
4. Conferência correta e testada: item não pedido, quantidade a maior/menor, preço unitário acima da tolerância (configurável, padrão 2%), fornecedor (CNPJ) diferente do pedido, NF duplicada, pedido sem NF após o prazo.
5. Cobrança: classifica pedidos (em dia / vence em ≤ N dias / atrasado / entregue parcial / entregue), gera mensagem educada e objetiva por fornecedor agrupando seus pedidos, com link `wa.me` (só se houver celular) e assunto/corpo de e-mail; NÃO envia nada automaticamente.
6. Segurança e dados: escape de HTML, neutralização de fórmulas em CSV, leitura UTF-8/ANSI com aviso (como no motor), nenhum dado de empresa real, CNPJs/chaves de exemplo claramente fictícios.
7. README em português simples: como exportar os XMLs (pasta de e-mail, portal SEFAZ, ERP, Qive/SIEG), como preencher a planilha de pedidos, como rodar, como ler o painel.

## Premissas e restrições
- Node 22, ESM, JS puro. Dependências: no máximo `fast-xml-parser` (ou parser próprio, se simples e robusto) e `zod`. Sem IA na v0.1 (mensagens por modelo de texto).
- Reaproveitar padrões do `motor/` (leitor CSV, texto UTF-8/ANSI, csv seguro) COPIANDO para `comprador/src/comum/` (os dois produtos ficam independentes).
- Sem envio automático de WhatsApp/e-mail (política do WhatsApp; humano clica).
- Não substitui o ERP nem faz manifestação na SEFAZ.

## Time
| Codinome | Papel | Missão | Depende de | Entrega |
|---|---|---|---|---|
| arquiteto | Arquiteto sênior | Estrutura, contratos, CLI, leitores, modelos, exemplo com XMLs | — | comprador/ (esqueleto + ARQUITETURA.md) |
| dev-conferencia | Dev sênior fiscal/NF-e | Parser NF-e + conferência pedido×nota | arquiteto | src/nfe, src/conferencia + testes |
| dev-cobranca | Dev sênior + comprador industrial | Classificação de prazos + mensagens | arquiteto | src/cobranca + testes |
| dev-painel | Dev front-end | Painel HTML + CSVs de saída | arquiteto | src/painel + testes |
| critico | QC | Revisão executando | todos | 90-revisao.md |

## Ondas
- Onda 1: arquiteto
- Onda 2: dev-conferencia, dev-cobranca, dev-painel (paralelo)
- Onda 3: critico → correções
- Final: README + ENTREGA.md
