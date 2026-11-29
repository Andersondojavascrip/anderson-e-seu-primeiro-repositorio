# Comprador Assistente v0.1: Sem Filtro Compras

> **Toda nota que chega é conferida com o seu pedido e com o que foi recebido, e todo pedido atrasado é acompanhado com o fornecedor, antes de você pagar. Sem trocar de sistema.**

O programa junta a **planilha de pedidos de compra** com os **XMLs das notas fiscais (NF-e)** recebidas e gera:

| Arquivo | O que mostra |
|---|---|
| `painel.html` | Tela única (abre no celular): números do dia, **divergências** com a ação sugerida, **acompanhamento** por fornecedor com botões de WhatsApp e e-mail, status de cada pedido e avisos da leitura |
| `divergencias.csv` | Lista de problemas para o Excel: preço acima do combinado, quantidade a menos ou a mais, item não pedido, CNPJ diferente, nota duplicada, pedido vencido sem nota… |
| `cobrancas.csv` | Pedidos atrasados, vencendo e parciais, por fornecedor |
| `mensagens.md` | Uma mensagem pronta por fornecedor, para copiar e enviar |

> **Nada é enviado automaticamente.** Uma pessoa sempre clica para enviar.

---

## 1. Instalar (uma vez)
1. Instale o **Node.js 22 ou mais novo**: https://nodejs.org (versão "LTS").
2. No terminal, dentro da pasta `comprador/`:
   ```
   npm install
   ```

## 2. Testar com o exemplo
```
node cli.js rodar exemplos/fabrica-exemplo --hoje 2026-11-29
```
Abra `saida/fabrica-exemplo-moveis/painel.html` no navegador. O exemplo tem 6 notas fictícias com problemas colocados de propósito: preço acima do combinado, quantidade a menos, item não pedido, CNPJ de filial, nota duplicada, pedido atrasado.

## 3. Usar com uma empresa de verdade
1. **Copie a pasta `modelos/`** com o nome da empresa, por exemplo `clientes/empresa-tal/`.
2. **Preencha** seguindo `modelos/COMO-PREENCHER.md`:
   - `fabrica.json`: dados da empresa, quem assina as mensagens e as tolerâncias de preço e quantidade;
   - `pedidos.csv`: 1 linha por **item** de pedido;
   - `fornecedores.csv`: contato de cada fornecedor (celular para WhatsApp e e-mail);
   - `recebimentos.csv` (opcional): o que foi **contado** na portaria ou no almoxarifado.
   - No Excel, salve como **"CSV UTF-8 (delimitado por vírgulas)"** e formate a coluna de CNPJ como **Texto**.
3. **Junte os XMLs das notas** na pasta `xml/`:
   - **E-mail:** o fornecedor manda o XML junto com o DANFE. Salve os anexos `.xml`.
   - **Contador:** o escritório costuma ter todos os XMLs emitidos contra o CNPJ. É o jeito mais fácil de começar.
   - **ERP:** muitos sistemas exportam os XMLs recebidos.
   - **Portais/serviços:** o portal da NF-e (com certificado digital) ou serviços como Qive e SIEG.
4. **Rode:**
   ```
   node cli.js rodar clientes/empresa-tal
   ```
   (Use `--hoje AAAA-MM-DD` para fixar a data de referência dos prazos.)
5. **Leia o resumo no terminal.** Se algum XML não foi lido, ele avisa: confira antes de confiar no resultado.

## 4. Como ler o painel
- **Topo:** notas lidas, divergências por gravidade, pedidos atrasados e vencendo, e o valor em divergência (R$).
- **Divergências** (da mais grave para a menos grave): cada cartão diz **o que aconteceu** e **o que fazer** (ex.: "pedir crédito de R$ 350,00 ao fornecedor", "conferir com o almoxarifado").
- **Acompanhamento:** um cartão por fornecedor, com a mensagem pronta e os botões **Abrir WhatsApp**, **Copiar mensagem** e **Abrir e-mail**. **Leia os alertas do cartão antes de enviar**: por exemplo, quando outra filial já faturou o pedido.
- **Pedidos:** status de cada um (entregue, parcial, em dia, vencendo, atrasado, cancelado).
- **Avisos da leitura:** XML que não abriu, nota sem protocolo de autorização, nota de homologação (sem valor fiscal), planilha convertida de ANSI.

> ⚠️ **Se a pasta `xml/` estiver vazia ou incompleta, todo pedido parece "sem nota".** Não envie mensagens antes de juntar os XMLs.

## 5. Limites (leia antes de usar com cliente)
- **Não valida a assinatura digital da NF-e** e não consulta a SEFAZ. Nota "sem protocolo" deve ser conferida no portal.
- **Não substitui o contador nem o ERP.** Não escritura, não apura imposto, não faz manifestação do destinatário.
- **Não paga nada.** A decisão e o clique de pagamento são sempre da empresa.
- O vínculo "provável" (por código ou descrição parecida) precisa de olho humano.
- As mensagens tratam **só de prazo de entrega** (data, saldo e plano de entrega), nunca de boleto ou dívida. Antes de qualquer envio automático pela API do WhatsApp, confirme a política com um provedor oficial (BSP).
- Os dados ficam no computador de quem roda. Trate-os conforme a LGPD e o contrato com o cliente.

## 6. Para quem for mexer no código
- Testes: `npm test` (não acessam a internet)
- Arquitetura, contratos e formato das planilhas: `ARQUITETURA.md`
