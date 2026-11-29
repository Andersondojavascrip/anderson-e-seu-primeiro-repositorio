# 04 — Produto, oferta e go-to-market

- **Autor:** estrategista-produto · **Data:** 29/11/2026 · **Versão:** 2 (correções #7 a #14 do `90-revisao.md`)
- **Base:** `01-dores.md`, `02-segmentos.md`, `03-concorrencia.md`, código de `comprador/` (testado hoje) e plano vigente em `../2026-11-28-advogado-do-diabo-ideias/ENTREGA.md`.
- **Regra:** dado de mercado cita o arquivo de origem (01, 02, 03). Preço, capacidade e conversão são [HIPÓTESE] até a primeira venda. **O fundador tem zero clientes**, e nenhuma peça abaixo afirma o contrário.

---

## O produto (nome, promessa, núcleo, módulos)

### Nome

| Opção | A favor | Contra |
|---|---|---|
| **Sem Filtro Compras** (recomendado) | Completa a arquitetura da marca: Studios (marketing), Export (exportação), Compras (back-office). Diz o que é e serve a todos os segmentos | "Compras" parece menor que o escopo (nota e pagamento). A promessa resolve |
| Conferido | É a palavra do cliente ("conferiu a nota?"). Forte em anúncio | Palavra comum, difícil de proteger [HIPÓTESE sobre INPI]. Fica solta da marca-mãe |
| Sem Filtro Operações | Cobre tudo | Genérico. Ninguém procura "operações" |

**Recomendação:** **Sem Filtro Compras**, com "conferido" como palavra de anúncio. O serviço se chama **Comprador Assistente** (nome que o código já usa).

### Promessa

> **"Toda nota que chega é conferida com o seu pedido e com o que foi recebido, e todo pedido atrasado é acompanhado com o fornecedor, antes de você pagar. Sem trocar de sistema."**

Não promete economia em %. Promete um controle verificável: nenhuma nota liberada para pagamento sem conferência.

### Núcleo comum

O núcleo é o fluxo **compra → entrega → nota → pagamento**: as dores 1 a 4 do ranking do 01 (scores 500, 400, 320 e 320), com o mesmo objeto em todos os segmentos, **pedido + XML + recebimento** (02, leitura do top 3).

| # | Peça | O que faz | Dor (01) |
|---|---|---|---|
| N1 | Entrada de notas | Junta os XMLs (e-mail dedicado, contador, fornecedor) e acusa duplicidade | 2. Captura e lançamento |
| N2 | Conferência em 3 vias | Pedido × NF-e × contagem física: preço, quantidade, item não pedido, CNPJ diferente, nota sem pedido (16 tipos em `contratos.js`) | 1. Conferência (5 de 16 vagas; 5,32% de notas divergentes num estudo de caso) |
| N3 | Acompanhamento de fornecedor | Pedidos atrasados ou vencendo, com mensagem pronta e link de WhatsApp/e-mail. O operador envia | 3. Follow-up (gap 1 do 03) |
| N4 | Liberação para pagar | Sem divergência alta = "pode pagar". Com divergência = "segura e resolve" | 4. Contas a pagar |
| N5 | Resumo ao dono | 2 vezes por semana: notas travadas, fornecedores atrasados, notas liberadas | 12. Relatório ao dono |

### Módulos por segmento

| Módulo | Segmento (nota no 02) | O que acrescenta | Versão |
|---|---|---|---|
| **Móveis** | Polo SBS (29/35) | Nada novo para começar: o exemplo do `comprador/` já é uma fábrica de móveis. Depois, a ponte com o `motor/`: cada linha do `dossie-lacunas.csv` (fornecedor de madeira + documento que falta) vira uma mensagem de acompanhamento ao mesmo fornecedor, pelo mesmo gerador de mensagens | v0.1 / ponte na v0.3 |
| **Obra** | Construtoras PME (27/35) | Pedido e nota por obra; foto do canhoto enviada pelo mestre; entregas parciais; NFS-e de empreiteiro sinalizada ao contador, sem tratar retenção | v0.2, só se o teste tático der sinal |
| **Indústria** | Metalúrgica/usinagem (28/35), plástico | Remessa e retorno de industrialização; peso (kg) × nota | v0.3, depois do dia 45 |
| Reforma | Todos | Conferir IBS/CBS na NF-e do fornecedor (gap 7 do 03; Simples jan–mar/2027, 01) | v0.3, só se aparecer nas entrevistas |

Fica fora: cobrança de cliente (política do WhatsApp para cobrança de dívida, ENTREGA de 28/11) e CT-e (transportadoras, 02).

### Como funciona na prática

O cliente **não usa software**. Usa o WhatsApp e o e-mail que já tem.

1. **Pedidos:** o comprador ou o dono encaminha o pedido (PDF, print, áudio) ao **número de operação** do serviço. O operador lança no `pedidos.csv`: a IA extrai os itens e o operador revisa.
2. **Notas:** os fornecedores mandam o XML também para um e-mail dedicado. Na largada, o contador exporta os XMLs. **Sem certificado digital** nesta fase (risco da ENTREGA de 28/11).
3. **Recebimento:** quem recebe (almoxarife, portaria) manda foto da nota com "chegou tudo" ou "faltaram 2". O operador registra no `recebimentos.csv`.
4. **Rotina diária:** o operador roda `node cli.js rodar`, trata as divergências altas e envia os acompanhamentos pelos links prontos. **O sistema nunca envia sozinho.**
5. **Dono:** recebe o resumo e decide o que é decisão (aceitar preço, devolver material).
6. **Fechamento:** o contador recebe a pasta de XMLs com a lista de notas conferidas.

**Regras de WhatsApp (escritas, não opcionais):**
1. **Dois números.** O número de operação atende só clientes e fornecedores dos clientes e **nunca prospecta**. Se ele cair, a operação dos clientes não cai junto com a venda.
2. **Nada de prospecção fria por WhatsApp.** O primeiro contato com uma empresa é por visita, telefone fixo, e-mail comercial ou LinkedIn. WhatsApp só depois de resposta ou indicação. Contato publicado em vaga de emprego foi dado a candidatos, não para venda (LGPD).
3. **O texto ao fornecedor trata só de prazo de mercadoria e de envio do XML.** Nunca de boleto ou pagamento. Assinatura: "[Seu nome], compras da [cliente]", com autorização escrita do cliente. Confirme com um provedor oficial (BSP) antes de usar a API (P5 da ENTREGA de 28/11).

**Quem opera e quanto custa em horas [HIPÓTESE]:** o fundador, como operador nomeado. A carga é de **20–40 h/mês por cliente Padrão** (~250 notas e ~150 pedidos) até ser medida:

| Tarefa | Conta | h/mês |
|---|---|---|
| Lançar pedidos de PDF, print e áudio | ~150 × 3–5 min | 7–12 |
| Registrar recebimentos a partir de fotos | ~250 × 2 min | 8 |
| Tratar divergência alta com o fornecedor | 5–10% de 250 × 10–15 min (01) | 2–6 |
| Acompanhamento manual e respostas | ~1/3 dos 30–90 min/dia do 01 | 5–10 |
| Rotina, resumo, pasta do contador, cobrar fotos | — | 3–5 |
| **Total** | | **~25–40** |

**Teto: 2 mensais até o dia 60.** Cada mensal de Compras ocupa a vaga de 1 cliente de funil no teto da ENTREGA de 28/11 (4 funil + 1 projeto). A partir do 3º, só com operador júnior.

---

## O que construir (v0.1/v0.2/v0.3 vs. `comprador/`)

**Estado verificado em 29/11/2026, no diretório de trabalho:**
- `comprador/ARQUITETURA.md` existe.
- `npm test`: **147 testes, 147 passam, 0 falham.**
- Os 4 módulos estão implementados: `nfe`, `conferencia`, `cobranca` e `painel`.
- `node cli.js rodar exemplos/fabrica-exemplo --hoje 2026-11-29` gera `painel.html`, `divergencias.csv`, `cobrancas.csv` e `mensagens.md`, com avisos úteis (nota sem protocolo, nota em homologação).
- **Ajustes antes de mostrar a um cliente:** `MARCA` ainda é `'Sem Filtro Export'` (`src/contratos.js`, linha 16), e o `mensagens.md` sai com o título "Mensagens de cobrança". Trocar para "Sem Filtro Compras" e "Acompanhamento de pedidos" (regra 3 de WhatsApp).

**Consequência:** a v0.1 está pronta para o Raio-X. A semana 1 é de **teste com dado real e venda**, não de construção.

| Versão | Quando | Entra | Por quê |
|---|---|---|---|
| **v0.1 (existe)** | Semana 1 | Rodar com os XMLs reais de 1 empresa conhecida (ou do contador parceiro) e corrigir o que quebrar; trocar `MARCA` e título das mensagens; modelo do relatório do Raio-X sobre `divergencias.csv` | Dado real quebra coisas que o exemplo não mostra |
| **v0.2** | 2 clientes mensais | Caixa de e-mail com leitura automática de XML; extração assistida de pedido em PDF/foto; módulo Obra, só se o teste tático der sinal | Tira horas do operador, que são o gargalo |
| **v0.3** | Depois do dia 60, com evidência | Módulo Indústria; boleto × nota; IBS/CBS na entrada; integração Omie/Bling por API ou MCP (03); captura na SEFAZ via parceiro (Qive, SIEG, NFe.io); ponte com o `dossie-lacunas.csv` do `motor/` | Cada item depende das entrevistas |

**Não construir agora:** portal, login, app, envio automático, banco multi-cliente. O operador roda uma pasta por cliente, como o `motor/` faz com as fábricas.

---

## Oferta e preço

Todos os preços são [HIPÓTESE].

### Sistema e serviço

| Sistema (`comprador/`) | Serviço (operador) |
|---|---|
| Lê XMLs, cruza com pedidos e recebimentos, classifica divergências, lista atrasos, monta mensagens, gera o painel | Lança pedidos, junta XMLs, registra recebimento, trata divergência com o fornecedor, envia acompanhamentos, faz o resumo ao dono e a pasta do contador |
| Não é vendido sozinho | É o que o cliente compra |

### Entrada: Raio-X das Compras

- **R$ 1.500**, 50% no aceite e 50% na entrega.
- **Escopo:** até 60 dias ou 300 notas de entrada. O contador exporta os XMLs, o cliente entrega os pedidos que tiver, e o operador transcreve até 80. Carga estimada: 12–20 h, ou R$ 75–125/h [cálculo do `90-revisao.md`].
- **Entrega em 10 dias úteis a partir do recebimento dos XMLs e dos pedidos**, numa reunião de 40 min: (1) cada nota com divergência e o valor em R$; (2) notas sem pedido; (3) pedidos vencidos sem nota, por fornecedor; (4) a rotina mensal desenhada, com preço para esse volume.
- **Garantia:** se o relatório não sair nesse prazo com todas as notas recebidas analisadas, o cliente não paga a segunda metade e recebe a primeira de volta.
- **Por que R$ 1.500, e não os R$ 2–3 mil da ENTREGA de 28/11:** o dono decide sozinho, e o valor fica abaixo de um salário médio de assistente em SBS (R$ 2.445, 01). Se 2 donos aceitarem sem pechinchar, suba para R$ 2.000.

### Mensalidade: Comprador Assistente

| Faixa | Notas de entrada/mês | Fornecedores ativos | Mensal |
|---|---|---|---|
| Essencial | até 100 | até 30 | R$ 1.490 |
| Padrão | até 250 | até 60 | R$ 2.290 |
| Acima de 250 | só com operador júnior contratado | — | — |

- A carga de 25–40 h/mês põe o Padrão em ~R$ 57–92/h. Se a medição dos 2 primeiros clientes passar de 40 h, reprecificar.
- **Abatimento ou desconto, nunca os dois:**
  - **Cliente comum:** o Raio-X é abatido da 1ª mensalidade **só na faixa Padrão** (R$ 2.290 − 1.500 = R$ 790 no mês 1).
  - **Cliente fundador (no máximo 2):** 30% de desconto por 6 meses (Essencial R$ 1.043; Padrão R$ 1.603), **sem abatimento**, em troca de depoimento com nome e 30 min por mês de conversa sobre o produto.
  - Motivo: somados, o abatimento e o desconto zeravam o caixa do mês 1 (`90-revisao.md`).
- **Sem fidelidade:** 30 dias de aviso, e o cliente leva planilhas, relatórios e XMLs.
- **Garantia de operação:** se uma nota for liberada para pagamento sem conferência por falha do serviço, aquele mês não é cobrado.
- **Contrato:** a responsabilidade fica limitada ao valor da mensalidade do mês, e a decisão e o clique de pagamento são sempre do cliente. Validar com advogado na mesma consulta do P5 de 28/11.
- **Fora do escopo:** pagar boleto, escrituração e apuração (do contador) e tarefas físicas (buscar material, a "CNH A" da vaga da Implantec, 01).

### Comparação (fontes do 03)

| Opção | Custo/mês | Cobre compras e conferência? |
|---|---|---|
| ERP com IA (Omie a partir de R$ 309; Conta Azul R$ 160–800) | R$ 50–800 | A ferramenta sim. Alguém ainda precisa operar |
| BPO financeiro | R$ 800–2.500 (ME) | Não. Paga, recebe e concilia |
| Assistente CLT em SC | **R$ 3.500–4.500 "cheio"** (03), mais recrutar, férias e rotatividade | Sim, inclusive tarefas físicas |
| **Sem Filtro Compras** | R$ 1.490–2.290 | Sim na parte de mesa. Não nas tarefas físicas |

A âncora CLT deste documento é só a do 03 (R$ 3.500–4.500, fator 1,27 no Simples, com fonte).

**Argumento honesto:** "faz a parte de mesa da vaga, sem férias e sem a demora para contratar". A escassez de gente em SC (desemprego ~2,7%, 01) convence mais que o 6x1: 51% dos donos acham que o 6x1 não os afeta (01).

---

## Defesa contra os ERPs

### Por que Omie, Conta Azul e Senior não matam isso em 6 meses

1. **Os agentes trabalham dentro do ERP, quando o usuário pede** (03). Não encontrei nenhum anunciando contato ativo com fornecedor ou conferência com o recebimento físico.
2. **Parte do cliente-alvo trabalha em planilha:** a vaga da construtora pede "Excel" (02). (O dado "76% sem sistema de gestão" é antigo e sem data, 01: não usar como argumento.)
3. **Tratar exceção é trabalho de gente** (ligar, decidir devolução, pedir carta de correção). Um ERP de R$ 309/mês não quer essa responsabilidade [HIPÓTESE].
4. **Presença local:** a Conta Azul lista 1 parceiro de BPO para SBS e nenhum para Mafra e Rio Negrinho (03).

**O sinal de alerta:** a Conta Azul comprou a PlayBPO em 09/11/2026 (03) e aposta em "software + serviço humano" via parceiros, hoje financeiros. Se ela ou a Omie levarem os agentes para compras, o software do núcleo vira commodity. **Resposta:** o produto nunca foi o software. O operador passa a rodar a rotina em cima do agente do ERP do cliente ("eu opero o seu Omie na parte de compras"). Plano B: virar parceiro de BPO da Conta Azul ou da Omie, com especialidade em compras.

### Teste dos 30 dias (se a Omie lançasse o recurso amanhã)

| Diferencial | Vale em 30 dias? | Por quê | Ação |
|---|---|---|---|
| Agnóstico de ERP | Sim para quem não tem ERP; não para cliente Omie | ERP não atende quem não é cliente dele | Priorizar PME de planilha ou com ERP fraco |
| Acompanhamento ativo do fornecedor | Parcial | Mandar mensagem se copia. Tratar a resposta, escalar e negociar, não | Vender o resultado, não a mensagem |
| Conferência com recebimento físico | Sim | Exige rotina na portaria e alguém cobrando a foto | Treinar o recebedor no onboarding |
| Humano responsável no circuito | Sim | ERP não assume operação em 30 dias | Garantia de operação por escrito |
| Presença local e visita | Sim | Não se copia com software | Visita no onboarding e a cada trimestre |
| Playbook por segmento | Sim, por meses | Vem da prática | Registrar cada caso como roteiro |
| O código do `comprador/` | Não | É replicável | Não vender software |

---

## Go-to-market por segmento (com peças prontas)

**Ordem de ataque:**
1. **Móveis do polo de SBS** em 1º, nas mesmas visitas do Europa-Ready e sem módulo novo.
2. **Construtora** como teste tático, só respondendo a vagas abertas.
3. **Metalúrgica** depois do dia 45.

**Regras comuns:**
- Nenhuma peça promete % de economia nem usa número fora do 01–03.
- CTA único: **Raio-X das Compras**.
- **Anúncio pago e posts de LinkedIn só depois do 1º Raio-X entregue.** Antes disso, as peças ficam prontas e guardadas.

### 1. Indústria de móveis do polo de SBS (1º segmento)

- **Dor na língua do cliente:** "Falta a ferragem e o pedido não sai." / "A embalagem não veio e o caminhão espera." / "Fornecedor pequeno não manda XML direito."
- **Canais:**
  1. **As visitas do Europa-Ready** (Sindusmobil, ACISBS, rede pessoal). As 2 perguntas de Compras vêm **depois** da conversa de exportação.
  2. Grupo do Sebrae da Indicação Geográfica (02).
  3. Contadores locais.
  4. Anúncio local em SBS, Rio Negrinho e Campo Alegre, só depois do 1º Raio-X.
- Capacidade de pagar pressionada pelo tarifaço (02): vender como corte de custo administrativo, nunca como mais um gasto.

**(a) Anúncio Instagram/Facebook** (depois do 1º Raio-X)
- **Gancho (3 s):** móvel embalado pela metade na expedição. Na tela: *"Pronto. Só falta a ferragem."*
- **Texto:**
  > Na fábrica de móveis, um item pequeno atrasado segura o pedido inteiro.
  > O Sem Filtro Compras acompanha cada pedido de insumo com o fornecedor, confere a nota com o que foi pedido e com o que chegou, e avisa você antes de pagar.
  > É um serviço novo, feito aqui em São Bento do Sul, com visita e pelo WhatsApp, sem trocar o seu sistema.
  > Comece pelo Raio-X: as notas dos últimos 60 dias conferidas, uma por uma.
- **CTA:** "Pedir o Raio-X".

**(b) WhatsApp** (só depois da visita ou de indicação, pelo número de venda; 357 caracteres)
> Olá, [nome], tudo bem? Aqui é o [Seu nome], da Sem Filtro, de São Bento do Sul. Obrigado pela conversa. Estou começando um serviço para a parte de compras das fábricas: acompanho o pedido de insumo com o fornecedor, confiro cada nota com o pedido e com o que chegou e aviso antes de pagar. Quer que eu faça o Raio-X das notas dos últimos 60 dias da [fábrica]?

**(c) Post de LinkedIn** (depois do 1º Raio-X)
> São Bento do Sul tem cerca de 200 fábricas de móveis, que respondem por 36% da movimentação econômica da cidade.
>
> Nas conversas que tenho tido com fábricas daqui, um gargalo do escritório aparece: pedido de insumo no WhatsApp, nota no e-mail, conferência no olho. Quando falta uma ferragem ou uma caixa, o pedido para na expedição.
>
> Com o mercado americano mais difícil, cortar custo administrativo deixou de ser detalhe.
>
> Estou começando um serviço de compras para as fábricas do polo, feito por alguém daqui: acompanho o pedido com o fornecedor, confiro a nota com o pedido e com o recebimento e aviso o dono antes de pagar.
>
> Começo com um Raio-X das notas dos últimos 60 dias. Quem quiser conversar, estou na cidade.

Fontes: ~200 fábricas e 36% (Canal Rural, 02); 62% da exportação para os EUA e tarifa (NSC, 02).

### 2. Construtoras PME (teste tático)

> **Nota:** a ENTREGA de 28/11 descartou "compras de obra". Reabrimos o segmento só para a construtora sem ERP de obra, sabendo que o Sienge GO disputa esse nicho (`90-revisao.md`).

- **Formato do teste:** até **5 contatos**, só com empresas que estão com vaga aberta de assistente de compras ou almoxarife. Sem anúncio pago, sem post e sem WhatsApp frio.
- **Canal:** ligação para o telefone fixo ou e-mail comercial da empresa. WhatsApp só se a empresa responder.
- **Sinal para continuar:** 1 Raio-X pago entre os 5. Se não vier, o segmento fica parado até o dia 60.
- **Dor na língua do cliente:** "A nota chega no escritório, o material chega na obra, e ninguém junta as duas coisas." / "Paguei material que não chegou."

**(b) Roteiro de ligação / e-mail** (substitui a mensagem de WhatsApp; 389 caracteres)
> Bom dia, aqui é o [Seu nome], de São Bento do Sul. Vi que vocês estão contratando assistente de compras. Estou começando um serviço que faz a parte de mesa dessa função: confiro cada nota com o pedido e com o que chegou na obra e acompanho o fornecedor atrasado. Não substitui quem vai à obra. Posso mandar por e-mail como funciona o Raio-X das notas dos últimos 60 dias? Para quem eu envio?

**(a) Anúncio** e **(c) post:** não se usam no teste tático. Se o teste der sinal, use o texto abaixo, só depois do 1º Raio-X entregue:
> Analisei trechos de 16 anúncios de back-office em SC. Nas 5 vagas de assistente de compras, as tarefas se repetem: pedido, acompanhamento do fornecedor, conferência da nota e lançamento. Na construtora, o material chega na obra, a nota chega no escritório e o pedido está no WhatsApp de alguém. Num estudo de caso acadêmico, 5,32% das notas lançadas tinham divergência de valor ou quantidade. É um caso só, mas mostra por onde o dinheiro escapa. Estou começando um serviço que faz essa parte de mesa para construtoras da região. Começo com um Raio-X das notas dos últimos 60 dias.

Fontes: 16 vagas e as 5 de compras (01); 5,32% (Faccat, 01).

### 3. Metalúrgicas, usinagem e caldeiraria (depois do dia 45)

- **Por que esperar:** Joinville fica fora do raio das visitas, a feira (Intermach) só acontece em 13–16/07/2027 e o sindicato patronal não foi identificado (02).
- **Dor na língua do cliente:** "A peça foi para a zincagem e não voltou." / "A máquina parou esperando aço."
- **Canais, quando abrir:** núcleos da ACIJ, LinkedIn de donos e gerentes industriais, contadores de indústria.
- **Remessa e retorno:** "ainda não oferecemos; queremos entender como vocês fazem hoje".

**(a) Anúncio Instagram/Facebook**
- **Gancho (3 s):** máquina parada, operador de braços cruzados. Na tela: *"Parada esperando material de novo?"*
- **Texto:**
  > Quando o aço atrasa, a produção para. Quando ninguém confere a nota com o pedido, você paga o que não pediu.
  > O Sem Filtro Compras acompanha cada pedido aberto com o fornecedor, confere cada nota com o pedido e com o que entrou na portaria, e avisa você antes de pagar.
  > É um serviço feito por gente com IA, para a indústria que não quer contratar mais um assistente.
  > Comece pelo Raio-X das Compras: as notas dos últimos 60 dias conferidas, uma por uma.
- **CTA:** "Quero o Raio-X".

**(b) WhatsApp** (só após indicação ou resposta; 373 caracteres)
> Olá, [nome], tudo bem? Aqui é o [Seu nome], da Sem Filtro, de São Bento do Sul. O [quem indicou] me passou seu contato. Estou começando um serviço para a parte de compras de indústrias: acompanho pedido aberto com o fornecedor, confiro a nota com o pedido e com o que entrou na portaria e aviso antes de pagar. Posso te mostrar em 20 minutos como funciona o Raio-X das notas?

**(c) Post de LinkedIn**
> Pergunta para quem toca uma metalúrgica ou usinagem: quem cobra o fornecedor quando o aço atrasa?
>
> Em muita PME, é o mesmo assistente que lança nota, confere pedido e atende o telefone. Quando ele sai de férias, o acompanhamento para. E em Santa Catarina contratar está difícil: o desemprego no estado é o menor do país.
>
> Os ERPs ganharam agentes de IA em 2026, mas esses agentes trabalham dentro do sistema, quando alguém pede. Não encontrei nenhum anunciando contato ativo com o fornecedor.
>
> Estou começando um serviço que faz esse pedaço: acompanho cada pedido aberto, confiro a nota com o pedido e com a portaria e aviso o dono antes de pagar.
>
> Começo com um Raio-X das notas dos últimos 60 dias.

Fontes: desemprego em SC ~2,7% (01); agentes só dentro do ERP (03).

---

## Parceria com contadores

**Por que o contador topa:**
- Recebe documento atrasado e desorganizado: 81,1% dos escritórios retificam declarações, principalmente por falta de documento (dado de 2016, 01).
- Quer vender BPO sem montar equipe: 40% querem oferecer BPO financeiro (02).
- Ninguém faz a parte de compras (gap 3 do 03).

**Linha que não se cruza:** o serviço não faz escrituração, apuração nem orientação tributária (risco de exercício irregular apontado na ENTREGA de 28/11). O contador ganha um parceiro, não um concorrente.

**Proposta [HIPÓTESE de valores]:**
1. **Comissão:** 15% da mensalidade do cliente indicado por 12 meses, mais 20% do Raio-X. **Antes de pôr no papel**, passe pela consulta jurídica (Código de Ética do Contador / NBC PG 01).
2. **Todo mês, sem custo:** a pasta de XMLs do cliente organizada, com notas conferidas e divergências.
3. **Prova:** **no máximo 1** Raio-X gratuito por escritório, que conta dentro da capacidade do mês.
4. **White-label:** não nesta fase.
5. **Acordo de 1 página:** confidencialidade e compromisso de não oferecer serviço contábil.

**Texto para o contador** (e-mail ou visita; WhatsApp só depois de resposta; 367 caracteres):
> Olá, [nome], tudo bem? Sou o [Seu nome], de São Bento do Sul. Estou começando um serviço para a parte de compras de PMEs: confiro nota × pedido × recebimento e acompanho o fornecedor atrasado. Não faço nada contábil. O cliente passa a te mandar os XMLs organizados e conferidos todo mês. Posso fazer um Raio-X grátis para um cliente seu, para você ver antes de indicar?

---

## Validação e 30 dias

### MVP mínimo para anunciar

- **Já existe:** `comprador/` v0.1, com 147 testes passando e as 4 saídas.
- **Falta:**
  - teste com XML real;
  - troca de marca e do título das mensagens;
  - oferta de 1 página;
  - número de venda separado do número de operação;
  - modelo do relatório do Raio-X.
- **Depois do 1º Raio-X entregue:** anúncio pago e posts.
- **Depois do 1º mensal:** nada novo até medir as horas.

### Critério de validação

- **Passa (dia 30):** **2 Raio-X pagos** (pelo menos 50% recebido), mesmo que de 1 segmento só, em **12 ou mais conversas qualificadas**. A maioria das conversas sai das visitas do Europa-Ready.
- **Confirma o mensal (dia 60):** pelo menos 1 Raio-X convertido, até o teto de 2 mensais.
- **Para:** nenhum pago depois de 12–15 conversas. Leia as objeções antes de mexer no preço. Se a objeção for "não tenho pedido para conferir", a oferta muda para organização de compras.
- O Raio-X valida o plano B. **Não substitui** o checkpoint do dia 45 do Europa-Ready.

### Encaixe com o Europa-Ready

- **A prioridade não muda:** o Europa-Ready segue em 1º (ENTREGA de 28/11).
- **Mesma visita:** depois da conversa de exportação, 2 perguntas.
  1. "Quem confere a nota com o pedido aqui, e quanto tempo isso toma?"
  2. "Qual fornecedor mais atrasa e o que isso trava?"
  - Quem mostrar dor recebe a oferta do Raio-X.
- **Mesma pauta na ACISBS e no Sindusmobil:** "vender para fora" (Export) e "arrumar a casa" (Compras).
- **Tempo [HIPÓTESE]:** 60% Europa-Ready e 40% Compras até o dia 45.

### Sequência de 30 dias (30/11 a 29/12/2026)

| Semana | Produto | Venda | Meta |
|---|---|---|---|
| 1 (30/11–06/12) | Rodar o `comprador/` com os XMLs reais de 1 empresa conhecida (ou do contador), corrigir o que quebrar; trocar `MARCA` e título; modelo do relatório | Oferta de 1 página; número de venda separado; 2 perguntas no roteiro do Europa-Ready; e-mail ou visita a 3 contadores de SBS e Rio Negrinho | 4 conversas agendadas, quase todas nas visitas de exportação |
| 2 (07–13/12) | Nada novo | Visitas do Europa-Ready com as 2 perguntas; teste tático de construtora (até 5 ligações ou e-mails para vagas abertas) | 1 Raio-X vendido |
| 3 (14–20/12) | Corrigir o que o 1º Raio-X real mostrar | Entregar o 1º Raio-X; liberar o anúncio local de móveis (teto de R$ 300 [HIPÓTESE]) e o post de móveis | 2 Raio-X vendidos no total; 12 conversas |
| 4 (21–29/12) | Nada | Entrega do 2º Raio-X, proposta de mensal, follow-up dos "agora não" | **Checkpoint: 2 Raio-X pagos** |

A semana 4 cai no Natal e em férias coletivas [HIPÓTESE]. Se o ritmo cair, estenda o checkpoint para 10/01/2027 sem baixar a meta.

---

## Riscos

| Risco | Efeito | Mitigação |
|---|---|---|
| ERP (Omie; Conta Azul com a PlayBPO) estende agentes para compras | O software vira commodity | Vender operação; operar em cima do ERP do cliente |
| Carga real acima de 40 h/mês por cliente | Margem e Europa-Ready sofrem | Teto de 2 mensais; medir as horas e reprecificar; sem faixa acima de 250 notas |
| Cliente sem pedido estruturado | Nada contra o que conferir | O operador transcreve; "nota sem pedido" vira achado do Raio-X |
| Recebedor não manda a foto | Conferência física pela metade | Onboarding presencial; 2 vias (pedido × nota) enquanto isso |
| Bloqueio do número de WhatsApp | A operação dos clientes para | Números separados; sem prospecção fria; texto ao fornecedor só sobre prazo e XML; BSP antes da API |
| LGPD na prospecção e nos dados do cliente | Reclamação, perda de confiança | Primeiro contato por canal comercial; termo de confidencialidade; pasta por cliente; sem certificado digital |
| Responsabilidade por erro de conferência | Pedido de indenização | Limite contratual no valor do mês; o pagamento é decisão do cliente; validar com advogado |
| Sienge GO disputa a construtora pequena | O teste tático não converte | Até 5 contatos, sem gasto; parar se não houver sinal |
| Tarifaço tira verba dos móveis | Ciclo longo | Discurso de corte de custo administrativo |
| Compras dilui o Europa-Ready | O checkpoint do dia 45 falha | Compras só dentro das visitas de exportação; 40% do tempo, no máximo |
| IBS/CBS no Simples (jan–mar/2027) ocupa dono e contador | Vendas lentas no 1º tri | Vender antes de janeiro |

---

## Autoverificação (critérios do `00-plano.md`)

1. **Dores com evidência:** o núcleo está amarrado ao ranking e às vagas do 01. Carga, volumes e preços estão marcados [HIPÓTESE].
2. **Segmentos com critério:** a ordem de ataque segue a revisão (móveis, construtora tática, metalúrgica depois do dia 45), com o motivo escrito.
3. **Concorrentes e gaps:** os links estão no 03. Uso dos gaps 1–5 e 7, da ameaça PlayBPO e do Sienge GO.
4. **Núcleo, módulos e código:** v0.1 sobre o `comprador/` real (147 testes, 4 saídas). A ponte com o `motor/` está descrita campo a campo.
5. **Peças para os 3 segmentos:**
   - Todas no presente honesto, sem cliente inventado.
   - Mensagens com até 450 caracteres, recontados.
   - Sem % de economia e sem WhatsApp frio.
6. **Validar antes de construir:** nada novo antes da venda. Meta de 2 Raio-X pagos em 30 dias, teto de 2 mensais e encaixe com o plano de 28/11.
