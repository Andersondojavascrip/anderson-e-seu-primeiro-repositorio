# ENTREGA: Mapa de dores de back-office e o produto Sem Filtro Compras

## Resumo executivo
As dores de back-office das PMEs formam **um fluxo só: compra → entrega → nota → pagamento**. O objeto comum entre os setores é **pedido + XML + recebimento**.
O espaço livre no mercado: os ERPs ganharam agentes de IA em 2026, mas esses agentes **só agem dentro do ERP**. Ninguém faz o acompanhamento ativo do fornecedor nem a conferência com o recebimento físico para a PME, e os BPOs cobrem só o financeiro.
Produto definido: **Sem Filtro Compras** (o serviço se chama "Comprador Assistente"). É operação feita para o cliente, com o sistema `comprador/` por trás, que **já existe** (147 testes).
Ordem de ataque: **fábricas de móveis de SBS** (nas mesmas visitas do Europa-Ready), construtora como teste tático e metalúrgica depois do dia 45.
O crítico reprovou o ciclo 1 (segmento errado em 1º, horas subestimadas, mensagens citando clientes que não existem) e aprovou o ciclo 2.

## As dores (01)
| # | Dor | Quem faz hoje |
|---|---|---|
| 1 | Conferir pedido × nota × recebimento | Assistente de compras, almoxarife |
| 2 | Capturar e lançar a NF-e de entrada | Assistente fiscal, administrativo |
| 3 | Acompanhar fornecedor atrasado | Comprador |
| 4 | Contas a pagar (liberar só nota conferida) | Financeiro, dono |

O que piora em 2026–2027:
- **IBS/CBS** na NF-e do Simples entre jan e mar/2027;
- **fim da 6x1** (EC 141/2026, promulgada em 16/10/2026: 42 h após 60 dias e 40 h depois de 12 meses);
- **desemprego em SC ~2,7%** (difícil contratar).

**Âncora de custo (única):** um assistente CLT em SC custa **R$ 3.500–4.500/mês** com encargos (03).

## Quem mais sofre (02, total /35)
| # | Segmento | Nota | Papel |
|---|---|---|---|
| 1 | **Fábricas de móveis do polo de SBS** | 29 | 1º segmento: na cidade do fundador, mesmas visitas do Europa-Ready, o exemplo do código já é de móveis |
| 2 | Metalúrgicas e usinagem | 28 | Depois do dia 45 (Joinville, feira Intermach em jul/2027) |
| 3 | Construtoras PME | 27 | Só teste tático: o **Sienge GO** já atende a construtora pequena |
| — | Escritórios de contabilidade | — | **Canal**, não cliente |

## O produto
**Promessa:** *"Toda nota que chega é conferida com o seu pedido e com o que foi recebido, e todo pedido atrasado é acompanhado com o fornecedor, antes de você pagar. Sem trocar de sistema."*

**Núcleo comum:**
- N1: entrada de notas;
- N2: conferência em 3 vias;
- N3: acompanhamento de fornecedor;
- N4: liberação para pagar;
- N5: resumo ao dono.

**Módulos:** Móveis (v0.1, já serve), Obra (v0.2, só com sinal) e Indústria (v0.3).

**Como funciona:** o cliente **não usa software**. Manda pedido, foto do recebimento e XML pelo WhatsApp e pelo e-mail que já tem. O operador (o fundador) roda o `comprador/`, trata as divergências e envia os acompanhamentos. **Nada é enviado automaticamente.**

## Oferta [HIPÓTESE de preços]
| Item | Preço | Observação |
|---|---|---|
| **Raio-X das Compras** | **R$ 1.500** (50/50) | Até 60 dias ou 300 notas; entrega em 10 dias úteis **a partir do recebimento dos dados**; com garantia |
| Mensal Essencial | R$ 1.490 | Até 100 notas/mês |
| Mensal Padrão | R$ 2.290 | Até 250 notas/mês |
| Desconto ou abatimento | — | Abatimento do Raio-X **ou** desconto de cliente fundador (máx. 2), **nunca os dois** |

**Capacidade:** 25–40 h/mês por cliente. **Teto de 2 mensais até o dia 60**, que conta dentro do teto do Europa-Ready.

## Defesa contra os ERPs (resumo)
- Os agentes dos ERPs trabalham **dentro do sistema, quando alguém pede**.
- Tratar exceção (ligar, decidir devolução, pedir carta de correção) é trabalho de gente.
- Presença local.
- **O produto não é o software, é a operação.** Se a Omie ou a Conta Azul copiarem a ferramenta, o operador passa a rodar a rotina em cima do ERP do cliente. Plano B: virar parceiro de BPO dessas empresas, com especialidade em compras.

## Regras de WhatsApp (obrigatórias)
1. **Dois números:** um de venda e um de operação. O de operação nunca prospecta.
2. **Nada de prospecção fria por WhatsApp**, nem com contatos tirados de vagas de emprego (LGPD).
3. O texto ao fornecedor trata **só de prazo de entrega e envio de XML**, nunca de boleto ou pagamento.

## Peças prontas
Estão em `04-produto.md`, seção "Go-to-market":
- **móveis:** anúncio, WhatsApp (pós-visita, 357 caracteres) e LinkedIn;
- **construtora:** roteiro de ligação e e-mail (389 caracteres);
- **metalúrgica:** anúncio, WhatsApp (373 caracteres) e LinkedIn;
- **contador:** texto (367 caracteres) e proposta de parceria.

Os textos já falam a verdade: nenhum cita cliente que não existe. Troque `[Seu nome]` antes de enviar.
**Anúncio pago e posts só depois do 1º Raio-X entregue.**

## Validação (30 dias: 30/11 a 29/12/2026)
- **Meta:** **2 Raio-X pagos** em 12 ou mais conversas qualificadas (pode ser 1 segmento só).
- **Dia 60:** pelo menos 1 Raio-X convertido em mensal.
- **Encaixe:** nas visitas do Europa-Ready, **depois** da conversa de exportação, faça 2 perguntas.
  1. "Quem confere a nota com o pedido aqui, e quanto tempo isso toma?"
  2. "Qual fornecedor mais atrasa e o que isso trava?"
- O Europa-Ready continua em 1º (60% do tempo até o dia 45).

## Avaliação de qualidade (crítico)
| Critério | Ciclo 1 | Final |
|---|---|---|
| C1. Dores com fonte | 8 | 9 |
| C2. Segmentos com critério | 6 | 8 |
| C3. Concorrentes e gaps | 7 | 9 |
| C4. Núcleo, módulos e v0.1 | 7 | 8 |
| C5. Anúncios e mensagens | 6 | 8 |
| C6. Coerência com a validação | 6 | 8 |

## Pendências e validações externas
- **V1:** confirmar com um provedor oficial do WhatsApp (BSP) que o acompanhamento de pedido com fornecedor é permitido, antes de usar a API.
- **V2:** advogado revisar o limite de responsabilidade, a garantia e a LGPD do contrato (mesma consulta do Europa-Ready).
- **V3:** a comissão para contador deve respeitar o Código de Ética do Contador (NBC PG 01).
- **V4:** medir as horas reais dos 2 primeiros clientes. Os 25–40 h/mês ainda são hipótese.
- **V5:** contar empresas por CNAE e município antes de anúncio pago fora de móveis.
- **Código:** trocar a marca `Sem Filtro Export` → `Sem Filtro Compras` e o título "Mensagens de cobrança" → "Acompanhamento de pedidos" no `comprador/`. Isso entra nas correções do crítico do sistema.
- Os dados vieram de trechos de busca (WebFetch bloqueado). Preços de concorrentes são de terceiros.

## Próximos passos
1. **Semana 1:** rodar o `comprador/` com **XMLs reais** de uma empresa conhecida ou do contador, e corrigir o que quebrar.
2. **Nas visitas do Europa-Ready:** fazer as 2 perguntas de Compras e oferecer o Raio-X a quem mostrar dor.
3. **Esta semana:** separar o número de WhatsApp de venda do de operação e falar com 3 contadores de SBS e Rio Negrinho.

## Arquivos da missão
00-plano.md · prompts/ · 01-dores.md · 02-segmentos.md · 03-concorrencia.md · 04-produto.md · 90-revisao.md
