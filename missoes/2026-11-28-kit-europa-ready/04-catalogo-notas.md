# 04 · Catálogo demo: notas para o fundador

Arquivo: `demo/catalogo-demo.html`. É um HTML único que abre offline no celular, no tablet ou no notebook.
Seletor EN/DE/ES no topo, tema claro/escuro automático. A fonte vem do Google Fonts e, sem internet, cai para fonte do sistema.
Link direto em um idioma: `catalogo-demo.html#lang=de`. Screenshot de conferência em 390 px: `demo/screenshot-390.png`.

Verificação feita: Playwright/Chromium em 390 px e 1200 px, nos 3 idiomas, tema claro e escuro. Sem erros de JS, sem scroll horizontal
(scrollWidth = 390) e 6 cards e 6 linhas de contêiner renderizados. O botão de idioma foi testado com clique.

## Linha fictícia escolhida

**"Linha Serra", da "Fábrica Exemplo" (São Bento do Sul, SC):** 6 peças de **pinus maciço de reflorestamento** (*Pinus taeda* / *P. elliottii*),
seco em estufa a 8–12% de umidade.

| Código | Produto | Medidas L×P×A (cm) | Embalagem | Acabamento | HS sugerido [confirmar com despachante] |
|---|---|---|---|---|---|
| SR-T180 | Mesa de jantar 180 (6 lugares) | 180×90×76 | Desmontada (KD), 1 caixa | Verniz à base d'água, fosco | 9403.60 |
| SR-C10 | Cadeira de jantar | 45×52×92 | KD, 2 por caixa | Verniz à base d'água | 9401.69 |
| SR-S160 | Aparador 160 (2 portas, 3 gavetas) | 160×45×82 | Montado | Verniz à base d'água | 9403.60 |
| SR-B160 | Cama casal 160×200 (padrão europeu) | 170×212×100 | KD, 2 caixas | Óleo-cera | 9403.50 |
| SR-N50 | Criado-mudo | 50×40×55 | Montado | Óleo-cera | 9403.50 |
| SR-BN140 | Banco 140 | 140×35×45 | KD, 1 caixa | Óleo-cera | 9401.69 |

**Por que pinus e não madeira tropical:**
1. É a matéria-prima típica do polo (móvel de pinus maciço para exportação). O dono da fábrica se reconhece na demo na hora. [HIPÓTESE: confirmar nas conversas qual madeira cada fábrica usa]
2. Na EUDR, floresta plantada costuma ter a prova de "livre de desmatamento" mais simples: talhões com coordenadas conhecidas, plantio anterior a 31/12/2020 e dono identificado.
   Isso **não dispensa** a geolocalização nem a diligência. Só torna o dossiê mais fácil de montar. [HIPÓTESE: validar com o especialista EUDR (arquivo 03)]
3. Madeira tropical traz risco maior (Amazônia e Mata Atlântica, mais escrutínio) e faria a demo prometer o que a maioria das fábricas do polo não tem.

**Números da demo marcados como [HIPÓTESE] (estimativas plausíveis, não dados de fábrica):** pesos líquido/bruto, medidas das caixas, MOQ por item
(15 a 60 peças), lead time de 60–75 dias e amostra em 30 dias, portos de destino citados como exemplo.
Também são [HIPÓTESE] os códigos HS (9401.69 = assento com armação de madeira, sem estofamento; 9403.50 = móvel de madeira para quarto; 9403.60 = outros móveis de madeira)
e o enquadramento desses códigos no Anexo I da EUDR. Os dois vão para o despachante e para o especialista EUDR (pendência P5).
Certificação aparece só como **campo** ("FSC® / PEFC: a informar pela fábrica"). Preço FOB não aparece: "sob consulta".

## Conta de contêiner

Base: 40' HC com **~68 m³ úteis** (premissa da missão). Fórmula: **unidades = piso(68 ÷ m³ por caixa) × peças por caixa**.
O CBM é calculado pela caixa de exportação (C × L × A em cm ÷ 1.000.000), não pelo móvel.

| Código | Caixa(s) (cm) | m³/caixa | Conta | Unid./40'HC | m³ usados | Peso bruto total |
|---|---|---|---|---|---|---|
| SR-T180 | 186×96×14 | 0,250 | 68 ÷ 0,250 = 272,0 → 272 | **272** | 67,996 (o HTML arredonda para 68,00) | 272 × 44 = 11.968 kg |
| SR-C10 | 98×50×52 (2 cadeiras) | 0,255 (0,127/cadeira) | 68 ÷ 0,255 = 266 caixas × 2 | **532** | 67,78 | 532 × 8,5 = 4.522 kg |
| SR-S160 | 166×51×88 | 0,745 | 68 ÷ 0,745 = 91,3 → 91 | **91** | 67,80 | 91 × 70 = 6.370 kg |
| SR-B160 | 176×12×106 + 208×30×18 | 0,224 + 0,112 = 0,336 | 68 ÷ 0,336 = 202,3 → 202 | **202** | 67,91 | 202 × 66 = 13.332 kg |
| SR-N50 | 56×46×61 | 0,157 | 68 ÷ 0,157 = 432,7 → 432 | **432** | 67,88 | 432 × 17 = 7.344 kg |
| SR-BN140 | 146×41×14 | 0,084 | 68 ÷ 0,084 = 811,4 → 811 | **811** | 67,97 | 811 × 14,5 = 11.760 kg |

Checagens: todos os volumes ficam ≤ 68 m³. O peso mais alto (13,3 t, camas) fica bem abaixo da carga útil típica de um 40' HC, de ~26 t
[HIPÓTESE: o valor exato depende do contêiner e do armador]. Ou seja, nessa linha quem limita é o volume, não o peso.
Na prática, o plano de estufagem real costuma render menos que a conta teórica (caixas não encaixam 100%). Por isso a demo diz "depende do plano de estufagem".
Na fábrica real, use a cubagem que ela já carrega hoje.
A conta é recalculada sozinha no HTML: mudou a caixa, mudam o CBM, as unidades e o peso.

## Como usar na conversa

1. **Não abra com a demo.** Primeiro as perguntas do roteiro (arquivo 02). Mostre a demo só quando o dono falar de importador europeu, de catálogo ou de "pediram a origem da madeira".
2. **Entregue o celular na mão dele, em alemão (DE).** Deixe ele rolar. A frase: *"Isso aqui é o que o comprador alemão espera receber: medida, m³, quantas peças cabem no contêiner, código HS. Quanto tempo leva hoje pra vocês mandarem isso?"*
3. **Pare na tabela de contêiner.** Pergunte: *"Vocês têm essa conta pronta por produto? Quem faz?"* Isso valida a dor operacional e o valor do catálogo sem depender da EUDR (pendência P2).
4. **Pare na seção Traceability & EUDR.** Pergunte: *"Algum importador já pediu coordenada do talhão ou o dossiê de origem?"* Isso valida a P4. Leia em voz alta o aviso amarelo: **é organização documental, não certificação.**
5. **Feche ligando à oferta:** *"No Pacote Europa-Ready eu faço isso com os seus produtos, nos 3 idiomas, mais o dossiê e a ficha de cotação FOB/CIF, em 2 a 3 semanas."* Preço e condições estão na proposta (arquivo 05).
6. **Não diga** que os números são de alguma fábrica, que a cadeira "atende à EUDR" ou que os códigos HS estão certos. Se perguntarem: "são ilustrativos e o HS sai validado com despachante".
7. Mande depois por WhatsApp o arquivo ou o link com `#lang=de`. Abre sem instalar nada.

## Como adaptar para fábrica real em 1 dia

**Manhã (coleta, 2–3 h na fábrica ou por WhatsApp):**
- Lista de 4 a 8 produtos da linha de exportação, com medidas do móvel e da caixa de exportação, peças por caixa, peso líquido e bruto, acabamento, KD ou montado.
- MOQ por item, lead time real, portos que usam, certificações que **de fato** têm (com número do certificado), contato de exportação.
- Fotos: 1 foto frontal em fundo neutro por produto (pode ser do celular, de dia, perto de uma parede clara). **Nunca** use foto de catálogo de terceiros.

**Tarde (montagem, 3–4 h):**
1. Copie o arquivo para `catalogo-<fabrica>.html`. No `<script>`, edite só o array `P` (código, `dim`, `cartons`, `perCarton`, `net`, `gross`, `moq`, `hs`, `finish`). A conta de contêiner refaz sozinha.
2. Nos dicionários `T.en`, `T.de` e `T.es`, troque `names`, `descs`, `woodV`, `finishV`, `leadV`, `certV` e os textos de condições (`t1p`–`t6p`).
   Troque marca e cidade no `<header>` e o contato na seção `#contact`. Remova a faixa "Demo" (`demo-bar`) e a linha `fFict` do rodapé. No rodapé, a chave `fBy` (EN/DE/ES) traz a marca como placeholder (`Sem Filtro Export` / `Sem Filtro Export` / `Sem Filtro Export`). Troque pela marca definida ou apague a chave no catálogo da fábrica.
   **Atenção:** a frase do topo (`heroLead`, "a traceability file for every shipment") e a 4ª etapa da seção de rastreabilidade (`s4`, provas de "livre de desmatamento" e de legalidade) são promessas. Retire ou ajuste as duas se a fábrica ainda não tiver geolocalização dos talhões e os documentos do fornecedor.
3. Fotos: troque o `<svg>` do card por `<img src="data:image/jpeg;base64,...">`, comprimindo antes para cerca de 100–150 KB cada, para o arquivo seguir único e leve.
   Também dá para manter a pasta `img/` ao lado.
4. Traduções: gere com IA e **revise os termos fixos** (DE: Massivholz, zerlegt, Holzfeuchte, Zolltarifnummer, Lieferzeit; ES: madera maciza, desmontado, plazo de entrega, código arancelario).
   Antes do envio a comprador real, peça revisão de um nativo DE [HIPÓTESE: custo e fornecedor a definir].
5. HS e Incoterms: mande a lista ao despachante parceiro antes de publicar. Até a confirmação, mantenha o asterisco.
6. Teste no próprio celular nos 3 idiomas e mande ao dono para aprovar. O link do dossiê (`#dossier`) aponta para o modelo do arquivo 03, preenchido com os dados da fábrica.
