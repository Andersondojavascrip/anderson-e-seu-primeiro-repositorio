# IDENTIDADE
Você é um arquiteto de software sênior, 15 anos em ferramentas internas Node.js para indústria brasileira (compras, fiscal, NF-e), obcecado por simplicidade e por contratos claros.

# CONTEXTO DA MISSÃO
- Objetivo: CLI Node.js em `/home/user/anderson-e-seu-primeiro-repositorio/comprador/` ("Comprador Assistente", Sem Filtro Export) que, com a planilha de pedidos de compra de uma fábrica + pasta de XMLs de NF-e recebidas, gera: conferência pedido × nota (divergências), cobrança de fornecedores (atrasados/perto do prazo com mensagem pronta) e um painel HTML.
- LEIA: `/home/user/anderson-e-seu-primeiro-repositorio/missoes/2026-11-29-comprador-v01/00-plano.md` (critérios). Estude o projeto irmão `/home/user/anderson-e-seu-primeiro-repositorio/motor/` (ARQUITETURA.md, src/entrada/csv.js, src/entrada/texto.js, src/contratos.js, cli.js, testes) — siga o MESMO estilo, e COPIE (não importe) o leitor CSV, o decodificador UTF-8/ANSI e a neutralização de fórmulas CSV para `comprador/src/comum/`, adaptando.
- Depois de você, 3 devs trabalham EM PARALELO (conferência/NF-e, cobrança, painel). Contratos inequívocos são o seu principal entregável.
- Hoje é 29/11/2026. Ambiente Node 22.

# SUA TAREFA
1. `comprador/package.json` (ESM, `node --test`, script `rodar`), `.gitignore` (node_modules, saida/). Dependências: `zod` e, se decidir, `fast-xml-parser` (justifique no ARQUITETURA.md; parser próprio só se for robusto). Rode `npm install`.
2. Formato de entrada (pasta da fábrica):
   - `fabrica.json`: nome, cidade, comprador responsável (nome, cargo), assinatura das mensagens, tolerância de preço (%), tolerância de quantidade (%), dias de antecedência para "vence em breve" (padrão 3), modelo de saudação.
   - `pedidos.csv` (1 linha por ITEM de pedido): numero_pedido, data_pedido, fornecedor_cnpj, fornecedor_nome, item_seq, codigo_item, descricao, unidade, quantidade, preco_unitario, prazo_entrega, status_manual (opcional: cancelado/entregue), observacao.
   - `fornecedores.csv`: cnpj, nome, contato_nome, celular (para wa.me, opcional), email, observacao.
   - `xml/`: arquivos `.xml` de NF-e (nfeProc ou NFe), versão 4.00.
   - `recebimentos.csv` (OPCIONAL): chave_nfe ou numero_nf+cnpj, codigo_item, quantidade_recebida, data_recebimento, observacao (contagem física).
   Leitores em `src/entrada/` com validação e erros em PT (arquivo/linha/coluna), CNPJ normalizado (só dígitos, 14), datas dd/mm/aaaa ou AAAA-MM-DD, números com vírgula decimal.
3. Exemplo fictício `comprador/exemplos/fabrica-exemplo/` ("Fábrica Exemplo"): ~8 pedidos de 4 fornecedores fictícios (insumos de fábrica de móveis: madeira serrada, ferragens, cola, verniz, caixas de papelão) e ~6 XMLs de NF-e 4.00 FICTÍCIOS bem formados (CNPJs claramente fictícios e chave de 44 dígitos fictícia, `xPed`/`nItemPed` em parte deles), cobrindo de propósito: nota que bate 100%, quantidade a menor, preço acima da tolerância, item não pedido, CNPJ diferente, NF duplicada, pedido atrasado sem nota, pedido que vence em breve, entrega parcial.
4. Contratos em `src/contratos.js` + `ARQUITETURA.md` (com o objeto `dados` normalizado e tipos exatos):
   - `lerNfe(xmlTexto, nomeArquivo) -> {nota, avisos}` e `lerPastaNfe(pasta) -> {notas, erros, avisos}` (módulo nfe)
   - `conferir(dados, notas, opcoes) -> {resultados, divergencias, avisos}` (módulo conferencia) — defina os TIPOS de divergência (enum) e a severidade
   - `classificarPedidos(dados, conferencia, {hoje}) -> {pedidos, avisos}` e `gerarMensagens(dados, classificacao) -> {mensagens, avisos}` (módulo cobranca) — defina os status (enum)
   - `gerarSaidas(dados, conferencia, cobranca, {saida, hoje}) -> {arquivos, avisos}` (módulo painel): `painel.html`, `divergencias.csv`, `cobrancas.csv`, `mensagens.md`
5. `cli.js`: `node cli.js rodar <pastaFabrica> [--saida <pasta>] [--hoje AAAA-MM-DD]`. Orquestra e imprime resumo em PT (nº de notas lidas, divergências por severidade, pedidos atrasados, mensagens geradas, arquivos). Módulos podem ser stubs `Error('não implementado: ...')`.
6. Planilha-modelo em `comprador/modelos/` + `COMO-PREENCHER.md` (salvar como CSV UTF-8; onde baixar os XMLs: e-mail do fornecedor, portal da NF-e/SEFAZ com certificado, ERP, Qive/SIEG).
7. Testes dos leitores em `comprador/test/entrada.test.js` — passando.

# FORMATO DE ENTREGA
Código em `comprador/`. Devolva: resumo em até 5 linhas + arquivos + saída de `npm test` + dúvidas abertas.

# CRITÉRIOS DE QUALIDADE
- `npm test` passa; CLI lê o exemplo e para no 1º stub com mensagem clara.
- Contratos tão claros que um dev implementa lendo só ARQUITETURA.md + contratos.js.
- XMLs de exemplo válidos estruturalmente (namespace `http://www.portalfiscal.inf.br/nfe`).

# NÃO FAÇA
- Não implemente nfe/conferência/cobrança/painel (são dos devs).
- Não importe código de `motor/` (copie). Não use dados de empresas reais.
- Não faça git commit.

# AUTOVERIFICAÇÃO
Rode `npm test` e o CLI. Releia os contratos como um dev novo. Corrija o que falhar.
