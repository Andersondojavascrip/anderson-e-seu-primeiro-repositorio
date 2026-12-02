# Sem Filtro: contexto completo do projeto

> Documento-mestre com tudo o que foi pensado, pesquisado, decidido e construído desde o início.
> Atualizado em **02/12/2026**. Repositório: branch `claude/multi-agent-prompt-engineering-o3nc3l`.
> Convenção: **[HIPÓTESE]** = ainda não validado com cliente ou fonte oficial.

---

## Sumário
1. [Quem somos e de onde partimos](#1-quem-somos-e-de-onde-partimos)
2. [A ferramenta: orquestrador `/missao`](#2-a-ferramenta-orquestrador-missao)
3. [Como chegamos às ideias](#3-como-chegamos-às-ideias)
4. [O julgamento: advogado do diabo](#4-o-julgamento-advogado-do-diabo)
5. [Produto 1: Sem Filtro Export (Europa-Ready)](#5-produto-1-sem-filtro-export-europa-ready)
6. [Produto 2: Sem Filtro Compras](#6-produto-2-sem-filtro-compras)
7. [Como os dois produtos se encaixam](#7-como-os-dois-produtos-se-encaixam)
8. [Plano de ação e pontos de corte](#8-plano-de-ação-e-pontos-de-corte)
9. [O que falta para vender](#9-o-que-falta-para-vender)
10. [Riscos e cuidados](#10-riscos-e-cuidados)
11. [O futuro: Funcionário Digital](#11-o-futuro-funcionário-digital)
12. [Mapa dos arquivos](#12-mapa-dos-arquivos)
13. [Explicação em 1 minuto (para qualquer pessoa)](#13-explicação-em-1-minuto-para-qualquer-pessoa)

---

## 1. Quem somos e de onde partimos

- **Fundador:** trabalha sozinho, entende de IA, **mora em São Bento do Sul (SC) há 6 anos**, não tem capital relevante e **ainda não tem nenhum cliente**.
- **Marca-mãe:** **Sem Filtro**. O nome quer dizer transparência radical, bastidores reais e nenhuma promessa vazia.
  - **Sem Filtro Studios:** tráfego pago, criativos com IA, automação e Instagram (a frente original).
  - **Sem Filtro Export:** exportação para a Europa. Slogan: *"Origem sem filtro. Europa sem barreira."*
  - **Sem Filtro Compras:** compras e conferência de notas para empresas.
- **Ponto de partida:** uma vaga de **Assistente de Compras** de uma construtora de São Bento do Sul (Implantec) pedia:
  - emitir e lançar notas fiscais;
  - acompanhar pedidos com fornecedores;
  - conferir o recebimento contra o pedido e a nota;
  - fazer demandas externas (CNH A);
  - saber Excel.

  A pergunta foi: *"quanto eu ganharia automatizando isso e vendendo para outras empresas?"*

---

## 2. A ferramenta: orquestrador `/missao`

Antes de tudo, procuramos no GitHub um sistema de vários agentes de IA. Os existentes (OPC, wshobson/agents, metaswarm, maestro) eram **só para programação**. Por isso criamos o nosso:

- **`/missao <assunto>`**: você dá qualquer assunto e um **Diretor de Missão**:
  1. entende o objetivo e define os critérios de sucesso;
  2. **monta um time de agentes sob medida** para aquele assunto (o time não é fixo);
  3. escreve um prompt completo para cada agente (engenharia de prompt);
  4. dispara os agentes **em paralelo**;
  5. um **crítico independente** revisa e dá nota de 0 a 10. Com nota menor que 8, o trabalho volta para correção (até 2 ciclos);
  6. entrega um `ENTREGA.md` consolidado.
- Arquivos: `.claude/skills/missao/`, `.claude/agents/especialista.md` e `.claude/agents/critico.md`.
- **Todas as decisões abaixo passaram por esse processo.** O crítico reprovou a primeira versão de quase todas as missões e pegou erros reais.

---

## 3. Como chegamos às ideias

### 3.1 A dor das empresas de SC (pesquisa de 28/11/2026)
As PMEs catarinenses estão sendo apertadas por quatro lados:
| Pressão | Dado |
|---|---|
| Falta de gente | SC em pleno emprego (desemprego ~2,7–2,8%); cerca de 1.000 vagas abertas em São Bento do Sul |
| Trabalho mais caro | Fim da escala 6x1: **EC 141/2026, promulgada em 16/10/2026**. 42 h depois de 60 dias e 40 h depois de 12 meses. A hora fica ~8–10% mais cara |
| Mudança fiscal | Reforma tributária: campos de IBS/CBS na NF-e (Simples, jan–mar/2027) e split payment obrigatório só em 2028 |
| Dinheiro que não entra | Inadimplência recorde: 8,9 mi de empresas e R$ 213 bi em dívidas (Serasa, fim de 2025) |

E a principal barreira das PMEs para usar IA é **a falta de orientação**, não o preço (Sebrae). **Elas querem quem resolva por elas, e não mais uma ferramenta.**

### 3.2 As 6 ideias avaliadas
1. Cobrança com IA por taxa de sucesso
2. Funcionário Digital de escritório (compras, notas, financeiro)
3. Atendimento e qualificação de leads com IA no WhatsApp
4. Preparação para a reforma tributária via contadores
5. **Exportação com IA para o polo moveleiro**
6. Compras de obra para construtoras

---

## 4. O julgamento: advogado do diabo

Três pesquisadores mapearam **mais de 60 concorrentes reais**, um "advogado do diabo" atacou cada ideia e o crítico revisou.

| # | Ideia | Nota | Veredito | Motivo |
|---|---|---|---|---|
| 1 | **Exportação moveleira** (entrada pelo Europa-Ready) | 7,0 | **ATACAR AGORA** | Dor local concentrada, prazo regulatório e ninguém operando o funil para a fábrica |
| 2 | Funcionário Digital (Comprador Assistente) | 6,5 | **Em paralelo (plano B)** | Lacunas reais, valor rápido |
| 3 | Cobrança (reformatada) | 5,0 | Depois | **A política do WhatsApp proíbe "cobrança de dívidas"** |
| 4 | Atendimento de leads | 3,5 | Descartada | Commodity; a Meta tem agente de IA gratuito |
| 5 | Reforma tributária | 3,0 | Descartada | Split payment obrigatório só em 2028; risco de exercício irregular da profissão contábil |
| 6 | Compras de obra | 2,5 | Descartada | O Sienge domina SC |

**Correção honesta:** a primeira recomendação, feita antes dos agentes, colocava a cobrança em 1º. **Estava errada** por causa da política do WhatsApp.

**A ideia não é inédita**: as peças existem separadas (Apex, PEIEX, Logcomex, despachantes, consultorias). **O diferencial é a combinação**: alguém **local** que **faz o trabalho pela fábrica** (prospecção fora dos EUA, atendimento em vários idiomas, cotação e dossiê da madeira). Esse diferencial é **temporário**: nos primeiros 6 a 12 meses, a proteção é só velocidade e relacionamento.

**Tese da empresa:** *"Plataforma vende ferramenta para quem tem gente para operar. Nós somos a operação."*

---

## 5. Produto 1: Sem Filtro Export (Europa-Ready)

### 5.1 O problema
- São Bento do Sul tem **~200 fábricas de móveis**, que respondem por **36% da economia local**.
- **62% da exportação do polo ia para os EUA.** Com as tarifas, as vendas de móveis para lá **caíram 41,7% entre janeiro e maio de 2026**. Houve demissões e pedidos cancelados.
- O total exportado caiu só 6,9%, e a América Latina já é 64,5% do destino. **Muitas fábricas já estão redirecionando sozinhas.** O cliente certo é **quem NÃO conseguiu** redirecionar.
- **Janela para a Europa:** o acordo Mercosul–UE está em **aplicação provisória desde 01/05/2026**.
- **Regra nova da UE (EUDR):** para vender móvel de madeira na Europa, é preciso provar a origem da madeira, com a geolocalização de cada área de corte. O prazo provável para móveis de madeira é **30/12/2026**, a confirmar por código HS. **Qualquer pedido novo para a Europa** já vai chegar depois dessa data e vai precisar dos dados.
- Quem declara à UE é o **importador**. A fábrica só fornece os dados. A **Espanha**, como membro da UE, está nessa mesma regra e é um dos destinos naturais, com catálogo em espanhol.

### 5.2 A oferta
**Pacote Europa-Ready**, com preço fechado e entrega em 2 a 3 semanas depois de receber os documentos:
1. **Dossiê de origem da madeira**, em inglês, no formato do importador europeu. **É organização documental, NÃO certificação.**
2. **Catálogo técnico em inglês, alemão e espanhol**: medidas, madeira, acabamento, m³ e quantidade mínima por contêiner.
3. **Ficha de cotação FOB/CIF**, conferida por despachante parceiro.

| Item | Valor [HIPÓTESE] |
|---|---|
| Tabela | **R$ 8.000** |
| Fundador (3 primeiras fábricas) | **R$ 6.000** |
| Pagamento | 50% na assinatura e 50% na entrega |
| Garantia | Se o escopo não for entregue em 3 semanas a partir do recebimento completo dos documentos, a entrada é devolvida |

**Depois do pacote:** **Funil Europa**, a R$ 4–5 mil/mês + 2% do FOB dos pedidos originados [HIPÓTESE]. Inclui lista de 150 a 300 compradores na UE e no Reino Unido, resposta a pedidos de cotação em 24 h no idioma do comprador e relatório mensal.

**Regras de prospecção na Europa:**
- **Alemanha:** e-mail frio é proibido sem consentimento, mesmo entre empresas (UWG §7). Usar telefone, LinkedIn, feiras e representantes.
- **França, Países Baixos, nórdicos e Reino Unido:** e-mail com opt-out [HIPÓTESE jurídica].
- **Espanha:** regra de e-mail comercial **não confirmada**. Validar com advogado.

### 5.3 O sistema `motor/` (pronto, 130 testes)
A partir da planilha da fábrica (`produtos.csv`, `lotes.csv`, `fornecedores.csv`, `fabrica.json`), gera em segundos:
- `catalogo.html`: EN/DE/ES, funciona no celular, tema claro e escuro, fotos opcionais;
- `cotacao.html`, `cotacao.csv` e `cotacao-br.csv` (para o Excel PT-BR): peças por contêiner de 20', 40' e 40'HC, por volume e por peso;
- `dossie-eudr.html/.md`, `geo/lotes.geojson` e **`dossie-lacunas.csv`** (o que a fábrica ainda precisa pedir aos fornecedores).

Detalhes técnicos:
- **Tradução:** glossário técnico de móveis mais IA (Claude, modelo `claude-opus-5-5`, com fallback do servidor). Sem chave de API, marca o texto como "pendente" e **nunca traduz por chute**.
- **Proteções:**
  - lê CSV do Excel em ANSI e converte;
  - coordenadas trocadas ou fora do Brasil geram erro;
  - valida ponto até 4 ha e polígono fechado;
  - CAR por talhão;
  - escape de HTML e CSV protegido contra fórmula;
  - nunca promete "conformidade".
- **Uso:** `cd motor && npm install && node cli.js gerar exemplos/fabrica-exemplo`.

### 5.4 Kit de venda (pronto)
- **22 fábricas reais** do polo, com fonte pública:
  - **Prioridade A:** Caftor (Rio Negrinho; **comece por ela**: já vende para a Europa e tem floresta própria), Weihermann, Seiva, Paulo, Grossl, Francine e Serraltense.
  - **Prioridade B:** Brasmóveis, Katzer, James, Imperial, América, Luca, Só Berços, Gromóveis, Rudnick (porte grande) e Semmer.
  - **Evitar por ora:** Artefama (em recuperação judicial).
- **Portas de entrada:**
  - **Sindusmobil** (~250 empresas) e **ACISBS**, Rua Afonso Grosskopf, 352, São Bento do Sul;
  - FIESC Planalto Norte e Sebrae/SC;
  - feira **Feistock**;
  - Simmex (trading local: pode ser parceira ou concorrente).
- **13 mensagens prontas**: WhatsApp frio, indicação, ligação de 60 s, visita, pedido de indicação ao Sindusmobil e follow-ups.
- **Roteiro de conversa de 20 min**, com 10 perguntas e **11 objeções respondidas**.
- **Proposta de 1 página** (versão impressa e para WhatsApp).
- **Catálogo de demonstração** ("Linha Serra", fictícia) para mostrar no celular.
- **Modelo de dossiê EUDR** com carta-modelo para o fornecedor de madeira.
- **Resposta para "quem é você?":** *"Sou [Seu nome], da Sem Filtro Export. Moro aqui em São Bento faz 6 anos… Não tenho caso pra mostrar ainda, e é por isso que eu tô cobrando preço de fundador das 3 primeiras fábricas e só pego a segunda metade quando entregar."*
- **Representantes comerciais de móveis** são um canal de indicação forte. Mensagem pronta e comissão de indicação de ~10% [HIPÓTESE].
- **RS (Bento Gonçalves, Movergs, Sindmóveis)** fica como **fase 2**, depois dos 3 primeiros clientes em São Bento.

---

## 6. Produto 2: Sem Filtro Compras

### 6.1 A dor (pesquisa de 29/11/2026)
As dores de escritório formam **um fluxo só: compra → entrega → nota → pagamento**.
| # | Dor | Evidência |
|---|---|---|
| 1 | Conferir pedido × nota × o que chegou | Aparece nas vagas de compras; num estudo de caso, 5,32% das notas tinham divergência |
| 2 | Receber e lançar a NF-e de entrada | Aparece em muitas das 16 vagas de SC analisadas |
| 3 | Cobrar fornecedor atrasado | Nenhum sistema faz contato ativo |
| 4 | Contas a pagar (pagar só nota conferida) | — |

**O espaço livre:** todos os sistemas de gestão (Omie, Conta Azul, Bling, Senior) lançaram IA em 2026, mas **ela só age dentro do próprio sistema**. Ninguém fala com o fornecedor. Os BPOs cobrem só o financeiro. A Conta Azul comprou a PlayBPO (09/11/2026), o que confirma o modelo de "software + gente".

**Referência de custo:** um assistente com carteira em SC custa **R$ 3.500–4.500/mês** com encargos (salário médio de ~R$ 2.445 em São Bento do Sul).

### 6.2 Quem mais sofre (ranking, nota /35)
| # | Segmento | Nota | Uso |
|---|---|---|---|
| 1 | **Fábricas de móveis de SBS** | 29 | 1º: mesmas visitas do Export |
| 2 | Metalúrgicas e usinagem | 28 | Depois do dia 45 |
| 3 | Construtoras PME | 27 | Só teste tático: o **Sienge GO** já atende as pequenas |
| — | Contabilidades | — | **Canal**, não cliente |

### 6.3 A oferta
**Promessa:** *"Toda nota que chega é conferida com o seu pedido e com o que foi recebido, e todo pedido atrasado é acompanhado com o fornecedor, antes de você pagar. Sem trocar de sistema."*

| Item | Preço [HIPÓTESE] |
|---|---|
| **Raio-X das Compras** (até 60 dias ou 300 notas; entrega em 10 dias úteis a partir do recebimento dos dados; com garantia) | **R$ 1.500** |
| Mensal Essencial (até 100 notas/mês) | R$ 1.490 |
| Mensal Padrão (até 250 notas/mês) | R$ 2.290 |

- Abatimento do Raio-X **ou** desconto de fundador, **nunca os dois**.
- **Capacidade:** 25–40 h/mês por cliente, com **teto de 2 clientes mensais até o dia 60**.
- **Como funciona:** o cliente não usa software. Manda pedido, foto do recebimento e XML pelo WhatsApp e pelo e-mail. Você opera o sistema e trata as exceções.

### 6.4 O sistema `comprador/` (pronto, 159 testes)
A partir de `pedidos.csv`, `fornecedores.csv`, `recebimentos.csv` (opcional) e da pasta `xml/` com as NF-e:
- **Detecta 16 tipos de divergência**:
  - preço acima da tolerância (com o crédito em R$);
  - quantidade a menos ou a mais;
  - item não pedido;
  - CNPJ diferente (filial);
  - nota duplicada (nunca soma a quantidade duas vezes);
  - pedido vencido sem nota;
  - contagem física diferente, entre outros.
- **Classifica os pedidos:** entregue, parcial, em dia, vencendo ou atrasado.
- **Uma mensagem por fornecedor** com link de WhatsApp e e-mail. **Nunca envia sozinha.** Mostra **alertas ao operador** fora do texto (ex.: "a filial já faturou este pedido").
- **Painel HTML** no celular, com seção "Avisos da leitura".
- **Proteções:**
  - **aviso para não cobrar** se a pasta de XML estiver vazia;
  - erros de XML em português;
  - CNPJ alfanumérico;
  - CNPJ cortado pelo Excel;
  - planilha em ANSI;
  - escape de HTML e CSV anti-fórmula.
- **Uso:** `cd comprador && npm install && node cli.js rodar exemplos/fabrica-exemplo --hoje 2026-11-29`.

### 6.5 Material de venda (pronto)
- Anúncio, mensagem de WhatsApp (só depois de visita ou indicação) e post de LinkedIn para cada segmento, **sem citar clientes que não existem**.
- Proposta de parceria com contadores: comissão a validar com o Código de Ética do Contador.
- **Anúncio pago e posts só depois do primeiro Raio-X entregue.**

---

## 7. Como os dois produtos se encaixam

**Mesma fábrica, mesma visita:**
1. Primeiro a conversa de **exportação**: *"Vocês querem vender para a Espanha e o resto da Europa?"* → **Europa-Ready**.
2. Depois, 2 perguntas de **compras**:
   - *"Quem confere a nota com o pedido aqui, e quanto tempo isso toma?"*
   - *"Qual fornecedor mais atrasa e o que isso trava?"*

   Quem mostrar dor recebe a oferta do **Raio-X**.

**Prioridade:** Export é o **1º** (60% do tempo até o dia 45). Compras é o 2º (40%).

**Ponte futura:** cada pendência do `dossie-lacunas.csv` (madeira) pode virar uma mensagem de acompanhamento ao fornecedor pelo `comprador/`.

---

## 8. Plano de ação e pontos de corte

### Dias 1 a 15: validar
- Ir ao **Sindusmobil e à ACISBS**. Pedir a lista de associadas e indicações, oferecendo em troca um resumo anônimo das conversas.
- Mandar a mensagem A1 para a Caftor e para mais 4 fábricas de prioridade A, **uma por vez, à mão, no máximo 10 por dia**.
- Fazer **15 conversas** e registrar tudo na planilha do roteiro.
- Pergunta-chave: *"o importador europeu já pediu dados de origem da madeira?"*

### Metas e pontos de corte
| Quando | Meta | Se falhar |
|---|---|---|
| **Dia 30** | **2 Raio-X das Compras pagos** | Ler as objeções antes de mexer no preço |
| **Dia 45** | Export: **3 projetos pagos OU 2 clientes mensais** (venda só conta com contrato e ≥ R$ 3.000 recebidos) | Concentrar no Compras (plano B) com as mesmas fábricas |
| **Dia 60** | Compras: ≥ 1 cliente mensal (teto de 2) | — |
| **Mês 5** | Por fábrica no Funil Europa: ≥ 30 conversas, 8 cotações, 4 reuniões e 2 pedidos de amostra | Parar de vender o funil e migrar para o Compras |

---

## 9. O que falta para vender

### Para OFERECER (cerca de 1 hora)
- [ ] Trocar `[Seu nome]` nas mensagens e na proposta
- [ ] **Número de WhatsApp de vendas** separado (e outro de operação, para não perder tudo se um for bloqueado)
- [ ] Conferir "Sem Filtro Export" e "Sem Filtro Compras" no Instagram, no registro.br e no INPI
- [ ] Salvar o catálogo de demonstração e o painel do Compras no celular

### Para FECHAR (o mais urgente)
- [ ] **CNPJ para emitir nota fiscal.** Ver com um contador se o MEI serve ou se precisa de outro tipo de empresa [não confirmado]
- [ ] Conta para receber a entrada de 50%
- [ ] **1 hora com advogado:** garantia, limite de responsabilidade, LGPD e regras de e-mail para a Europa (Alemanha e Espanha)
- [ ] **Despachante parceiro** (com cláusula de não prospecção). Candidatos: Sutil (São Francisco do Sul) e Máxima (Itajaí)

### Para ENTREGAR
- [ ] Instalar o Node.js e rodar os dois sistemas no seu computador (READMEs em `motor/` e `comprador/`)
- [ ] Testar o Compras com **XMLs reais** (de um contador ou de uma empresa conhecida)
- [ ] Chave da API do Claude para a tradução por IA (opcional)
- [ ] Revisão do alemão e do espanhol por falante nativo
- [ ] Confirmar com um provedor oficial do WhatsApp (BSP) antes de qualquer envio automático

---

## 10. Riscos e cuidados

1. **Ninguém pagou ainda.** Todos os preços são hipótese. O sinal que vale é **dinheiro na conta**, não "achei interessante".
2. **WhatsApp:**
   - nada de prospecção fria;
   - **nunca** usar contatos tirados de anúncio de vaga (LGPD);
   - mensagens a fornecedor tratam **só de prazo de entrega**;
   - cobrança de dívida é proibida pela política da Meta.
3. **EUDR:** é **organização documental**, não certificação. Nunca prometer "conformidade". O prazo pode ser adiado de novo, então venda também pelo valor do catálogo e da cotação.
4. **Os sistemas nunca rodaram com dados reais.** Cuidado especial com notas com desconto na linha (o Compras ainda não considera o `vDesc`).
5. **A vantagem é temporária.** Um despachante ou consultoria local com IA pode copiar. A proteção é velocidade, relacionamento e os primeiros casos locais.
6. **Foco:** duas frentes só funcionam se o Compras andar **dentro** das visitas do Export.
7. **Capacidade solo:** no máximo ~4 clientes de funil + 1 projeto por mês no Export, e 2 mensais no Compras. Acima disso, contratar um operador júnior.

---

## 11. O futuro: Funcionário Digital

A ideia original era um sistema que fizesse **tudo o que a vaga pedia, automático**. O `comprador/` é o **motor** desse funcionário. O caminho:

| Versão | O que entra | Quando |
|---|---|---|
| v0.1 ✅ | Conferência + acompanhamento + painel (você opera) | Pronto |
| v0.2 | 📥 Leitura automática do e-mail (as notas chegam sozinhas) + 💬 **chat com o dono** ("quais fornecedores estão atrasados?") | Próxima a construir |
| v0.3 | 📲 Envio automático pela API oficial do WhatsApp + leitura das respostas | Com cliente pagando e com o BSP validado |
| v1.0 | 🔗 Integração com o sistema de gestão (Omie, Bling…) e emissão de NF | Com evidência de demanda |

Não dá para automatizar: as tarefas físicas (a "CNH A" da vaga).

---

## 12. Mapa dos arquivos

| Pasta | Conteúdo |
|---|---|
| `.claude/skills/missao/` | Orquestrador `/missao` (protocolo e modelos) |
| `.claude/agents/` | Agentes `especialista` e `critico` |
| `missoes/2026-11-28-advogado-do-diabo-ideias/` | Pesquisa de concorrentes e julgamento das 6 ideias |
| `missoes/2026-11-28-kit-europa-ready/` | Lista de fábricas, roteiro, proposta, dossiê e catálogo de demonstração |
| `missoes/2026-11-28-motor-v01/` | Plano e revisão do sistema do Export |
| `missoes/2026-11-29-dores-backoffice/` | Pesquisa de dores, segmentos e concorrência, e o produto Sem Filtro Compras |
| `missoes/2026-11-29-comprador-v01/` | Plano e revisão do sistema do Compras |
| `motor/` | **Sistema do Export** (README com o passo a passo) |
| `comprador/` | **Sistema do Compras** (README com o passo a passo) |

Cada pasta de missão tem um `ENTREGA.md` com o resumo final.

---

## 13. Explicação em 1 minuto (para qualquer pessoa)

> São Bento tem cerca de 200 fábricas de móveis, e muitas dependiam dos EUA. Com a tarifa americana, as vendas para lá caíram uns 40%. A saída é a Europa (Espanha, Alemanha…), mas a Europa passou a exigir a prova de origem da madeira, e as fábricas não têm quem fale a língua nem quem monte essa papelada.
>
> **Eu entrego o kit para vender na Europa:** catálogo em três idiomas, a documentação da madeira e a cotação de contêiner, por R$ 6 a 8 mil. Fiz um sistema com IA que monta tudo isso em minutos a partir de uma planilha.
>
> Na mesma visita ofereço um segundo serviço: **conferir se as notas fiscais batem com o que foi pedido e cobrar o fornecedor atrasado**, que é o trabalho de um assistente de compras, por bem menos do que contratar um.
>
> Ainda ninguém pagou. Por isso o plano é conversar com 15 donos de fábrica em duas semanas. Se até o dia 45 três pagarem, sigo em frente. Se não, mudo de rota. O risco máximo é gastar umas semanas e sair conhecendo 15 donos de fábrica.
