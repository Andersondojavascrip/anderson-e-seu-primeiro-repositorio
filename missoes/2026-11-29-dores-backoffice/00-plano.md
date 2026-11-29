# Plano da Missão: Mapa de dores de back-office e produto horizontal

- **Slug:** 2026-11-29-dores-backoffice
- **Pedido original:** "Faça uma busca minuciosa das dores desses clientes e quais outras empresas e trabalhos também sofrem com essas dores. A gente cria um sistema que consegue anunciar para todas elas."
- **Status:** em execução
- **Contexto:** vaga de Assistente de Compras da Implantec (NF, follow-up de fornecedor, conferência de recebimento); Comprador Assistente v0.1 em construção em `comprador/`; Pacote Europa-Ready em `motor/`.

## Objetivo final
Ao final teremos: o mapa das dores de back-office (compras, notas, fornecedores, clientes) com dados, a lista ranqueada de segmentos e cargos que sofrem delas, e a definição de UM produto (núcleo + módulos) com posicionamento e anúncios prontos por segmento.

## Entregável
ENTREGA.md com: mapa de dores, ranking de segmentos, concorrência e gaps, definição do produto (o que construir na v0.1/v0.2), oferta/preço [HIPÓTESE], e anúncios/mensagens prontos por segmento.

## Critérios de sucesso
1. Cada dor citada tem evidência com fonte (estudo, pesquisa, vaga de emprego, fórum de empresários, reclamação pública) ou está marcada [HIPÓTESE].
2. Pelo menos 8 segmentos/cargos avaliados com critério explícito (intensidade da dor, frequência, quem decide/paga, capacidade de pagar, facilidade de alcançar no Planalto Norte de SC/Sul do Brasil).
3. Concorrentes reais com link e o gap que deixam para PME (preço, implantação, falta de serviço feito-para-você).
4. O produto proposto tem UM núcleo comum claro (o que todo segmento usa) e módulos por segmento; diz o que entra na v0.1 aproveitando `comprador/` e `motor/`.
5. Anúncios e mensagens prontos para os 3 segmentos prioritários (gancho, dor, oferta, CTA), coerentes com regras do kit (sem promessa vazia, sem dado inventado).
6. Coerência com o plano de validação (não construir tudo antes de vender): indica o MVP mínimo para anunciar e o critério de validação.

## Premissas e restrições
- Fundador solo, sabe IA, zero clientes, São Bento do Sul (SC), marca Sem Filtro (Studios/Export).
- Preferir serviço feito-para-você com sistema por trás (operação + IA), não SaaS self-service puro.
- Não construir nada nesta missão; só pesquisa e definição.

## Time
| Codinome | Papel | Missão | Entrega |
|---|---|---|---|
| pesquisador-dores | Analista de operações de PME | Dores de compras/fiscal/financeiro/atendimento com evidência | 01-dores.md |
| pesquisador-segmentos | Analista de mercado regional | Segmentos e cargos que sofrem as mesmas dores; ranking | 02-segmentos.md |
| pesquisador-concorrencia | Analista de SaaS/BPO | Quem resolve hoje, preços, gaps | 03-concorrencia.md |
| estrategista-produto | Head de produto B2B | Produto horizontal + oferta + anúncios | 04-produto.md |
| critico | QC | Revisão | 90-revisao.md |

## Ondas
- Onda 1: 3 pesquisadores em paralelo
- Onda 2: estrategista-produto
- Onda 3: critico → correções
- Final: ENTREGA.md
