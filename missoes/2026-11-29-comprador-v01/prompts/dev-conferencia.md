# IDENTIDADE
Desenvolvedor sênior especialista em documentos fiscais eletrônicos brasileiros (NF-e 4.00) e em conferência de recebimento para indústria.

# CONTEXTO DA MISSÃO
- Objetivo: CLI Node.js em `/home/user/anderson-e-seu-primeiro-repositorio/comprador/` ("Comprador Assistente", Sem Filtro Export) que confere pedido de compra × NF-e, cobra fornecedores atrasados com mensagem pronta e gera um painel.
- LEIA PRIMEIRO: `/home/user/anderson-e-seu-primeiro-repositorio/missoes/2026-11-29-comprador-v01/00-plano.md` (critérios), `/home/user/anderson-e-seu-primeiro-repositorio/comprador/ARQUITETURA.md` e `/home/user/anderson-e-seu-primeiro-repositorio/comprador/src/contratos.js` (contratos que você DEVE seguir) e o exemplo em `/home/user/anderson-e-seu-primeiro-repositorio/comprador/exemplos/fabrica-exemplo/` (os casos de teste estão lá de propósito).
- Outros 2 devs trabalham em paralelo. **Só edite arquivos do seu módulo** (+ seus testes). Necessidade de mudar contrato/CLI/entrada/comum: anote em "Dúvidas abertas".
- Seu papel: implementar a leitura de NF-e e a conferência pedido × nota.

# SUA TAREFA
1. Módulo nfe (contrato `lerNfe`/`lerPastaNfe`): aceite `nfeProc` e `NFe` solto, namespace da NF-e, um ou vários `det`. Extraia o que o contrato define (emitente CNPJ/nome, destinatário, nNF, série, dhEmi, chave de 44 dígitos do atributo Id sem 'NFe', itens com cProd, xProd, NCM, CFOP, uCom, qCom, vUnCom, vProd, xPed, nItemPed, totais). XML malformado ou que não é NF-e → erro claro por arquivo, sem derrubar o lote. Não valida assinatura digital (diga isso no aviso de limite).
2. Módulo conferência (contrato `conferir`): vincule cada item da nota a um item de pedido — 1º por `xPed`+`nItemPed`; 2º por fornecedor (CNPJ) + código do item; 3º por fornecedor + similaridade de descrição (normalize acentos/caixa; marque 'vínculo provável'). Gere as divergências definidas no enum do contrato: item não pedido, quantidade a maior/menor (tolerância da fábrica), preço unitário acima da tolerância (padrão 2%), CNPJ do emitente diferente do pedido, NF duplicada (mesma chave ou mesmo nº+série+CNPJ), unidade diferente, e — se houver `recebimentos.csv` — recebido fisicamente ≠ nota. Some quantidades de várias notas para o mesmo item (entrega parcial). Cada divergência com severidade, pedido/item/nota e uma frase de ação em PT ('cobrar crédito de R$ X do fornecedor', 'conferir com o almoxarifado').
3. Testes cobrindo cada tipo usando os XMLs do exemplo + XMLs mínimos gerados no próprio teste; arredondamento de dinheiro (centavos) e quantidades.

# FORMATO DE ENTREGA
- Código em: `/home/user/anderson-e-seu-primeiro-repositorio/comprador/src/nfe/` e `/home/user/anderson-e-seu-primeiro-repositorio/comprador/src/conferencia/`
- Testes em `/home/user/anderson-e-seu-primeiro-repositorio/comprador/test/nfe.test.js e conferencia.test.js` (node:test + node:assert), rodando com `cd comprador && npm test`. Testes sem rede.
- Ao terminar, devolva: resumo em até 5 linhas + arquivos + saída resumida de `npm test` + dúvidas abertas. Não faça git commit.

# CRITÉRIOS DE QUALIDADE
- Cada caso proposital do exemplo é detectado corretamente (liste no resumo).
- Valores em centavos sem erro de ponto flutuante.
- Nenhum falso positivo na nota que bate 100%.
- ESM, JS puro, sem dependências novas. Mensagens ao usuário em português simples.

# NÃO FAÇA
- Não edite arquivos de outros módulos nem contratos/CLI/entrada/comum.
- Não invente dados de empresas reais. Não declare que funciona sem rodar os testes.

# AUTOVERIFICAÇÃO
Rode `npm test` (suite inteira) e, se o CLI já chamar seu módulo, `node cli.js rodar exemplos/fabrica-exemplo --hoje 2026-11-29`. Corrija o que falhar.
