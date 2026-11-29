# 02 — Segmentos e cargos que sofrem as dores de back-office (ranking)

- **Autor:** pesquisador-segmentos (analista de mercado regional, Sul do Brasil)
- **Data:** 29/11/2026
- **Escopo:** quem mais sofre as dores de compras, notas fiscais, fornecedores, clientes/cobrança e financeiro, com foco em Planalto Norte de SC, Joinville e Sul. As dores em si (com evidência) são do `01-dores.md`. Concorrentes e preços são do `03-concorrencia.md`. Não repito o que já está em `missoes/2026-11-28-advogado-do-diabo-ideias/01` e `02`.
- **Como ler as marcações:** tudo que não tem link é [HIPÓTESE]. Os números de empresas vêm de fontes heterogêneas (sindicato, imprensa, diretório comercial), cada uma com a data e o critério indicados. **Não existe, nesta pesquisa, uma contagem oficial por CNAE e município.** O próximo passo barato é baixar os dados abertos de CNPJ da Receita Federal e filtrar por CNAE nos 6 municípios-alvo (ver Dúvidas abertas).

---

## Critérios

Cada segmento leva nota de 1 a 5 em **sete critérios**, todos com o mesmo peso. O total máximo é 35. Os cinco primeiros formam a **nota-base (/25)**. Os dois últimos entraram no ciclo de correção 1 (`90-revisao.md`, correção #3): **Concorrência local** (o motivo do descarte da Ideia 6 em 28/11, "Sienge domina SC") e **Quem decide/paga** (critério pedido no `00-plano.md`). A nota oficial é o **total /35**.

| Critério | 1 = | 5 = |
|---|---|---|
| **Dor** | Back-office é detalhe. A dor principal é outra (ex.: faturamento de convênio). | Compras + NF de entrada + conferência + follow-up consomem pelo menos uma pessoa e geram erro caro (pagar o que não chegou, parar produção ou obra) |
| **Frequência** | Algumas notas por semana | Dezenas de NF de entrada por dia, vários fornecedores por pedido |
| **Capacidade de pagar** | Margem apertada e ticket baixo. Dono faz tudo. | Margem permite pagar R$ 1–3 mil/mês por serviço [faixa HIPÓTESE, a validar no `04-produto.md`]. Já paga um assistente CLT. |
| **Facilidade de alcançar** | Sem entidade local, decisor distante (matriz fora, rede grande) | Associação ou sindicato local, feira na região, dono acessível, presença em São Bento do Sul (SBS) ou Joinville |
| **Aderência ao `comprador/`** | Exige outro documento ou fluxo (TISS, CT-e, PDV) | O módulo atual já cobre, sem módulo novo: leitura de NF-e (`src/nfe`), conferência pedido × NF-e (`src/conferencia`), lista de cobrança de **fornecedor** atrasado com mensagem pronta (`src/cobranca`), painel HTML (`src/painel`). O exemplo do `comprador/` é uma fábrica de móveis (`comprador/ARQUITETURA.md`). |
| **Concorrência local** | O líder já ocupa o nicho, com produto para PME desse segmento | Vazio: nenhum produto vertical para PME do segmento com compras, conferência e follow-up |
| **Quem decide/paga** | Comitê, conselho ou matriz fora da região; quem usa não é quem paga | Um dono acessível decide sozinho e paga do caixa, sem ciclo de aprovação |

Observação sobre aderência. A `cobranca` do `comprador/` é cobrança de **entrega de fornecedor** (follow-up), não cobrança de cliente inadimplente. Contas a receber seria um módulo novo, com o risco de política do WhatsApp já mapeado em `2026-11-28.../01-pesquisador-receita.md`.

**Âncora de custo (por que o comprador pagaria).** A média salarial de Assistente de Compras (CBO 4110-10) em São Bento do Sul é de **R$ 2.445/mês** para 43 h semanais, segundo o CAGED dos últimos 12 meses (Portal Salário: https://www.salario.com.br/profissao/assistente-de-compras-cbo-411010/sao-bento-do-sul-sc/). Com encargos, o custo total fica em **R$ 3.500–4.500/mês** (fator ~1,27 no Simples, com fonte no 03). *Nota do Diretor: o fator 1,7–2× usado na primeira versão foi substituído por esta âncora única.* Com o fim da escala 6x1, a hora fica mais cara (contexto da missão). O serviço precisa custar bem menos que isso, ou liberar meio assistente.

---

## Segmentos

### Tabela-resumo

| # | Segmento | Tarefas que mais pesam | Volume típico de NF de entrada / fornecedores | Quem decide / quem paga | Presença regional (com fonte) |
|---|---|---|---|---|---|
| 1 | Construtoras e incorporadoras pequenas e médias | Pedido por obra; **conferência no canteiro** (entregue × pedido × NF); follow-up de entrega; lançamento de NF; NFS-e de empreiteiros e medições | 100–600 NF/mês, 40–150 fornecedores ativos por obra [HIPÓTESE] | Dono ou engenheiro-sócio decide. Gerente adm./financeiro influencia. A empresa paga. | Sinduscon Joinville: **mais de 60 associadas**, **representa ~1.500 construtoras e incorporadoras** do Norte catarinense (dado de 2023) ([CBIC](https://cbic.org.br/sinduscon-joinville-reune-250-convidados-para-posse-da-nova-diretoria/)). Caso real local: vaga da construtora de SBS (contexto da missão). |
| 2 | Metalúrgicas, usinagem, caldeiraria, ferramentarias | Compra de aço e insumos; **remessa e retorno de industrialização** (tratamento térmico, zincagem, pintura) com controle de saldo em poder de terceiros; follow-up de prazo que para a produção; conferência de peso e quantidade × NF | 150–800 NF/mês, 50–200 fornecedores [HIPÓTESE] | Dono (PME familiar) ou gerente industrial. Paga a empresa. | Joinville tem ~77–78 mil empregados na indústria, 6º maior contingente industrial do país, com **metalurgia, plástico/borracha e máquinas** à frente ([NSC](https://www.nsctotal.com.br/?p=6943600), [NSC](https://www.nsctotal.com.br/?p=5341471)). Cluster de moldes em Joinville: ~300 empresas formais e informais (estudo de 2004, defasado) ([Redalyc](https://www.redalyc.org/pdf/470/47012302.pdf)). Em SBS há metalurgia de grande porte (ArcelorMittal Tuper anunciou mais de 100 vagas, segundo resumo de busca em sites de vagas, sem link aberto) [HIPÓTESE quanto ao tamanho da cadeia de fornecedores locais]. |
| 3 | Indústria de móveis (polo SBS, Rio Negrinho, Campo Alegre) | Compra de madeira, MDF, ferragens, tintas, embalagem; follow-up de insumo que trava a linha; conferência de recebimento; NF de exportação e documentos para o comprador externo | 100–500 NF/mês, 40–150 fornecedores [HIPÓTESE] | Dono ou família. Gerente adm. em empresas maiores. | ~**200 empresas de móveis** em SBS, que respondem por **36% da movimentação econômica** do município (Câmara de Vereadores, via [Canal Rural, ago/2026](https://www.canalrural.com.br/alem-do-agro/2026/08/06/200-fabricas-de-moveis-e-36-da-economia-local-a-cidade-do-interior-catarinense-colonizada-por-boemios-que-virou-a-capital-nacional-dos-moveis/)). Outra fonte fala em mais de 300 indústrias e ~9 mil empregos ([Diário do Litoral](https://www.diariodolitoral.com.br/cotidiano/cidade-responsavel-por-exportar-51-de-produtos-moveleiros-e-a-5-mais/)). O polo exportou **US$ 145,6 mi** no ano anterior, com 62% das vendas para os EUA, o que o deixou exposto ao tarifaço de 50% ([NSC](https://www.nsctotal.com.br/?p=7596009)). |
| 4 | Lojas de materiais de construção | NF de entrada de muitos fornecedores com muitos itens; cadastro e preço; conferência de carga; **contas a receber de construtor e cliente a prazo** | 200–1.000 NF/mês, 80–300 fornecedores [HIPÓTESE] | Dono. Paga a loja. | Brasil: **160.627 lojas** em 2025, das quais 69,5% têm até 4 funcionários (Anamaco, via [LinkedIn](https://br.linkedin.com/in/kelle-luz)). Recorte de SC não encontrado. |
| 5 | Distribuidoras e atacados regionais | Volume alto de NF de entrada; divergência de preço e quantidade; devoluções; crédito e cobrança de clientes varejistas | 500–3.000 NF/mês [HIPÓTESE] | Dono ou diretor financeiro. Costuma ter ERP robusto. | SC é o 3º maior polo atacadista distribuidor do país (ABAD, base 2020) ([NSC](https://www.nsctotal.com.br/?p=5461929)). 8 empresas de SC estão entre as 100 maiores do país, e 50 no ranking ([NSC](https://www.nsctotal.com.br/?p=2511060)). Econodata lista 1.117 empresas "atacado" ativas em SC em 2026, critério amplo ([Econodata](https://www.econodata.com.br/empresas/sc/busca-atacado)). |
| 6 | Indústria plástica e de embalagens | Compra de resina (preço volátil); follow-up; conferência de peso; remessa de moldes; NF de muitos clientes industriais | 100–500 NF/mês [HIPÓTESE] | Dono ou gerente industrial | SC é o **2º estado em empregos no plástico** (50.355 vínculos, sem data) ([Senado](https://legis.senado.leg.br/sdleg-getter/documento/download/a2d7fa8c-7ddb-4efd-a617-973de840bc4d)). D&B lista 296 fabricantes de produtos plásticos em Joinville (diretório comercial) ([D&B](https://www.dnb.com/business-directory/company-information.plastics_product_manufacturing.br.santa_catarina.joinville.html)). Há APL de transformados plásticos da região de Joinville ([gov.br](https://www.gov.br/empresas-e-negocios/pt-br/portais-desconhecidos/observatorioapl/biblioteca-apl/planos-de-desenvolvimento-dos-apls/pdp-transformados-plastico-da-regiao-de-joinville-sc0001.pdf)). |
| 7 | Escritórios de contabilidade (como **canal**) | Recebem XML, boletos e extratos desorganizados do cliente; lançamento; nova apuração CBS/IBS; pressão para vender BPO financeiro | Cada escritório atende dezenas a centenas de CNPJs [HIPÓTESE] | Sócio-contador | ~30% dos escritórios já oferecem BPO financeiro e 40% querem oferecer (Reperkut, 475 respostas, data não confirmada) ([Contábeis](https://www.contabeis.com.br/noticias/44739/terceirizacao-da-area-financeira-de-empresas-cresce-no-pais/)). Sescon Grande Florianópolis: 450 associadas (2022) ([Fenacon](https://fenacon.org.br/noticias/nova-gestao-do-sescon-gf-e-empossada-para-o-bienio-2022-2024/)). Número do Planalto Norte não encontrado. |
| 7b | Escritórios de contabilidade (como **cliente**) | Captura de XML e conferência para dezenas de clientes; recebem tudo atrasado no fechamento | idem | Sócio | idem. Já são atendidos por Qive, SIEG e Jettax (ver `2026-11-28.../02`). |
| 8 | Transportadoras | **CT-e** e faturamento de frete; compras de manutenção, pneus e diesel; cobrança de fretes a prazo | 100–500 documentos/mês [HIPÓTESE] | Dono | ~19.768 empresas de transporte em SC no início de 2022, 57,8% no Simples ([Mundo Logística/busca](https://mundologistica.com.br/noticias/transporte-rodoviario-de-cargas-em-sc-alteracoes-em-2025)). A Fetrancesc representa 13 sindicatos e mais de 20 mil empresas ([Alesc](https://portalelegis.alesc.sc.gov.br/documentos/573nM)). Vaga de faturista de transportadora em Joinville a R$ 3.620,97 ([BNE](https://www.bne.com.br/vagas-de-emprego-para-faturista-em-joinville-sc)). |
| 9 | Supermercados regionais | Volume altíssimo de NF de entrada; divergência de preço × pedido; bonificações; trocas | 1.000+ NF/mês por loja [HIPÓTESE] | Dono (rede pequena) ou diretoria (rede grande) | As redes grandes de SC (Koch, com ~99 lojas; Fort, com 40 em SC; Giassi) têm ERP e centro de distribuição ([NSC](https://www.nsctotal.com.br/?p=8003640), [busca ACATS](https://gironews.com/tag/acats/)). As vendas de super e hiper em SC subiram 7,4% em 2025. Rede abriu 190 vagas para nova loja em SBS ([NSC](https://www.nsctotal.com.br/?p=7789461)). |
| 10 | Agroindústria e cooperativas | Compra de insumos agrícolas; nota de produtor rural; balança × NF | Alto [HIPÓTESE] | Diretoria e conselho | SC: 45 cooperativas agropecuárias com 84,9 mil cooperados em 2025. O cooperativismo de SC faturou R$ 105,7 bi ([Mundo Coop](https://mundocoop.com.br/acontece-no-setor/com-faturamento-de-r-1057-bilhoes-cooperativas-impulsionam-a-economia-de-santa-catarina/)). Concentradas no Oeste, longe do Planalto Norte. |
| 11 | Oficinas mecânicas e autopeças | Compra de peça "para ontem" de vários distribuidores; NF de entrada; orçamento × OS; cobrança de cliente | 50–300 NF/mês [HIPÓTESE] | Dono | Varejo de autopeças em SC (CNAE 4530-7/03): ~13,3 mil admissões e desligamentos em 12 meses, salário médio R$ 2.613 (CAGED via [Portal Salário](https://www.salario.com.br/empresas/comercio-a-varejo-de-pecas-e-acessorios-novos-para-veiculos-automotores/sc-4530703/)). Número de empresas não encontrado. |
| 12 | Restaurantes e food service | Compras diárias de hortifruti (muitas vezes sem NF-e); controle de CMV; contas a pagar | 30–200 NF/mês [HIPÓTESE] | Dono | ~15 mil estabelecimentos em SC antes da pandemia ([NSC](https://www.nsctotal.com.br/?p=2587986)). 33% endividados (Abrasel, data não confirmada) ([NSC](https://www.nsctotal.com.br/?p=7308476)). |
| 13 | Clínicas e laboratórios | Faturamento de convênios (TISS) e glosas; compras de insumos é secundário | 20–150 NF/mês [HIPÓTESE] | Médico-sócio ou gestor | Não pesquisado em profundidade: a dor principal é outra (convênio). |

### Notas por segmento

**1. Construtoras e incorporadoras (pequenas e médias).**
A dor mais aguda é a **conferência no canteiro**. O material chega na obra, quem recebe é mestre ou almoxarife, e a NF chega por e-mail ao escritório. Juntar "o que chegou" com "o que foi pedido" e "o que foi faturado" é exatamente a vaga da construtora de SBS (emissão e lançamento de notas, acompanhamento de pedidos, conferência recebimento × pedido × documento fiscal). Fontes de mercado descrevem o mesmo: compradores lidam com cotações à mão, requisições por e-mail e WhatsApp e cobrança manual de resposta ([Sienge](https://sienge.com.br/blog/como-integrar-construcompras-e-sienge/), com viés de fornecedor). O recebimento é ponto de controle técnico: quantidade, estado físico e documentação fiscal × requisição ([Sienge](https://sienge.com.br/blog/fluxograma-do-processo-de-compras/)).
Particularidades que dão valor ao serviço [HIPÓTESE, validar com contador]: entrega em endereço de obra diferente do CNPJ; frete FOB; NFS-e de empreiteiros com retenções (INSS, ISS) quando há cessão de mão de obra; rateio de custo por obra; muitas entregas parciais.
Capacidade de pagar: boa quando há obra em andamento. Risco cíclico com juro alto [HIPÓTESE].
Quem já atende: Sienge (Softplan) domina o ERP de construtora médio e **já desceu para a construtora pequena** com o **Sienge GO (Gestor Obras)**, que tem módulos de Financeiro, Compras e Engenharia, conferência de entregas, alerta de preço acima do pago e um "funcionário digital" (material do fornecedor: [Sienge, funcionário digital do GO](https://sienge.com.br/blog/funcionario-digital-sienge-go/), [Sienge, ERP para pequenas construtoras](https://sienge.com.br/blog/erp-para-pequenas-construtoras/)). O Sienge Construcompras cobre do pedido à entrega ([Sienge](https://sienge.com.br/sienge-construcompras/)). "Construtora sem ERP" é, portanto, um nicho que o líder disputa ativamente, não um vazio. Parte das PME pequenas ainda usa planilha e Excel, como pede a própria vaga ("Excel") [HIPÓTESE de que a construtora da vaga não usa ERP].
Aderência real: precisa do módulo Obra (rateio por obra, entrega em endereço de obra) e da foto do mestre no canteiro, que o `comprador/` não tem hoje.

**2. Metalúrgicas, usinagem, caldeiraria, ferramentarias.**
Dor específica e cara: **remessa para industrialização e retorno**. A peça sai para tratamento ou pintura com NF de remessa e volta com NF de retorno mais NF de serviço. Controlar o saldo em poder de terceiros e cobrar o retorno no prazo é follow-up puro [HIPÓTESE operacional comum no setor, confirmar em entrevista]. O aço tem preço volátil, e a conferência de peso × NF importa. Atraso de fornecedor para a máquina.
Joinville é o centro: metalurgia é o segmento industrial com mais trabalhadores ([NSC](https://www.nsctotal.com.br/?p=5341471)). Feira-âncora: **Intermach** (bienal; 2025 teve ~249 expositores e ~22 mil visitantes estimados; a próxima é de 13 a 16/07/2027) ([Luminik](https://www.luminik.io/events/intermach-joinville/), [TradeFairDates](https://www.tradefairdates.com/Intermach-M3540/Joinville.html)).
Capacidade de pagar: alta nas que atendem automotivo e máquinas. Muitas são PME de 10 a 80 funcionários [HIPÓTESE].

**3. Indústria de móveis (polo de SBS).**
Vantagem decisiva: **o fundador mora no polo.** São ~200 fábricas no município, com 36% da economia local ([Canal Rural](https://www.canalrural.com.br/alem-do-agro/2026/08/06/200-fabricas-de-moveis-e-36-da-economia-local-a-cidade-do-interior-catarinense-colonizada-por-boemios-que-virou-a-capital-nacional-dos-moveis/)). Dores: insumos de muitos fornecedores pequenos; atraso de ferragem ou embalagem que trava a expedição; documentação de exportação.
Ponto de atenção: **capacidade de pagar pressionada.** Com 62% da exportação para os EUA e tarifa de 50% ([NSC](https://www.nsctotal.com.br/?p=7596009)), parte das fábricas está cortando custo [HIPÓTESE sobre a situação atual do tarifaço em nov/2026, não verificada]. Isso pode ajudar ("reduzir custo administrativo") ou atrapalhar ("sem verba"). Há sinergia com o Pacote Europa-Ready (`motor/`), já que exportadora que perde os EUA busca a Europa [HIPÓTESE].
Indústrias da região buscam Indicação Geográfica até o fim de 2026, com apoio do Sebrae ([Gazeta do Povo](https://www.gazetadopovo.com.br/santa-catarina/por-que-moveis-de-madeira-macica-de-santa-catarina-buscam-certificacao/)). O Sebrae, portanto, já tem grupo organizado com essas fábricas.

**4. Lojas de materiais de construção.**
Têm alto volume de NF de entrada e muitos itens por nota. O dono faz compra e financeiro. 69,5% das lojas do país têm até 4 funcionários (Anamaco, via [LinkedIn](https://br.linkedin.com/in/kelle-luz)), ou seja, ninguém dedicado ao back-office.
Também sofrem com **contas a receber**: vendem a prazo para pequenos construtores, num contexto de inadimplência de empresas em recorde (ver `2026-11-28.../01`). São fornecedoras do segmento 1, o que abre indicação cruzada.
Aderência média: o gargalo é cadastro, preço e conferência de carga, que o `comprador/` cobre em parte. Muitas já têm ERP de varejo [HIPÓTESE].

**5. Distribuidoras e atacados.**
A dor tem o maior volume, mas costumam ter ERP robusto (TOTVS, Sankhya etc.) e equipe fiscal própria [HIPÓTESE]. O serviço feito-para-você concorre com o time interno, e a integração com ERP é obrigatória. As grandes ficam em Jaraguá do Sul, Joinville e Blumenau [HIPÓTESE baseada no ranking ABAD]. Bom segmento para a v0.3+, não para o primeiro cliente.

**6. Indústria plástica e de embalagens.**
O perfil de dor se parece com o da metalúrgica (resina volátil, remessa de molde, cliente industrial que exige prazo). É forte em Joinville, fraca em SBS [HIPÓTESE]. O modelo de produto é o mesmo do segmento 2, então dá para anunciar junto como "indústria de transformação".

**7. Escritórios de contabilidade.**
- **Como canal (melhor uso):** o contador vê a bagunça de XML e boletos de todos os clientes, sofre com a reforma tributária (novos campos CBS/IBS na NF-e; o detalhe é do `01-dores.md`) e quer vender BPO sem montar equipe. 40% dos escritórios querem ter BPO financeiro ([Contábeis](https://www.contabeis.com.br/noticias/44739/terceirizacao-da-area-financeira-de-empresas-cresce-no-pais/)), e parceria com BPO especializado é caminho sugerido para escritórios pequenos ([Keevo](https://keevo.com.br/?p=21759)). Modelo possível: o contador indica e o fundador opera, com comissão ou white-label [HIPÓTESE comercial].
- **Como cliente direto:** fraco. Já é bem atendido por captura de XML (Qive, SIEG, Jettax: ver `2026-11-28.../02`) e tem baixa disposição a pagar por mais uma ferramenta [HIPÓTESE].

**8. Transportadoras.** A dor é real (faturamento de CT-e, cobrança de frete, manutenção de frota), mas o documento central é **CT-e/MDF-e**, não NF-e × pedido de compra. A aderência ao `comprador/` é baixa. Módulo futuro.

**9. Supermercados regionais.** Têm o maior volume de NF de entrada, mas as redes relevantes de SC já têm ERP e centro de distribuição, e o supermercado de bairro tem margem apertada e ERP de varejo com entrada de XML [HIPÓTESE]. Alcance difícil.

**10. Agroindústria e cooperativas.** Estão longe geograficamente (Oeste), com decisão em diretoria e conselho e ERP corporativo. Fora do foco.

**11. Oficinas e autopeças.** A dor é compra urgente e orçamento × OS, com ticket baixo. Já há softwares verticais de oficina [HIPÓTESE]. Fora do foco.

**12. Restaurantes.** Muita compra sem NF-e (feira, hortifruti). A dor principal é CMV e estoque, não conferência fiscal. Pagam pouco. Fora do foco.

**13. Clínicas e laboratórios.** A dor de back-office é faturamento de convênio (TISS, glosa), outro produto. Fora do foco.

---

## Cargos e decisores

### Quem sofre (o usuário da dor)

| Cargo | Tarefas que o produto alivia | Onde aparece | Evidência |
|---|---|---|---|
| **Assistente de compras** | Cotação, pedido, follow-up de entrega, lançamento de NF, conferência pedido × NF × recebimento | Construtora, metalúrgica, móveis, plástico | Vaga da construtora de SBS (contexto). Vaga de assistente de compras em SP com "follow up com fornecedores; conferir notas fiscais emitidas" ([Vagas.com](https://www.vagas.com.br/vagas/v2816312/assistente-de-compras)). Vagas abertas em Joinville e Jaraguá do Sul ([BNE](https://www.bne.com.br/vaga-de-emprego-na-area-administrativo-em-joinville-sc/assistente-de-compras/6046158), [BNE](https://www.bne.com.br/jobs/employer-joinville/vaga-de-emprego-na-area-administrativo-em-jaragua-do-sul-sc/assistente-de-compras/6088291)). Salário médio em SBS de R$ 2.445 ([Portal Salário](https://www.salario.com.br/profissao/assistente-de-compras-cbo-411010/sao-bento-do-sul-sc/)). |
| **Almoxarife / recebedor de obra** | Conferir o que chegou × pedido, apontar divergência, fotografar o canhoto | Construtora (canteiro), indústria | [HIPÓTESE]: não busquei vagas específicas |
| **Faturista / assistente de faturamento** | Emitir NF de saída, lançar NF, conferir lançamentos | Indústria, transportadora | Vaga em Joinville: "faturamento de danfe e serviço, lançamento de notas fiscais, conferência de lançamentos" (indústria) e faturista de transportadora a R$ 3.620,97 ([BNE](https://www.bne.com.br/vagas-de-emprego-para-faturista-em-joinville-sc)) |
| **Auxiliar / assistente fiscal** | Emissão e controle de NF de remessa, venda e devolução; adequação a CBS/IBS | Indústria, distribuidora | Vaga de assistente fiscal em Joinville: "emissão e controle de notas fiscais, de remessas, vendas, devoluções" ([BNE](https://www.bne.com.br/jobs/employer-joinville/vaga-de-emprego-na-area-contabilidade-em-joinville-sc/assistente-fiscal/6055141)) |
| **Auxiliar financeiro** | Contas a pagar casadas com NF conferida; contas a receber e cobrança | Todos | [HIPÓTESE] |

### Quem compra (o pagador)

| Porte | Comprador da solução | Gatilho de compra | Como abordar |
|---|---|---|---|
| Até ~20 funcionários | **Dono**, que hoje faz compras e financeiro | "Perdi dinheiro pagando nota de coisa que não chegou" ou "não acho ninguém para contratar" | Direto: indicação, ACISBS, WhatsApp, visita |
| 20 a 100 funcionários | **Dono + gerente administrativo/financeiro** (o gerente usa, o dono assina) | Assistente pediu demissão; vaga aberta há semanas; fechamento atrasado | Responder à vaga aberta com "faço a função como serviço" [HIPÓTESE de tática] |
| Qualquer porte, via canal | **Contador** recomenda; a empresa paga | Reforma tributária; cliente desorganizado | Parceria com escritório: comissão ou white-label |

**Sinal de compra mais forte e rastreável:** vaga aberta de assistente de compras, faturista ou auxiliar fiscal em PME da região. É uma lista de leads pública e diária (BNE, Indeed, Vagas.com, Jooble). A própria vaga da construtora de SBS é o protótipo [HIPÓTESE de que a conversão seja viável: precisa ser testada].

---

## Ranking e Top 3

Ranking refeito no ciclo de correção 1 (`90-revisao.md`, correções #1, #2 e #3). Mudanças em relação à versão anterior:
- **Construtora, Aderência de 5 para 4:** precisa do módulo Obra e da foto do canteiro (v0.2).
- **Móveis, Aderência de 4 para 5:** o exemplo do `comprador/` é uma fábrica de móveis, e a rotina de fábrica roda sem módulo novo.
- **Construtora, Alcance de 4 para 3:** o Sinduscon Joinville cobre só Araquari, Balneário Barra do Sul, Garuva, Itapoá, Joinville e São Francisco do Sul ([CBIC](https://cbic.org.br/sinduscon-joinville-elege-nova-diretoria/)). Não há entidade de construção confirmada no Planalto Norte nem contagem de construtoras em SBS, Mafra ou Rio Negrinho.
- **Duas colunas novas:** Concorrência local e Quem decide/paga.

| # | Segmento | Dor | Freq. | Pagar | Alcance | Aderência | Base /25 | Concorrência local | Decide/paga | **Total /35** |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | **Indústria de móveis (polo SBS)** | 4 | 5 | 3 | 5 | 5 | 22 | 3 | 4 | **29** |
| 2 | **Metalúrgicas, usinagem e caldeiraria** | 4 | 5 | 4 | 4 | 4 | 21 | 3 | 4 | **28** |
| 3 | **Construtoras e incorporadoras PME** | 5 | 5 | 4 | 3 | 4 | 21 | 2 | 4 | **27** |
| 4 | Indústria plástica e embalagens | 4 | 5 | 4 | 3 | 4 | 20 | 3 | 4 | 27 |
| 5 | Lojas de materiais de construção | 4 | 5 | 3 | 4 | 4 | 20 | 2 | 5 | 27 |
| — | Escritórios de contabilidade (canal) | 4 | 5 | 3 | 5 | 4 | 21 | 3 | 3 | 27 (canal, fora da disputa) |
| 6 | Distribuidoras e atacados | 5 | 5 | 4 | 3 | 3 | 20 | 2 | 3 | 25 |
| 7 | Transportadoras | 4 | 5 | 3 | 3 | 2 | 17 | 2 | 4 | 23 |
| — | Contabilidade como cliente direto | 3 | 5 | 2 | 5 | 3 | 18 | 1 | 4 | 23 |
| 8 | Oficinas e autopeças | 3 | 4 | 2 | 3 | 3 | 15 | 2 | 5 | 22 |
| 9 | Restaurantes e food service | 3 | 5 | 2 | 3 | 2 | 15 | 2 | 5 | 22 |
| 10 | Supermercados regionais | 5 | 5 | 3 | 2 | 2 | 17 | 1 | 2 | 20 |
| 11 | Clínicas e laboratórios | 2 | 4 | 3 | 3 | 1 | 13 | 2 | 3 | 18 |
| 12 | Agroindústria e cooperativas | 3 | 4 | 4 | 1 | 2 | 14 | 2 | 1 | 17 |

**Desempate.** No total /35, a primeira regra é a maior Dor, porque reflete a prova de demanda. A segunda é o maior Alcance. Pela primeira regra, a construtora (Dor 5) fica à frente de plástico e materiais de construção (Dor 4), todos com 27. Na nota-base /25, construtora e metalúrgica empatam em 21. A construtora fica à frente pela Dor (5 × 4), e a ordem bate com a esperada pelo crítico (1º Móveis 22, 2º Construtora 21, 3º Metalúrgica 21). Quando entra a Concorrência local, a construtora cai para 3º no total /35 por causa do Sienge GO.

**Evidência por nota nas duas colunas novas** (o que não tem link é [HIPÓTESE]):

| Segmento | Concorrência local | Decide/paga |
|---|---|---|
| Móveis | **3.** ERPs genéricos e capturadores de XML (Qive, SIEG: `2026-11-28.../02`). Não achei produto vertical de compras e follow-up para fábrica de móveis PME, mas não fiz busca dedicada [HIPÓTESE]. | **4.** Dono ou família, local. Desconto de 1 porque decisões familiares envolvem mais de um sócio [HIPÓTESE]. |
| Metalúrgica | **3.** Mesmo quadro de ERP genérico. Remessa e retorno de industrialização costuma ficar no ERP ou na planilha [HIPÓTESE]. | **4.** Dono ou gerente industrial. |
| Construtora | **2.** O Sienge GO mira a construtora pequena com Compras e conferência de entrega. Construcompras e DGenny estão na cotação (`03-concorrencia.md`). | **4.** Dono ou engenheiro-sócio. |
| Plástico | **3.** Igual à metalúrgica [HIPÓTESE]. | **4.** |
| Materiais de construção | **2.** ERPs de varejo de material de construção com entrada de XML [HIPÓTESE]. | **5.** Dono único, em 69,5% das lojas com até 4 funcionários. |
| Contabilidade (canal) | **3.** Já tem Qive, SIEG e Jettax para XML, mas não BPO operado por terceiro na região [HIPÓTESE]. | **3.** O contador recomenda e a empresa paga: dois decisores. |
| Distribuidoras | **2.** ERP robusto e time interno [HIPÓTESE]. | **3.** Diretoria. |
| Transportadoras | **2.** TMS com CT-e [HIPÓTESE]. | **4.** |
| Contabilidade como cliente direto | **1.** Qive, SIEG e Jettax já ocupam o nicho (`2026-11-28.../02`). | **4.** |
| Oficinas | **2.** Softwares verticais de oficina [HIPÓTESE]. | **5.** |
| Restaurantes | **2.** Sistemas de PDV e gestão de food service [HIPÓTESE]. | **5.** |
| Supermercados | **1.** As redes têm ERP e centro de distribuição. | **2.** Diretoria. |
| Clínicas | **2.** Sistemas de gestão de clínica e TISS [HIPÓTESE]. | **3.** |
| Agro e cooperativas | **2.** ERP corporativo [HIPÓTESE]. | **1.** Diretoria e conselho. |

As notas são julgamento do analista sobre as evidências acima. Elas não substituem entrevistas.

### Top 3 justificado

1. **Indústria de móveis do polo de SBS: 29/35 (base 22).** É o segmento de **alcance máximo**: são ~200 fábricas na cidade do fundador, com rede de confiança local e grupos já organizados pelo Sebrae (IG). A **aderência é a maior**: o exemplo do `comprador/` já é uma fábrica de móveis, e a rotina de fábrica (insumo, pedido, NF-e, recebimento, follow-up) roda sem módulo novo. As visitas são as mesmas do Europa-Ready (`motor/`), então o custo de venda marginal fica perto de zero [HIPÓTESE]. O ponto fraco é a capacidade de pagar, pressionada pelo tarifaço dos EUA (62% das vendas). O argumento de venda deve ser "cortar custo administrativo", não "investir".
2. **Metalúrgicas, usinagem e caldeiraria: 28/35 (base 21).** É o maior contingente industrial de Joinville, com follow-up crítico (atraso de fornecedor para a máquina) e a dor de remessa e retorno de industrialização [HIPÓTESE a validar]. A concorrência é menos direta que na construção, e a capacidade de pagar é melhor que a do móvel [HIPÓTESE]. **Ressalva de alcance:** o mercado fica em Joinville (longe de SBS), a feira-âncora só acontece em jul/2027 e o sindicato patronal não foi identificado com certeza. Ficou em 2º na nota, mas o momento de entrar é decisão do `04-produto.md`. O crítico sugere depois do dia 45.
3. **Construtoras e incorporadoras PME: 27/35 (base 21).** Tem a **maior Dor** e é o único segmento com evidência local direta: a vaga da construtora de SBS descreve, tarefa por tarefa, o que o `comprador/` faz. Mas caiu do 1º para o 3º lugar por três motivos: (a) **concorrência**, porque o Sienge GO disputa justamente a construtora pequena, com Compras e conferência de entrega; (b) **alcance**, porque não há entidade de construção no Planalto Norte; (c) **aderência**, porque precisa do módulo Obra e da foto do canteiro. É candidato a teste tático barato (resposta a vagas abertas), não a 1º segmento de ataque. A decisão de go-to-market é do `04`.

**Leitura para o estrategista (sem invadir o escopo dele).** Os três primeiros têm o **mesmo fluxo central**: compra de material com pedido, NF-e de entrada, recebimento físico e follow-up de fornecedor. Um núcleo único ("pedido × NF × recebimento + follow-up") serve aos três. Só mudam os módulos e o vocabulário: "insumo e exportação" em móveis (sem módulo novo); "remessa e retorno" em metalúrgica; "obra" em construtora (módulo v0.2). **Contabilidade não entra como cliente, entra como canal** em todos os três.

---

## Canais por segmento

| Segmento | Canais concretos | Observação |
|---|---|---|
| Construtoras | Sinduscon Joinville (60+ associadas; rodadas de negócio; feira de emprego da construção) ([CBIC](https://cbic.org.br/sinduscon-joinville-realiza-rodada-de-negocios-no-dia-22-de-novembro/), [CBIC](https://cbic.org.br/sinduscon-joinville-realiza-1a-feira-de-emprego-da-construcao-civil/)); ACISBS; lojas de material de construção (indicação cruzada); contadores; **vagas abertas de assistente de compras e almoxarife** | Não confirmei se há Sinduscon próprio no Planalto Norte [HIPÓTESE: verificar]. O Sinduscon Joinville cobre Araquari, Barra do Sul, Garuva, Itapoá, Joinville e São Francisco do Sul ([CBIC](https://cbic.org.br/sinduscon-joinville-elege-nova-diretoria/)). |
| Metalúrgicas e usinagem | Intermach (13–16/07/2027, Joinville); sindicato patronal metalúrgico da região (SIMMMEB e similares; catálogo de benefícios 2025 em [FIESC](https://simmmeb.fiesc.com.br/wp-content/uploads/sites/69/2025/09/Catlogo_de_benefcios_2025.pdf)); ACIJ (~1.700 associados e 21–23 núcleos setoriais, datas incertas) ([NSC](https://www.nsctotal.com.br/?p=2511453)); FIESC regional; LinkedIn de gerentes industriais | O nome exato do sindicato patronal metalúrgico de Joinville e de SBS não foi confirmado: a sigla varia nas fontes. |
| Indústria de móveis | Sindicato patronal moveleiro de SBS (citado como SINDUSMOBIL em artigo acadêmico, 70 empresas em 2009) ([Dialnet](https://dialnet.unirioja.es/descarga/articulo/4813300.pdf)); projeto de IG com Sebrae ([Gazeta do Povo](https://www.gazetadopovo.com.br/santa-catarina/por-que-moveis-de-madeira-macica-de-santa-catarina-buscam-certificacao/)); ACISBS; feira de móveis de Rio Negrinho ([NSC](https://www.nsctotal.com.br/?p=2411047)); visita presencial | Canal mais barato: presencial e indicação. SC tem ~800 núcleos setoriais em 149 associações empresariais ([NSC](https://www.nsctotal.com.br/?p=6639816)). Vale perguntar à ACISBS quais núcleos existem. |
| Contabilidade (canal) | CRC-SC, Sescon (regional), eventos de reforma tributária; marketplace de parceiros (o Conta Azul lista 1.005 parceiros com BPO financeiro) ([Conta Azul](https://contaazul.com/encontre-contador/servicos/bpo-financeiro/)) | Oferta: "você indica, eu opero, você fica com X%" [HIPÓTESE comercial] |
| Plástico e embalagens | APL de plásticos de Joinville; Simpesc; Intermach | Agrupar com metalúrgica no anúncio "indústria" |
| Materiais de construção | Febramat e redes associativas de lojas (35 redes, 1.600+ lojas no país) ([Câmara](https://www2.camara.leg.br/atividade-legislativa/comissoes/comissoes-permanentes/cdc/apresentacoes-em-eventos/apresentacoes-de-convidados-em-eventos-de-2024/comercializacao-de-materiais-de-construcao/apresentacao-febramat/view)); visita; representantes comerciais | Não encontrei associação estadual do varejo de material de construção em SC |
| Distribuidoras | ABAD e ranking ABAD/NielsenIQ | Para depois |
| Transportadoras | Fetrancesc e sindicatos regionais | Para depois (módulo CT-e) |
| Supermercados | ACATS | Para depois |

---

## Dúvidas abertas

1. **Contagem oficial por CNAE e município** (construção 41xx/43xx, móveis 31xx, metal 24xx/25xx, plástico 22xx) em SBS, Rio Negrinho, Campo Alegre, Mafra, Jaraguá do Sul e Joinville. A busca não trouxe esses números. Saída: dados abertos de CNPJ da Receita ou IBGE Cidades/CEMPRE. Isso fica com quem tiver ferramenta de dados (estrategista ou Diretor).
2. A situação do tarifaço dos EUA sobre móveis em nov/2026 não foi verificada. Ela muda a nota "pagar" do segmento 3.
3. Não confirmei se existe Sinduscon no Planalto Norte nem o nome atual dos sindicatos patronais metalúrgico e moveleiro de SBS.
4. As faixas de volume de NF e fornecedores por segmento são todas [HIPÓTESE]. Validar em 5 entrevistas (2 construtoras, 2 metalúrgicas, 1 fábrica de móveis).
5. O modelo de parceria com contador (comissão × white-label) é decisão do `04-produto.md`.
6. Os detalhes fiscais da reforma (campos CBS/IBS) e as retenções em NFS-e de construção ficam com o `01-dores.md` e precisam de validação com contador.

---

## Fontes

- Portal Salário (CAGED), Assistente de Compras em SBS: https://www.salario.com.br/profissao/assistente-de-compras-cbo-411010/sao-bento-do-sul-sc/
- Canal Rural, ~200 fábricas de móveis e 36% da economia de SBS (ago/2026): https://www.canalrural.com.br/alem-do-agro/2026/08/06/200-fabricas-de-moveis-e-36-da-economia-local-a-cidade-do-interior-catarinense-colonizada-por-boemios-que-virou-a-capital-nacional-dos-moveis/
- Diário do Litoral, polo moveleiro de SBS: https://www.diariodolitoral.com.br/cotidiano/cidade-responsavel-por-exportar-51-de-produtos-moveleiros-e-a-5-mais/
- NSC, polo moveleiro e tarifaço (62% para os EUA): https://www.nsctotal.com.br/?p=7596009
- Gazeta do Povo, Indicação Geográfica dos móveis: https://www.gazetadopovo.com.br/santa-catarina/por-que-moveis-de-madeira-macica-de-santa-catarina-buscam-certificacao/
- Dialnet, cluster moveleiro de SBS e SINDUSMOBIL: https://dialnet.unirioja.es/descarga/articulo/4813300.pdf
- NSC, feira de móveis de Rio Negrinho: https://www.nsctotal.com.br/?p=2411047
- NSC, nova loja de supermercado em SBS: https://www.nsctotal.com.br/?p=7789461
- CBIC / Sinduscon Joinville: https://cbic.org.br/sinduscon-joinville-reune-250-convidados-para-posse-da-nova-diretoria/ · https://cbic.org.br/sinduscon-joinville-elege-nova-diretoria/ · https://cbic.org.br/sinduscon-joinville-realiza-rodada-de-negocios-no-dia-22-de-novembro/ · https://cbic.org.br/sinduscon-joinville-realiza-1a-feira-de-emprego-da-construcao-civil/
- Sienge GO para construtora pequena (material do fornecedor): https://sienge.com.br/blog/funcionario-digital-sienge-go/ · https://sienge.com.br/blog/erp-para-pequenas-construtoras/ · https://sienge.com.br/sienge-construcompras/
- Sienge, dores do comprador de obra (viés de fornecedor): https://sienge.com.br/blog/como-integrar-construcompras-e-sienge/ · https://sienge.com.br/blog/fluxograma-do-processo-de-compras/
- NSC, indústria de Joinville (6º do país em trabalhadores; setores líderes): https://www.nsctotal.com.br/?p=6943600 · https://www.nsctotal.com.br/?p=5341471
- Joinville Cidade em Dados 2025: https://www.joinville.sc.gov.br/wp-content/uploads/2025/12/Joinville-Cidade-em-Dados-2025-–-Desenvolvimento-Economico.pdf
- Redalyc, cluster de moldes de Joinville (2004): https://www.redalyc.org/pdf/470/47012302.pdf
- Intermach: https://www.luminik.io/events/intermach-joinville/ · https://www.tradefairdates.com/Intermach-M3540/Joinville.html
- SIMMMEB / FIESC, catálogo 2025: https://simmmeb.fiesc.com.br/wp-content/uploads/sites/69/2025/09/Catlogo_de_benefcios_2025.pdf
- Senado, plástico em SC (2º em empregos): https://legis.senado.leg.br/sdleg-getter/documento/download/a2d7fa8c-7ddb-4efd-a617-973de840bc4d
- APL de transformados plásticos de Joinville: https://www.gov.br/empresas-e-negocios/pt-br/portais-desconhecidos/observatorioapl/biblioteca-apl/planos-de-desenvolvimento-dos-apls/pdp-transformados-plastico-da-regiao-de-joinville-sc0001.pdf
- D&B, fabricantes de plástico em Joinville (diretório): https://www.dnb.com/business-directory/company-information.plastics_product_manufacturing.br.santa_catarina.joinville.html
- Anamaco, cenário do varejo de material de construção 2025 (via LinkedIn): https://br.linkedin.com/in/kelle-luz
- Febramat (Câmara dos Deputados): https://www2.camara.leg.br/atividade-legislativa/comissoes/comissoes-permanentes/cdc/apresentacoes-em-eventos/apresentacoes-de-convidados-em-eventos-de-2024/comercializacao-de-materiais-de-construcao/apresentacao-febramat/view
- ABAD em SC: https://www.nsctotal.com.br/?p=5461929 · https://www.nsctotal.com.br/?p=2511060 · https://www.econodata.com.br/empresas/sc/busca-atacado
- Transporte em SC: https://mundologistica.com.br/noticias/transporte-rodoviario-de-cargas-em-sc-alteracoes-em-2025 · https://portalelegis.alesc.sc.gov.br/documentos/573nM
- Supermercados de SC: https://www.nsctotal.com.br/?p=8003640 · https://gironews.com/tag/acats/
- Cooperativas de SC (OCESC 2025): https://mundocoop.com.br/acontece-no-setor/com-faturamento-de-r-1057-bilhoes-cooperativas-impulsionam-a-economia-de-santa-catarina/
- Autopeças em SC (CAGED): https://www.salario.com.br/empresas/comercio-a-varejo-de-pecas-e-acessorios-novos-para-veiculos-automotores/sc-4530703/
- Restaurantes em SC: https://www.nsctotal.com.br/?p=2587986 · https://www.nsctotal.com.br/?p=7308476
- BPO financeiro em escritórios contábeis: https://www.contabeis.com.br/noticias/44739/terceirizacao-da-area-financeira-de-empresas-cresce-no-pais/ · https://keevo.com.br/?p=21759 · https://contaazul.com/encontre-contador/servicos/bpo-financeiro/
- Sescon Grande Florianópolis: https://fenacon.org.br/noticias/nova-gestao-do-sescon-gf-e-empossada-para-o-bienio-2022-2024/
- Núcleos setoriais em SC: https://www.nsctotal.com.br/?p=6639816
- ACIJ: https://www.nsctotal.com.br/?p=2511453
- Vagas (cargos): https://www.vagas.com.br/vagas/v2816312/assistente-de-compras · https://www.bne.com.br/vaga-de-emprego-na-area-administrativo-em-joinville-sc/assistente-de-compras/6046158 · https://www.bne.com.br/jobs/employer-joinville/vaga-de-emprego-na-area-administrativo-em-jaragua-do-sul-sc/assistente-de-compras/6088291 · https://www.bne.com.br/vagas-de-emprego-para-faturista-em-joinville-sc · https://www.bne.com.br/jobs/employer-joinville/vaga-de-emprego-na-area-contabilidade-em-joinville-sc/assistente-fiscal/6055141
- Pesquisa anterior reaproveitada (sem repetir): `missoes/2026-11-28-advogado-do-diabo-ideias/01-pesquisador-receita.md` e `02-pesquisador-operacao.md`
