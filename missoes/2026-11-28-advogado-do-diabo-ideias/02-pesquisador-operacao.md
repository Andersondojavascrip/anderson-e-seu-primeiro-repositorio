# 02 — Pesquisador de Operação: mapa de mercado das Ideias 2, 4 e 6

Autor: Analista de mercado (ERP, automação fiscal, construtechs) — Data: 28/11/2026
Método: buscas na web (WebSearch) em 28/11/2026. O acesso direto aos sites (WebFetch) estava bloqueado pela rede da sessão, então preços e funcionalidades vêm dos trechos indexados de páginas oficiais, documentação e comparadores (B2B Stack, Capterra). Preço que não apareceu publicamente = "não público". O que não foi verificado está marcado como [HIPÓTESE].

---

## Ideia 2 — "Funcionário Digital" de back-office (compras, NF-e de entrada, conferência pedido×nota×recebimento, follow-up, financeiro)

### Concorrentes reais no Brasil
| Nome | O que faz | Modelo de preço (se público) | Porte/público-alvo | Link |
|---|---|---|---|---|
| Qive (antiga Arquivei) | Captura automática de NF-e/CT-e emitidas contra o CNPJ (certificado A1 ou A3), painel, download/importação de XML, conteúdo e recursos de conferência de entregas; plano customizado com integração SAP/TOTVS | Valores oficiais não exibidos; terceiros citam a partir de ~R$153 a R$169/mês (sem data) | Médias e grandes empresas; plano próprio para escritórios contábeis | https://qive.com.br/planos |
| SIEG (Cofre/HUB, AutodocS) | Cofre de XML, download automático de NF-e/NFC-e e NFS-e de mais de 1.200 prefeituras, emissor integrado | Não público ("planos especiais para contadores") | Escritórios contábeis e empresas | https://www.contabeis.com.br/noticias/53959/sieg-hub-a-ferramenta-mais-poderosa-para-gestao-de-documentos-fiscais/ |
| NFe.io (Distribuição/Inbound) | API que monitora a SEFAZ, captura NF-e/CT-e de entrada e faz manifestação do destinatário (a "Ciência da Operação" é automática, as demais ficam a cargo do cliente) | Captura: não público. Emissão: plano Base R$190/mês até 250 notas | Desenvolvedores e empresas com TI (é API) | https://nfe.io/docs/documentacao/distribuicao/dfe-inbound-documentacao-funcional-clientes/ |
| Jettax | Captura de NF-e/NFC-e/CT-e na SEFAZ, auditoria e envio automático ao Domínio e a ERPs; integração com Acessórias | Não público (modular) | Escritórios contábeis | https://www.jettax.com.br/sobre-nos/ |
| Omie | ERP em nuvem com compras, estoque, financeiro e fiscal | A partir de R$309/mês (ERP padrão), preço por faixa de receita | Micro e pequenas empresas, comércio, serviços, indústria leve | https://www.omie.com.br/precos/ |
| Bling | ERP para varejo e e-commerce (pedidos, NF-e, estoque) | Guia de 2026 cita Cobalto R$55, Mercúrio R$110, Titânio R$185, Platina R$450, Diamante R$650/mês (divergências entre fontes) | Micro e pequenas empresas, foco em e-commerce | https://blog.bling.com.br/erp-bling/ |
| Olist Tiny ERP | ERP para e-commerce e marketplaces | Blog de terceiros cita de ~R$49 a ~R$639/mês (anual); não confirmado na página oficial | Pequenos lojistas online | https://www.capterra.com/p/191365/Tiny-ERP/ |
| Senior Sistemas (Blumenau/SC), ERP Senior X/XT + agentes Sara | ERP; o agente "Sara Gestão de Recebimento" cruza NF-e com pedido de compra e aponta divergência de preço e atraso. Está em fase piloto, sincroniza 2 vezes por dia | Não público | Médias e grandes; linha GO UP para PME | https://documentacao.senior.com.br/sara-agentes/manual-do-usuario/erp/sara-erp-senior-x/sara-backoffice/recebimento |
| TOTVS | Conferência automática entre pedido de compra e XML (quantidade, preço, fornecedor, condição de pagamento) com bloqueio quando há divergência. Funciona por regras, não por IA | Não público | Médias e grandes | https://tdn.totvs.com.br/download/attachments/520672792/Comparativo%20XML%20-%20Webinar.pdf?api=v2 |
| Sankhya | ERP com "Deploy Agent" (IA na implantação, implantação em 7 dias segundo a empresa) e agente de IA no ERP | Não público (sob consulta) | Médias empresas | https://www.mobiletime.com.br/noticias/14/11/2025/sankhya-agente-de-ia-erp/ |
| Camu | Recebimento fiscal com IA no SAP Business One (captura NF-e/CT-e/NFS-e, valida e cruza com o pedido mesmo sem referência na nota) | Não público | Usuários de SAP B1 (médias) | https://portalerp.com/br/noticias/camu-leva-inteligencia-artificial-ao-recebimento-fiscal-no-sap-business-one-e-redefine-uma-das-jornadas-mais-criticas-da-gestao-empresarial |
| UiPath (+ integradores como Visagio) | Plataforma de RPA e agentes para procure-to-pay e contas a pagar | Não público | Grandes empresas (casos: Suzano) | https://www.uipath.com/pt/solutions/department/finance-and-accounting-automation/procure-to-pay |
| BPOs financeiros em SC (ex.: Via Valor BPO Financeiro, Joinville; A.TERRES, Blumenau) | Serviço humano terceirizado de contas a pagar e receber, conciliação | Não público | PMEs. O diretório da Conta Azul lista ~105 a 117 parceiros de BPO em SC (Joinville 18, Blumenau 8) | https://contaazul.com/encontre-contador/bpo-financeiro/sc/ |
| Conta Azul Pro BPO / Nibo BPO | Software usado por BPOs (multi-cliente, busca automática de notas, dashboards) | Conta Azul Mais (programa de parceiros) gratuito para BPOs; Nibo gestão a partir de ~R$70 a R$99/mês (terceiros) | Operadores de BPO e contadores | https://contaazul.com/bpo-financeiro/ |

### Gaps observados (o que eles NÃO fazem bem para PME do interior de SC)
1. **A captura de XML está resolvida, a conferência em 3 vias não.** Qive, SIEG, NFe.io e Jettax entregam o XML. A conferência pedido×nota×recebimento físico fica no ERP (TOTVS por regras, Senior Sara em piloto, Camu só para SAP B1). Para PME que usa Omie, Bling ou Tiny, não encontrei oferta pronta de conferência em 3 vias com tratamento de exceções.
2. **A IA de recebimento está presa ao ERP do próprio fornecedor.** Sara roda só no Senior X/XT/Mega, Camu só no SAP B1. Uma indústria moveleira de São Bento do Sul com ERP regional ou legado não tem acesso [HIPÓTESE: predominância de ERPs regionais e legados no polo moveleiro, não verificado].
3. **A captura via NFe.io exige API e desenvolvedor**, além de certificado A1 (não aceita HSM). Para quem não tem TI, isso é uma barreira.
4. **Follow-up de fornecedores (cobrar prazo, confirmar entrega, WhatsApp/e-mail) não aparece em nenhum dos SaaS fiscais.** Nos ERPs isso é manual. O agente Sara só "aponta" o atraso, não age sobre ele.
5. **O BPO financeiro tradicional é humano e caro de escalar.** Não encontrei BPO no Planalto Norte de SC no diretório da Conta Azul (as listas citam Joinville, Blumenau, Florianópolis e Itajaí) [HIPÓTESE: a ausência no diretório não prova ausência no mercado].
6. **O RPA enterprise (UiPath) tem ticket e casos de grande porte (Suzano).** Não encontrei integrador oferecendo pacote para PME.

### Sinais de demanda (dados com fonte)
- MEIs gastam 8h por semana com burocracia financeira e micro e pequenas empresas 10h. As tarefas que mais tomam tempo são obrigações fiscais (43%), emissão de NF (40%) e conciliação de recebimentos (30%). 53% controlam o caixa em planilha (Nu Empresas/Bridge Research, 1.200 empreendedores, out/2026): https://timesbrasil.com.br/brasil/pequenos-negocios-dedicam-nove-horas-por-semana-com-burocracia-financeira-e-adiam-planos-de-crescimento-aponta-estudo/
- 66% das PMEs dizem usar IA, mas só 30% a usam em gestão financeira ou administrativa: https://www.mobiletime.com.br/noticias/08/10/2026/mais-da-metade-das-pmes/
- "87% das empresas dizem ter automação mas ainda demoram para processar NFs" (abr/2026): https://www.band.com.br/economia/noticias/87-das-empresas-dizem-ter-automacao-mas-ainda-demoram-para-processar-nfs-202604151207
- Para 58,7% das PMEs, produtividade é o principal benefício da IA (Serasa Experian, 1.565 PMEs, 2026): https://www.serasaexperian.com.br/sala-de-imprensa/pmes/produtividade-e-o-principal-beneficio-da-IA-para-59-por-cento-das-pmes-aponta-pesquisa-da-serasa-experian/
- Grandes fornecedores lançando agentes de back-office (Senior Sara, Sankhya, Camu) mostram que o fluxo é visto como dor real, e também que eles estão entrando no mesmo espaço.

### Riscos regulatórios/operacionais relevantes
- **Certificado digital:** a captura automática na SEFAZ exige e-CNPJ A1 ou A3 (Qive) ou só A1 (NFe.io). Guardar o A1 do cliente é guardar uma chave que assina pela empresa, e o risco de vazamento recai sobre o prestador.
- **Manifestação do destinatário:** "Confirmação", "Desconhecimento" e "Operação não realizada" são decisões do contribuinte com prazo legal. Um agente que manifesta errado gera exposição fiscal (NFe.io deixa isso explicitamente ao cliente).
- **Dependência de ERP:** sem API (ou com API limitada por plano), o "funcionário digital" vira RPA de tela, que é frágil a cada atualização [HIPÓTESE quanto a limites de API por plano em Omie/Bling, não verificado].
- **LGPD:** XML de NF-e traz dados de terceiros (CPF de destinatários, endereços). É preciso contrato de operador e controle de acesso.
- **Responsabilidade:** pagar duplicado ou lançar errado em nome do cliente pede contrato com limite de responsabilidade e aprovação humana nos pagamentos.

### Fontes (links)
- https://qive.com.br/planos · https://qive.com.br/funcionalidades/download-e-importacao-de-xml · https://www.softwareadvice.com/product/482161-Arquivei/
- https://www.contabeis.com.br/noticias/53959/sieg-hub-a-ferramenta-mais-poderosa-para-gestao-de-documentos-fiscais/
- https://nfe.io/docs/distribuicao-processamento-e-periodicidade/ · https://nfe.io/precos/emissao-nfe
- https://www.jettax.com.br/sobre-nos/ · https://www.contabeis.com.br/noticias/78246/nova-integracao-reduz-tarefas-manuais-na-importacao-de-documentos-fiscais/
- https://www.omie.com.br/precos/ · https://blog.bling.com.br/erp-bling/ · https://gosmarter.com.br/tiny-erp-para-e-commerce/
- https://www.senior.com.br/solucoes · https://documentacao.senior.com.br/sara-agentes/manual-do-usuario/erp/sara-erp-senior-x/sara-backoffice/recebimento
- https://tdn.totvs.com.br/download/attachments/520672792/Comparativo%20XML%20-%20Webinar.pdf?api=v2
- https://www.infomoney.com.br/?p=3108888 · https://portalerp.com/br/noticias/camu-leva-inteligencia-artificial-ao-recebimento-fiscal-no-sap-business-one-e-redefine-uma-das-jornadas-mais-criticas-da-gestao-empresarial
- https://www.uipath.com/pt/resources/automation-case-studies/suzano-automation-journey-with-document-understanding
- https://contaazul.com/encontre-contador/contadores/via-valor-bpo-financeiro/ · https://contaazul.com/encontre-contador/bpo-financeiro/sc/blumenau/ · https://www.ohub.com.br/empresas/bpo-financeiro/sc

---

## Ideia 4 — Prontidão para a reforma tributária (simulação de caixa pós split payment, revisão de cadastros e notas) via escritórios contábeis em white-label

### Concorrentes reais no Brasil
| Nome | O que faz | Modelo de preço (se público) | Porte/público-alvo | Link |
|---|---|---|---|---|
| Domínio (Thomson Reuters) — Módulo Reforma Tributária | Simulador (imposto atual × pós-reforma a partir dos lançamentos), Planejamento Tributário comparando 4 regimes (Real, Presumido, Simples com IVA por dentro e por fora), classificador de cClassTrib por NCM/NBS | Não público (módulo contratado à parte) | Escritórios contábeis que usam Domínio | https://suporte.dominioatendimento.com/central/faces/solucao.html?codigo=11311 |
| e-Auditoria | Simulador da reforma até 2033 a partir de SPED Fiscal + EFD Contribuições, planejamento dos 4 regimes, precificação com IBS/CBS/IS, módulo Simples Nacional | Não público (demonstração) | Escritórios contábeis e tributaristas | https://www.e-auditoria.com.br/solucoes/para-reforma-tributaria/simulador-da-reforma-tributaria/ |
| Thomson Reuters ONESOURCE/Mastersaf | Cálculo e apuração de CBS/IBS/IS, revisão de parametrização, cClassTrib | Não público | Grandes empresas | https://www.thomsonreuters.com.br/pt/reforma-tributaria/iva-dual.html |
| IOB (Gestão Tributária, Validador com Senior) | Solução para contador analisar operações dos clientes na transição; validador de NF-e/NFC-e que confere IBS/CBS no XML; cursos e certificação | Não público | Contadores e empresas | https://noticias.iob.com.br/solucoes-reforma-tributaria/ |
| Questor | Software contábil; módulo financeiro com campos IBS/CBS em notas de serviço | Não público | Escritórios contábeis | https://docs.questor.com.br/pt-br/Produtos/GestãoContábil/Financeiro/reformatributariafinanceiro |
| Omie (simulador + curso "Certo") | Simulador gratuito de impacto da reforma e conteúdo sobre split payment e caixa | Gratuito (isca para o ERP) | PMEs e contadores | https://www.omie.com.br/reforma-tributaria/simulador/ |
| InfinitePay — Calculadora da reforma | Projeção de IBS/CBS 2026-2033, comparação de regimes, planilha de fluxo de caixa | Gratuito | Pequenos negócios | https://www.infinitepay.io/materiais/calculadora-reforma-tributaria |
| Receita Federal — Calculadora oficial CBS/IBS | Motor oficial de cálculo e assistente de validação de documento | Gratuito, código aberto | Todos | https://www.contabeis.com.br/noticias/71988/calculadora-da-cbs-possui-assistente-de-emissao-para-validar-estrutura-do-documento/ |
| Sebrae — hub "Descomplica" + diagnóstico | Simulador gratuito, cursos, diagnóstico tributário individual | Gratuito ou subsidiado | Micro e pequenas empresas | https://agenciasebrae.com.br/economia-e-politica/pagina-especial-descomplica-reforma-tributaria-para-pequenos-negocios/ |
| Tecnospeed — Portal Conformidade Fácil / assistente cClassTrib | Validador de XML com campos da RTC, assistente NCM→cClassTrib | Não público | Software houses e empresas | https://blog.tecnospeed.com.br/assistente-da-tabela-de-classificacao-tributaria/ |
| Senior / Alterdata / Conta Azul / Nibo | Simuladores e ERPs "preparados para a reforma" (Senior: calculadora; Alterdata: guia de cadastro de produto; Conta Azul: calculadora IBS/CBS/IS para contador). Nibo: não encontrei oferta específica de reforma | Gratuito (calculadoras) ou dentro do ERP | PMEs e contadores | https://www.senior.com.br/?p=824648 |
| Acessórias | Gestão de obrigações e tarefas do escritório; webinars de reforma com a Jettax. Não encontrei módulo de simulação | Não público | Escritórios contábeis | https://fenacon.org.br/noticias/acessorias-e-o-novo-parceiro-do-clube-fenacon/ |

### Gaps observados (o que eles NÃO fazem bem para PME do interior de SC)
1. **Os simuladores medem carga tributária, não caixa diário.** Domínio, e-Auditoria e Sebrae comparam o imposto anual por regime. A matéria do Contábeis registra que o simulador da e-Auditoria dá "visão global da carga, não o preço de cada produto". Não encontrei ferramenta que pegue contas a receber reais (boleto, Pix, prazos) e simule a retenção do split payment no dia do recebimento.
2. **Simulação via SPED exclui o Simples.** e-Auditoria usa EFD ICMS/IPI e EFD Contribuições, que optantes do Simples (maioria das PMEs) não entregam no mesmo formato [HIPÓTESE parcial: a e-Auditoria tem módulo Simples, mas não verifiquei qual insumo ele usa].
3. **A revisão de cadastro (NCM→cClassTrib→CST) tem ferramenta, mas falta braço.** Domínio e Tecnospeed sugerem o cClassTrib. Alguém ainda precisa sanear milhares de SKUs no ERP do cliente, e o contador geralmente não tem acesso ao ERP do cliente.
4. **Não há produto white-label "pronto para o contador revender".** As ferramentas são licenciadas para o escritório usar internamente. A Contábeis/e-Auditoria vende "como cobrar planejamento", mas o escritório executa.
5. **Gratuidade no topo do funil.** Receita, Sebrae, Omie, InfinitePay e Conta Azul dão simuladores de graça. Cobrar por simulação genérica concorre com o grátis.

### Sinais de demanda (dados com fonte)
- Só 14% das empresas se dizem muito preparadas (Grant Thornton/ANEFAC, set/2026): https://startupi.com.br/apenas-14-das-empresas-se-dizem-preparadas-para-a-reforma-tributaria-aponta-pesquisa/
- 40% das empresas não começaram a identificar impactos, e as pequenas estão "significativamente mais despreparadas" (Qive, Panorama Contas a Pagar 2026, citado em): https://www.contabeis.com.br/noticias/72745/reforma-tributaria-empresas-brasileiras-despreparadas/
- 58% dos contadores não se sentem preparados (IOB, 347 contadores, 2025): https://noticias.iob.com.br/solucoes-reforma-tributaria/
- Split payment pode reduzir o fluxo financeiro disponível em até 12% no início e 28% no fim da transição (estimativa citada pelo Brasil61): https://brasil61.com/n/reforma-tributaria-split-payment-pode-reduzir-fluxo-financeiro-das-empresas-em-ate-28-cacb260244.amp
- Canal: ~6.100 empresas de serviços contábeis inscritas no CRC-SC (SESCON Sul SC, data não informada); a Econodata lista 5.444 CNPJs CNAE 6920-6/01 em SC: https://fenacon.org.br/entidades-filiadas/sescon-sul-santa-catarina/ · https://www.econodata.com.br/empresas/sc/contabilidade/ate-20-funcionarios
- **Sinal contrário importante (timing):** a Receita indicou que o split payment **não estará em funcionamento em jan/2027**. Será opcional e só B2B ao longo de 2027, com obrigatoriedade prevista para 2028. Empresas do Simples sem destaque de IBS/CBS ficam fora em 2027, e vendas a pessoa física também: https://monitordomercado.com.br/noticias/422607-split-payment-so-sera-obrigatorio-em-2028-diz-receita-federal/ · https://www.reformatributaria.com/tecnologia/empresas-do-simples-fora-do-modelo-hibrido-nao-farao-split-payment-em-2027/
- Rejeição de NF-e por cClassTrib e NCM incorretos já é tema de alerta (CNT, jun-jul/2026): https://contadores.cnt.br/projetos/43/noticias/tecnicas/2026/06/29/reforma-tributaria-empresas-devem-revisar-ncm-e-cclasstrib-para-evitar-rejeicao-de-notas-fiscais.html

### Riscos regulatórios/operacionais relevantes
- **Responsabilidade técnica e exercício profissional:** orientação tributária a terceiros e classificação fiscal se aproximam de atividade contábil e jurídica. Vender via escritório (o contador assina) reduz o risco, mas o erro de cClassTrib gera rejeição de nota ou recolhimento errado. É preciso contrato com o escritório definindo quem responde [HIPÓTESE: limites exatos do que um não contador pode entregar não verificados junto ao CFC].
- **Norma em movimento:** os cronogramas mudaram em 2026 (split adiado, prazos do Simples prorrogados), e o produto precisa de manutenção regulatória contínua.
- **Acesso a dados:** simular caixa exige extratos e recebíveis do cliente, além de XML. Isso envolve LGPD (contrato de operador), procuração eletrônica no gov.br (nível prata/ouro) e certificado do cliente.
- **Dependência do software do escritório:** Domínio e Questor já embutem simulador. O escritório pode preferir o módulo nativo.

### Fontes (links)
- https://suporte.dominioatendimento.com/central/faces/solucao.html?codigo=12009 · https://suporte.dominioatendimento.com/central/faces/solucao.html?codigo=12291
- https://www.e-auditoria.com.br/solucoes/para-reforma-tributaria/ · https://www.contabeis.com.br/noticias/77895/reforma-tributaria-escritorios-ja-projetam-a-carga-dos-clientes-ate-2033/
- https://www.thomsonreuters.com.br/pt/tax-accounting/onesource-mastersaf/blog/cclasstrib.html
- https://noticias.iob.com.br/solucoes-reforma-tributaria/ · https://docs.questor.com.br/pt-br/Produtos/GestãoContábil/Financeiro/reformatributariafinanceiro
- https://www.omie.com.br/reforma-tributaria/simulador/ · https://www.infinitepay.io/materiais/calculadora-reforma-tributaria · https://www.contabeis.com.br/ferramentas/reforma-tributaria
- https://blog.tecnospeed.com.br/portal-conformidade-facil-nova-plataforma/ · https://ajuda.alterdata.com.br/fiscalbase/reforma-tributaria-como-configurar-o-cadastro-de-produtos-337741131.html
- https://contaazul.com/materiais-gratuitos/planilha-de-controle-de-custos-para-escritorios-de-contabilidade/ · https://www.jettax.com.br/?p=20925
- https://monitordomercado.com.br/noticias/422607-split-payment-so-sera-obrigatorio-em-2028-diz-receita-federal/ · https://apet.org.br/?p=139352
- https://contadores.cnt.br/projetos/54/noticias/tecnicas/2026/05/29/descubra-o-que-e-procuracao-digital-e-como-fazer-pelo-e-cac.html

---

## Ideia 6 — Compras de obra planejadas por etapa para pequenas construtoras

### Concorrentes reais no Brasil
| Nome | O que faz | Modelo de preço (se público) | Porte/público-alvo | Link |
|---|---|---|---|---|
| Sienge Plataforma (Softplan, Florianópolis/SC) | ERP de construção com suprimentos (compras, contratos, estoque) integrado a orçamento e obra | Não público (sob medida) | Médias e grandes construtoras e incorporadoras | https://sienge.com.br/precos-do-sienge-plataforma-sob-medida-para-sua-construtora/ |
| Sienge Gestor Obras (GO) | Gestão integrada para micro e pequenas construtoras (financeiro, compras, engenharia, acompanhamento); "funcionário digital" citado em blog | Não público (demonstração) | Micro e pequenas construtoras | https://sienge.com.br/blog/gestor-obras-funcionalidades/ |
| Sienge Construcompras | Cotação com mapa comparativo, seleção de fornecedor por geolocalização, importação de pedido via Excel; afirma ter mais de 15 mil fornecedores | Não público | Construtoras de qualquer porte e fornecedores | https://sienge.com.br/sienge-construcompras/ |
| Prevision (Sienge) | Planejamento (Gantt e linha de balanço) ligado a orçamento, custo e suprimentos; funciona sem o Sienge Plataforma | Não público | Construtoras com obras repetitivas (prédios, condomínios), Lean | https://sienge.com.br/prevision/ |
| Sienge Construpoint | App de canteiro (cronograma, qualidade, diário, medições, offline); mais de 650 construtoras segundo a empresa | Não público | Médias construtoras | https://sienge.com.br/construpoint/ |
| Obra Prima (01 Tecnologia, investida da Senior) | Orçamento, cotação de preços online, controle de custo, app de acompanhamento | Não público | Pequenas construtoras | https://tiinside.com.br/08/04/2019/senior-lanca-aplicativo-para-gestao-de-pequenas-construtoras/ |
| Vobi | Gestão de obras e reformas: financeiro, compras, catálogo de produtos com preços, app | Não público | Pequenas construtoras, arquitetos, reformadoras | https://neofeed.com.br/startups/familias-corona-da-smart-fit-e-goldfarb-da-lojas-marisa-dao-uma-forca-a-vobi/ |
| Mobuss Construção (Teclógica/Mega, hoje grupo Senior) | Mobilidade de canteiro, qualidade (ISO 9001/PBQP-H), offline | Não público | Médias construtoras | https://www.baguete.com.br/noticias/pride-gerencia-obras-com-mobuss-construcao |
| Agilean | Planejamento e controle Lean, linha de balanço, foco em execução; versão gratuita citada | Freemium (não detalhado) | Obras verticais | https://sienge.com.br/blog/agilean-x-softwares-de-planejamento/ |
| OrçaFascio | Orçamento de obras (bases SINAPI etc.), planejamento, medição, diário, IA para CPU | Planos anuais de R$599 a R$2.097 (blog da empresa, pode estar desatualizado) | Engenheiros, pequenas construtoras, setor público | https://www.orcafascio.com/papodeengenheiro/orcafascio-seu-sistema-de-orcamento-de-obras |
| Juntos Somos Mais (Votorantim, Gerdau, Tigre) | Plataforma B2B da construção (foco em varejo de materiais) | Não público | Lojas de material de construção | https://consumidormoderno.com.br/marketplace-votarantim-gerdau-tigre/ |
| PainelConstru (RS) | Marketplace que conecta fornecedores de materiais a construtores | Não público | Construtores no RS | https://www.jornaldocomercio.com/especiais/construcao-civil/2023/10/amp/1127604-plataforma-gaucha-busca-agilizar-compras-de-materiais.html |
| UpGestão (Virtux Tech) | ERP generalista com compras, listado na categoria construção | A partir de R$199,90/mês (B2B Stack) | PMEs de qualquer segmento | https://www.b2bstack.com.br/compare/senior-erpconstrucao-vs-upgestao |

Observação: não encontrei agência ou serviço "done-for-you" de compras de obra para pequenas construtoras com oferta pública. O único registro é um estudo citado pela Sienge (construtoras gaúchas) mostrando que empresas menores terceirizam a compra de itens B e C (https://sienge.com.br/blog/terceirizacao-de-compras/).

### Gaps observados (o que eles NÃO fazem bem para PME do interior de SC)
1. **O planejamento ligado a suprimentos está no topo da pirâmide.** O Prevision faz a ligação entre etapa e compra, mas é posicionado para obras repetitivas e Lean. O Sienge Plataforma é para médias e grandes. O pequeno construtor de casas e sobrados [HIPÓTESE: perfil típico do Planalto Norte] fica com ferramentas de orçamento (OrçaFascio) ou gestão simples (GO, Vobi, Obra Prima) sem "lista de compras por etapa com data-limite".
2. **Ferramenta exige operador.** Todos são SaaS self-service. Pequena construtora sem comprador dedicado (o estudo gaúcho diz que pequenas "não têm setor de compras estruturado") não alimenta o sistema.
3. **Cotação com fornecedor local.** Construcompras diz ter 15 mil fornecedores no Brasil, mas não há dado de cobertura no Planalto Norte. Pequena construtora compra de 3 a 5 lojas locais por WhatsApp [HIPÓTESE].
4. **Concentração do ecossistema Sienge/Softplan (SC).** Sienge, GO, Prevision, Construpoint e Construcompras são do mesmo grupo, com sede em Florianópolis. Qualquer nova oferta concorre com o ecossistema "da casa" no estado.
5. **Preços quase todos fechados ("sob consulta").** Isso sugere venda consultiva com ticket que afasta micro construtoras [HIPÓTESE sobre o valor do ticket].

### Sinais de demanda (dados com fonte)
- Perdas de materiais de ~8% em média, chegando a 80% em massa fina e acima de 25% em tintas e tijolos (PAIC/IBGE, via Carta Capital): https://www.cartacapital.com.br/?p=461226
- Materiais representam mais de 70% do custo de um edifício (Sienge): https://sienge.com.br/blog/terceirizacao-de-compras/
- Falha de planejamento leva a compras emergenciais, retrabalho e estoque excessivo (UFU, citando CBIC): https://repositorio.ufu.br/bitstream/123456789/45828/1/Planejamento%20e%20Gest%c3%a3o%20de%20Suprimentos.pdf
- Setor sob pressão: crédito travado, margens menores e custos em alta (CNI/CBIC, 308 empresas, 117 pequenas, 2026): https://timesbrasil.com.br/brasil/economia-brasileira/construcao-entra-em-aperto-financeiro-com-credito-travado-margens-menores-e-custos-em-alta-aponta-cni/
- SC tem 22.308 estabelecimentos de construção (CBIC). O setor entrou em 2026 com atividade moderada (FIESC). Pequenas obras e reformas foram adiadas no 1º bimestre de 2026 (CBIC): https://fiesc.com.br/sites/default/files/inline-files/Final%20%28site%29%20-%20Boletim%20Construc%CC%A7a%CC%83o%20Civil%20-%20Economia%20FIESC%20v4.1.pdf · https://cbic.org.br/wp-content/uploads/2026/02/desempenho-da-cc-em-2025-e-perspectivas-para-2026.pdf
- Fim da escala 6x1: a CBIC tem estudo específico do impacto na construção (mar/2026): https://cbic.org.br/wp-content/uploads/2026/03/cbic-reducao-da-jornada-6x1-impacto-sobre-o-setor-da-construcao-marco-2026-vf.pdf
- 77% dos lançamentos de SC se concentram no litoral (GeoBrain), não no Planalto Norte. Isso é um sinal de mercado local menor para São Bento do Sul: https://cbic.org.br/lancamento-de-imoveis-em-sc-cresce-94-em-cinco-anos/

### Riscos regulatórios/operacionais relevantes
- **Responsabilidade técnica:** quantitativo por etapa deriva do projeto e orçamento, que têm ART/RRT do engenheiro. Erro de quantitativo feito pelo prestador gera falta ou sobra de material e atraso, e o contrato precisa deixar claro que a validação é do engenheiro.
- **Dependência de dados:** sem orçamento estruturado (SINAPI/planilha), não há base para planejar compras. Muitas pequenas obras não têm orçamento detalhado [HIPÓTESE].
- **Conflito de interesse e comissão:** se o modelo receber comissão de fornecedor, é preciso transparência contratual (o estudo citado alerta que o terceirizado "prioriza preço" em detrimento de qualidade).
- **Fiscal:** compras em nome da construtora exigem NF no CNPJ e no CNO da obra correto. Erro afeta a apuração de INSS de obra e o controle de custo [HIPÓTESE quanto ao detalhamento operacional].
- **LGPD:** baixa exposição (dados B2B), mas há contatos de fornecedores e de clientes finais da obra.
- **Ciclicidade:** juros altos e crédito imobiliário em desaceleração (FIESC 2026) reduzem o volume de obras.

### Fontes (links)
- https://sienge.com.br/sienge-plataforma/ · https://sienge.com.br/blog/gestor-obras-funcionalidades/ · https://sienge.com.br/blog/software-para-pequenas-construtoras/
- https://sienge.com.br/construcompras/ · https://sienge.com.br/blog/cotacao-de-materiais-de-construcao/
- https://sienge.com.br/prevision/ · https://sienge.com.br/prevision-obras/ · https://sienge.com.br/construpoint/
- https://tiinside.com.br/08/04/2019/senior-lanca-aplicativo-para-gestao-de-pequenas-construtoras/ · https://www.zoominfo.com/c/obra-prima/1315453086
- https://www.shyft.ai/tools/vobi · https://huntscreens.com/products/vobi
- https://www.baguete.com.br/category/tags/mobuss · https://sienge.com.br/blog/5-passos-para-obter-uma-construcao-enxuta/
- https://orcafascio.com/ · https://consumidormoderno.com.br/marketplace-votarantim-gerdau-tigre/ · https://mercadoeconsumo.com.br/03/12/2020/destaque-do-dia/marketplace-toca-obra-quer-ser-o-ifood-do-material-de-construcao/
- https://www.b2bstack.com.br/categoria/erp-para-construcao-civil · https://sienge.com.br/blog/terceirizacao-de-compras/

---

## Limitações desta pesquisa
- WebFetch bloqueado (sites oficiais não resolvidos na rede da sessão). Preços e recursos vêm de trechos indexados, e alguns valores (Bling, Tiny, Qive, Nibo, OrçaFascio) são de terceiros ou de blogs, com divergência entre fontes.
- Arquivei→Qive confirmado. Domínio pertence à Thomson Reuters [HIPÓTESE amplamente conhecida, não verificada nesta sessão]. Mobuss→Mega/Senior: a documentação "MEGA Mobuss" foi vista, e a ligação com a Senior consta na documentação "Sara Backoffice - ERP Senior Mega".
- Não verifiquei dados específicos de São Bento do Sul (ERPs usados no polo moveleiro, número de construtoras locais).
