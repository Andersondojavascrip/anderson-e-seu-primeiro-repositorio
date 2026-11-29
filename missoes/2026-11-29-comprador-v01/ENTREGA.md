# ENTREGA: Comprador Assistente v0.1 (Sem Filtro Compras)

## Resumo executivo
O programa está em `comprador/`. Ele junta a planilha de pedidos de compra com os XMLs das NF-e recebidas e gera:
- **painel.html**: divergências com ação sugerida, acompanhamento por fornecedor com botões de WhatsApp e e-mail, status dos pedidos e avisos da leitura;
- **divergencias.csv** e **cobrancas.csv**, para o Excel em PT-BR;
- **mensagens.md**, com uma mensagem por fornecedor.

São **159 testes passando**. Foi construído por 4 agentes (arquiteto e 3 desenvolvedores em paralelo). O crítico reprovou o ciclo 1 com 7 correções e aprovou o ciclo 2.
**Nada é enviado automaticamente.** Serve para qualquer empresa com compras (indústria, construtora, distribuidora), não só para móveis.

## Como usar (guia completo em `comprador/README.md`)
```
cd comprador
npm install
node cli.js rodar exemplos/fabrica-exemplo --hoje 2026-11-29   # exemplo
node cli.js rodar clientes/<empresa>                             # empresa real (copie modelos/)
```

## O que ele detecta (16 tipos de divergência)
- **Preço:** preço acima da tolerância, com o crédito a pedir em R$.
- **Quantidade:** a mais ou a menos que o pedido, e diferença na contagem física (recebimentos.csv).
- **Item e pedido:** item não pedido, nota sem pedido, pedido vencido sem nota e pedido cancelado que foi faturado.
- **Fornecedor e destinatário:** CNPJ do emitente diferente do pedido (ex.: filial) e nota emitida para outro CNPJ.
- **Notas:** nota duplicada, que nunca soma a quantidade duas vezes.
- **Unidade:** unidade de medida diferente da do pedido.
- **Vínculo provável:** casou pelo código, pela descrição ou por um nº de item errado na nota.

**Vínculo nota → pedido:** pela ordem, `xPed` + `nItemPed`, depois CNPJ + código do item, depois descrição parecida. A descrição nunca casa se as medidas forem diferentes.

**Acompanhamento:** classifica cada pedido como entregue, parcial, em dia, vencendo ou atrasado. Gera uma mensagem por fornecedor, educada, e firme acima de 7 dias de atraso, sem ameaça. Mostra **alertas ao operador** fora do texto enviado (ex.: "a filial já faturou este pedido").

## Proteções
- Planilha em ANSI é convertida, com aviso.
- CNPJ que o Excel cortou é completado, com aviso. CNPJ alfanumérico é aceito.
- XML malformado gera erro em português, com linha e coluna. DOCTYPE é recusado, e cada XML pode ter até 5 MB.
- Escape de HTML em todo o painel, com CSP `default-src 'none'` e nenhum recurso externo.
- CSV protegido contra fórmula.
- **Pasta `xml/` vazia gera um aviso ATENÇÃO para não enviar mensagens.**
- XML não lido aparece no painel, e o CLI deixa de dizer "Tudo gerado".

## Avaliação de qualidade (crítico)
| Critério | Ciclo 1 | Final |
|---|---|---|
| 1. Testes | 10 | 10 |
| 2. CLI e saídas | 8 | 9 |
| 3. Leitura de NF-e | 9 | 9 |
| 4. Conferência | 8 | 9 |
| 5. Acompanhamento | 7 | 9 |
| 6. Segurança e dados | 9 | 9 |
| 7. README | 0 | 8 |

## Pendências (não bloqueiam a v0.1)
- **P2:** a palavra "cobrança" ainda aparece em alguns avisos internos. Trocar por "acompanhamento".
- **P3:** com a pasta `xml/` vazia, o CLI mostra o aviso, mas ainda termina com "Tudo gerado.".
- **P4:** a conferência de preço ignora o desconto na linha da nota (`vDesc`) e pode acusar preço acima sem motivo. **Conferir manualmente as notas com desconto** até corrigir.
- **P5:** os celulares fictícios do exemplo têm formato válido. Marcar como inventados.
- **Não testado com XMLs reais.** O exemplo é fictício (homologação). O primeiro uso real vai mostrar casos novos.
- Antes de qualquer envio automático pela API do WhatsApp, validar a política com um provedor oficial (BSP).

## Próximos passos
1. **Rodar com os XMLs reais** de uma empresa conhecida ou do contador (semana 1 do plano do produto).
2. Corrigir P3 e P4 (vDesc) antes do primeiro Raio-X pago.
3. Usar o painel do exemplo como **demonstração** nas visitas, depois da conversa do Europa-Ready.

## Arquivos
00-plano.md · prompts/ · 90-revisao.md · código em `comprador/` (README.md, ARQUITETURA.md, src/, test/, modelos/, exemplos/)
