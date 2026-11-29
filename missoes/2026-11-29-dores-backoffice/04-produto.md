# 04 — Produto, oferta e go-to-market

- **Autor:** estrategista-produto · **Data:** 29/11/2026
- **Base:** `01-dores.md`, `02-segmentos.md`, `03-concorrencia.md`, código de `comprador/` (lido e testado hoje) e plano vigente em `../2026-11-28-advogado-do-diabo-ideias/ENTREGA.md`.
- **Regra:** dado de mercado cita o arquivo de origem (01, 02, 03). Preço, capacidade e conversão são [HIPÓTESE] até a primeira venda.

---

## O produto (nome, promessa, núcleo, módulos)

### Nome

| Opção | A favor | Contra |
|---|---|---|
| **Sem Filtro Compras** (recomendado) | Completa a arquitetura da marca: Studios (marketing), Export (exportação), Compras (back-office). Diz o que é. Serve para construtora, metalúrgica e fábrica de móveis | "Compras" parece menor que o escopo (nota e pagamento). A promessa resolve |
| Conferido | É a palavra do cliente ("conferiu a nota?"). Forte em anúncio | Palavra comum, difícil de proteger [HIPÓTESE sobre INPI]. Fica solta da marca-mãe |
| Sem Filtro Operações | Cobre tudo | Genérico. Ninguém procura "operações" |

**Recomendação:** **Sem Filtro Compras**, com "conferido" como palavra de anúncio. O serviço se chama **Comprador Assistente** (nome interno que o código já usa). Trocar `MARCA = 'Sem Filtro Export'` em `comprador/src/contratos.js`.

### Promessa

> **"Toda nota que chega é conferida com o seu pedido e com o que foi recebido, e todo fornecedor atrasado é cobrado, antes de você pagar. Sem trocar de sistema."**

Não promete economia em %. Promete um controle verificável: nenhuma nota liberada para pagamento sem conferência.

### Núcleo comum

O núcleo é o fluxo **compra → entrega → nota → pagamento**: as dores 1 a 4 do ranking do 01 (scores 500, 400, 320 e 320), com o mesmo objeto em todos os segmentos, **pedido + XML + recebimento** (02, leitura do top 3).

| # | Peça | O que faz | Dor (01) |
|---|---|---|---|
| N1 | Entrada de notas | Junta os XMLs (e-mail dedicado, contador, fornecedor) e acusa duplicidade | 2. Captura e lançamento |
| N2 | Conferência em 3 vias | Pedido × NF-e × contagem física: preço, quantidade, item não pedido, CNPJ diferente, nota sem pedido (16 tipos já definidos em `contratos.js`) | 1. Conferência (5 de 16 vagas; 5,32% de notas divergentes num estudo de caso) |
| N3 | Follow-up de fornecedor | Pedidos atrasados ou vencendo, com mensagem pronta e link de WhatsApp/e-mail. O operador envia | 3. Follow-up (gap 1 do 03) |
| N4 | Liberação para pagar | Sem divergência alta = "pode pagar". Com divergência = "segura e resolve" | 4. Contas a pagar |
| N5 | Resumo ao dono | 2 vezes por semana no WhatsApp: notas travadas, fornecedores atrasados, notas liberadas | 12. Relatório ao dono |

### Módulos por segmento

| Módulo | Segmento (nota no 02) | O que acrescenta | Versão |
|---|---|---|---|
| **Obra** | Construtoras PME (23) | Pedido e nota por obra; foto do canhoto enviada pelo mestre; entregas parciais; NFS-e de empreiteiro sinalizada ao contador, sem tratar retenção | v0.2 |
| **Indústria** | Metalúrgica/usinagem (21), plástico (20) | Remessa e retorno de industrialização (saldo em terceiros, cobrança do retorno); peso (kg) × nota | v0.3 |
| **Móveis** | Polo SBS (21) | Insumos que travam a expedição; depois, a mesma rotina de cobrar fornecedor aplicada aos documentos do `dossie-lacunas.csv` do `motor/` | v0.2 / v0.3 |
| Reforma | Todos | Conferir IBS/CBS na NF-e do fornecedor (gap 7 do 03; Simples jan–mar/2027, 01) | v0.3, só se aparecer nas entrevistas |

Fica fora: cobrança de cliente (política do WhatsApp para cobrança de dívida, ENTREGA de 28/11) e CT-e (transportadoras, 02).

### Como funciona na prática (v0.1)

O cliente **não usa software**. Usa o WhatsApp e o e-mail que já tem.

1. **Pedidos:** o comprador ou o dono encaminha o pedido (PDF, print, áudio) ao WhatsApp Business do serviço. O operador lança no `pedidos.csv`, com a IA extraindo os itens e o operador revisando.
2. **Notas:** os fornecedores mandam o XML também para um e-mail dedicado. Na largada, o contador exporta os XMLs. **Sem certificado digital na v0.1** (risco da ENTREGA de 28/11).
3. **Recebimento:** quem recebe (almoxarife, mestre, portaria) manda foto da nota com "chegou tudo" ou "faltaram 2". O operador registra no `recebimentos.csv`.
4. **Rotina diária:** o operador roda `node cli.js rodar`, trata as divergências altas com o fornecedor e envia os follow-ups pelos links prontos. **O sistema nunca envia sozinho** (regra do módulo `cobranca`).
5. **Dono:** recebe o resumo e decide o que é decisão (aceitar preço, devolver material).
6. **Fechamento:** o contador recebe a pasta de XMLs com a lista de notas conferidas.

**Quem opera:** o fundador, como operador nomeado. Carga estimada [HIPÓTESE]: 6–10 h/mês por cliente de até 250 notas, porque só as exceções pedem trabalho humano. Teto: **5 clientes mensais** junto com o Europa-Ready. A partir do 6º, operador júnior.

**Em nome de quem sai a mensagem ao fornecedor:** do WhatsApp Business do serviço, assinando "Anderson, compras da [cliente]", com autorização escrita do cliente. Follow-up de entrega não é cobrança de dívida, mas confirme o enquadramento com um provedor oficial (BSP) antes de usar a API (P5 da ENTREGA de 28/11).

---

## O que construir (v0.1/v0.2/v0.3 vs. `comprador/`)

**Estado verificado em 29/11/2026:** `npm test` roda **33 testes, 33 passam**, todos de leitura de planilha e CLI.
- **Pronto:** `src/entrada` (lê e valida `fabrica.json`, `pedidos.csv`, `fornecedores.csv`, `recebimentos.csv`), `src/comum`, contratos completos em `src/contratos.js`, CLI, modelos e exemplo com 6 XMLs.
- **Na versão commitada, não implementado** (cada função lança `ErroNaoImplementado`): `nfe`, `conferencia`, `cobranca`, `painel`.
- **Em andamento agora (alterações não commitadas, outro time):** `nfe/index.js` (358 linhas) e `cobranca/index.js` (346 linhas) já não lançam `ErroNaoImplementado`, e há arquivos novos em `conferencia/` e `painel/`. `conferencia.conferir` e `painel.gerarSaidas` ainda são esqueleto. Não verifiquei se esse código passa nos testes.
- O `ARQUITETURA.md` citado nos contratos **não existe** no repositório.
- **Consequência:** o corte abaixo diz o que é *necessário para vender*, não a ordem de quem já está codando. O que já estiver pronto entra; o que não for necessário não deve atrasar o Raio-X.

| Versão | Quando | Entra | Por quê |
|---|---|---|---|
| **v0.1** | Semanas 1–2 | `nfe.lerPastaNfe`; `conferencia.conferir`; saída só em CSV (`divergencias.csv`); troca da `MARCA` | É o que o Raio-X pago precisa: cruzar 60 dias de XML com os pedidos. Fazer isso à mão não é viável |
| **v0.1b** | Depois do 1º "sim" ao mensal | `cobranca` (classificar + mensagens); `painel` simples; modelo de texto do resumo ao dono | Só se constrói quando alguém paga para usar |
| **v0.2** | 2–3 clientes | Caixa de e-mail com leitura automática de XML; extração assistida de pedido em PDF/foto; módulos Obra e Móveis (insumos) | Tira trabalho do operador quando há volume |
| **v0.3** | 5+ clientes ou pedido explícito | Módulo Indústria; boleto × nota; IBS/CBS na entrada; integração Omie/Bling por API ou MCP (03); captura na SEFAZ via parceiro (Qive, SIEG, NFe.io); ponte com o `motor/` | Cada item depende das entrevistas |

**Não construir agora:** portal, login, app, envio automático, banco multi-cliente. O operador roda uma pasta por cliente, como o `motor/` faz com as fábricas.

---

## Oferta e preço

Todos os preços são [HIPÓTESE].

### Sistema e serviço

| Sistema (`comprador/`) | Serviço (operador) |
|---|---|
| Lê XMLs, cruza com pedidos e recebimentos, classifica divergências, lista atrasos, monta mensagens | Lança pedidos, junta XMLs, registra recebimento, trata divergência com o fornecedor, envia follow-ups, faz o resumo ao dono e a pasta do contador |
| Não é vendido sozinho | É o que o cliente compra |

### Entrada: Raio-X das Compras

- **R$ 1.500**, 50% no aceite e 50% na entrega. Abatido da 1ª mensalidade se o cliente contratar em até 30 dias.
- **Escopo:** até 60 dias ou 300 notas de entrada. O contador exporta os XMLs, o cliente entrega os pedidos que tiver, e o operador transcreve até 80.
- **Entrega em 10 dias úteis**, numa reunião de 40 min: (1) cada nota com divergência e o valor em R$; (2) notas sem pedido; (3) pedidos vencidos sem nota, por fornecedor; (4) o desenho da rotina mensal com o preço para esse volume.
- **Garantia:** sem o relatório completo em 10 dias úteis, o cliente não paga a segunda metade e recebe a primeira de volta.
- **Por que R$ 1.500 e não os R$ 2–3 mil da ENTREGA de 28/11:** o dono precisa decidir sozinho, e o preço fica abaixo de um salário de assistente (R$ 2.445 de média em SBS, 01). Se 3 donos aceitarem sem pechinchar, suba para R$ 2.000.

### Mensalidade: Comprador Assistente

| Faixa | Notas de entrada/mês | Fornecedores ativos | Mensal |
|---|---|---|---|
| Essencial | até 100 | até 30 | R$ 1.490 |
| Padrão | até 250 | até 60 | R$ 2.290 |
| Ampliado | até 500 | até 120 | R$ 3.290 |
| Acima | sob proposta | — | — |

- Núcleo N1–N5 e um módulo de segmento, quando ele existir.
- **Sem fidelidade:** 30 dias de aviso, e o cliente leva planilhas, relatórios e XMLs.
- **Garantia de operação:** se uma nota for liberada para pagamento sem conferência por falha do serviço, o mês não é cobrado.
- **3 clientes fundadores:** 30% de desconto por 6 meses em troca de depoimento com nome e 30 min de conversa por mês sobre o produto.
- **Fora do escopo:** pagar boleto (o clique é do cliente), escrituração e apuração (são do contador), tarefas físicas (buscar material, a "CNH A" da vaga da Implantec, 01).

### Comparação (fontes do 03)

| Opção | Custo/mês | Cobre compras e conferência? |
|---|---|---|
| ERP com IA (Omie a partir de R$ 309; Conta Azul R$ 160–800) | R$ 50–800 | A ferramenta sim. Alguém ainda precisa operar |
| BPO financeiro | R$ 800–2.500 (ME) | Não. Paga, recebe e concilia |
| Assistente CLT em SC | **R$ 3.500–4.500 "cheio"**, mais recrutar, férias, rotatividade; hora +5 a 10% com o fim da 6x1 | Sim, inclusive tarefas físicas |
| **Sem Filtro Compras** | R$ 1.490–3.290 | Sim na parte de mesa. Não nas tarefas físicas |

**Argumento de venda honesto:** "faz a parte de mesa da vaga, sem férias e sem a demora para contratar". A escassez de gente em SC (desemprego ~2,7%, 01) convence mais que o 6x1, porque 51% dos donos acham que o 6x1 não os afeta (01).

---

## Defesa contra os ERPs

### Por que Omie, Conta Azul e Senior não matam isso em 6 meses

1. **O cliente-alvo não usa o ERP deles.** 76% das PMEs não usam sistema de gestão (Gartner via Sebrae, 01), e a vaga da construtora pede "Excel" (02).
2. **Os agentes trabalham dentro do ERP, quando o usuário pede** (03). Nenhum anuncia contato ativo com fornecedor nem conferência com o recebimento físico.
3. **Tratar exceção é trabalho de gente** (ligar, decidir devolução, cobrar carta de correção). Um ERP de R$ 309/mês não quer essa responsabilidade [HIPÓTESE].
4. **Presença local:** a Conta Azul lista 1 parceiro de BPO para SBS e nenhum para Mafra e Rio Negrinho (03).

**O sinal de alerta:** a Conta Azul comprou a PlayBPO em 09/11/2026 (03) e aposta em "software + serviço humano" via parceiros, hoje financeiros. Se ela ou a Omie levarem os agentes para compras, o software do núcleo vira commodity. **Resposta:** o produto nunca foi o software. O operador passa a rodar a rotina em cima do agente do ERP do cliente ("eu opero o seu Omie na parte de compras"). Plano B: virar parceiro de BPO da Conta Azul ou da Omie com especialidade em compras.

### Teste dos 30 dias (se a Omie lançasse o recurso amanhã)

| Diferencial | Vale em 30 dias? | Por quê | Ação |
|---|---|---|---|
| Agnóstico de ERP | Sim para quem não tem ERP; não para cliente Omie | ERP não atende quem não é cliente dele | Priorizar PME de planilha ou ERP fraco |
| Follow-up ativo com fornecedor | Parcial | Mandar mensagem se copia; tratar resposta, escalar e negociar, não | Vender o resultado ("nenhum pedido atrasado esquecido"), não a mensagem |
| Conferência com recebimento físico | Sim | Exige rotina na portaria ou no canteiro e alguém cobrando a foto | Treinar o recebedor no onboarding |
| Humano responsável no circuito | Sim | ERP não assume operação em 30 dias | Garantia de operação por escrito |
| Presença local e visita | Sim | Não se copia com software | Visita no onboarding e a cada trimestre |
| Playbook por segmento | Sim, por meses | Vem da prática | Registrar cada caso como roteiro |
| O código do `comprador/` | Não | É replicável | Não vender software |

---

## Go-to-market por segmento (com peças prontas)

Regra comum: nenhuma peça promete % de economia nem usa número fora do 01–03. CTA único: **Raio-X das Compras**.

### 1. Construtoras PME (23/25)

- **Dor na língua do cliente:** "A nota chega no escritório, o material chega na obra, e ninguém junta as duas coisas." / "Paguei material que não chegou." / "O fornecedor jurou que entregava ontem."
- **Canais:** (1) **vagas abertas** de assistente de compras e almoxarife (BNE, Indeed, Jooble: lista pública de leads, 02); (2) ACISBS e Sinduscon Joinville (60+ associadas, 02); (3) contadores; (4) lojas de material, por indicação cruzada (02); (5) anúncio segmentado em SBS, Rio Negrinho, Mafra, Jaraguá e Joinville.

**(a) Anúncio Instagram/Facebook**
- **Gancho (3 s):** vídeo vertical, mão segurando uma nota fiscal diante de material de obra. Na tela: *"Isso aqui bate com o que você pediu?"*
- **Texto:**
  > Na obra, o material chega com o mestre. A nota chega por e-mail no escritório. O pedido ficou no WhatsApp do comprador.
  > Quem confere as três coisas antes de pagar?
  > O Sem Filtro Compras confere cada nota com o seu pedido e com o que chegou na obra, e cobra o fornecedor atrasado. Sem trocar de sistema e sem contratar.
  > Comece pelo Raio-X: as notas dos últimos 60 dias analisadas, uma por uma, com o que não bateu.
- **CTA:** "Pedir o Raio-X" (botão de WhatsApp).

**(b) WhatsApp de prospecção** (para quem abriu vaga de assistente de compras; 335 caracteres)
> Olá, [nome], tudo bem? Sou o Anderson, de São Bento do Sul. Vi que a [construtora] está contratando assistente de compras. Eu faço a parte de mesa dessa função como serviço: confiro cada nota com o pedido e com o que chegou na obra e cobro o fornecedor atrasado. Enquanto a vaga não fecha, posso te mostrar em 20 minutos como funciona?

**(c) Post de LinkedIn**
> Li 16 anúncios de vaga de back-office em Santa Catarina. A vaga de assistente de compras é quase sempre o mesmo pacote: pedido, follow-up com fornecedor, recebimento, conferência com a nota, lançamento.
>
> Na construtora há um problema a mais: o material chega na obra, a nota chega no escritório e o pedido está no WhatsApp de alguém. Num estudo de caso acadêmico, 5,32% das notas lançadas tinham divergência de valor ou quantidade. É um caso só, mas mostra por onde o dinheiro escapa.
>
> Montei um serviço que faz essa parte de mesa para construtoras pequenas e médias da região: confiro nota × pedido × o que chegou na obra e cobro o fornecedor atrasado. Sem trocar de sistema.
>
> Começo com um Raio-X das notas dos últimos 60 dias. Se fizer sentido para a sua construtora, me chama aqui.

Fontes: 16 vagas e o pacote da vaga (01); 5,32% (Faccat, 01).

### 2. Metalúrgicas, usinagem e caldeiraria (21/25)

- **Dor na língua do cliente:** "A peça foi para a zincagem e não voltou." / "A máquina parou esperando aço." / "O fornecedor diz uma coisa, a nota diz outra e a balança, uma terceira."
- **Canais:** (1) núcleos da ACIJ e sindicato patronal metalúrgico (nome a confirmar, 02); (2) LinkedIn de donos e gerentes industriais de Joinville e Jaraguá; (3) contadores de indústria; (4) vagas abertas de compras e faturista; (5) Intermach (13–16/07/2027, 02), só com casos prontos.
- Remessa e retorno entra no discurso como "em desenvolvimento com os primeiros clientes", nunca como pronto.

**(a) Anúncio Instagram/Facebook**
- **Gancho (3 s):** máquina parada, operador de braços cruzados. Na tela: *"Parada esperando material de novo?"*
- **Texto:**
  > Quando o aço atrasa, a produção para. Quando ninguém confere a nota com o pedido, você paga o que não pediu.
  > O Sem Filtro Compras acompanha cada pedido aberto com o fornecedor, confere cada nota com o pedido e com o que entrou na portaria, e avisa você antes de pagar.
  > É serviço feito por gente com IA, para a indústria que não quer contratar mais um assistente.
  > Comece pelo Raio-X das Compras: as notas dos últimos 60 dias conferidas, uma por uma.
- **CTA:** "Quero o Raio-X".

**(b) WhatsApp de prospecção** (indicação ou associação; 356 caracteres)
> Olá, [nome], tudo bem? Sou o Anderson, da Sem Filtro, aqui de São Bento do Sul. Trabalho com indústrias da região na parte de compras: acompanho pedido aberto com o fornecedor, confiro a nota com o pedido e com o que entrou na portaria e aviso antes de pagar. O [quem indicou] comentou que vocês sofrem com atraso de insumo. Posso te mostrar em 20 minutos?

**(c) Post de LinkedIn**
> Pergunta para quem toca uma metalúrgica ou usinagem: quem cobra o fornecedor quando o aço atrasa?
>
> Em muita PME, é o mesmo assistente que lança nota, confere pedido e atende o telefone. Quando ele sai de férias, o follow-up para. E em Santa Catarina contratar está difícil: o desemprego no estado é o menor do país.
>
> Os ERPs ganharam agentes de IA em 2026, mas esses agentes trabalham dentro do sistema, quando alguém pede. Nenhum liga para o vendedor do fornecedor.
>
> É esse pedaço que faço como serviço: acompanho cada pedido aberto, confiro a nota com o pedido e com a portaria e aviso o dono antes de pagar.
>
> Busco 3 indústrias da região para começar com um Raio-X das notas dos últimos 60 dias.

Fontes: desemprego SC ~2,7% (01); agentes só dentro do ERP (03).

### 3. Indústria de móveis do polo de SBS (21/25)

- **Dor na língua do cliente:** "Falta a ferragem e o pedido não sai." / "A embalagem não veio e o caminhão espera." / "Fornecedor pequeno não manda XML direito."
- **Canais:** (1) **as mesmas visitas do Europa-Ready** (Sindusmobil, ACISBS, rede pessoal); (2) grupo do Sebrae da Indicação Geográfica (02); (3) contadores locais; (4) feira de Rio Negrinho; (5) anúncio local em SBS, Rio Negrinho e Campo Alegre.
- Capacidade de pagar pressionada pelo tarifaço (02): vender como corte de custo administrativo, nunca como mais um gasto.

**(a) Anúncio Instagram/Facebook**
- **Gancho (3 s):** móvel embalado pela metade na expedição. Na tela: *"Pronto. Só falta a ferragem."*
- **Texto:**
  > Na fábrica de móveis, um item pequeno atrasado segura o pedido inteiro.
  > O Sem Filtro Compras acompanha cada pedido de insumo com o fornecedor, confere a nota com o que foi pedido e com o que chegou, e avisa você antes de pagar.
  > Somos de São Bento do Sul. Atendemos com visita e pelo WhatsApp, sem trocar o seu sistema.
  > Comece pelo Raio-X: as notas dos últimos 60 dias conferidas, uma por uma.
- **CTA:** "Pedir o Raio-X".

**(b) WhatsApp de prospecção** (330 caracteres)
> Olá, [nome], tudo bem? Sou o Anderson, de São Bento do Sul, da Sem Filtro. Ajudo fábricas de móveis da cidade na parte de compras: cobro o fornecedor de insumo atrasado, confiro cada nota com o pedido e com o que chegou e aviso antes de pagar. Não precisa trocar de sistema. Posso passar aí 20 minutos esta semana para te mostrar?

**(c) Post de LinkedIn**
> São Bento do Sul tem cerca de 200 fábricas de móveis, que respondem por 36% da movimentação econômica da cidade.
>
> Nas conversas que tenho tido, o gargalo do escritório se repete: pedido de insumo no WhatsApp, nota no e-mail, conferência no olho. Quando falta uma ferragem ou uma caixa, o pedido para na expedição.
>
> Com o mercado americano mais difícil, cortar custo administrativo deixou de ser detalhe.
>
> Ofereço às fábricas do polo um serviço de compras feito por alguém daqui: acompanho o pedido com o fornecedor, confiro a nota com o pedido e com o recebimento e aviso o dono antes de pagar.
>
> Começo com um Raio-X das notas dos últimos 60 dias. Quem quiser conversar, estou na cidade.

Fontes: ~200 fábricas e 36% (Canal Rural, 02); 62% da exportação para os EUA e tarifa (NSC, 02). Publique só depois das primeiras conversas da semana 2, para que "nas conversas que tenho tido" seja verdade.

---

## Parceria com contadores

**Por que o contador topa:** recebe documento atrasado e desorganizado (81,1% dos escritórios retificam declarações, principalmente por falta de documento; dado de 2016, 01), quer vender BPO sem montar equipe (40% querem oferecer BPO financeiro, 02) e ninguém faz a parte de compras (gap 3 do 03).

**Linha que não se cruza:** o serviço não faz escrituração, apuração nem orientação tributária (risco de exercício irregular da profissão apontado na ENTREGA de 28/11). O contador ganha um parceiro, não um concorrente.

**Proposta [HIPÓTESE de valores]:**
1. **Comissão:** 15% de cada mensalidade do cliente indicado por 12 meses, mais 20% do Raio-X.
2. **Todo mês, sem custo:** a pasta de XMLs do cliente organizada, com a lista de notas conferidas e de divergências.
3. **Prova antes de indicar:** um Raio-X gratuito para um cliente do escritório, escolhido pelo contador.
4. **White-label:** não na v0.1, por capacidade. Reavaliar com 5 clientes.
5. **Acordo de 1 página:** confidencialidade dos dados e compromisso de não oferecer serviço contábil.

**Mensagem ao contador (WhatsApp; 367 caracteres):**
> Olá, [nome], tudo bem? Sou o Anderson, de São Bento do Sul. Faço a parte de compras de PMEs como serviço: confiro nota × pedido × recebimento e cobro fornecedor atrasado. Não faço nada contábil. O cliente passa a te mandar os XMLs organizados e conferidos todo mês, e quem indica recebe comissão. Posso fazer um Raio-X grátis para um cliente seu, para você ver antes?

---

## Validação e 30 dias

### MVP mínimo para anunciar já

- **Basta para anunciar:** oferta de 1 página (Raio-X + mensal), WhatsApp Business, as peças acima e uma demo com `comprador/exemplos/fabrica-exemplo` (exige `nfe` + `conferencia`).
- **Antes do 1º Raio-X pago:** só `nfe` + `conferencia` + CSV.
- **Depois do 1º mensal:** `cobranca` + `painel`.

### Critério de validação

- **Passa (dia 30):** **3 Raio-X pagos** (50% recebido, no mínimo) de **2 segmentos ou mais**, em 20 ou mais conversas qualificadas com dono ou gerente.
- **Confirma o mensal (dia 60):** pelo menos 1 Raio-X convertido em mensalidade.
- **Revisa:** 1 ou 2 pagos. Fica com o segmento que pagou e troca a mensagem dos outros.
- **Para:** nenhum pago após 20 conversas. Leia as objeções antes de mexer no preço. Se a objeção for "não tenho pedido para conferir", a oferta muda para organização de compras.
- O Raio-X valida o plano B. Ele **não** substitui o checkpoint do dia 45 do Europa-Ready (3 projetos ou 2 recorrentes, com R$ 3 mil recebidos por contrato).

### Encaixe com o Europa-Ready

- **A prioridade não muda:** Europa-Ready em 1º (ENTREGA de 28/11). O Sem Filtro Compras é o plano B, agora horizontal (móveis e mais dois segmentos).
- **Mesma visita, duas perguntas a mais** no roteiro das 15 conversas com fábricas: (1) "Quem confere a nota com o pedido aqui, e quanto tempo isso toma?"; (2) "Qual fornecedor mais atrasa e o que isso trava?". Quem mostrar dor recebe a oferta do Raio-X.
- **Mesma pauta na ACISBS e no Sindusmobil:** "vender para fora" (Export) e "arrumar a casa" (Compras).
- **Tempo [HIPÓTESE]:** 60% Europa-Ready, 40% Compras até o dia 45.

### Sequência de 30 dias (30/11 a 29/12/2026)

| Semana | Construir (máx.) | Vender | Meta |
|---|---|---|---|
| 1 (30/11–06/12) | `nfe.lerPastaNfe` + `conferencia.conferir`, testados nos 6 XMLs de exemplo; troca da `MARCA` | Oferta de 1 página; WhatsApp Business; 20 leads (vagas abertas, indicação, associação); 2 perguntas no roteiro do Europa-Ready; mensagem a 8 contadores (SBS, Rio Negrinho, Mafra, Jaraguá) | 6 conversas agendadas |
| 2 (07–13/12) | `divergencias.csv` e modelo do relatório do Raio-X | 10 conversas (presencial em SBS, vídeo em Joinville e Jaraguá); 1º Raio-X gratuito de contador; anúncio com teto de R$ 300 [HIPÓTESE] só para comparar ganchos | 1 Raio-X vendido, 1 contador parceiro |
| 3 (14–20/12) | Só corrigir o que o 1º Raio-X real mostrar | Entregar o 1º Raio-X; publicar os 3 posts; mais 6 conversas | 2 Raio-X vendidos no total |
| 4 (21–29/12) | Nada | Reuniões de entrega com proposta de mensal; follow-up dos "agora não" | **Checkpoint: 3 Raio-X pagos** |

A semana 4 cai no Natal e em férias coletivas [HIPÓTESE]. Se o ritmo cair, estenda o checkpoint para 10/01/2027 sem baixar a meta.

---

## Riscos

| Risco | Efeito | Mitigação |
|---|---|---|
| ERP (Omie; Conta Azul com a PlayBPO) estende agentes para compras | O software vira commodity | Vender operação; operar em cima do ERP do cliente |
| Cliente sem pedido estruturado | Nada contra o que conferir | O operador transcreve; "nota sem pedido" vira achado do Raio-X |
| Recebedor não manda a foto | Conferência física pela metade | Onboarding presencial; 2 vias (pedido × nota) enquanto isso |
| Capacidade do fundador solo | Qualidade cai junto com o Europa-Ready | Teto de 5 mensais; medir as horas dos 2 primeiros clientes e reprecificar |
| Dados sensíveis (XML, preços, fornecedores) | Confiança e LGPD | Termo de confidencialidade; pasta por cliente; sem certificado na v0.1 |
| Follow-up lido como cobrança pelo WhatsApp | Bloqueio do número | Só prazo de entrega; app manual na v0.1; BSP antes da API |
| A ENTREGA de 28/11 descartou "compras de obra" (Sienge domina) | Construtora saturada | Não é gestão de obra nem cotação. Atacar construtora sem Sienge |
| Tarifaço tira verba dos móveis | Ciclo longo | Discurso de corte de custo; o checkpoint não depende do segmento |
| IBS/CBS no Simples (jan–mar/2027) ocupa dono e contador | Vendas lentas no 1º tri | Vender antes de janeiro |

---

## Autoverificação (critérios do `00-plano.md`)

1. Dores com evidência: núcleo amarrado ao ranking e às vagas do 01; volumes e horas marcados [HIPÓTESE].
2. Segmentos com critério: ranking do 02, top 3 usado, descartes explicados.
3. Concorrentes e gaps: links no 03; uso dos gaps 1–5 e 7 e da ameaça PlayBPO.
4. Núcleo + módulos e v0.1 sobre `comprador/` (estado verificado) e `motor/` (ponte com `dossie-lacunas.csv` e mesma operação por pasta).
5. Peças para os 3 segmentos: anúncio, WhatsApp (todas com até 450 caracteres, contadas) e LinkedIn, sem % de economia, com números rastreados.
6. Validar antes de construir: só `nfe` + `conferencia` antes do 1º Raio-X; 3 Raio-X pagos em 30 dias; encaixe com o plano de 28/11.
