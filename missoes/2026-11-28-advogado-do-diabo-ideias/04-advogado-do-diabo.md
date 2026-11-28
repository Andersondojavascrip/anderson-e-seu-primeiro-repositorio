# 04 — Advogado do Diabo: veredito sobre as 6 ideias

Autor: sócio de VC early-stage / ex-fundador SaaS B2B. Data: 28/11/2026.
Base: 01-pesquisador-receita.md, 02-pesquisador-operacao.md, 03-pesquisador-exportacao.md. Toda afirmação sobre concorrente vem desses arquivos. Opinião minha que não foi verificada está marcada como [HIPÓTESE].

Regra usada em todos os "diferenciais": **um concorrente grande copia isso em 30 dias?** Tecnologia (prompt, n8n, agente de WhatsApp, LLM) sempre falha nesse teste. O que passa é estar no lugar, conhecer a vertical, fazer o trabalho em vez de vender ferramenta e acumular dados e contatos que só aparecem com o tempo.

---

## Tese única

> **"Plataforma vende ferramenta para quem tem gente para operá-la. Nós somos a operação: um time de agentes de IA, tocado por alguém de São Bento do Sul, que faz o trabalho comercial e de back-office em vários idiomas para a indústria do Planalto Norte. Cobramos por entrega e por resultado."**

Por que Blip, Omie, Sienge, Logcomex e Monest não chegam lá: todos vendem software self-service (RD Station Conversas, Kommo, Qive, Sienge GO) ou atendem carteiras grandes (Monest, Recovery, Paschoalotto). Nenhum deles manda alguém à fábrica de 80 funcionários em São Bento do Sul para montar o catálogo em alemão, responder o RFQ do importador holandês e cobrar o fornecedor que atrasou. **Isso é serviço, com margem de serviço, e é exatamente por isso que eles não querem fazer.** É também o limite da tese: no começo a empresa escala como agência, não como SaaS. Aceite isso.

---

## Ideia 1 — Cobrança com IA via WhatsApp por % do recuperado

**a. O que já existe**
- **Monest ("Mia" e "Mia Voz")**: negocia dívida por WhatsApp e voz. Diz ter 36% de conversão no piloto, mas atende bancos e fintechs em B2C.
- **Asaas / Cora / Kobana**: régua de lembretes (Asaas a R$ 0,55 por notificação, até 3 após o vencimento; Cora com lembrete semanal). Só funciona para boleto emitido na própria conta ou integrado ao banco/ERP.
- **Serasa Experian Recupera**: notificação e negativação por preço fixo por dívida (até R$ 10, a confirmar).
- **Vem Pro Azul / BRbots**: os únicos com taxa de sucesso, mas focados em bancos e telecom.
- **Recovery (Itaú)**: compra carteiras com mais de 360 dias de atraso. Não ajuda no atraso de 30 a 180 dias.

**b. Por que é boa mesmo assim**
A dor é recorde: 9,3 mi de CNPJs negativados e R$ 244,4 bi em dívidas (Serasa, ago/2026), com alta de 22,7% em SC (letsmoney, via busca). Nenhum player negocia **dívida B2B de tíquete alto**, como o distribuidor que deve R$ 80 mil à fábrica ou o lojista americano que atrasou. A taxa de sucesso elimina a objeção de preço.

**c. Onde quebra**
1. **A política do WhatsApp vai contra o modelo como foi descrito.** A Política de Mensagens do WhatsApp Business lista "cobrança de dívidas" como atividade restrita, com sanções que vão de bloqueio temporário a permanente. O pesquisador lê, como [HIPÓTESE], que a Meta tolera o lembrete utility enviado pelo próprio credor e veta a terceirizada que negocia em nome dele, que é justamente esta ideia. Minha resposta: **o risco não mata a dor, mas mata o canal como base do negócio.** Montar uma empresa cujo único canal pode ser banido por política escrita é negligência. A versão que fica de pé tem outro formato:
   - **Pré-vencimento e gestão de recebíveis no número oficial do credor** (API oficial, modelo utility, ~R$ 0,035 por mensagem): lembrete D-5, D-0, confirmação de boleto/Pix e segunda via. Isso é "relacionamento com cliente" e não "cobrança de dívida" [HIPÓTESE de enquadramento, validar com o BSP]. **Mas essa parte é commodity**, porque Asaas e Cora já fazem.
   - **Pós-vencimento B2B por e-mail e telefone, com negociação humana assistida por IA.** O WhatsApp entra só como o canal do próprio credor, sem a terceirizada se apresentar como cobradora. E-mail e telefone não dependem da Meta. Voz com IA (modelo Mia Voz) tem regras próprias de telemarketing e robocall [HIPÓTESE: não pesquisado, verificar regras da Anatel antes de usar].
   - **Recebível em dólar (importador nos EUA/UE)** por e-mail em inglês. Ninguém faz isso, segundo o pesquisador 01.
2. **A taxa de sucesso em B2B tem problema de atribuição e de caixa.** O devedor PJ costuma pagar direto ao credor, e o fundador depende de o cliente informar o que recebeu. Se o dinheiro passar pela conta do fundador, ele vira custodiante de recursos de terceiros, com o risco regulatório que vem junto. Com tíquete alto, o cliente também tende a dizer que "ele ia pagar de qualquer jeito". Sem capital, receber 60 a 120 dias depois do trabalho é sufocante.
3. **O credor B2B não quer que um terceiro aperte o cliente dele.** A fábrica vende de novo para o mesmo distribuidor. Na prática, a negociação de tíquete alto acaba no dono ou no comercial, e a IA vira assistente, não negociadora. O volume por cliente é baixo (dezenas de títulos, não milhares), então a unidade econômica do success fee fica pequena [HIPÓTESE].

**d. O que somos de diferente**
- "IA que negocia no WhatsApp": **falha no teste dos 30 dias.** A Monest já tem e planeja white-label.
- "Cobrança B2B de alto tíquete com contexto comercial (pedidos futuros, histórico) para a indústria local": **passa parcialmente.** O diferencial é conhecer o cliente e a relação, não a tecnologia.
- "Cobrança de importador estrangeiro em inglês para fábricas de móveis": **passa**, porque é nicho pequeno demais para a Monest e a Serasa. Também é nicho pequeno demais para sustentar uma empresa sozinho.

**e. Nota revisada: 5,0. Veredito: DEPOIS (módulo de expansão).** Faz sentido como módulo "contas a receber" dentro do back-office (Ideia 2) e para os clientes de exportação (Ideia 5). Cobrar mensalidade mais um bônus por recuperação acima de 60 dias de atraso, e nunca usar o WhatsApp como canal da terceirizada.

---

## Ideia 2 — Funcionário Digital de back-office

**a. O que já existe**
- **Qive, SIEG, NFe.io, Jettax**: a captura de XML de NF-e/CT-e já é commodity (Qive de ~R$ 153 a 169/mês, segundo terceiros). A NFe.io exige API e desenvolvedor.
- **Senior (Blumenau), agente "Sara Gestão de Recebimento"**: cruza NF-e com pedido e aponta divergência, mas está em piloto, sincroniza 2 vezes por dia e só roda no ERP Senior.
- **TOTVS**: conferência pedido×XML por regras, com bloqueio. **Camu**: recebimento fiscal com IA, só para SAP B1. **Sankhya**: agente de IA no ERP.
- **Omie / Bling / Tiny**: ERPs de PME, sem conferência em 3 vias com tratamento de exceção (pesquisador 02).
- **BPOs financeiros de SC** (Via Valor, A.TERRES, cerca de 105 a 117 parceiros Conta Azul no estado): fazem o serviço, mas com gente, e nenhum foi encontrado no Planalto Norte.

**b. Por que é boa mesmo assim**
A dor é medida: micro e pequenas gastam 10h por semana com burocracia financeira e 53% controlam o caixa em planilha (Nu Empresas, out/2026). Só 30% das PMEs usam IA no administrativo (Mobile Time). A escassez de mão de obra em SC torna caro contratar um auxiliar de compras. **Os dois gaps são reais e o pesquisador os confirmou:** a conferência pedido×NF×recebimento fora dos ERPs grandes e o follow-up ativo de fornecedores. O Sara "aponta" o atraso, ninguém cobra o fornecedor. Quem paga é o dono ou o gerente administrativo da indústria de 30 a 200 funcionários.

**c. Onde quebra**
1. **A integração com ERP é heterogênea e frágil.** Cada cliente roda um ERP diferente (Senior, TOTVS, regional ou legado [HIPÓTESE]). Sem API, o agente vira RPA de tela que quebra a cada atualização. Para um fundador solo, cinco clientes com cinco ERPs são cinco projetos de consultoria, não um produto.
2. **A Senior está a 100 km e vai amadurecer o Sara.** Hoje está em piloto. Em 12 a 24 meses a indústria que já usa Senior recebe isso "de graça" no ERP [HIPÓTESE de prazo]. A janela existe, mas fecha para os clientes Senior.
3. **A responsabilidade é alta e o escopo é vago.** Guardar o certificado A1 do cliente significa guardar a chave que assina pela empresa. Manifestação errada do destinatário gera exposição fiscal, e pagamento duplicado gera prejuízo. "Funcionário digital" é uma promessa genérica: sem escopo fechado, o cliente pede tudo e o projeto não termina.

**d. O que somos de diferente**
- "Agente que lê XML e confere com o pedido": **falha no teste dos 30 dias.** Qive ou Senior adicionam isso.
- "Follow-up ativo de fornecedor por WhatsApp e e-mail (cobrar prazo, confirmar entrega, pedir NF corrigida), operado como serviço, com humano no loop para exceções": **passa.** Os SaaS fiscais não fazem trabalho de operação, e os BPOs não têm IA nem estão no Planalto Norte.
- "Playbook vertical para fábrica de móveis (madeira, ferragens, embalagem, terceirizados)": **passa** depois de 3 ou 4 clientes. Os modelos de pedido, os fornecedores recorrentes e as exceções típicas se acumulam e não podem ser copiados.

**e. Nota revisada: 6,5. Veredito: DEPOIS (segundo módulo, a partir do mês 3), vendido para as mesmas fábricas da Ideia 5.** A oferta tem escopo fechado: "Comprador assistente: follow-up de fornecedores + conferência pedido×NF". Sem pagamentos e sem manifestação automática.

---

## Ideia 3 — Atendimento/SDR de leads com IA no WhatsApp

**a. O que já existe**
- **Meta Business AI**: agente de IA **gratuito** no app WhatsApp Business, no Brasil desde fev/mar 2026. Exige catálogo e funciona no app, não na API.
- **RD Station Conversas** (a partir de R$ 989/mês, agentes de IA sem custo extra), **Kommo** (US$ 15 a 45 por usuário), **Blip Go** (R$ 179,90 pela Claro), **Leadster**, **BotConversa**, **SleekFlow**, **Octadesk**, **Zenvia**.
- **Agências de IA em SC**: Plim (Joinville) e YAITEC (Blumenau). **Workana**: dezenas de freelancers entregando "SDR de IA com n8n" em 15 a 25 dias úteis.

**b. Por que é boa mesmo assim**
Só 12,2% das empresas B2B respondem o lead em menos de 10 minutos (Ramper). As vagas no Workana mostram PMEs que compraram a ferramenta e não conseguiram implantar. Para quem já compra tráfego da Sem Filtro Studios, o lead respondido em segundos fecha o ciclo do anúncio. É a venda mais fácil e o caixa mais rápido.

**c. Onde quebra**
1. **A Meta agora é concorrente gratuita e dona do canal.** O Business AI mata o segmento "micro negócio que quer responder 24h". O que sobra é o segmento com integração (CRM, agenda, ERP), e ali estão RD, Kommo e Blip, com distribuição pela Claro. A Meta também pode mudar política e preço sem aviso: mensagens de serviço passaram a ser cobradas em 01/10/2026, e a regra sobre chatbots de IA está em disputa no CADE.
2. **A barreira de entrada é zero.** Um freelancer entrega o mesmo em 15 a 25 dias. Agências em Joinville e Blumenau já vendem isso. O preço tende ao do freelancer, e o churn é alto quando o cliente percebe que pode trocar de fornecedor.
3. **A dor está no varejo, em clínicas e infoprodutos, onde o tíquete é baixo.** No B2B industrial, a pergunta do lead exige consultar tabela, estoque e prazo, e aí a ideia deixa de ser "SDR" e passa a ser a Ideia 5 ou a Ideia 2.

**d. O que somos de diferente**
- "Agente de WhatsApp bem feito": **falha no teste dos 30 dias**, e em 30 minutos com o Business AI.
- "Bundle tráfego + criativo + resposta ao lead, com uma métrica só (custo por reunião ou venda)": **passa parcialmente.** É diferencial de agência, não de produto, mas é real para clientes da Sem Filtro.
- "SDR para pedido industrial B2B, consultando tabela de preços e prazo da fábrica": **passa**, mas isso é um componente da Ideia 5 (RFQ de importador) e da Ideia 2.

**e. Nota revisada: 4,0 como empresa independente. Veredito: DEPOIS, só como upsell para clientes atuais da Sem Filtro (caixa), nunca como tese.** Não montar marca, site ou funil próprio para essa ideia.

---

## Ideia 4 — Prontidão para reforma tributária via contadores (white-label)

**a. O que já existe**
- **Domínio (Thomson Reuters), módulo Reforma**: simulador, comparação de 4 regimes e classificador cClassTrib, já dentro do software que o escritório usa.
- **e-Auditoria**: simulador até 2033 via SPED e precificação com IBS/CBS. **IOB**, **Questor**, **Tecnospeed** (validador e assistente NCM→cClassTrib).
- **Grátis**: calculadora oficial da Receita, Sebrae "Descomplica", Omie, InfinitePay e Conta Azul.

**b. Por que é boa mesmo assim**
Só 14% das empresas se dizem muito preparadas (Grant Thornton/ANEFAC) e 58% dos contadores também não (IOB). Há um gap verdadeiro: **nenhum simulador projeta o caixa diário do split payment a partir dos recebíveis reais**. Já há notas rejeitadas por cClassTrib e NCM errados (CNT, jun/2026), e alguém precisa sanear o cadastro no ERP do cliente.

**c. Onde quebra**
1. **A urgência evaporou.** A Receita indicou que o split payment não funciona em jan/2027. Em 2027 ele será opcional e só B2B, o Simples sem destaque de IBS/CBS fica fora e a obrigatoriedade vem em 2028. O produto principal ("simule seu caixa pós-split") vende medo de algo que, para a maioria das PMEs do interior (optantes do Simples), só chega em 2028. Ninguém paga hoje para resolver um problema de 2028.
2. **O canal é o pior possível para um fundador solo.** O contador compra do fornecedor do software dele (Domínio, Questor, IOB), que já embute o simulador. O white-label pede que o escritório revenda, crie o processo e assuma a responsabilidade técnica, num ciclo de venda em dois níveis (contador, depois cliente). Há ~6.100 escritórios no CRC-SC, mas convencer cada um é venda consultiva.
3. **Há risco de exercício irregular da profissão e de responsabilidade técnica.** Classificação fiscal e orientação tributária a terceiros se aproximam de atividade privativa de contador, e o próprio pesquisador marcou como [HIPÓTESE] o limite do que um não contador pode entregar. Um erro de cClassTrib gera rejeição de nota ou recolhimento errado, e o cliente vai procurar quem fez. O fundador não tem CRC, não tem seguro e a norma muda o tempo todo (o cronograma mudou várias vezes em 2026).

**d. O que somos de diferente**
- "Simulador com IA": **falha no teste dos 30 dias.** Omie ou Domínio fazem, e de graça.
- "Braço operacional que saneia o cadastro (NCM→cClassTrib) no ERP do cliente, assinado pelo contador": **passa parcialmente**, mas é trabalho braçal pontual, sem recorrência, que se sobrepõe à Ideia 2.

**e. Nota revisada: 3,0. Veredito: DESCARTAR como produto.** Voltar ao tema no 2º semestre de 2027 só como tarefa dentro do back-office ("saneamento de cadastro fiscal, validado pelo seu contador"), nunca como produto próprio nem por canal de contadores.

---

## Ideia 5 — Exportação com IA para o polo moveleiro

**a. O que já existe**
- **Brazilian Furniture (Abimóvel + ApexBrasil)**, **FIESC (SC Day USA, "desTarifaço")**, **PEIEX** (gratuito, meta de 950 empresas em SC até 2027) e **Sebrae/SC AMI** (piloto com até 32 empresas): todos capacitam e levam a feiras, nenhum opera o funil diário.
- **Alibaba.com** (Gold Supplier US$ 3.499/ano, via ApexBrasil) e **B2Brazil**: vitrines com RFQ de baixo valor.
- **Logcomex, Einship, ImportGenius, Panjiva**: dados de comex, sem fazer a abordagem. A cobertura é forte nos EUA, justamente o mercado a evitar.
- **Apollo, Europages, Kompass**: ferramentas self-service em inglês. **Inco Match**: consultoria de prospecção sem preço público e sem caso no setor moveleiro.

**b. Por que é boa mesmo assim**
É a única ideia em que **a dor, o momento e o lugar do fundador coincidem**:
- As exportações de móveis aos EUA caíram 41,7% em jan–mai/2026 e a fatia dos EUA caiu de 27,8% para 17,4% (Abimóvel). O total caiu só 6,9%, o que mostra que redirecionar funciona.
- São Bento do Sul mandava 62% das exportações para os EUA (Sindusmobil). São ~200 fábricas, 36% da economia local. O fundador mora ali.
- **O acordo Mercosul–UE está em vigor desde 01/05/2026**, e Abimóvel e IEMI estimam até +20% no 1º ano. Ao mesmo tempo, o próprio Sebrae/SC admite que a PME não acessa essas oportunidades.
- **A EUDR começa em 30/12/2026** para operadores europeus médios e grandes e em 30/06/2027 para micro e pequenos. O importador europeu vai exigir da fábrica a geolocalização da madeira por lote. Quem organizar esse dossiê junto com a proposta comercial vende para a Europa; quem não organizar fica de fora.
- A Seção 232 pode subir para 30% e 50% em 01/01/2027, o que manteria a urgência alta.
- **Nenhum concorrente combina prospecção ativa fora dos EUA, atendimento multilíngue e cotação para a fábrica num serviço feito por terceiros** (pesquisador 03).

**c. Onde quebra**
1. **O ciclo de venda internacional é mais longo do que o caixa do fundador.** Amostra, negociação e primeiro contêiner levam de 6 a 18 meses [HIPÓTESE do pesquisador]. Success fee puro quebra o fundador. Se o pagamento for só mensalidade, a fábrica cancela no mês 4 se não houver pedido. É preciso vender **entregas mensuráveis no curto prazo** (RFQs respondidos, reuniões, cotações) e deixar claro que o contêiner vem depois.
2. **O fundador não é de comex e o erro custa margem.** Incoterms, frete por m³, câmbio argentino, carta de crédito e EUDR são áreas técnicas. Uma cotação CIF errada, ou um agente que promete prazo sem alçada, gera prejuízo real. Prometer "conformidade EUDR" sem ser especialista é passivo jurídico. A saída é parceria com despachante ou agente de carga local e alçada humana em toda cotação.
3. **O produto concorre com o subsidiado e com o próprio produto da fábrica.** PEIEX é grátis e o AMI é subsidiado, então a fábrica compara o serviço com "grátis". Sem FSC e rastreabilidade, ou com móvel caro demais, não há prospecção que salve [HIPÓTESE]. Também há risco GDPR na prospecção de europeus por e-mail (legítimo interesse B2B e opt-out). E o mercado é finito: ~200 fábricas, das quais talvez 30 a 60 exportem de fato [HIPÓTESE].

**d. O que somos de diferente**
- "IA que traduz catálogo e escreve e-mail em alemão": **falha no teste dos 30 dias.**
- "Operador local que faz o funil inteiro (lista de compradores UE/LatAm/Oriente Médio, abordagem, resposta a RFQ em 24h em 5 idiomas, cotação com Incoterm validada) para fábricas de São Bento do Sul": **passa.** A Logcomex teria que montar uma operação de serviço numa cidade de 85 mil habitantes para um nicho que não justifica isso para ela. ApexBrasil e Sebrae não operam funil por definição.
- "Base proprietária de compradores de móveis de madeira maciça fora dos EUA, com histórico de quem respondeu, o que pediu e qual preço aceitou": **passa, e é o verdadeiro fosso.** Cresce a cada cliente e não pode ser comprada.
- "Dossiê de rastreabilidade EUDR + proposta comercial no mesmo pacote para o importador": **passa por uns 6 a 12 meses** [HIPÓTESE], até as consultorias de EUDR se popularizarem. É o gancho de entrada, não o fosso.

**e. Nota revisada: 7,5. Veredito: ATACAR AGORA.**

---

## Ideia 6 — Compras de obra por etapa para pequenas construtoras

**a. O que já existe**
- **Ecossistema Sienge/Softplan (Florianópolis)**: Sienge Plataforma, **Sienge GO para micro e pequenas** (com "funcionário digital" citado em blog), **Construcompras** (cotação com mapa comparativo e mais de 15 mil fornecedores), **Prevision** (etapa ligada a suprimentos) e Construpoint.
- **Obra Prima (Senior)**, **Vobi**, **OrçaFascio** (R$ 599 a 2.097 por ano) e **Mobuss**.
- Não foi encontrado serviço done-for-you de compras de obra com oferta pública.

**b. Por que é boa mesmo assim**
Materiais são mais de 70% do custo e as perdas médias ficam em ~8%, chegando a 25% ou mais em tijolo e tinta (PAIC/IBGE). As pequenas construtoras não têm setor de compras, e um estudo citado pela própria Sienge mostra que as menores já terceirizam itens B e C. O gap done-for-you é real.

**c. Onde quebra**
1. **O mercado local é pequeno e está em crise.** 77% dos lançamentos de SC estão no litoral, não no Planalto Norte. O setor está com crédito travado e margens menores (CNI/CBIC 2026), e pequenas obras foram adiadas. O pequeno construtor pressionado corta custo fixo, e um serviço novo é o primeiro corte.
2. **Falta a matéria-prima do serviço.** Sem orçamento estruturado (SINAPI ou planilha), não há lista de compras por etapa [HIPÓTESE do pesquisador: muitas pequenas obras não têm]. O quantitativo deriva de projeto com ART do engenheiro, e um erro do prestador gera falta de material, obra parada e conflito. O fundador não tem domínio de engenharia.
3. **A Sienge é "da casa" em SC e já desceu para o pequeno com o GO e a Construcompras.** Se o done-for-you funcionar, a Sienge empacota o serviço com parceiros. Comissão de fornecedor como receita cria conflito de interesse.

**d. O que somos de diferente**
- "Agente que monta lista de compras e cota com lojas locais por WhatsApp": **falha no teste dos 30 dias.** A Construcompras já cota.
- "Relação com as lojas de material do Planalto Norte": **passaria**, mas o fundador não a tem hoje e construí-la custa meses num mercado pequeno.

**e. Nota revisada: 3,0. Veredito: DESCARTAR.** Não há vantagem do fundador, o mercado local é encolhido e o risco técnico é alto.

---

## Ideias fracas (descartadas ou rebaixadas)

- **Ideia 4 (Reforma tributária) — DESCARTADA.** O split payment só será obrigatório em 2028, e o Simples fica fora em 2027. O canal é em dois níveis (contador, depois cliente). O topo de funil é grátis (Receita, Sebrae, Omie), o incumbente já está dentro do software do contador (Domínio) e há risco de exercício irregular da profissão contábil. Vende medo sem prazo.
- **Ideia 6 (Compras de obra) — DESCARTADA.** O fundador não tem vantagem local nem técnica, o mercado do Planalto Norte é pequeno e está em aperto, falta orçamento estruturado e a responsabilidade técnica fica no engenheiro. A Sienge domina o estado.
- **Ideia 3 (SDR WhatsApp) — REBAIXADA a upsell.** A Meta deu de graça a versão básica, freelancers entregam em 15 dias e há uma dúzia de plataformas. Serve como caixa para clientes atuais da Sem Filtro e não deve virar tese.
- **Ideia 1 (Cobrança) — REBAIXADA e REFORMATADA.** Como foi descrita (terceirizada negociando dívida pelo WhatsApp por success fee), ela **morre**: a política da Meta veta a atividade, a taxa de sucesso tem atribuição frágil em B2B e o caixa chega tarde. Sobrevive como módulo de contas a receber (pré-vencimento no número oficial do credor, pós-vencimento por e-mail e telefone, cobrança de importador em inglês) dentro do pacote para indústrias.

---

## Ranking final

| # | Ideia | Nota | Veredito | Motivo em 1 linha |
|---|---|---|---|---|
| 1 | 5 — Exportação com IA para o polo moveleiro | 7,5 | ATACAR AGORA | Dor aguda (EUA −41,7%), janela Mercosul-UE e EUDR, ninguém opera o funil, fundador está no polo. |
| 2 | 2 — Funcionário Digital de back-office | 6,5 | DEPOIS (mês 3+) | Gaps reais (follow-up de fornecedor, conferência 3 vias), mas integração por cliente e Senior Sara chegando. |
| 3 | 1 — Cobrança (reformatada como recebíveis) | 5,0 | DEPOIS (módulo) | Dor recorde, mas WhatsApp veta o modelo terceirizado e o success fee B2B tem atribuição frágil. |
| 4 | 3 — SDR de leads no WhatsApp | 4,0 | DEPOIS (só upsell Sem Filtro) | Commodity: Meta grátis, freelancers em 15 dias, dezenas de plataformas. |
| 5 | 4 — Reforma tributária via contadores | 3,0 | DESCARTAR | Urgência adiada para 2028, canal lento, simuladores grátis, risco profissional. |
| 6 | 6 — Compras de obra | 3,0 | DESCARTAR | Sem vantagem do fundador, mercado local pequeno e em aperto, Sienge domina. |

(Empate 4 e 6 em 3,0: a Ideia 4 fica à frente porque o "saneamento de cadastro" tem reaproveitamento parcial na Ideia 2. A Ideia 6 não tem nenhum.)

---

## Recomendação de entrada

**Oferta exata: "Departamento de Exportação como Serviço — Europa e América Latina"**, para fábricas de móveis de São Bento do Sul e região. Entregas mensais fechadas, sem prometer contêiner:
1. **Catálogo técnico em EN/DE/ES/FR** (medidas, madeira, MOQ por contêiner, CBM), atualizado.
2. **Lista qualificada de 150 a 300 compradores** (importadores, redes e distribuidores) em UE, Reino Unido, Uruguai/Argentina/Chile e Oriente Médio, montada sobre Europages, Kompass, Apollo e dados de comex, com abordagem multicanal e opt-out conforme o GDPR.
3. **Resposta a RFQ e e-mail de comprador em até 24h, no idioma dele**, com cotação FOB/CIF montada pelo agente e **validada por humano** (fábrica e despachante parceiro) antes do envio.
4. **Kit "EUDR-ready" para o importador:** organiza com a fábrica os dados de origem e geolocalização da madeira e a documentação de FSC/IG em formato padrão. **É organização documental, não certificação nem parecer de conformidade.**
5. **Relatório mensal** com contatos abordados, respostas, reuniões, amostras pedidas e cotações enviadas.

**Cliente-alvo:** fábrica de móveis de madeira maciça ou painel com 30 a 300 funcionários, que exportava para os EUA (ou ainda exporta) e perdeu volume em 2025–2026, sem gerente de exportação dedicado ou com um que só atende os EUA, e com capacidade de produzir contêiner completo. Nesse caso, quem decide é o dono ou o diretor comercial.

**Preço [HIPÓTESE, validar nas primeiras 10 conversas]:**
- Setup: R$ 6 a 9 mil (catálogo multilíngue, base inicial de compradores e kit EUDR).
- Mensalidade: R$ 4 a 6 mil (operação do funil).
- Bônus de sucesso: 2% a 3% do valor FOB dos pedidos fechados com compradores originados pelo serviço nos primeiros 12 meses, com teto. Isso alinha incentivo sem depender do bônus para sobreviver.
- Para as 3 primeiras fábricas, 40% de desconto no setup em troca de case e depoimento.

**Sequência de 90 dias**
- **Dias 1–15 (validar antes de construir):** 15 conversas presenciais com donos de fábricas, partindo dos contatos do Sindusmobil, da ACIA local e da rede pessoal. Perguntas: quanto perderam nos EUA, qual mercado tentaram, o que o PEIEX e a Brazilian Furniture não resolveram, se o importador europeu já pediu dados EUDR. Em paralelo, montar uma **demo real com uma fábrica**: catálogo em alemão e 20 compradores-alvo identificados. Fechar parceria com um despachante ou agente de carga da região para a validação de frete e Incoterm.
- **Dias 16–45 (3 pilotos pagos):** fechar 3 fábricas fundadoras. Ligar o agente: catálogos, listas, sequência de abordagem, caixa de entrada multilíngue e cotação com aprovação humana. Meta de saída: pelo menos 15 respostas de compradores e 5 reuniões ou pedidos de amostra no conjunto [HIPÓTESE de meta].
- **Dias 46–75 (provar e fechar o 4º ao 6º cliente):** transformar os números dos pilotos em case local. Vender por indicação dentro do polo, onde todos se conhecem. Começar a semear a Ideia 2 nas mesmas fábricas: "o mesmo agente que responde o importador cobra seu fornecedor de ferragem e confere a nota".
- **Dias 76–90 (decidir):** se houver 5 ou mais clientes pagantes e churn zero, contratar o primeiro operador júnior e lançar o módulo "Comprador assistente" (Ideia 2) como upsell. Lançar a cobrança de importador em inglês (Ideia 1 reformatada) para quem já tiver pedidos.
- **Critério de morte:** se no dia 45 houver menos de 2 pilotos pagos, a tese de exportação não tem disposição de pagar. Nesse caso, pivotar para a Ideia 2 com as mesmas fábricas já entrevistadas, sem jogar fora as conversas.
- **Caixa durante os 90 dias:** usar a Ideia 3 só como upsell para clientes atuais da Sem Filtro Studios, para pagar as contas, sem tirar o foco.

**Sequência de expansão (12–24 meses):** Exportação (5), depois Comprador assistente/back-office (2), depois Recebíveis e cobrança de importador (1), tudo para a mesma indústria do Planalto Norte. Em seguida, replicar o modelo em outro polo exportador pressionado (Bento Gonçalves, Arapongas [HIPÓTESE de polos]) ou em outra vertical industrial de SC. A empresa é **uma operação de IA vertical para a indústria exportadora**, não seis produtos.
