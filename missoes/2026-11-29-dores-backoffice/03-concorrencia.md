# 03 — Concorrência: quem resolve hoje o back-office da PME e onde estão os gaps

- **Autor:** pesquisador-concorrencia (analista de SaaS de gestão e BPO)
- **Data:** 29/11/2026
- **Escopo:** compras, NF-e de entrada, fornecedores, cobrança de clientes e financeiro de PME brasileira, com foco na PME do interior (Planalto Norte de SC).
- **Método:** WebSearch em 29/11/2026 (WebFetch bloqueado para neofeed.com.br e salario.com.br, então os dados dessas fontes vêm dos trechos da busca). Preços de terceiros estão marcados como tal. O que não tem link está marcado [HIPÓTESE].
- **Relação com pesquisas anteriores:** a captura de XML (Qive, SIEG, NFe.io, Jettax), as IAs de recebimento presas a ERP (Senior Sara, TOTVS, Camu, Sankhya), cobrança (Monest, Asaas, Cora, Kobana, Serasa etc.) e atendimento/WhatsApp (Blip, RD, Kommo etc.) já estão em `../2026-11-28-advogado-do-diabo-ideias/02-pesquisador-operacao.md` e `01-pesquisador-receita.md`. Aqui eu **só atualizo** o que mudou em 2026 e **acrescento** o que faltava: ERPs de PME com preço, agentes de IA lançados em 2025–2026, compras/cotação, BPO (inclusive a compra da PlayBPO), RPA e preços de referência.

---

## Concorrentes por categoria

Legenda das colunas: **Impl.** = exige implantação/integração? **Humano** = tem serviço humano feito-para-você incluso?

### 1. ERPs de PME (o "sistema" que o cliente já tem ou vai ter)

| Nome | O que faz (relevante para back-office) | Preço público | Público | Impl. | Humano | Link |
|---|---|---|---|---|---|---|
| Omie | ERP completo (compras, estoque, fiscal, financeiro). Em 2026 lançou **Agentes de IA nativos** (galeria por módulo, agente que "atualiza cadastro de fornecedores, concilia faturas, baixa títulos"), Omie via WhatsApp (emitir nota, boleto, consultar caixa por texto/áudio) e conector MCP para ChatGPT/Claude/Grok (5 mil empresas, segundo a Omie) | ERP Padrão a partir de **R$ 309/mês**, varia por faturamento (página oficial atualizada em 11/09/2026). IA **sem custo adicional** na mensalidade, segundo a central de ajuda | Micro e pequenas, serviços, comércio, indústria leve | Sim (migração para o ERP); IA é self-service | Não (há rede de franquias/consultores, mas a operação é do cliente) | https://www.omie.com.br/precos/ · https://www.omie.com.br/agentes/ · https://ajuda.omie.com.br/pt-BR/articles/18475567-omie-ia-permissoes-de-acesso-seguranca-dos-dados-e-custo · https://www.omie.com.br/blog/omie-e-o-primeiro-sistema-de-gestao-do-brasil-e-do-mundo-que-pode-ser-utilizado-via-whatsapp/ · https://jornalcontabil.com.br/noticia/omie-integra-erp-a-chatgpt-claude-e-grok-para-automatizar-rotinas-de-pmes/ |
| Conta Azul | ERP financeiro/fiscal para PME. **Conta Azul IA** e **Conta AI Captura** (Con 2025): lê documentos que chegam por WhatsApp, e-mail, upload ou DDA e sugere lançamentos, que o usuário ainda precisa aprovar. **Comprou a PlayBPO em 09/11/2026** (software de BPO usado por 1.200 BPOs e 15 mil PMEs) | Faixa de ~R$ 160–240/mês (Essencial) a R$ 800/mês (Performance), conforme fonte e periodicidade; há relato no Reclame Aqui de reajuste de R$ 399,90 para R$ 769,80 em 2026 (individual) | Micro e pequenas + contadores e BPOs | Sim | Não direto; sim via rede de parceiros BPO | https://contaazul.com/planos/ · https://contaazul.com/blog/conta-azul-ia/ · https://contaazul.com/blog/conta-ai-captura/ · https://contaazul.com/blog/conta-azul-compra-playbpo/ · https://www.reclameaqui.com.br/contaazul/aumento-abusivo-de-mensalidade-na-renovacao-automatica-e-desrespeito-ao-cliente-antigo_Z1LoOcSWUyT36ITG/ |
| Bling (LWSA) | ERP para varejo/e-commerce. **Assistente de IA** em lista de espera (liberação gradual), **MCP verificado na loja do Claude** (out/2026). Exemplos são de logística e atendimento, não de compras | Faixas de R$ 55 a R$ 650/mês (guia 2026, já citado na pesquisa anterior) | Micro e pequenas, e-commerce | Sim | Não | https://blog.bling.com.br/assistente-de-ia/ · https://blog.bling.com.br/?p=21609 · https://www.baguete.com.br/noticias/lwsa-investe-r-1229-milhoes-em-ia |
| Olist Tiny ERP | ERP para e-commerce. Assistente **Lis** pelo WhatsApp (texto ou áudio). Pacote grátis por 12 meses com Mastercard | Entrada de ~R$ 49–56/mês (terceiros, divergentes); "agentes de IA ilimitados até 30/06" em planos Avance/Construa (condição vencida) | Pequenos lojistas online | Sim | Não | https://gosmarter.com.br/tiny-erp-para-e-commerce/ · https://www.bloomberglinea.com.br/startups/olist-poe-ia-no-centro-da-estrategia-cresce-65-e-quer-criar-modelos-proprietarios/ · https://www.seudinheiro.com/2026/seu-negocio/mastercard-e-olist-lancam-beneficio-para-pmes-com-sistema-de-gestao-gratis-por-12-meses-cbcb/ |
| Nibo | Gestão financeira para PME e, principalmente, para contadores e BPOs (multi-CNPJ). Tem "Conciliador Open Finance e WhatsApp" (citado em reclamação de abr/2026). Não achei agente de IA anunciado | Divergente: R$ 35 a R$ 199 (via Agilize), R$ 70 (B2B Stack), a partir de R$ 83 (iDinheiro). Cobrança por CNPJ ativo segundo concorrente [não verificado] | PME, contadores, BPOs | Média | Não (o BPO é o cliente do Nibo) | https://agilize.com.br/artigos/melhor-plataforma-gestao-financeira-empresas · https://quasa.io/pt/media/conta-azul-ou-nibo-o-faturamento-pode-mudar-o-plano-depois-da-escolha · https://www.reclameaqui.com.br/nibo/cobranca-indevida-apos-promessa-de-carencia-gratuita-e-falta-de-aviso-em-conciliador-open-finance-e-whatsapp-da-nibo_af2-PQVcHDOrdbZv/ |
| Granatum | Controle financeiro (fluxo de caixa, contas a pagar/receber) para PME | Não oficial: R$ 151/mês (B2B Stack), R$ 239 (concorrente), R$ 59 (blog) | PME de serviços | Baixa | Não | https://www.b2bstack.com.br/product/granatum · https://www.planilhadefluxo.com.br/vs/granatum |
| Senior GO UP (Gestão Empresarial PME) — Blumenau/SC | ERP da Senior para PME, com **recebimento eletrônico** (XML chega antes do caminhão, compara com a OC e só então efetiva). O agente **Sara Gestão de Recebimento** segue documentado como **piloto**, sincroniza 2x/dia; em mai/2026 a Senior anunciou que o cliente poderá criar os próprios agentes (70+ agentes prontos) | Não oficial: R$ 724/mês inicial (B2B Stack); oficial só sob proposta | PME a média, forte em SC | Sim (projeto de implantação) | Consultoria de implantação, não operação | https://documentacao.senior.com.br/goup/5.10.4/manuais_processos/recebimento-eletronico/recebimento-eletronico.htm · https://documentacao.senior.com.br/sara-agentes/manual-do-usuario/erp/sara-erp-senior-x/sara-backoffice/recebimento · https://www.baguete.com.br/noticias/senior-clientes-poderao-criar-seus-proprios-agentes · https://www.b2bstack.com.br/compare/senior-pme-erp-vs-upgestao |
| UpGestão (Virtux) | ERP generalista com compras | R$ 199,90/mês (B2B Stack) | PME | Sim | Não | https://www.b2bstack.com.br/compare/senior-pme-erp-vs-upgestao |

**Leitura:** em 2026 todo ERP de PME colocou "IA" ou "agente" no produto (Omie, Conta Azul, Bling, Olist, Senior). Os agentes **executam dentro do ERP**, quando o usuário pede ou aprova. Nenhum dos anúncios fala em **contato ativo com fornecedor** (cobrar prazo, confirmar entrega, pedir carta de correção) nem em conferência física de recebimento.

### 2. NF-e de entrada / contas a pagar (atualizações de 2026)

| Nome | O que mudou em 2026 | Preço público | Público | Impl. | Humano | Link |
|---|---|---|---|---|---|---|
| Qive (ex-Arquivei) | Lançou **pagamentos** (CNAB após aprovação) e solução multipaíses, parceria com NDD para emissão (set/2026). Lançou **camada de IA para contas a pagar** "aberta para construir junto com clientes". O blog descreve agentes que listam notas divergentes do pedido e pagamentos duplicados. Conferência cega por XML | Não público (plano "Inicial" existe, sem valor exibido) | Médias e grandes; tem página para pequenas empresas | Sim (ERP) | Não | https://startupi.com.br/qive-lanca-pagamentos-e-solucao-multipaises/ · https://qive.com.br/sala-de-imprensa/qive-lanca-camada-de-inteligencia-artificial-para-o-contas-a-pagar-apoiada-em-dados-fiscais-de-origem-validada · https://qive.com.br/blog/copilot-financeiro-agentes-ia · https://qive.com.br/planos-e-precos · https://qive.com.br/pequenas-empresas/ |
| SIEG, NFe.io, Jettax, TOTVS, Camu, Sankhya | Sem mudança relevante encontrada. Ver tabela da pesquisa anterior | Ver pesquisa anterior (NFe.io emissão a partir de R$ 190/mês) | — | — | — | `../2026-11-28-advogado-do-diabo-ideias/02-pesquisador-operacao.md` |

### 3. Compras, cotação e fornecedores

| Nome | O que faz | Preço público | Público | Impl. | Humano | Link |
|---|---|---|---|---|---|---|
| **DGenny** (Florianópolis/SC) | "Superagente de compras" para construtoras: busca fornecedores, valida contatos, **negocia pelo WhatsApp** e equaliza propostas em tempo real. No ar desde dez/2024; integra Sienge, TOTVS e Senior; recebeu R$ 2 mi da ABSeed (jan/2026). Diz atender 30 construtoras médias e grandes | Não público; SaaS B2B cobrado por volume transacionado | Construtoras **médias e grandes** | Sim (ERP) | Não informado | https://neofeed.com.br/startups/whatsapp-a-obra-startup-cria-superagente-de-compras-a-abseed-comprou-a-ideia/ · https://www.descubre.vc/noticia/dgenny-capta-r-2m-de-abseed-para-escalar-su-superagente-de-compras-2026-01-19 |
| Sienge Construcompras (Softplan, SC) | Cotação com mapa comparativo (até 20 cotações), 15 mil fornecedores. **Cotação por WhatsApp com IA**: registra itens, anexos e prazos no Construcompras. Equipe de suporte que "atua para que até 80% das cotações sejam respondidas no prazo" | Não público | Construtoras de qualquer porte (ecossistema Sienge) | Sim | Parcial (suporte cobra resposta de cotação, não follow-up de entrega) | https://sienge.com.br/construcompras/ · https://sienge.com.br/blog/whatsapp-para-consulta-de-cotacoes-construcao-civil/ · https://sienge.com.br/blog/ia-para-suprimentos/ |
| Cotei (Senior) | Fornecedor preenche a cotação num portal e os dados entram no ERP Senior | Não público | Clientes Senior | Sim | Não | https://documentacao.senior.com.br/cotei/manual-do-usuario/conheca-o-cotei |
| Cotabox | Cotação corporativa integrada à Omie (cria pedido de compra a partir da cotação) | Não público (não encontrado) | "Diversos portes", inclusive PME (fonte: blog da Omie, parceiro) | Sim (integração) | Não | https://www.omie.com.br/blog/integracao-cotabox-para-compras-corporativas-inteligentes/ |
| Zinit (Dubai, no Brasil desde mai/2025) | Compras indiretas com IA: RFP por prompt, descoberta de fornecedor (2,5 mi no Brasil), negociação em várias rodadas. US$ 8 mi seed. 500 empresas no funil, 350+ RFPs | Não público | Médias e grandes (compras indiretas) | Sim | Não informado | https://www.bloomberglinea.com.br/startups/startup-de-dubai-capta-us-8-mi-para-automacao-de-compras-corporativas-no-brasil-com-ia/ · https://startupi.com.br/zinit-recebe-aporte-de-us-8-milhoes-e-amplia-operacao-no-brasil/ |
| Nimbi | Plataforma de compras (requisição, cotação, fornecedores) e BPO de compras com central especializada; o próprio conteúdo diz que o benefício vale "especialmente para grandes empresas" | Não público | Grandes | Sim | Sim (BPO de compras) | https://nimbi.com.br/?p=7921 · https://nimbi.com.br/quais-as-vantagens-do-bpo-business-process-outsourcing-para-grandes-empresas |
| Mercado Eletrônico / Bionexo | Procurement B2B (Bionexo focada em saúde) | Não público | Grandes / hospitais | Sim | Não | https://www.cbinsights.com/compare/bionexo-vs-mercado-eletronico |
| **Sienge GO (Gestor Obras)** (Softplan, SC) | ERP vendido para **construtoras pequenas** ("equipe enxuta, processos em planilhas e mensagens"), com módulos Financeiro, Compras e Engenharia. Em Compras: **conferência de entregas** e comparação de preço de insumos, com aviso do último preço, quantidade e fornecedor na compra. O **"Funcionário Digital"** (IA em chat) alerta sobre inconsistências, atrasos e variações de custo e responde perguntas ("o que vence esta semana"). Nos materiais encontrados **não há menção** a contato ativo com fornecedor nem a conferência a partir do XML da NF-e [HIPÓTESE: ausência no material de marketing, não verificada em demonstração] | Não público (só demonstração) | **Construtoras pequenas** | Sim (implantação de ERP) | Não (suporte, não operação) | https://sienge.com.br/blog/funcionario-digital-sienge-go/ · https://sienge.com.br/blog/erp-para-pequenas-construtoras/ · https://sienge.com.br/blog/utilizar-o-funcionario-digital/ · https://sienge.com.br/blog/gestor-obras-funcionalidades/ |
| Construção: Obra Prima, Vobi, OrçaFascio etc. | Já mapeados | Ver pesquisa anterior | — | — | — | `../2026-11-28-advogado-do-diabo-ideias/02-pesquisador-operacao.md` (Ideia 6) |

**Leitura:** o líder do setor **já disputa a construtora pequena** com o Sienge GO (Compras, conferência de entrega e IA de alerta). Todas as fontes são material do próprio fornecedor. Para construtora, o gap de conferência vale só para quem **não adotou o GO** (ou outro ERP de obra) e o gap de follow-up ativo com o fornecedor continua aberto [HIPÓTESE]. A IA de compras com WhatsApp **já existe** (DGenny, Sienge Construcompras), mas (a) está do lado da **cotação/negociação**, não do **follow-up de entrega e da conferência**; (b) mira construtoras médias e grandes que já têm Sienge, TOTVS ou Senior. Um TCC da UNIUBE observa que as plataformas de cotação "não possuem foco em pequenas e médias empresas" (https://dspace.uniube.br:8443/bitstream/123456789/1539/1/Cota%c3%a7%c3%a3o%20de%20pre%c3%a7os%20por%20plataforma%20eletr%c3%b4nica.pdf). A busca por "follow-up automático de pedido de compra com fornecedor pelo WhatsApp" só retornou ferramentas de notificação **para o cliente final** (e-commerce), nenhuma para o lado de compras.

### 4. Cobrança de clientes (atualizações; base completa na pesquisa anterior)

| Nome | O que faz | Preço público | Público | Impl. | Humano | Link |
|---|---|---|---|---|---|---|
| Asaas | Conta PJ + cobrança com régua (e-mail, SMS, WhatsApp) | Pix ou boleto **R$ 1,99 por cobrança recebida** (tabela padrão; promoções de R$ 0,99 por 3 meses); WhatsApp R$ 0,55 por notificação (pesquisa anterior) | PME e autônomos | Baixa (mas exige emitir a cobrança pelo Asaas) | Não | https://www.asaas.com/precos-e-taxas · https://blog.asaas.com/taxas-asaas/ |
| Agente Serasa Empresas (com DeLend) | Agente no WhatsApp (desde set/2025): consulta crédito/score do cliente, sugere condição de venda a prazo e inicia pagamento por Pix. É **prevenção de inadimplência**, não cobrança | Não público | PME | Baixa | Não | https://www.serasaexperian.com.br/sala-de-imprensa/pmes/serasa-experian-lanca-agente-de-ia-para-pmes-no-whatsapp-que-analisa-o-credito-recomenda-a-venda-a-prazo-e-faz-a-iniciacao-do-pagamento/ · https://www.mobiletime.com.br/noticias/20/08/2025/serasa-experian-whatsapp/ |
| Omie (agente) | O próprio exemplo da Omie para criar agente é "acompanhar faturas vencidas e cobrar clientes" | Incluso no ERP | Clientes Omie | Sim (ERP) | Não | https://www.omie.com.br/agentes/ |
| Cora, Kobana, Monest, Serasa Recupera etc. | Sem mudança relevante encontrada | Ver pesquisa anterior | — | — | — | `../2026-11-28-advogado-do-diabo-ideias/01-pesquisador-receita.md` |

### 5. BPO financeiro (serviço humano)

| Nome | O que faz | Preço público | Público | Impl. | Humano | Link |
|---|---|---|---|---|---|---|
| Rede de parceiros BPO Conta Azul em SC | ~105–117 parceiros em SC (pesquisa anterior). **Jaraguá do Sul: 3 a 5** (ex.: Valoriza BPO, Asteca). **São Bento do Sul: 1** (Sulcontábil, cuja descrição cita Araranguá, então pode não ser local). Mafra e Rio Negrinho: nada encontrado | Não público | PME | Usa o ERP do BPO (Conta Azul) | Sim | https://contaazul.com/encontre-contador/bpo-financeiro/sc/jaragua-do-sul/ · https://contaazul.com/encontre-contador/lista/SC/sao-bento-do-sul/ · https://contaazul.com/encontre-contador/contadores/valoriza-bpo/ |
| PlayBPO (agora Conta Azul) | Software + método para BPOs (1.200 BPOs, 15 mil PMEs). A compra de nov/2026 mostra que a líder de PME aposta em **"software + serviço humano"** pela rede de parceiros | Não público para PME | BPOs que atendem PME | — | Via BPO parceiro | https://contaazul.com/blog/conta-azul-compra-playbpo/ · https://www.baguete.com.br/noticias/conta-azul-compra-playbpo |
| BPOs de Joinville/Blumenau (Via Valor, A.TERRES etc.) | Contas a pagar/receber, conciliação | Não público | PME | Média | Sim | Ver pesquisa anterior |
| Faixa de mercado (artigos) | — | **R$ 800 a R$ 2.500/mês para ME**, até R$ 7.000 conforme porte (Inteligência Setorial, 2026); "a partir de R$ 500" (Santander) | — | — | — | https://inteligenciasetorial.com.br/bpo-financeiro/ · https://www.santander.com.br/blog/seus-negocios/entenda-bpo-financeiro/ |

**Leitura:** o BPO financeiro cobre **pagar/receber/conciliar**. Não encontrei BPO que inclua **compras operacionais** (acompanhar pedido, cobrar fornecedor, conferir recebimento). O "BPO de compras" que aparece (Nimbi) é de grande empresa.

### 6. Agentes de IA para PME lançados em 2025–2026 (horizontais e WhatsApp)

| Nome | O que faz | Preço público | Público | Impl. | Humano | Link |
|---|---|---|---|---|---|---|
| Meta Business AI (app WhatsApp Business) | Responde clientes 24h no app (Brasil desde fev/2026) | Gratuito para começar | Pequenas empresas | Não | Não | https://forbes.com.br/forbes-tech/2026/02/whatsapp-business-lanca-ia-agentica-para-pmes/ |
| **Meta Business Agent** (API) | Infraestrutura de agente nativa da Meta; lançada em 01/07/2026, cobrança por tokens desde 01/08/2026 (US$ 2 por 1 milhão de tokens, segundo provedor). Desde 01/10/2026, resposta na janela de atendimento é cobrada por mensagem: **US$ 0,0068 (~R$ 0,035) no Brasil**. Meta promete assinaturas pagas | Por uso (valores acima) | Empresas de todos os portes | Média (API) | Não | https://whatsappbusiness.com/pt-br/blog/introducing-meta-business-agent-ai/ · https://www.wati.io/pt-br/blog/meta-whatsapp-ai-token-pricing-copy/ · https://canaltech.com.br/inteligencia-artificial/ia-que-responde-por-sua-empresa-no-whatsapp-tera-cobranca-por-uso-explica-meta/ |
| Darwin AI | "Funcionário digital" de **vendas** para PME (US$ 2,5 mi) | Não verificado | PME | Baixa | Não | https://startups.com.br/negocios/inteligencia-artificial/com-us-25m-na-conta-darwin-ai-quer-ser-a-ia-de-vendas-das-pmes/ |
| Sharpi | Transforma vendas no WhatsApp em pedidos no sistema de gestão; envia orçamentos (US$ 4 mi) | Não verificado | PME/indústria que vende por WhatsApp [HIPÓTESE] | Sim | Não | https://www.baguete.com.br/noticias/sharpi-capta-us-4-milhoes |
| Nuvia | Agente de vendas no WhatsApp (cotação, triagem, qualificação) | Não verificado | Setores de alto volume de atendimento | Média | Não | https://startups.com.br/dados-e-agentes/nuvia-levanta-us-18m-para-acelerar-expansao-na-america-latina/ |
| Selvia | Médicos emitem nota e acompanham pagamentos pelo WhatsApp; algoritmos próprios contra "alucinação" com números fiscais | Não verificado | Médicos PJ | Baixa | Não informado | https://olhardigital.com.br/2025/10/18/pro/ia-e-whatsapp-simplificam-rotina-tributaria-de-medicos-no-brasil/ |
| Seu Agente IA (venture builder Rumo) | Agentes sob medida para empresas (40+ entregues) | Não verificado | PME | Projeto | Sim (projeto) | Citado em https://startups.com.br/tag/agentes-de-ia/ [trecho de busca, sem página própria confirmada] |
| Agências locais de IA (Plim/Joinville, YAITEC/Blumenau) e freelancers n8n | Agentes de WhatsApp sob projeto | Não público | PME regional | Projeto | Projeto, não operação | Ver `01-pesquisador-receita.md` |
| MCPs de ERP (Omie, Bling) no Claude/ChatGPT | O dono "conversa com o ERP" por um assistente geral | Custo do plano do assistente de IA | PME com algum conhecimento técnico | Média | Não | https://blog.bling.com.br/?p=21609 · https://www.omie.com.br/blog/agentes-de-ia-omie |

### 7. RPA para PME

| Nome | O que faz | Preço público | Público | Impl. | Humano | Link |
|---|---|---|---|---|---|---|
| Microsoft Power Automate | RPA assistido e fluxos | ~US$ 15/usuário/mês (RPA assistido, segundo AIMultiple) | Qualquer porte, quem usa Microsoft 365 | Sim (alguém precisa construir) | Não | https://aimultiple.com/pt/rpa-pricing · https://www.microsoft.com/pt-br/power-platform/products/power-automate/ |
| Argos Labs, Fortra Automate | RPA para equipes pequenas e médias | Argos ~US$ 6 mil/ano base (AIMultiple) | PME a média | Sim | Não | https://aimultiple.com/pt/rpa-pricing |
| UiPath + integradores | RPA/agentes enterprise para procure-to-pay | Não público | Grandes | Sim | Integrador | Ver pesquisa anterior |

**Leitura:** RPA para PME no Brasil não aparece como **oferta empacotada em reais**. Os preços são em dólar, por licença, e alguém ainda precisa construir e manter os robôs. Isso é custo de integrador, não de produto.

---

## Preços de referência (para ancorar a oferta)

### A. Assistente de compras / administrativo CLT no Planalto Norte de SC

| Item | Valor | Fonte |
|---|---|---|
| Salário médio de assistente administrativo em São Bento do Sul | **R$ 2.445/mês** (43h/semana, CAGED 12 meses) | https://www.salario.com.br/profissao/assistente-administrativo-cbo-411010/sao-bento-do-sul-sc/ (trecho da busca) |
| Salário médio de assistente de compras em Itajaí (SC) | R$ 2.643/mês (7,1% acima da média nacional de R$ 2.469) | https://www.salario.com.br/profissao/assistente-de-compras-cbo-411010/itajai-sc/ |
| Vaga de assistente administrativo financeiro em São Bento do Sul | R$ 3.000–3.500/mês (anúncio agregado) | https://br.jooble.org/jdp/1925293052826338219 (trecho da busca; não confirmei se é a vaga principal) |
| Multiplicador de custo CLT | **~1,27x** no Simples Nacional (sem INSS patronal de 20%); **1,37x a 1,54x** no Presumido/Real para salário de R$ 3.000; ~1,70x em estimativa simplificada (os fatores acima de 1,27 são só referência; a âncora usa 1,27) | https://valorfinal.com.br/guia/custo-funcionario · https://contaja.com.br/blog/quanto-custa-um-funcionario-para-empresa/ · https://calculadorabrasil.com.br/custo-funcionario/ |
| Salário mínimo 2026 | R$ 1.621 | https://calculadorabrasil.com.br/custo-funcionario/ |

**Conta (cálculo meu sobre os dados acima):** salário de R$ 2.600 × 1,27 (Simples) = **~R$ 3.300/mês** antes de VT/VR. Com benefícios [HIPÓTESE: R$ 400–800/mês de VT+VR no interior de SC], dá **~R$ 3.700–4.100/mês**. No Presumido/Real, ~R$ 3.560–4.000 antes dos benefícios. Para uma faixa de R$ 3.000–3.500 de salário: R$ 3.800–4.450 no Simples, sem benefícios. **Âncora única desta missão (fator ~1,27 do Simples Nacional, fonte: https://valorfinal.com.br/guia/custo-funcionario): um assistente custa de R$ 3.500 a R$ 4.500/mês "cheio"**, mais os custos de recrutar, treinar, cobrir férias e lidar com rotatividade [HIPÓTESE: não quantifiquei].

**Fim da 6x1:** a **EC 141/2026 foi promulgada em 16/10/2026**. A jornada cai para **42h 60 dias depois** (meados de dez/2026) e para **40h 12 meses após essa primeira etapa**, sem redução de salário (https://movimentoeconomico.com.br/trabalho/2026/10/16/congresso-promulga-emenda-do-fim-da-6x1-e-escala-5x2-comeca-em-60-dias/ · https://www.canalrural.com.br/politica/congresso-promulga-fim-da-6x1-novas-regras-comecam-a-valer-em-60-dias/). Cálculo: 44h para 42h = hora **+4,8%**; 44h para 40h = hora **+10%**. Isso está em linha com os ~8–10% do contexto da missão. Para o mesmo volume de trabalho, a PME precisaria de ~10% a mais de horas pagas.

### B. SaaS (o que a PME paga só pelo software)

| Categoria | Faixa | Fonte |
|---|---|---|
| ERP de PME | R$ 49–56 (Tiny) · R$ 55–650 (Bling) · R$ 160–800 (Conta Azul) · a partir de R$ 309 (Omie) · ~R$ 724 (Senior PME, terceiros) | Tabelas acima |
| Financeiro avulso | R$ 35–239 (Nibo, Granatum) | Tabelas acima |
| Captura de XML | Não público na Qive; artigo genérico estima R$ 30–200/mês para esse tipo de serviço | https://qive.com.br/blog/melhor-ferramenta-captura-de-notas (trecho da busca) |
| Cobrança | R$ 1,99 por boleto/Pix recebido + R$ 0,55 por WhatsApp (Asaas) | https://www.asaas.com/precos-e-taxas |
| Mensagem de agente no WhatsApp (Meta) | ~R$ 0,035 por mensagem de resposta + tokens | https://canaltech.com.br/inteligencia-artificial/ia-que-responde-por-sua-empresa-no-whatsapp-tera-cobranca-por-uso-explica-meta/ |

**Software não é o gargalo de preço:** a PME já paga R$ 150–800/mês de ERP e a IA do ERP vem "sem custo adicional" (Omie). O que falta é **quem opere**.

### C. BPO (serviço humano)

| Faixa | Fonte |
|---|---|
| R$ 800–2.500/mês para MEI/ME; até R$ 7.000 conforme porte e volume | https://inteligenciasetorial.com.br/bpo-financeiro/ |
| A partir de R$ 500/mês | https://www.santander.com.br/blog/seus-negocios/entenda-bpo-financeiro/ |
| Preço definido por volume de lançamentos, contas e movimentações | https://blog.pagbank.com.br/bpo-financeiro |

### D. Escada de ancoragem (síntese para o estrategista)

| Opção | Custo mensal | O que entrega | O que não entrega |
|---|---|---|---|
| SaaS / IA do ERP | R$ 50–800 | Ferramenta + IA que executa quando alguém pede | Ninguém opera; dono ou funcionário continua fazendo |
| BPO financeiro | R$ 800–2.500 (ME) | Pagar, receber, conciliar | Compras, follow-up de fornecedor, conferência de recebimento |
| Assistente CLT (SC) | R$ 3.500–4.500 cheio | Tudo, inclusive "demandas externas" e CNH | Escala, cobertura de férias; hora +5–10% com o fim da 6x1; escassez de mão de obra |
| **Espaço vazio** | **R$ 1.500–3.000 [HIPÓTESE de faixa, a validar com clientes]** | Operação feita-para-você de compras + notas + cobrança, IA + revisão humana, pelo WhatsApp | Tarefas físicas (buscar material, CNH A) |

---

## Gaps para PME do interior

Cada gap diz o que **ninguém faz ponta a ponta** para a PME, com a evidência.

1. **Follow-up ativo de fornecedor depois do pedido (prazo, confirmação de embarque, atraso, cobrança de XML e boleto).**
   - A IA com WhatsApp existe na **cotação e negociação** (DGenny, Sienge Construcompras), não no pós-pedido.
   - O Sara só "aponta" fornecedor atrasado, em piloto e só no Senior.
   - Na busca por follow-up de compras via WhatsApp, só apareceram ferramentas de notificação para cliente final.
   - Gap: o agente que **manda mensagem ao vendedor do fornecedor**, registra a resposta e escala ao dono quando o atraso ameaça a obra ou a produção.

2. **Conferência em 3 vias (pedido × NF-e × recebimento físico) para quem usa ERP leve ou planilha.**
   - TOTVS, Senior GO UP (recebimento eletrônico) e Camu/SAP B1 fazem a conferência dentro do próprio ERP, com implantação.
   - Qive tem conferência cega e uma IA de contas a pagar ainda "em construção com clientes".
   - Omie, Conta Azul, Bling e Tiny anunciam agentes para cadastro, lançamento e conciliação, mas **não a conferência com o recebimento físico** (nenhum anúncio encontrado).
   - **Exceção em construção:** o Sienge GO já vende Compras com conferência de entregas para construtora pequena (https://sienge.com.br/blog/erp-para-pequenas-construtoras/). Nesse segmento, o gap vale só para quem não adotou o GO nem outro ERP de obra, e não inclui o follow-up ativo com o fornecedor [HIPÓTESE].
   - A PME que compra por WhatsApp e confere "no olho" não tem solução [HIPÓTESE sobre o comportamento; ver 01-dores.md].
   - Gap: conferência a partir do **XML + foto/áudio do recebedor no WhatsApp + pedido (planilha ou ERP)**, com divergência tratada junto ao fornecedor (carta de correção, devolução, abatimento).

3. **Operação feita-para-você com IA + humano, abaixo do preço de um CLT, cobrindo compras e não só financeiro.**
   - O BPO cobre o financeiro (R$ 800–2.500).
   - O BPO de compras existe para grandes empresas (Nimbi).
   - A Conta Azul comprar a PlayBPO **valida o modelo software + serviço**, mas pela rede de BPOs financeiros.
   - Gap: um "assistente de compras e back-office terceirizado" na faixa de R$ 1.500–3.000 [HIPÓTESE], que absorve o trabalho de uma vaga como a da construtora de São Bento do Sul (notas, pedidos, conferência, cobrança), menos as tarefas físicas.

4. **Tudo pelo WhatsApp do dono, sem trocar de ERP.**
   - As IAs de ERP só funcionam **dentro do próprio ERP** (Omie, Lis/Olist, Bling em lista de espera, Sara/Senior).
   - O DGenny exige Sienge, TOTVS ou Senior. As réguas de cobrança (Asaas, Cora) exigem emitir a cobrança por elas.
   - Gap: uma **camada agnóstica** que lê o que existe (XML pela SEFAZ via parceiro de captura, planilha, API/MCP do ERP quando houver) e responde ao dono no WhatsApp.
   - Oportunidade técnica: os MCPs e APIs públicas de Omie e Bling (2026) baixam o custo de integrar sem RPA de tela.

5. **Atendimento local no Planalto Norte.**
   - O diretório da Conta Azul mostra 1 parceiro de BPO para São Bento do Sul (possivelmente de outra região), nenhum para Mafra e Rio Negrinho, e 3 a 5 em Jaraguá do Sul.
   - As agências de IA da região estão em Joinville e Blumenau e vendem **projeto**, não operação mensal.
   - [HIPÓTESE: ausência no diretório não prova ausência no mercado; vale uma busca de campo em ACIs e contadores locais.]

6. **Cobrança B2B com contexto de relação comercial.**
   - Continua o gap da pesquisa anterior: as réguas lembram, não negociam.
   - O agente Serasa atua **antes** da venda a prazo.
   - O agente da Omie cobra só faturas emitidas no próprio Omie.
   - Gap: cobrança que sabe se o cliente tem pedido em aberto ou entrega pendente, e combina o tom com o dono.

7. **Reforma tributária no recebimento.**
   - Os ERPs e a Qive estão atualizando campos de IBS/CBS (ex.: aviso da Senior de 23/10/2026 sobre o valor líquido no e-docs: https://documentacao.senior.com.br/exigenciaslegais/avisos/2026-10-23-aviso-erp-edocs-reforma-tributaria-atualizacao-do-valor-liquido/).
   - Não encontrei oferta para a PME que **confira se a NF-e do fornecedor veio com os campos da reforma corretos** e cobre a correção.
   - [HIPÓTESE: o tamanho dessa dor em 2026–2027 depende do calendário de obrigatoriedade; está fora do meu escopo.]

**Ameaças que o estrategista deve considerar:**
- Omie e Conta Azul podem estender os agentes para compras e fornecedores em meses: a IA é grátis no plano e a Conta Azul agora tem a PlayBPO.
- A Meta passou a cobrar por mensagem de agente: custo variável do canal, pequeno por mensagem, mas real.
- **O Sienge já desceu** para a construtora pequena (GO com Compras, conferência de entrega e "Funcionário Digital"). Em construtora, a disputa é com o líder, não um vazio. O DGenny também pode descer.
- Defesa provável [HIPÓTESE]: serviço local, humano no circuito, agnóstico de ERP, e cobrir o pós-pedido e a conferência, que ninguém cobre.

---

## Fontes

ERPs e IA de ERP:
- https://www.omie.com.br/precos/ · https://www.omie.com.br/agentes/ · https://www.omie.com.br/ia/ · https://ajuda.omie.com.br/pt-BR/articles/18475567-omie-ia-permissoes-de-acesso-seguranca-dos-dados-e-custo · https://www.omie.com.br/blog/agentes-de-ia-omie · https://www.omie.com.br/sala-de-imprensa/omie-lanca-inteligencia-artificial-no-erp-para-simplificar-a-gestao-de-pequenas-/ · https://jornalcontabil.com.br/noticia/omie-integra-erp-a-chatgpt-claude-e-grok-para-automatizar-rotinas-de-pmes/ · https://www.reformatributaria.com/conteudo-patrocinado/omie-agentes-de-ia-erp-pmes/ · https://www.omie.com.br/blog/omie-e-o-primeiro-sistema-de-gestao-do-brasil-e-do-mundo-que-pode-ser-utilizado-via-whatsapp/
- https://contaazul.com/planos/ · https://contaazul.com/pro/planos/ · https://contaazul.com/blog/conta-azul-ia/ · https://contaazul.com/blog/conta-ai-captura/ · https://contaazul.com/funcionalidades/conta-azul-ia/ · https://www.reclameaqui.com.br/contaazul/aumento-abusivo-de-mensalidade-na-renovacao-automatica-e-desrespeito-ao-cliente-antigo_Z1LoOcSWUyT36ITG/
- https://blog.bling.com.br/assistente-de-ia/ · https://blog.bling.com.br/?p=21609 · https://www.baguete.com.br/noticias/lwsa-investe-r-1229-milhoes-em-ia · https://centraldovarejo.com.br/?p=43949
- https://gosmarter.com.br/tiny-erp-para-e-commerce/ · https://www.bloomberglinea.com.br/startups/olist-poe-ia-no-centro-da-estrategia-cresce-65-e-quer-criar-modelos-proprietarios/ · https://www.seudinheiro.com/2026/seu-negocio/mastercard-e-olist-lancam-beneficio-para-pmes-com-sistema-de-gestao-gratis-por-12-meses-cbcb/
- https://agilize.com.br/artigos/melhor-plataforma-gestao-financeira-empresas · https://quasa.io/pt/media/conta-azul-ou-nibo-o-faturamento-pode-mudar-o-plano-depois-da-escolha · https://www.idinheiro.com.br/negocios/nibo/ · https://www.reclameaqui.com.br/nibo/cobranca-indevida-apos-promessa-de-carencia-gratuita-e-falta-de-aviso-em-conciliador-open-finance-e-whatsapp-da-nibo_af2-PQVcHDOrdbZv/
- https://www.b2bstack.com.br/product/granatum · https://www.planilhadefluxo.com.br/vs/granatum
- https://documentacao.senior.com.br/goup/5.10.4/manuais_processos/recebimento-eletronico/recebimento-eletronico.htm · https://documentacao.senior.com.br/sara-agentes/manual-do-usuario/erp/sara-erp-senior-x/sara-backoffice/recebimento · https://documentacao.senior.com.br/sara-agentes/manual-do-usuario/erp/sara-erp-senior-x/sara-backoffice/compras · https://www.baguete.com.br/noticias/senior-clientes-poderao-criar-seus-proprios-agentes · https://www.b2bstack.com.br/compare/senior-pme-erp-vs-upgestao · https://www.senior.com.br/solucoes/gestao-empresarial-pme

NF-e de entrada / contas a pagar:
- https://startupi.com.br/qive-lanca-pagamentos-e-solucao-multipaises/ · https://qive.com.br/sala-de-imprensa/qive-amplia-portfolio-com-pagamentos-multipaises-e-parceria-com-a-ndd · https://qive.com.br/sala-de-imprensa/qive-lanca-camada-de-inteligencia-artificial-para-o-contas-a-pagar-apoiada-em-dados-fiscais-de-origem-validada · https://qive.com.br/blog/copilot-financeiro-agentes-ia · https://qive.com.br/planos-e-precos · https://qive.com.br/pequenas-empresas/ · https://qive.com.br/blog/conferencia-cega
- https://tdn.totvs.com.br/download/attachments/520672792/Comparativo%20XML%20-%20Webinar.pdf?api=v2

Compras e cotação:
- https://neofeed.com.br/startups/whatsapp-a-obra-startup-cria-superagente-de-compras-a-abseed-comprou-a-ideia/ · https://www.descubre.vc/noticia/dgenny-capta-r-2m-de-abseed-para-escalar-su-superagente-de-compras-2026-01-19
- https://sienge.com.br/blog/funcionario-digital-sienge-go/ · https://sienge.com.br/blog/erp-para-pequenas-construtoras/ · https://sienge.com.br/blog/utilizar-o-funcionario-digital/ · https://sienge.com.br/blog/gestor-obras-funcionalidades/
- https://sienge.com.br/construcompras/ · https://sienge.com.br/blog/whatsapp-para-consulta-de-cotacoes-construcao-civil/ · https://sienge.com.br/blog/ia-para-suprimentos/
- https://documentacao.senior.com.br/cotei/manual-do-usuario/conheca-o-cotei · https://www.omie.com.br/blog/integracao-cotabox-para-compras-corporativas-inteligentes/
- https://www.bloomberglinea.com.br/startups/startup-de-dubai-capta-us-8-mi-para-automacao-de-compras-corporativas-no-brasil-com-ia/ · https://startupi.com.br/zinit-recebe-aporte-de-us-8-milhoes-e-amplia-operacao-no-brasil/
- https://nimbi.com.br/?p=7921 · https://nimbi.com.br/quais-as-vantagens-do-bpo-business-process-outsourcing-para-grandes-empresas · https://www.cbinsights.com/compare/bionexo-vs-mercado-eletronico · https://dspace.uniube.br:8443/bitstream/123456789/1539/1/Cota%c3%a7%c3%a3o%20de%20pre%c3%a7os%20por%20plataforma%20eletr%c3%b4nica.pdf

Cobrança:
- https://www.asaas.com/precos-e-taxas · https://blog.asaas.com/taxas-asaas/
- https://www.serasaexperian.com.br/sala-de-imprensa/pmes/serasa-experian-lanca-agente-de-ia-para-pmes-no-whatsapp-que-analisa-o-credito-recomenda-a-venda-a-prazo-e-faz-a-iniciacao-do-pagamento/ · https://www.mobiletime.com.br/noticias/20/08/2025/serasa-experian-whatsapp/

BPO:
- https://contaazul.com/blog/conta-azul-compra-playbpo/ · https://www.baguete.com.br/noticias/conta-azul-compra-playbpo · https://contaazul.com/encontre-contador/bpo-financeiro/sc/jaragua-do-sul/ · https://contaazul.com/encontre-contador/lista/SC/sao-bento-do-sul/ · https://contaazul.com/encontre-contador/contadores/valoriza-bpo/
- https://inteligenciasetorial.com.br/bpo-financeiro/ · https://www.santander.com.br/blog/seus-negocios/entenda-bpo-financeiro/ · https://blog.pagbank.com.br/bpo-financeiro · https://www.omie.com.br/blog/bpo-financeiro-no-escritorio-contabil/

Agentes de IA / WhatsApp:
- https://forbes.com.br/forbes-tech/2026/02/whatsapp-business-lanca-ia-agentica-para-pmes/ · https://whatsappbusiness.com/pt-br/blog/introducing-meta-business-agent-ai/ · https://www.wati.io/pt-br/blog/meta-whatsapp-ai-token-pricing-copy/ · https://canaltech.com.br/inteligencia-artificial/ia-que-responde-por-sua-empresa-no-whatsapp-tera-cobranca-por-uso-explica-meta/
- https://startups.com.br/negocios/inteligencia-artificial/com-us-25m-na-conta-darwin-ai-quer-ser-a-ia-de-vendas-das-pmes/ · https://www.baguete.com.br/noticias/sharpi-capta-us-4-milhoes · https://startups.com.br/dados-e-agentes/nuvia-levanta-us-18m-para-acelerar-expansao-na-america-latina/ · https://olhardigital.com.br/2025/10/18/pro/ia-e-whatsapp-simplificam-rotina-tributaria-de-medicos-no-brasil/ · https://startups.com.br/tag/agentes-de-ia/

RPA:
- https://aimultiple.com/pt/rpa-pricing · https://www.microsoft.com/pt-br/power-platform/products/power-automate/

Preços de referência / trabalho:
- https://www.salario.com.br/profissao/assistente-administrativo-cbo-411010/sao-bento-do-sul-sc/ · https://www.salario.com.br/profissao/assistente-de-compras-cbo-411010/itajai-sc/ · https://br.jooble.org/jdp/1925293052826338219
- https://valorfinal.com.br/guia/custo-funcionario · https://contaja.com.br/blog/quanto-custa-um-funcionario-para-empresa/ · https://calculadorabrasil.com.br/custo-funcionario/
- https://movimentoeconomico.com.br/trabalho/2026/10/16/congresso-promulga-emenda-do-fim-da-6x1-e-escala-5x2-comeca-em-60-dias/ · https://www.canalrural.com.br/politica/congresso-promulga-fim-da-6x1-novas-regras-comecam-a-valer-em-60-dias/
- https://documentacao.senior.com.br/exigenciaslegais/avisos/2026-10-23-aviso-erp-edocs-reforma-tributaria-atualizacao-do-valor-liquido/

## Limitações
- WebFetch bloqueado para neofeed.com.br e salario.com.br. Os dados de DGenny e de salário vêm dos trechos da busca.
- Preços de Conta Azul, Nibo, Granatum, Tiny e Senior PME são de terceiros e divergem. Qive, Cotabox, DGenny, Kobana e BPOs locais não publicam preço.
- Não liguei para fornecedores nem fiz cotação como cliente oculto.
