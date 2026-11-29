# Como preencher a pasta da empresa

Serve para qualquer empresa que compra material de fornecedores e recebe NF-e: indústria, construtora, oficina, distribuidora. Copie esta pasta `modelos/` inteira, troque o nome (ex.: `minha-empresa/`) e preencha os arquivos abaixo.

```
minha-empresa/
  fabrica.json        dados da empresa e regras de conferência
  pedidos.csv         pedidos de compra (1 linha por ITEM)
  fornecedores.csv    contato de cada fornecedor (para a cobrança)
  recebimentos.csv    OPCIONAL: o que foi contado na portaria/almoxarifado
  xml/                os XMLs das NF-e recebidas
```

Depois rode: `node cli.js rodar minha-empresa`

## 1. Salvar do Excel do jeito certo

1. Preencha na planilha normalmente. A primeira linha é o cabeçalho: **não mude os nomes das colunas**. Pode mudar a ordem, e maiúsculas e acentos não fazem diferença.
2. **Arquivo → Salvar como → "CSV UTF-8 (delimitado por vírgulas) (*.csv)"**. Se salvar como "CSV (separado por vírgulas)" comum, o programa também lê, mas avisa (os acentos podem vir trocados em alguns casos).
3. Ponto e vírgula ou vírgula como separador: o programa descobre sozinho.
4. **CNPJ**: formate a coluna como **Texto** antes de digitar. Senão o Excel come os zeros da frente ou mostra `1,23E+13`. Com ou sem pontuação, dá no mesmo: `12.345.678/0001-95` ou `12345678000195`. O CNPJ alfanumérico novo (com letras) também é aceito.
5. Linhas que começam com `#` são comentários e ficam de fora. Pode apagar os exemplos.

Formatos aceitos:
- **Datas**: `25/11/2026` ou `2026-11-25`. O ano precisa ter 4 dígitos.
- **Números**: `1.450,00`, `1450,00`, `1450.5` ou `R$ 9,80`.
- **Unidade**: escreva como você usa (`un`, `kg`, `m³`, `L`, `par`, `cx`...). O programa entende os sinônimos mais comuns (`UND` = `UN`, `LT` = `L`, `M3` = `m³`).

## 2. `fabrica.json`

Abra no Bloco de Notas e troque os textos entre aspas.

| Campo | O que é | Padrão |
|---|---|---|
| `nome`, `cidade`, `uf` | Sua empresa | — |
| `cnpj` | Opcional. Se preencher, o programa avisa quando uma nota vem emitida para outro CNPJ | vazio |
| `comprador.nome`, `comprador.cargo` | Quem assina as cobranças | — |
| `comprador.email`, `comprador.telefone` | Opcionais | vazio |
| `assinatura` | Fim das mensagens. Pode usar `{comprador}`, `{cargo}` e `{fabrica}` | — |
| `toleranciaPrecoPct` | Quanto o preço da nota pode passar do pedido sem alerta, em % | 2 |
| `toleranciaQuantidadePct` | Diferença de quantidade aceita, em % | 0 |
| `diasVenceEmBreve` | Com quantos dias de antecedência o pedido entra em "vence em breve" | 3 |
| `saudacao` | Primeira linha da mensagem. Pode usar `{contato}` e `{fornecedor}` | `Olá, {contato}, tudo bem?` |

## 3. `pedidos.csv`: uma linha por item do pedido

| Coluna | Obrigatória | Exemplo | Observação |
|---|---|---|---|
| `numero_pedido` | sim | `PC-0001` | Escreva igual ao que o fornecedor põe na nota |
| `data_pedido` | sim | `25/11/2026` | Igual em todas as linhas do mesmo pedido |
| `fornecedor_cnpj` | sim | `12.345.678/0001-95` | Um pedido tem um fornecedor só |
| `fornecedor_nome` | sim | `Fornecedor Exemplo` | |
| `item_seq` | sim | `1`, `2`, `3`... | Número do item dentro do pedido |
| `codigo_item` | sim | `MAT-001` | Seu código interno |
| `codigo_fornecedor` | não | `ABC-10` | Código do item **na nota do fornecedor**. Ajuda muito a casar nota e pedido |
| `descricao` | sim | `Material exemplo` | |
| `unidade` | sim | `un` | |
| `quantidade` | sim | `100` | |
| `preco_unitario` | sim | `12,50` | Preço sem impostos, o mesmo valor que aparece no "valor unitário" da nota |
| `prazo_entrega` | sim | `10/12/2026` | Data combinada |
| `status_manual` | não | `cancelado` ou `entregue` | Só quando você quer forçar a situação |
| `observacao` | não | | |

**Dica para o fornecedor:** peça que ele informe o **número do seu pedido** na nota (campo "pedido de compra", `xPed`, e o item, `nItemPed`). Assim o vínculo é exato. Sem isso o programa tenta casar por fornecedor + código/descrição e marca como **"vínculo provável"** para você confirmar.

## 4. `fornecedores.csv`

| Coluna | Obrigatória | Observação |
|---|---|---|
| `cnpj` | sim | O mesmo CNPJ usado em `pedidos.csv` |
| `nome` | sim | |
| `contato_nome` | não | Vai na saudação ("Olá, Juliana") |
| `celular` | não | Com DDD, ex.: `(11) 90000-0000`. Gera o link de WhatsApp |
| `email` | não | Gera o link de e-mail com assunto e texto prontos |
| `observacao` | não | |

O programa **não envia nada sozinho**. Ele prepara o texto e o link, e você revisa e clica.

## 5. `recebimentos.csv` (opcional): contagem física

Preencha quando a portaria ou o almoxarifado contar o que chegou. Assim o programa compara o que a nota diz com o que entrou de fato.

- Para identificar a nota, use a **chave de acesso** (44 dígitos, `chave_nfe`) **ou** `numero_nf` + `fornecedor_cnpj`.
- `codigo_item`: o código que está na nota ou o seu código interno.
- `quantidade_recebida`, `data_recebimento` e `observacao` (ex.: "2 caixas avariadas").

## 6. Onde conseguir os XMLs das NF-e

Coloque os arquivos `.xml` na pasta `xml/`. Pode criar subpastas por mês, e o programa lê tudo. O PDF (DANFE) **não serve**: precisa ser o XML.

1. **E-mail do fornecedor**: por lei, o emitente envia o XML ao destinatário. Crie no e-mail uma regra que salve os anexos `.xml` numa pasta, ou peça ao fornecedor que mande para um e-mail só de notas (ex.: `nfe@suaempresa`).
2. **Portal Nacional da NF-e / SEFAZ**: com o **certificado digital da empresa (e-CNPJ A1/A3)** é possível consultar e baixar as notas emitidas contra o seu CNPJ. O caminho e as regras mudam conforme o estado. [HIPÓTESE] Confira no portal da sua SEFAZ ou com o seu contador.
3. **Seu ERP / sistema fiscal**: a maioria tem "exportar XML das notas de entrada" ou "download de XML do destinatário" (manifestação do destinatário).
4. **Serviços de captura automática de XML**, como **Qive** (antiga Arquivei) e **SIEG**: baixam todas as notas do seu CNPJ direto da SEFAZ. Exporte em lote e descompacte na pasta `xml/`.
5. **Contador**: muitas vezes já recebe tudo e pode mandar um `.zip`.

Arquivos de **evento** (cancelamento, carta de correção) e **resumos** de nota ficam de fora com um aviso. Baixe o XML completo da nota.

## 7. Conferindo antes de rodar

- Toda linha de `pedidos.csv` tem prazo e preço?
- O CNPJ do fornecedor está igual em `pedidos.csv` e `fornecedores.csv`?
- A pasta `xml/` tem os `.xml`, e não os PDFs?

Se algo estiver errado, o programa lista **todos** os problemas de uma vez, com arquivo, linha e coluna. Corrija e rode de novo.
