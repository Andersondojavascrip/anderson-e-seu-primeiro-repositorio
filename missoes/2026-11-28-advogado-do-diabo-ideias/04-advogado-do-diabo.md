# 04 — Advogado do Diabo: veredito sobre as 6 ideias (v2, após revisão do QC)

Autor: sócio de VC early-stage, ex-fundador de SaaS B2B. Data: 28/11/2026.
Base: 01-pesquisador-receita.md, 02-pesquisador-operacao.md, 03-pesquisador-exportacao.md e as correções de 90-revisao.md. Toda afirmação sobre concorrente vem desses arquivos, e os links são os que os pesquisadores levantaram. Opinião ou número não verificado está marcado [HIPÓTESE].

**Premissas duras:**
1. O fundador trabalha sozinho, não tem capital relevante e tem **zero clientes**. Não existe base da Sem Filtro Studios para fazer upsell, então toda receita é venda nova, com custo de aquisição.
2. O critério que pesa mais é o **tempo até a 1ª receita**. Sem caixa em semanas, nenhuma tese sobrevive.
3. O teste do diferencial é: "um concorrente grande, ou o despachante, a consultoria ou a agência local, copia isso em 30 dias?". Tecnologia (prompt, n8n, agente de WhatsApp, LLM) sempre reprova. Passam a presença no lugar, o conhecimento da vertical, fazer o trabalho em vez de vender a ferramenta e os dados acumulados com o tempo.

---

## Tese única

> **"Plataforma vende ferramenta para quem tem gente para operar. Nós somos a operação: agentes de IA, tocados por alguém de São Bento do Sul, que fazem o trabalho comercial e de back-office em vários idiomas para a indústria do Planalto Norte, cobrando por entrega fechada e por resultado."**

Por que Blip, Omie, Sienge, Logcomex e Monest não chegam lá: eles vendem software self-service (RD Station Conversas, Kommo, Qive, Sienge GO) ou atendem carteiras de alto volume (Monest, Recovery). Nenhum vai à fábrica de 80 funcionários organizar o dossiê de origem da madeira, montar o catálogo em alemão e responder o RFQ do importador holandês. Isso é serviço, com margem de serviço, e por isso eles não querem fazer.

O limite da tese também precisa ficar claro. No dia 1 isso **não protege contra o despachante ou a consultoria local que passe a usar IA**. A proteção real (base de compradores, cases, playbook da vertical) só existe depois de 6 a 12 meses de operação [HIPÓTESE]. Até lá, a vantagem é velocidade e foco.

---

## Ideia 1 — Cobrança com IA via WhatsApp por % do recuperado

**a. O que já existe**
- **Monest "Mia"/"Mia Voz"**: negocia dívida por WhatsApp e por voz, com 36% de conversão no piloto segundo a própria empresa. Atende bancos e fintechs, em B2C. ([link](https://tiinside.com.br/13/08/2025/mia-voz-agente-virtual-da-monest-fecha-36-de-acordos-por-telefone-em-projeto-piloto/))
- **Asaas**: régua de cobrança a R$ 0,55 por notificação, com até 3 envios após o vencimento. ([link](https://asaas.com/regua-de-cobranca))
- **Cora**: lembrete semanal de cobrança. ([link](https://www.cora.com.br/blog/cobranca-facil-ia/))
- **Kobana**: régua de cobrança para médias empresas. ([link](https://www.kobana.com.br/en/products/dunning/pricing/))
- **Serasa Recupera**: preço fixo por dívida. ([link](https://www.serasaexperian.com.br/solucoes/como-recuperar-dividas/))
- **Vem Pro Azul** e **BRbots**: os únicos com taxa de sucesso, focados em banco e telecom. ([link](https://tiinside.com.br/13/08/2025/vem-pro-azul-marketplace-de-cobranca-quer-mudar-a-relacao-com-inadimplentes/))

**b. Por que é boa mesmo assim**
A inadimplência de empresas está em recorde: 9,3 mi de CNPJs negativados e R$ 244,4 bi em dívidas em ago/2026 (Serasa). Há também um dado de alta de 22,7% em SC em set/2026, frente a set/2025, mas ele vem de um trecho de busca do letsmoney cuja página não foi aberta [HIPÓTESE até confirmar]. Nenhum dos players acima negocia dívida B2B de tíquete alto.

**c. Onde quebra**
1. **A Política de Mensagens do WhatsApp Business lista "cobrança de dívidas" como atividade restrita**, com sanção que vai até o bloqueio permanente. Isso mata o modelo de terceirizada que negocia dívida pelo WhatsApp e reformata o resto:
   - **Pré-vencimento** (lembrete D-5/D-0 e segunda via) no número oficial do próprio credor, com modelo utility de ~R$ 0,035 por mensagem. É tolerável [HIPÓTESE de enquadramento, a validar com um BSP], mas é commodity, porque Asaas e Cora já fazem.
   - **Pós-vencimento B2B por e-mail e telefone**, com humano assistido por IA. Para voz com IA é preciso verificar as regras de telemarketing da Anatel [HIPÓTESE, não pesquisado].
   - **Cobrança em inglês de importador estrangeiro**: ninguém faz, segundo o 01.
2. **A taxa de sucesso em B2B tem atribuição frágil.** O devedor paga direto ao credor, e o credor pode dizer que "ele ia pagar mesmo". Se o pagamento passar pela conta do fundador, ele passa a custodiar dinheiro de terceiros. Além disso, o dinheiro entra 60 a 120 dias depois do trabalho.
3. **O credor B2B não quer um terceiro apertando o próprio cliente.** O volume por cliente é de dezenas de títulos, não milhares, e a economia unitária fica pequena [HIPÓTESE].

**d. O que somos de diferente**
- "IA negocia no WhatsApp": **reprova.** A Monest já tem e planeja white-label.
- "Cobrança B2B com contexto comercial para a indústria local": **passa em parte.** O que protege é a relação com o cliente, não a tecnologia.
- "Cobrança em inglês de importador para fábricas de móveis": **passa**, mas o nicho é pequeno demais para sustentar uma empresa sozinho.

**e. Nota: 5,0. Veredito: DEPOIS**, como módulo do pacote de exportação, a partir do mês 4, para fábricas que já tenham pedidos.

---

## Ideia 2 — Funcionário Digital de back-office

**a. O que já existe**
- **Captura de XML (commodity)**: Qive (~R$ 153–169/mês, segundo terceiros) ([link](https://qive.com.br/planos)), SIEG ([link](https://www.contabeis.com.br/noticias/53959/sieg-hub-a-ferramenta-mais-poderosa-para-gestao-de-documentos-fiscais/)), NFe.io, que é API e exige desenvolvedor ([link](https://nfe.io/docs/documentacao/distribuicao/dfe-inbound-documentacao-funcional-clientes/)), e Jettax.
- **Senior "Sara Gestão de Recebimento"**: cruza NF-e com pedido, mas está em piloto e só roda no ERP Senior. ([link](https://documentacao.senior.com.br/sara-agentes/manual-do-usuario/erp/sara-erp-senior-x/sara-backoffice/recebimento))
- **TOTVS**: conferência pedido×XML por regras.
- **Camu**: conferência com IA, só para SAP B1. ([link](https://portalerp.com/br/noticias/camu-leva-inteligencia-artificial-ao-recebimento-fiscal-no-sap-business-one-e-redefine-uma-das-jornadas-mais-criticas-da-gestao-empresarial))
- **ERPs de PME** (Omie, Bling, Tiny): não fazem conferência em 3 vias.
- **BPOs de SC**: humanos, sem presença no Planalto Norte no diretório da Conta Azul. ([link](https://contaazul.com/encontre-contador/bpo-financeiro/sc/))

**b. Por que é boa mesmo assim**
Micro e pequenas empresas gastam 10h por semana com burocracia financeira e 53% usam planilha (Nu Empresas, out/2026). Os gaps foram confirmados pelo 02: ninguém faz a **conferência pedido×NF×recebimento** fora dos ERPs grandes, nem o **follow-up ativo de fornecedor** (o Sara só "aponta" o atraso). **O valor aparece em semanas**: o fornecedor cobrado entrega, e a nota divergente é barrada no mês 1.

**c. Onde quebra**
1. **Cada cliente tem um ERP.** Sem API, o trabalho vira RPA de tela, que é frágil. Cinco clientes viram cinco projetos de consultoria.
2. **A Senior (Blumenau/SC) vai amadurecer o Sara.** A indústria que já usa Senior deve receber o recurso dentro do próprio ERP em 12 a 24 meses [HIPÓTESE de prazo].
3. **Responsabilidade e escopo.** Guardar o certificado A1 do cliente, manifestar errado na SEFAZ ou causar pagamento duplicado gera prejuízo real. E "funcionário digital" sem escopo fechado vira um projeto que nunca termina.

**d. O que somos de diferente**
- "Agente que lê XML e confere": **reprova.** Qive ou Senior fazem.
- "Follow-up de fornecedor por WhatsApp e e-mail, operado como serviço, com humano nas exceções": **passa contra SaaS e ERP**, que não operam. **Contra o BPO local que adicione IA, passa por pouco**: o BPO é financeiro (pagar e receber), não faz compras, e não está no Planalto Norte [HIPÓTESE: ausência no diretório não prova ausência no mercado].
- "Playbook de compras para fábrica de móveis": **passa depois de 3 a 4 clientes.**

**e. Nota: 6,5. Veredito: ATACAR EM PARALELO**, como caixa alternativo e principal plano B. Escopo fechado: follow-up de fornecedores mais conferência pedido×NF, sem pagamentos e sem manifestação automática.

---

## Ideia 3 — Atendimento/SDR de leads com IA no WhatsApp

**a. O que já existe**
- **Meta Business AI**: agente no app WhatsApp Business, no Brasil desde fev/mar 2026. É gratuito segundo guia de terceiro, exige catálogo e funciona no app, não na API. ([link](https://canaltech.com.br/apps/whatsapp-business-ganha-agente-de-ia-para-responder-mensagens-de-clientes/))
- **RD Station Conversas**: a partir de R$ 989/mês. ([link](https://www.rdstation.com/planos/conversas/))
- **Kommo**: US$ 15–45 por usuário. ([link](https://www.kommo.com/br/blog/preco-kommo-ia/))
- **Blip Go**: R$ 179,90 pela Claro. ([link](https://www.claro.com.br/empresas/servicos/blip-go))
- **Leadster**, **BotConversa** e **Zenvia**.
- **Agências em SC**: Plim (Joinville) ([link](https://acontecendoaqui.com.br/marketing/plim-a-1a-agencia-de-ia-de-joinville-que-une-tecnologia-e-humanizacao/)) e YAITEC (Blumenau).
- **Freelancers no Workana**: entregam em 15–25 dias úteis. ([link](https://www.workana.com/pt/job/desenvolvimento-de-agente-sdr-de-ia-no-n8n-com-integracao-whatsapp-e-crm))

**b. Por que é boa mesmo assim**
Só 12,2% das empresas B2B respondem o lead em menos de 10 minutos (Ramper). As vagas no Workana mostram PMEs que compraram a ferramenta e não conseguiram implantar.

**c. Onde quebra**
1. **A Meta entrou no mercado e é dona do canal.** O Business AI pega o segmento micro. O que sobra, com integração a CRM, agenda ou ERP, é território de RD, Kommo e Blip, este com a Claro como distribuidora. A Meta também muda preço e regra: cobra mensagem de serviço desde 01/10/2026, e a regra de chatbots está em disputa no CADE.
2. **A barreira de entrada é zero.** Freelancers entregam em 15 dias, e Plim e YAITEC já vendem o serviço. O preço converge para o do freelancer.
3. **Sem base de clientes, é venda nova a frio para comércio e clínicas de tíquete baixo.** O custo de aquisição é alto [HIPÓTESE: 10 a 20 conversas por venda] contra um contrato de poucas centenas de reais por mês e churn alto.

**d. O que somos de diferente**
- "Agente de WhatsApp bem feito": **reprova** (o Business AI resolve em minutos).
- "SDR de pedido industrial que consulta tabela e prazo da fábrica": **passa**, mas isso já é parte da Ideia 5 (resposta a RFQ) e da Ideia 2.

**e. Nota: 3,5. Veredito: DESCARTAR como negócio próprio.** Ela sobrevive só como componente técnico dentro da Ideia 5.

---

## Ideia 4 — Prontidão para reforma tributária via contadores (white-label)

**a. O que já existe**
- **Domínio (Thomson Reuters)**, módulo Reforma: simulador e classificador cClassTrib, dentro do software do contador. ([link](https://suporte.dominioatendimento.com/central/faces/solucao.html?codigo=11311))
- **e-Auditoria** ([link](https://www.e-auditoria.com.br/solucoes/para-reforma-tributaria/simulador-da-reforma-tributaria/)), **IOB**, **Questor** e **Tecnospeed**.
- **Ferramentas grátis**: Receita ([link](https://www.contabeis.com.br/noticias/71988/calculadora-da-cbs-possui-assistente-de-emissao-para-validar-estrutura-do-documento/)), Sebrae, Omie ([link](https://www.omie.com.br/reforma-tributaria/simulador/)) e InfinitePay.

**b. Por que é boa mesmo assim**
Só 14% das empresas se dizem muito preparadas (Grant Thornton/ANEFAC) e 58% dos contadores se dizem despreparados (IOB). Nenhum simulador projeta o **caixa diário** do split payment, e notas já estão sendo rejeitadas por cClassTrib errado (CNT, jun/2026).

**c. Onde quebra**
1. **A urgência foi adiada.** O split payment não funciona em jan/2027: será opcional e só B2B ao longo de 2027, com o Simples sem destaque de IBS/CBS fora, e obrigatório em 2028. ([link](https://monitordomercado.com.br/noticias/422607-split-payment-so-sera-obrigatorio-em-2028-diz-receita-federal/))
2. **O canal é em dois níveis e o incumbente já está dentro.** O contador compra do fornecedor do próprio software (Domínio, Questor), que já embute o simulador. Revender em white-label exige que o escritório crie o processo e assuma o risco.
3. **Há risco de exercício irregular da profissão contábil.** Classificação fiscal e orientação tributária a terceiros se aproximam de atividade privativa [HIPÓTESE do 02, validar com o CFC]. O fundador não tem CRC, não tem seguro e trabalha sobre uma norma em movimento.

**d. O que somos de diferente**
- "Simulador com IA": **reprova** (já existe de graça).
- "Braço operacional que saneia o cadastro, assinado pelo contador": **passa em parte**, mas é trabalho pontual que se sobrepõe à Ideia 2.

**e. Nota: 3,0. Veredito: DESCARTAR.** Rever no 2º semestre de 2027 só como tarefa de saneamento de cadastro dentro da Ideia 2.

---

## Ideia 5 — Exportação com IA para o polo moveleiro

**a. O que já existe**
- **Brazilian Furniture (Abimóvel + ApexBrasil)**: feiras e compradores convidados. ([link](https://www.woodandpanel.us/news/article/formobile-2026-strengthens-global-trade-opportunities-through-international-buyer-program-for-brazils-furniture-industry/))
- **PEIEX**: gratuito. ([link](https://www.nsctotal.com.br/?p=7285663))
- **Sebrae/SC AMI**: até 32 empresas. ([link](https://agenciasebrae.com.br/cultura-empreendedora/agente-de-mercado-internacional-vai-ajudar-pequenos-negocios-a-conquistar-novos-mercados-apos-acordo-mercosul-ue/))
- **FIESC**: missões e imersão "desTarifaço". ([link](https://fiesc.com.br/sites/default/files/publications/destarifaco-detalhamento-medidas.pdf))
- **Alibaba**: Gold Supplier por US$ 3.499/ano. ([link](https://click.apexbrasil.com.br/mkt/ExpansaoInternacional/RegulamentoAlibabaTradings.pdf))
- **Logcomex**: dados com IA, sem fazer a abordagem. ([link](https://en.logcomex.com/segmentos/exportadores))
- **ImportGenius/Panjiva**: cobertura forte de EUA. ([link](https://www.importgenius.com/comparison/panjiva))
- **Inco Match**: consultoria de prospecção. ([link](https://connectamericas.com/sites/default/files/company_files/Cat%C3%A1logo%20Inco%20Match.pdf))
- **Apollo, Europages e Kompass**: ferramentas self-service.
- O 03 não achou trading moveleira em São Bento do Sul com site verificável, o que não prova que não exista.

**b. Por que é boa mesmo assim**
- **A dor é concentrada e local.** As exportações de móveis aos EUA caíram 41,7% em jan–mai/2026 (Abimóvel). São Bento do Sul mandava 62% das exportações para os EUA (Sindusmobil) e tem ~200 fábricas, que respondem por 36% da economia local (Canal Rural).
- **Há uma janela para a UE.** O acordo Mercosul–UE está em **aplicação provisória** desde 01/05/2026, e Abimóvel/IEMI estimam até +20% no 1º ano. O Sebrae/SC admite que a PME não acessa sozinha as 805 oportunidades.
- **A EUDR tem prazo.** Pelo Reg. (UE) 2025/2650, a aplicação começa em **30/12/2026 para operadores grandes e médios, e também para micro e pequenos com produtos já cobertos pelo EUTR**, caso provável de boa parte dos móveis de madeira. A data de 30/06/2027 vale só para os demais micro e pequenos. [A CONFIRMAR com especialista por código HS do cap. 94.] Fontes: [Parlamento Europeu](https://www.europarl.europa.eu/doceo/document/E-10-2025-004171-ASW_EN.pdf) · [Agencia Tributaria](https://sede.agenciatributaria.gob.es/Sede/en_gb/aduanas/novedades/2025/diciembre/23/modificaciones-reglamento-eudr.html). O importador europeu vai exigir da fábrica a geolocalização da madeira por lote **já no próximo pedido**. Esse é o gancho de caixa rápido.
- **A pressão nos EUA continua.** A Suprema Corte derrubou a IEEPA (20/02/2026), e a Seção 301 de 25% (desde 22/07/2026) exclui bens sujeitos à Seção 232. A alta da 232 para 30–50% em estofados e armários foi adiada para 01/01/2027. A incerteza mantém a urgência de diversificar.
- **Nenhum concorrente** combina prospecção fora dos EUA, atendimento multilíngue e cotação num serviço feito pelo prestador (03).

**c. Onde quebra**
1. **O ciclo é mais longo que o caixa do fundador.** Do contato ao primeiro contêiner são 6 a 18 meses [HIPÓTESE do 03]. Uma mensalidade sem pedido à vista tende a ser cancelada no mês 4 ou 5. **Por isso a ideia não entra pelo funil mensal, entra por um projeto de preço fechado** (veja a Recomendação).
2. **Parte das fábricas já está redirecionando a venda sozinha.** O total exportado caiu só 6,9%, a América Latina passou de 53,1% para 64,5% das exportações, e Uruguai e Argentina já compram mais que os EUA (Movelsul). Esses vizinhos falam espanhol e chegam por relação direta, então IA multilíngue agrega pouco ali. **Quem já redirecionou não paga.** O alvo se estreita às fábricas que **não conseguiram** substituir o volume dos EUA, e os mercados em que o serviço agrega são UE e Reino Unido (idioma e EUDR). Esse universo pode ser de 15 a 40 fábricas no polo [HIPÓTESE].
3. **Há risco técnico e jurídico na operação.**
   - **E-mail frio por país** [HIPÓTESE jurídica, validar com advogado; fontes no 90-revisao.md]: na Alemanha, a UWG §7 exige consentimento prévio para e-mail publicitário, inclusive B2B, e o legítimo interesse do GDPR não basta. França, Países Baixos, nórdicos e Reino Unido são mais permissivos (legítimo interesse mais opt-out).
   - **Erro de cotação.** Uma cotação CIF errada, com frete por m³ ou câmbio mal calculado, custa margem.
   - **EUDR como passivo.** Prometer "conformidade EUDR" sem ser especialista gera responsabilidade.
   - **Concorrência com o grátis.** O PEIEX é gratuito e o AMI é subsidiado.

**d. O que somos de diferente**
- "IA que traduz catálogo e escreve e-mail": **reprova.**
- "Operador local que roda o funil inteiro" contra Logcomex, ApexBrasil e Sebrae: **passa.** A Logcomex não monta operação de serviço para esse nicho, e Apex e Sebrae não operam funil por definição.
- O mesmo diferencial **contra despachante, trading ou consultoria local (incluindo o despachante parceiro) que adicione IA em 30 dias: passa por pouco.** O que protege:
  1. O despachante ganha por embarque e operação, não por prospecção. Funil de vendas não é o ofício nem o incentivo dele [HIPÓTESE].
  2. Contrato de parceria com cláusula de não prospecção dos clientes indicados.
  3. A relação direta com o dono da fábrica e os primeiros cases locais. Num polo em que todos se conhecem, o primeiro a ter case leva as indicações.

  É proteção de velocidade, não estrutural.
- "Base proprietária de compradores de móveis fora dos EUA, com histórico de respostas, pedidos e preços aceitos": é o **fosso futuro**. No dia 1 ela é montada sobre Apollo, Kompass e Europages, que qualquer um compra. Vira ativo só depois de 6 a 12 meses e 5 ou mais clientes [HIPÓTESE].
- "Dossiê EUDR mais proposta comercial no mesmo pacote": **passa por 6 a 12 meses** [HIPÓTESE], até as consultorias de EUDR se popularizarem. É o gancho de entrada, não o fosso.
- **Capacidade do fundador solo** [HIPÓTESE]: cada cliente do funil mensal consome 20–30 h/mês (revisão de cotações, ligações para a Alemanha, ajustes de catálogo, reunião mensal), e cada projeto de entrada consome ~30–40 h. Com ~120 h/mês de entrega e ~40 h/mês de venda, o máximo é **4 clientes de funil mais 1 projeto por mês**, ou 2 de funil e 2 projetos. Acima disso é preciso contratar um operador júnior.

**e. Nota: 7,0** (era 7,5; desconto pelo tempo até o resultado e pelo alvo menor). **Veredito: ATACAR AGORA**, entrando pelo projeto de preço fechado.

---

## Ideia 6 — Compras de obra por etapa para pequenas construtoras

**a. O que já existe**
- **Ecossistema Sienge/Softplan (Florianópolis)**: Sienge GO para micro e pequenas ([link](https://sienge.com.br/blog/gestor-obras-funcionalidades/)), Construcompras com mais de 15 mil fornecedores ([link](https://sienge.com.br/sienge-construcompras/)) e Prevision ([link](https://sienge.com.br/prevision/)).
- **Obra Prima (Senior)**, **Vobi** ([link](https://neofeed.com.br/startups/familias-corona-da-smart-fit-e-goldfarb-da-lojas-marisa-dao-uma-forca-a-vobi/)) e **OrçaFascio** (R$ 599 a 2.097 por ano) ([link](https://www.orcafascio.com/papodeengenheiro/orcafascio-seu-sistema-de-orcamento-de-obras)).
- Não foi encontrado nenhum serviço done-for-you.

**b. Por que é boa mesmo assim**
Materiais são mais de 70% do custo e a perda média é de ~8% (PAIC/IBGE). As pequenas construtoras não têm setor de compras, e as menores já terceirizam a compra de itens B e C (estudo citado pela Sienge).

**c. Onde quebra**
1. **O mercado local é pequeno e está em aperto.** 77% dos lançamentos de SC estão no litoral. O setor enfrenta crédito travado e margens menores (CNI/CBIC 2026).
2. **Falta matéria-prima e há responsabilidade técnica.** Muitas obras não têm orçamento estruturado [HIPÓTESE]. O quantitativo depende do projeto com ART, e o fundador não tem domínio de engenharia.
3. **A Sienge é "da casa" em SC** e já desceu para o pequeno com o GO e a Construcompras.

**d. O que somos de diferente**
- "Agente que cota com lojas locais": **reprova**, porque a Construcompras já cota.
- "Relação com as lojas do Planalto Norte": o fundador não tem essa relação hoje.

**e. Nota: 2,5. Veredito: DESCARTAR.**

---

## Ideias fracas (descartadas ou rebaixadas)

- **Ideia 6 (2,5), DESCARTADA:** o fundador não tem nenhuma vantagem, o mercado local é pequeno e está em aperto, há risco técnico de engenharia e a Sienge domina SC.
- **Ideia 4 (3,0), DESCARTADA:** o split payment só será obrigatório em 2028, o canal é lento, há simuladores grátis, o incumbente está dentro do software do contador e há risco profissional.
- **Ideia 3 (3,5), DESCARTADA como negócio:** é commodity (Meta, freelancers, agências) e, com zero clientes, deixa de servir como ponte de caixa. Vira um custo de aquisição alto para um tíquete baixo.
- **Ideia 1 (5,0), REBAIXADA e REFORMATADA:** como foi descrita, com terceirizada negociando pelo WhatsApp por success fee, ela **morre** pela política da Meta. Sobrevive como módulo de pré-vencimento no número do credor, pós-vencimento por e-mail e telefone e cobrança de importador em inglês.

---

## Ranking final

| # | Ideia | Nota | Tempo até 1ª receita / 1º resultado visível [HIPÓTESE] | Veredito | Motivo em 1 linha |
|---|---|---|---|---|---|
| 1 | 5 — Exportação (entrada por projeto EUDR + catálogo) | 7,0 | Receita: 2–4 semanas (50% na assinatura do projeto). Resultado visível: dossiê e catálogo em 2–3 semanas, respostas de compradores em 2–3 meses, 1º pedido em 6–18 meses | ATACAR AGORA | Única ideia com dor local concentrada, prazo regulatório datado e nenhum operador de funil; o projeto fechado resolve o caixa. |
| 2 | 2 — Comprador assistente (back-office) | 6,5 | Receita: 4–6 semanas (diagnóstico pago + setup). Resultado visível: 4–6 semanas (fornecedores cobrados, notas barradas) | ATACAR EM PARALELO (plano B) | Gaps reais e valor rápido, mas integração por ERP e Senior Sara a caminho. |
| 3 | 1 — Recebíveis/cobrança (reformatada) | 5,0 | Receita: 6–10 semanas; success fee em 2–4 meses | DEPOIS (módulo, mês 4+) | Dor recorde, mas o WhatsApp veta o modelo terceirizado e a atribuição em B2B é frágil. |
| 4 | 3 — SDR WhatsApp | 3,5 | Receita: 2–4 semanas, com custo de aquisição alto e tíquete baixo | DESCARTAR | Commodity, e a Meta tem versão gratuita (segundo terceiro). |
| 5 | 4 — Reforma tributária via contadores | 3,0 | Receita: 3–6 meses (canal em dois níveis) | DESCARTAR | Urgência adiada para 2028 e risco profissional. |
| 6 | 6 — Compras de obra | 2,5 | Receita: 2–4 meses | DESCARTAR | Sem vantagem do fundador e mercado local pequeno. |

**Por que a Ideia 5 fica em 1º mesmo com ciclo longo:** porque ela não depende do ciclo longo para gerar caixa. O projeto "Dossiê EUDR + catálogo" vende uma entrega concreta, com prazo regulatório já em curso (30/12/2026, a confirmar por código HS), e recebe em semanas. A Ideia 2 chega ao caixa em prazo parecido, mas cada cliente exige integração com um ERP diferente e não tem prazo externo que force a decisão. A Ideia 5 também é a única em que estar em São Bento do Sul é vantagem competitiva, e não só conveniência. A Ideia 2 fica em paralelo porque é vendida para as **mesmas fábricas** na mesma conversa, e é para ela que se pivota se a exportação falhar.

---

## Recomendação de entrada

### Oferta de entrada (caixa): "Pacote Europa-Ready", preço fechado, 2–3 semanas
1. **Dossiê de origem e rastreabilidade da madeira no formato que o importador europeu pede**: fornecedores, geolocalização das áreas de origem, FSC e notas, organizados por linha de produto. **É organização documental, não certificação nem parecer de conformidade** [limite a validar com especialista em EUDR].
2. **Catálogo técnico em EN/DE/ES** (medidas, madeira, acabamento, CBM, MOQ por contêiner).
3. **Ficha de cotação-padrão** com Incoterms FOB/CIF, validada pela fábrica e por um despachante parceiro.

**Preço [HIPÓTESE]:** R$ 6–8 mil, com 50% na assinatura e 50% na entrega.

### Oferta recorrente (a partir da 3ª–4ª semana do projeto): "Funil Europa"
- **Lista de 150–300 compradores** na UE e no Reino Unido, com **canal separado por país** [HIPÓTESE jurídica, validar com advogado]:
  - **Alemanha**: sem e-mail frio. Telefone B2B com consentimento presumido, LinkedIn, feiras e representantes comerciais.
  - **França, Países Baixos, nórdicos e Reino Unido**: e-mail com legítimo interesse e opt-out em toda mensagem.
  - **América Latina**: só quando o cliente pedir, porque ali o serviço agrega pouco.
- **Resposta a RFQ em 24h no idioma do comprador**, com cotação aprovada por humano antes do envio.
- **Relatório mensal** de conversas, cotações, amostras e reuniões.
- **Preço [HIPÓTESE]:** R$ 4–5 mil/mês mais 2% do FOB dos pedidos originados nos 12 primeiros meses, com teto.
- **Argumento de ROI [HIPÓTESE]:** um contêiner de 40' de móveis a US$ 30 mil FOB (≈ R$ 160 mil) com margem bruta de 20% deixa ≈ R$ 32 mil, o que paga 6–7 meses do serviço.

### Oferta paralela (plano B, mesmas fábricas): "Comprador assistente" (Ideia 2)
Diagnóstico pago de R$ 2–3 mil, depois R$ 2,5–4 mil/mês [HIPÓTESE]. Inclui follow-up de fornecedores e conferência pedido×NF, sem pagamentos nem manifestação automática.

### Cliente-alvo
Fábrica de móveis de madeira maciça ou painel do polo de São Bento do Sul, com 30 a 300 funcionários, que:
- tinha os EUA como destino principal;
- **não conseguiu substituir o volume** (perdeu ≥30% da receita de exportação desde 2025 [HIPÓTESE de corte]);
- não tem gerente de exportação para a UE;
- tem capacidade de produzir contêiner completo.

Quem decide é o dono ou o diretor comercial. Fábricas que já redirecionaram com sucesso para Uruguai e Argentina ficam fora da prioridade.

### Conta de sobrevivência [HIPÓTESE]
- **Custo mensal:** ~R$ 9 mil (custo de vida de R$ 7,5 mil mais R$ 1,5 mil de ferramentas e APIs). Impostos e taxas não estão estimados e precisam ser checados com um contador.
- **Meses 1–3:** **2 projetos Europa-Ready por mês** (≈ R$ 14 mil brutos) cobrem o custo com folga.
- **Mês 4 em diante:** 2 clientes de funil mais 1 Comprador assistente (≈ R$ 12–13 mil/mês recorrentes) mais 1 projeto por mês.
- Isso já fica perto do teto de capacidade de um fundador solo (4 clientes de funil mais 1 projeto). Com 5 ou mais clientes recorrentes, contratar um operador júnior.

### Sequência de 90 dias e checkpoints
- **Dias 1–15 (validar):**
  - 15 conversas presenciais com donos de fábrica, partindo do Sindusmobil, da associação comercial local e da rede pessoal.
  - Perguntas: quanto perderam nos EUA, se já redirecionaram e para onde, se o importador europeu já pediu dados de origem, o que o PEIEX e a Brazilian Furniture não resolveram.
  - Em paralelo: montar uma **demo** (catálogo em alemão de uma linha e um modelo de dossiê), fechar o despachante parceiro com cláusula de não prospecção e fazer uma consulta paga curta a um advogado (UWG/GDPR) e a um especialista em EUDR.
- **Dias 16–45 (primeiras vendas):**
  - Vender e entregar 3 ou mais projetos Europa-Ready.
  - Oferecer o Funil Europa a quem receber o projeto.
  - Oferecer o Comprador assistente a quem reclamar de fornecedor.
- **Checkpoint do dia 45:**
  - **Uma venda conta como "paga" quando há contrato assinado e ≥ R$ 3.000 já recebidos em conta.**
  - Passa se houver **≥3 projetos pagos OU ≥2 clientes recorrentes pagos** (funil ou Comprador assistente).
  - Se falhar, a exportação não tem disposição de pagar: concentrar 100% na Ideia 2 com as fábricas já entrevistadas.
- **Dias 46–90 (fazer o funil rodar):**
  - Primeiras sequências por país e respostas a RFQ.
  - Case local com números do projeto.
  - Venda por indicação dentro do polo.
- **Checkpoint do mês 5** (por fábrica no Funil Europa, limites [HIPÓTESE]):
  - ≥30 conversas qualificadas com compradores;
  - ≥8 cotações enviadas;
  - ≥4 reuniões com importadores;
  - ≥2 pedidos de amostra.

  Se **2 de cada 3 fábricas** ficarem abaixo em amostras e reuniões, parar de vender o Funil Europa. Manter o Europa-Ready como produto de projeto e migrar os clientes para o Comprador assistente (Ideia 2), que tem valor de curto prazo. Se passar, lançar no mês 6 a cobrança em inglês de importador (Ideia 1) para quem tiver pedido.

### Expansão (12–24 meses)
A ordem é Europa-Ready e Funil Europa (Ideia 5), depois o Comprador assistente (Ideia 2), depois o módulo de recebíveis e a cobrança de importador (Ideia 1), sempre na mesma indústria do Planalto Norte. Depois, replicar em outro polo moveleiro exportador [HIPÓTESE de polo a escolher].

A base de compradores vira o ativo da empresa a partir do 5º cliente, e é o que transforma serviço em fosso.
