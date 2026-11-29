// =============================================================================
// CONTRATOS DO COMPRADOR ASSISTENTE — fonte única da verdade entre os módulos.
//
// Este arquivo NÃO tem lógica de negócio. Ele define:
//   1. Constantes compartilhadas (enums, severidades, nomes de arquivo, marca).
//   2. Os tipos (JSDoc) do objeto `dados` que o leitor de entrada devolve.
//   3. Os tipos e as assinaturas que cada módulo DEVE exportar
//      (nfe, conferencia, cobranca, painel), com entradas, saídas e regras.
//
// Leia junto com ARQUITETURA.md (lá estão os algoritmos passo a passo).
// Regra de ouro: um módulo só conversa com outro através destes tipos.
// Mudar algo aqui é decisão do arquiteto/Diretor (é contrato).
// =============================================================================

/** Marca que assina as saídas (rodapé do painel, mensagens.md). */
export const MARCA = 'Sem Filtro Compras';

/** Nome do produto (cabeçalho do painel e do resumo do CLI). */
export const PRODUTO = 'Comprador Assistente';

/** Versão do layout de NF-e aceito. Outra versão → aviso (a leitura tenta mesmo assim). */
export const VERSAO_NFE = '4.00';

/** Namespace oficial da NF-e. */
export const NAMESPACE_NFE = 'http://www.portalfiscal.inf.br/nfe';

/** Padrões do fabrica.json quando o campo não vem. */
export const PADROES_FABRICA = Object.freeze({
  toleranciaPrecoPct: 2,
  toleranciaQuantidadePct: 0,
  diasVenceEmBreve: 3,
  saudacao: 'Olá, {contato}, tudo bem?',
});

/**
 * Marcadores aceitos em `fabrica.saudacao` e `fabrica.assinatura`
 * (substituição literal; marcador desconhecido fica como está).
 *   {contato}    contato do fornecedor (fornecedores.csv contato_nome); sem contato → nome do fornecedor
 *   {fornecedor} nome do fornecedor
 *   {comprador}  fabrica.comprador.nome
 *   {cargo}      fabrica.comprador.cargo
 *   {fabrica}    fabrica.nome
 */
export const MARCADORES_MENSAGEM = Object.freeze(['{contato}', '{fornecedor}', '{comprador}', '{cargo}', '{fabrica}']);

/**
 * Nomes FIXOS dos arquivos de saída, relativos à pasta `saida`.
 * Só o módulo painel grava arquivos.
 */
export const ARQUIVOS_SAIDA = Object.freeze({
  painel: 'painel.html',
  divergencias: 'divergencias.csv',
  cobrancas: 'cobrancas.csv',
  mensagens: 'mensagens.md',
});

// =============================================================================
// ENUMS
// =============================================================================

/**
 * Severidade de uma divergência, da mais grave para a mais branda.
 * - alta:  NÃO lance/pague a nota sem resolver (dinheiro ou fiscal em risco).
 * - media: confira com o fornecedor antes de lançar.
 * - baixa: registre; normalmente se resolve sozinho (ex.: saldo a entregar).
 * - info:  só para conhecimento (ex.: vínculo provável).
 * @typedef {'alta'|'media'|'baixa'|'info'} Severidade
 */
export const SEVERIDADES = /** @type {const} */ (['alta', 'media', 'baixa', 'info']);

/** Rótulos em PT para exibir (painel, CSV, CLI). */
export const ROTULO_SEVERIDADE = Object.freeze({ alta: 'Alta', media: 'Média', baixa: 'Baixa', info: 'Info' });

/**
 * Tipos de divergência da conferência pedido × nota × recebimento.
 * Severidade FIXA por tipo (SEVERIDADE_POR_TIPO). A regra exata de cada um está
 * em ARQUITETURA.md §5.3; resumo:
 *
 *  NOTA_DUPLICADA            alta  Mesma chave de acesso em 2+ arquivos, OU mesmo emitente+série+número
 *                                  com chaves diferentes. A 1ª ocorrência (ordem de `notas`) vale; as
 *                                  outras são ignoradas na conferência (não somam quantidade).
 *  NOTA_SEM_PEDIDO           alta  Nenhum item da nota se vinculou a pedido E o emitente não tem
 *                                  nenhum pedido em aberto na planilha (sai 1 por nota, não por item).
 *  FORNECEDOR_DIFERENTE      alta  O xPed da nota aponta para um pedido de OUTRO CNPJ (ex.: filial
 *                                  0002 faturando pedido da matriz 0001). O item NÃO é vinculado.
 *  PEDIDO_CANCELADO          alta  Item da nota vinculado a item de pedido com status_manual=cancelado.
 *  ITEM_NAO_PEDIDO           alta  Item da nota sem item de pedido correspondente (nem por xPed,
 *                                  nem por código, nem por descrição).
 *  PRECO_ACIMA               alta  vUnCom > preco_unitario × (1 + toleranciaPrecoPct/100) + 0,005.
 *  QUANTIDADE_MAIOR          media Soma faturada do item de pedido > quantidade × (1 + tolQtd/100).
 *  QUANTIDADE_MENOR          media Soma faturada > 0 e < quantidade × (1 − tolQtd/100) (entrega
 *                                  a menor / parcial; a mensagem cita o saldo).
 *  PEDIDO_NAO_ENCONTRADO     media Nota cita xPed que não existe na planilha (o item ainda tenta o
 *                                  vínculo provável por fornecedor + código/descrição).
 *  DESTINATARIO_DIFERENTE    media fabrica.cnpj preenchido e o CNPJ do destinatário da nota é outro.
 *  RECEBIDO_MENOR            alta  Contagem física (recebimentos.csv) < quantidade da nota (qCom).
 *  RECEBIDO_MAIOR            baixa Contagem física > quantidade da nota.
 *  RECEBIMENTO_SEM_NOTA      media Linha de recebimentos.csv cuja nota/item não foi encontrada.
 *  UNIDADE_DIFERENTE         baixa normalizarUnidade(uCom) ≠ normalizarUnidade(unidade do pedido).
 *                                  As quantidades são comparadas mesmo assim (avise na mensagem).
 *  PEDIDO_SEM_NOTA_VENCIDO   alta  Item de pedido não cancelado, sem nenhuma quantidade faturada,
 *                                  com prazo_entrega < hoje e status_manual ≠ entregue.
 *  VINCULO_PROVAVEL          info  Item da nota vinculado SEM xPed/nItemPed (por fornecedor + código
 *                                  ou descrição), OU com xPed válido mas nItemPed errado (vinculado ao
 *                                  item que bate por código/descrição). Confirme antes de lançar.
 *
 * @typedef {'NOTA_DUPLICADA'|'NOTA_SEM_PEDIDO'|'FORNECEDOR_DIFERENTE'|'PEDIDO_CANCELADO'|'ITEM_NAO_PEDIDO'|
 *   'PRECO_ACIMA'|'QUANTIDADE_MAIOR'|'QUANTIDADE_MENOR'|'PEDIDO_NAO_ENCONTRADO'|'DESTINATARIO_DIFERENTE'|
 *   'RECEBIDO_MENOR'|'RECEBIDO_MAIOR'|'RECEBIMENTO_SEM_NOTA'|'UNIDADE_DIFERENTE'|'PEDIDO_SEM_NOTA_VENCIDO'|
 *   'VINCULO_PROVAVEL'} TipoDivergencia
 */
export const SEVERIDADE_POR_TIPO = Object.freeze({
  NOTA_DUPLICADA: 'alta',
  NOTA_SEM_PEDIDO: 'alta',
  FORNECEDOR_DIFERENTE: 'alta',
  PEDIDO_CANCELADO: 'alta',
  ITEM_NAO_PEDIDO: 'alta',
  PRECO_ACIMA: 'alta',
  QUANTIDADE_MAIOR: 'media',
  QUANTIDADE_MENOR: 'media',
  PEDIDO_NAO_ENCONTRADO: 'media',
  DESTINATARIO_DIFERENTE: 'media',
  RECEBIDO_MENOR: 'alta',
  RECEBIDO_MAIOR: 'baixa',
  RECEBIMENTO_SEM_NOTA: 'media',
  UNIDADE_DIFERENTE: 'baixa',
  PEDIDO_SEM_NOTA_VENCIDO: 'alta',
  VINCULO_PROVAVEL: 'info',
});

/** Todos os tipos, na ordem acima (use para validar e para ordenar). */
export const TIPOS_DIVERGENCIA = /** @type {TipoDivergencia[]} */ (Object.keys(SEVERIDADE_POR_TIPO));

/** Rótulo curto em PT de cada tipo (coluna "tipo" do CSV e chips do painel). */
export const ROTULO_DIVERGENCIA = Object.freeze({
  NOTA_DUPLICADA: 'Nota duplicada',
  NOTA_SEM_PEDIDO: 'Nota sem pedido',
  FORNECEDOR_DIFERENTE: 'Fornecedor (CNPJ) diferente do pedido',
  PEDIDO_CANCELADO: 'Nota para pedido cancelado',
  ITEM_NAO_PEDIDO: 'Item não pedido',
  PRECO_ACIMA: 'Preço acima do pedido',
  QUANTIDADE_MAIOR: 'Quantidade a maior',
  QUANTIDADE_MENOR: 'Quantidade a menor / entrega parcial',
  PEDIDO_NAO_ENCONTRADO: 'Pedido citado na nota não existe',
  DESTINATARIO_DIFERENTE: 'Nota emitida para outro CNPJ',
  RECEBIDO_MENOR: 'Contagem física menor que a nota',
  RECEBIDO_MAIOR: 'Contagem física maior que a nota',
  RECEBIMENTO_SEM_NOTA: 'Recebimento sem nota encontrada',
  UNIDADE_DIFERENTE: 'Unidade diferente',
  PEDIDO_SEM_NOTA_VENCIDO: 'Prazo vencido sem nota',
  VINCULO_PROVAVEL: 'Vínculo provável (sem nº do pedido na nota)',
});

/**
 * Status de cobrança de um item e de um pedido (ARQUITETURA.md §6).
 * - atrasado:          tem saldo e prazo < hoje.
 * - vence_em_breve:    tem saldo e 0 ≤ (prazo − hoje) ≤ fabrica.diasVenceEmBreve (vence hoje conta).
 * - entregue_parcial:  tem saldo, já recebeu algo, prazo > hoje + diasVenceEmBreve.
 * - em_dia:            tem saldo, nada recebido, prazo > hoje + diasVenceEmBreve.
 * - entregue:          sem saldo (faturado ≥ pedido × (1 − tolQtd/100)) OU status_manual=entregue.
 * - cancelado:         status_manual=cancelado.
 * @typedef {'atrasado'|'vence_em_breve'|'entregue_parcial'|'em_dia'|'entregue'|'cancelado'} StatusCobranca
 */
export const STATUS_COBRANCA = /** @type {const} */ (['atrasado', 'vence_em_breve', 'entregue_parcial', 'em_dia', 'entregue', 'cancelado']);
/** Status que geram cobrança (mensagem ao fornecedor). */
export const STATUS_QUE_COBRAM = /** @type {const} */ (['atrasado', 'vence_em_breve']);
export const ROTULO_STATUS = Object.freeze({
  atrasado: 'Atrasado',
  vence_em_breve: 'Vence em breve',
  entregue_parcial: 'Entregue parcial',
  em_dia: 'Em dia',
  entregue: 'Entregue',
  cancelado: 'Cancelado',
});

/**
 * Como um item da nota foi ligado a um item de pedido.
 * - 'pedido':   xPed (do item ou de infNFe/compra) encontrou o pedido do MESMO CNPJ e o item
 *               casou por nItemPed (com código/descrição coerentes) ou por código/descrição dentro do pedido.
 * - 'provavel': (a) sem xPed válido: achado por fornecedor + código ou descrição; OU
 *               (b) xPed válido, mas o nItemPed aponta para um item cujo código E descrição não batem com
 *               o item da nota, e outro item do mesmo pedido bate por código/descrição: vincula a esse
 *               outro item e emite VINCULO_PROVAVEL dizendo que o nItemPed da nota parece errado.
 * @typedef {'pedido'|'provavel'} TipoVinculo
 */

// =============================================================================
// ENTRADA NORMALIZADA — o que `lerPastaFabrica()` devolve (src/entrada/index.js,
// JÁ IMPLEMENTADO). Números já são `number`, datas 'AAAA-MM-DD', CNPJs com 14
// caracteres sem pontuação (ver src/comum/normalizar.js: normalizarCnpj).
// =============================================================================

/**
 * @typedef {Object} Comprador
 * @property {string} nome
 * @property {string} cargo
 * @property {string|null} email
 * @property {string|null} telefone
 */

/**
 * fabrica.json validado (src/entrada/fabrica.js).
 * @typedef {Object} Fabrica
 * @property {string} nome                   "Fábrica Exemplo Móveis"
 * @property {string} cidade
 * @property {string|null} uf                2 letras maiúsculas
 * @property {string|null} cnpj              14 caracteres (normalizado) — habilita DESTINATARIO_DIFERENTE
 * @property {Comprador} comprador
 * @property {string} assinatura             Pode ter \n e marcadores (MARCADORES_MENSAGEM).
 * @property {number} toleranciaPrecoPct     ≥ 0. Padrão 2.
 * @property {number} toleranciaQuantidadePct ≥ 0. Padrão 0.
 * @property {number} diasVenceEmBreve       inteiro ≥ 0. Padrão 3.
 * @property {string} saudacao               Modelo da 1ª linha. Padrão "Olá, {contato}, tudo bem?".
 */

/**
 * Uma linha de pedidos.csv (1 item de 1 pedido).
 * @typedef {Object} ItemPedido
 * @property {string} numeroPedido       Como escrito na planilha ("PC-2026-101").
 * @property {number} itemSeq            inteiro ≥ 1, único dentro do pedido (casa com nItemPed da nota).
 * @property {string} codigoItem         Código INTERNO da empresa.
 * @property {string|null} codigoFornecedor Código do item NO fornecedor (cProd que vem na nota), se conhecido.
 * @property {string} descricao
 * @property {string} unidade            Canônica (normalizarUnidade): "UN", "M3", "KG", "L", "PAR"...
 * @property {string} unidadeOriginal    Como escrita na planilha.
 * @property {number} quantidade         > 0
 * @property {number} precoUnitario      > 0 (R$, sem impostos — compare com vUnCom)
 * @property {number} valorTotal         quantidade × precoUnitario (sem arredondar)
 * @property {string} prazoEntrega       'AAAA-MM-DD'
 * @property {'cancelado'|'entregue'|null} statusManual
 * @property {string|null} observacao
 * @property {number} linhaOrigem        Linha física em pedidos.csv.
 */

/**
 * Pedido = itens de pedidos.csv agrupados por numero_pedido (ordem da 1ª aparição).
 * @typedef {Object} Pedido
 * @property {string} numero             Como escrito ("PC-2026-101").
 * @property {string} chave              chavePedido(numero) → "PC2026101" (use p/ casar com xPed).
 * @property {string} dataPedido         'AAAA-MM-DD'
 * @property {string} fornecedorCnpj     14 caracteres
 * @property {string} fornecedorNome     Da 1ª linha do pedido.
 * @property {ItemPedido[]} itens        Ordenados por itemSeq.
 * @property {string} prazoEntrega       Menor prazo entre os itens NÃO cancelados (todos cancelados → menor de todos).
 * @property {boolean} cancelado         true se TODOS os itens têm statusManual='cancelado'.
 * @property {number} valorTotal         Soma de itens[].valorTotal (inclusive cancelados).
 * @property {number[]} linhas           Linhas físicas em pedidos.csv.
 */

/**
 * @typedef {Object} Fornecedor
 * @property {string} cnpj               14 caracteres, único em fornecedores.csv.
 * @property {string} nome
 * @property {string|null} contatoNome
 * @property {string|null} celular       Como escrito na planilha (para exibir).
 * @property {string|null} whatsapp      Só dígitos com 55 ("5547999990001"), pronto p/ https://wa.me/<whatsapp>.
 * @property {string|null} email
 * @property {string|null} observacao
 * @property {number} linhaOrigem
 */

/**
 * Linha de recebimentos.csv (contagem física no recebimento). Arquivo OPCIONAL.
 * Identificação da nota: `chaveNfe` OU (`numeroNf` + `fornecedorCnpj`). O leitor garante uma das duas.
 * @typedef {Object} Recebimento
 * @property {string|null} chaveNfe       44 caracteres (normalizada, DV conferido)
 * @property {string|null} numeroNf       Sem zeros à esquerda ("1201")
 * @property {string|null} fornecedorCnpj 14 caracteres
 * @property {string} codigoItem          cProd da nota OU codigoItem interno (a conferência tenta nessa ordem).
 * @property {number} quantidadeRecebida  ≥ 0
 * @property {string} dataRecebimento     'AAAA-MM-DD'
 * @property {string|null} observacao
 * @property {number} linhaOrigem
 */

/**
 * Objeto completo que os módulos recebem.
 * @typedef {Object} Dados
 * @property {Fabrica} fabrica
 * @property {Pedido[]} pedidos
 * @property {Fornecedor[]} fornecedores
 * @property {Recebimento[]} recebimentos  [] se recebimentos.csv não existir.
 * @property {string} pasta                Pasta da empresa (absoluta).
 * @property {string} pastaXml             <pasta>/xml (absoluta; pode não existir — o CLI avisa).
 * @property {string} slug                 slugificar(fabrica.nome) → "fabrica-exemplo-moveis"
 * @property {string[]} avisos             Avisos do leitor (não impedem rodar).
 */

// =============================================================================
// MÓDULO nfe — src/nfe/index.js  (dev-conferencia)
// =============================================================================

/**
 * @typedef {Object} ItemNota
 * @property {number} nItem              det/@nItem (1..990)
 * @property {string} codigo             prod/cProd (texto, preserva zeros)
 * @property {string|null} ean           prod/cEAN ('SEM GTIN' ou vazio → null)
 * @property {string} descricao          prod/xProd
 * @property {string|null} ncm           prod/NCM (8 dígitos)
 * @property {string|null} cfop          prod/CFOP (4 dígitos)
 * @property {string} unidade            normalizarUnidade(prod/uCom)
 * @property {string} unidadeOriginal    prod/uCom como veio
 * @property {number} quantidade         prod/qCom
 * @property {number} valorUnitario      prod/vUnCom
 * @property {number} valorTotal         prod/vProd
 * @property {number} desconto           prod/vDesc (ausente → 0)
 * @property {string|null} numeroPedido  prod/xPed do item; ausente → infNFe/compra/xPed; ambos ausentes → null
 * @property {number|null} itemPedido    prod/nItemPed como inteiro (ausente/não numérico → null)
 */

/**
 * NF-e lida. Valores numéricos do XML (ponto decimal) já convertidos para number.
 * @typedef {Object} NotaFiscal
 * @property {string} arquivo            Caminho RELATIVO à pasta xml/, sempre com "/" ("2026-11/nf-1201.xml"). lerNfe usa nomeArquivo como veio.
 * @property {string} chave              44 caracteres: infNFe/@Id sem o prefixo "NFe".
 * @property {boolean} chaveDvValido     chaveNfeDvValido(chave). false → aviso (não impede).
 * @property {string} numero             ide/nNF sem zeros à esquerda ("1201")
 * @property {string} serie              ide/serie ("1")
 * @property {string} modelo             ide/mod ("55"; "65" NFC-e → aviso)
 * @property {string} dataEmissao        'AAAA-MM-DD' de ide/dhEmi (sem converter fuso: use os 10 1ºs caracteres)
 * @property {string} dataHoraEmissao    ide/dhEmi como veio ("2026-11-18T10:30:00-03:00")
 * @property {'0'|'1'} tipoOperacao      ide/tpNF (0 = entrada, 1 = saída). Nota de fornecedor = '1'.
 * @property {string} naturezaOperacao   ide/natOp
 * @property {'producao'|'homologacao'} ambiente ide/tpAmb (1 → producao, 2 → homologacao)
 * @property {{cnpj: string|null, cpf: string|null, nome: string, fantasia: string|null, uf: string|null}} emitente
 *           emit/CNPJ (normalizado) ou emit/CPF, xNome, xFant, enderEmit/UF
 * @property {{cnpj: string|null, cpf: string|null, nome: string|null}} destinatario  dest/CNPJ|CPF, xNome
 * @property {string|null} numeroPedidoNota infNFe/compra/xPed (cabeçalho), se houver
 * @property {{numero: string|null, status: string|null, motivo: string|null, data: string|null}|null} protocolo
 *           protNFe/infProt (nProt, cStat, xMotivo, dhRecbto). null se o XML não for nfeProc.
 * @property {number} valorProdutos      total/ICMSTot/vProd
 * @property {number} valorTotal         total/ICMSTot/vNF
 * @property {ItemNota[]} itens          Na ordem de nItem.
 */

/**
 * Erro de leitura de 1 XML (não é NF-e, malformado, sem campo obrigatório).
 * Classe exportada por src/comum/erros.js como `ErroNfe`.
 */

/**
 * @callback LerNfe
 * @param {string} xmlTexto      Conteúdo do arquivo (já decodificado).
 * @param {string} nomeArquivo   Vai em `nota.arquivo` e nas mensagens.
 * @returns {{nota: NotaFiscal, avisos: string[]}}
 * @throws {import('./comum/erros.js').ErroNfe} se não der para extrair uma NF-e (mensagem em PT
 *   começando por `${nomeArquivo}: `). SÍNCRONA e PURA (não lê disco).
 *   Aceita raiz <nfeProc> (com <NFe> e <protNFe>) ou <NFe>; namespace NAMESPACE_NFE
 *   (com ou sem prefixo). Campos obrigatórios: infNFe/@Id, ide/nNF, ide/serie, ide/dhEmi
 *   (ou dEmi da v3), emit/CNPJ|CPF, emit/xNome, ≥1 det. Ver ARQUITETURA.md §5.1.
 */

/**
 * @callback LerPastaNfe
 * @param {string} pasta  Pasta absoluta (dados.pastaXml). Lida RECURSIVAMENTE; só arquivos *.xml
 *   (maiúsc./minúsc.), em ordem alfabética do caminho relativo (resultado determinístico).
 * @returns {{notas: NotaFiscal[], erros: {arquivo: string, mensagem: string}[], avisos: string[]}}
 *   SÍNCRONA. Não lança por arquivo ruim: vai para `erros`. Pasta inexistente → notas [] + 1 aviso.
 *   Eventos (procEventoNFe, ex.: cancelamento 110111) e resumos (resNFe) NÃO são erro: viram aviso
 *   "ignorado: ... (baixe o XML completo / v0.1 não trata eventos)". Notas em homologação viram
 *   UM aviso consolidado listando os arquivos. NÃO remove duplicadas (isso é da conferência).
 */

// =============================================================================
// MÓDULO conferencia — src/conferencia/index.js  (dev-conferencia)
// =============================================================================

/**
 * Uma divergência. `mensagem` é PRONTA para o comprador ler (PT, cita pedido/nota/item
 * e os números): ex. "NF 5530 (Ferragens Modelo): Corrediça 450 mm a R$ 15,60; pedido
 * PC-2026-102 item 2 é R$ 14,90 (+4,70%, tolerância 2%)."
 * @typedef {Object} Divergencia
 * @property {string} id                 "D001", "D002"... na ordem final (ver ordenação §5.4).
 * @property {TipoDivergencia} tipo
 * @property {Severidade} severidade     = SEVERIDADE_POR_TIPO[tipo]
 * @property {string} mensagem
 * @property {string|null} fornecedorCnpj  CNPJ do pedido ou, sem pedido, do emitente.
 * @property {string|null} fornecedorNome
 * @property {string|null} numeroPedido  Pedido.numero (como escrito na planilha)
 * @property {number|null} itemSeq
 * @property {string|null} chaveNfe      null nos tipos AGREGADOS por item de pedido (QUANTIDADE_MAIOR,
 *                                      QUANTIDADE_MENOR, PEDIDO_SEM_NOTA_VENCIDO): a mensagem cita as notas.
 * @property {string|null} numeroNota    idem
 * @property {string|null} arquivo       NotaFiscal.arquivo (idem)
 * @property {number|null} nItemNota
 * @property {string|null} codigoItem    codigoItem do pedido; sem vínculo → cProd da nota
 * @property {string|null} descricao
 * @property {number|null} esperado      Valor do pedido (qtd ou preço) quando o tipo compara números
 * @property {number|null} encontrado    Valor da nota/contagem
 * @property {number|null} diferencaPct  (encontrado − esperado) / esperado × 100, sem arredondar
 */

/**
 * Uma entrega (item de nota) vinculada a um item de pedido.
 * @typedef {Object} Entrega
 * @property {string} chaveNfe
 * @property {string} numeroNota
 * @property {string} dataEmissao
 * @property {number} nItem
 * @property {number} quantidade
 * @property {number} valorUnitario
 * @property {TipoVinculo} vinculo
 * @property {number|null} quantidadeRecebida  Soma das contagens físicas desse item de nota (null = sem contagem)
 */

/**
 * Situação de 1 item de pedido depois da conferência (1 por ItemPedido, inclusive cancelados).
 * @typedef {Object} ResultadoItem
 * @property {string} numeroPedido
 * @property {string} chavePedido
 * @property {number} itemSeq
 * @property {string} fornecedorCnpj
 * @property {string} codigoItem
 * @property {string} descricao
 * @property {string} unidade
 * @property {number} quantidadePedida
 * @property {number} precoPedido
 * @property {string} prazoEntrega
 * @property {'cancelado'|'entregue'|null} statusManual
 * @property {number} quantidadeFaturada  Soma de entregas[].quantidade (0 se nenhuma)
 * @property {number} saldo               max(0, quantidadePedida − quantidadeFaturada)
 * @property {Entrega[]} entregas         Ordem: dataEmissao, depois chave.
 */

/**
 * Resumo de cada nota lida (para o painel).
 * @typedef {Object} ResumoNota
 * @property {string} chave
 * @property {string} numero
 * @property {string} serie
 * @property {string} arquivo
 * @property {string} dataEmissao
 * @property {string|null} emitenteCnpj
 * @property {string} emitenteNome
 * @property {number} valorTotal
 * @property {number} itens              Nº de itens da nota
 * @property {number} itensVinculados    Nº de itens ligados a pedido
 * @property {string[]} pedidos          Pedido.numero dos pedidos atendidos (sem repetir)
 * @property {'ok'|'com_divergencia'|'duplicada'} situacao
 *           duplicada = esta ocorrência foi ignorada por NOTA_DUPLICADA; com_divergencia = há
 *           divergência de severidade ≠ 'info' com arquivo === este arquivo (logo, não conta as
 *           agregadas, que têm arquivo null); senão ok. A NOTA_DUPLICADA tem o arquivo da cópia
 *           ignorada, então a 1ª ocorrência continua 'ok' (se não tiver outras divergências).
 */

/**
 * @typedef {Object} ResultadoConferencia
 * @property {ResultadoItem[]} resultados   Na ordem dos pedidos/itens de `dados.pedidos`.
 * @property {ResumoNota[]} notas           Na ordem de `notas` recebida (inclusive duplicadas).
 * @property {Divergencia[]} divergencias   Ordenadas (§5.4) e numeradas D001...
 * @property {string[]} avisos
 */

/**
 * @callback Conferir
 * @param {Dados} dados
 * @param {NotaFiscal[]} notas         Saída de lerPastaNfe().notas
 * @param {{hoje: string}} opcoes      hoje 'AAAA-MM-DD' (para PEDIDO_SEM_NOTA_VENCIDO)
 * @returns {ResultadoConferencia}     SÍNCRONA e PURA (não lê disco). Algoritmo: ARQUITETURA.md §5.
 */

// =============================================================================
// MÓDULO cobranca — src/cobranca/index.js  (dev-cobranca)
// =============================================================================

/**
 * @typedef {Object} ItemClassificado
 * @property {number} itemSeq
 * @property {string} codigoItem
 * @property {string} descricao
 * @property {string} unidade
 * @property {number} quantidadePedida
 * @property {number} quantidadeFaturada
 * @property {number} saldo
 * @property {string} prazoEntrega
 * @property {number} diasParaPrazo     diasEntre(hoje, prazoEntrega): negativo = atrasado
 * @property {StatusCobranca} status
 */

/**
 * @typedef {Object} PedidoClassificado
 * @property {string} numero
 * @property {string} dataPedido
 * @property {string} fornecedorCnpj
 * @property {string} fornecedorNome     Nome de fornecedores.csv se existir; senão o do pedido.
 * @property {StatusCobranca} status     Regra de agregação: ARQUITETURA.md §6.2.
 * @property {boolean} parcial           Já recebeu algo e ainda falta algo (regra exata: ARQUITETURA.md §6.2).
 * @property {boolean} cobrar            status ∈ STATUS_QUE_COBRAM
 * @property {string|null} prazoReferencia Menor prazo entre itens com saldo (status atrasado/vence/parcial/em_dia); null se nenhum.
 * @property {number|null} diasParaPrazo   diasEntre(hoje, prazoReferencia); null se prazoReferencia null.
 * @property {number} valorPendente      Σ saldo × precoUnitario dos itens com saldo.
 * @property {ItemClassificado[]} itens  Todos os itens, na ordem de itemSeq.
 * @property {string[]} alertas          Alertas ao OPERADOR (nunca vão para o fornecedor). 1 por divergência
 *                                       FORNECEDOR_DIFERENTE ou PEDIDO_CANCELADO com numeroPedido === numero, ex.:
 *                                       "NF 77 emitida por 99.200.002/0002-72 cita este pedido: confira com o
 *                                       fornecedor antes de cobrar." [] se nenhum.
 */

/**
 * @typedef {Object} ResultadoClassificacao
 * @property {PedidoClassificado[]} pedidos  Ordem: STATUS_COBRANCA (atrasado primeiro), depois
 *                                            diasParaPrazo crescente, depois numero.
 * @property {string[]} avisos
 */

/**
 * @callback ClassificarPedidos
 * @param {Dados} dados
 * @param {ResultadoConferencia} conferencia  Usa conferencia.resultados (quantidadeFaturada/saldo).
 * @param {{hoje: string}} opcoes
 * @returns {ResultadoClassificacao}  SÍNCRONA e PURA.
 */

/**
 * Mensagem de cobrança para 1 fornecedor (agrupa TODOS os pedidos dele com cobrar=true).
 * NADA é enviado: o comprador clica no link.
 * @typedef {Object} MensagemCobranca
 * @property {string} fornecedorCnpj
 * @property {string} fornecedorNome
 * @property {string|null} contatoNome
 * @property {string[]} pedidos          Números dos pedidos cobrados (ordem da classificação)
 * @property {StatusCobranca} piorStatus 'atrasado' se algum atrasado; senão 'vence_em_breve'
 * @property {string} texto              Corpo para WhatsApp (texto puro, \n; até ~1.500 caracteres)
 * @property {string|null} whatsapp      Número (Fornecedor.whatsapp) ou null
 * @property {string|null} linkWhatsapp  `https://wa.me/${whatsapp}?text=${encodeURIComponent(texto)}` ou null
 * @property {string|null} email
 * @property {string} assuntoEmail       Ex.: "Pedidos PC-0001 e PC-0002 — previsão de entrega (Nome da Empresa)"
 * @property {string} corpoEmail         Texto puro (\n), pode ser = texto com assinatura completa
 * @property {string|null} linkEmail     `mailto:${email}?subject=${codificar(assunto)}&body=${codificar(corpo)}` ou null
 *                                       (codificar = encodeURIComponent + escape de ! ' ( ) * — o link não pode ter ' cru)
 * @property {string[]} alertas          Alertas ao OPERADOR, FORA de `texto`/`corpoEmail` (não são enviados):
 *                                       união sem repetição dos `alertas` dos pedidos desta mensagem, na ordem
 *                                       dos pedidos. O painel e o mensagens.md mostram em destaque. [] se nenhum.
 */

/**
 * @callback GerarMensagens
 * @param {Dados} dados
 * @param {ResultadoClassificacao} classificacao
 * @returns {{mensagens: MensagemCobranca[], avisos: string[]}}  SÍNCRONA e PURA.
 *   1 mensagem por fornecedor com ≥1 pedido cobrar=true; ordem: piorStatus, depois nome.
 *   Fornecedor sem whatsapp e sem e-mail → mensagem gerada assim mesmo (para copiar) + aviso.
 */

// =============================================================================
// MÓDULO painel — src/painel/index.js  (dev-painel)
// =============================================================================

/**
 * @typedef {Object} ResultadoCobranca
 * @property {PedidoClassificado[]} pedidos   = classificarPedidos(...).pedidos
 * @property {MensagemCobranca[]} mensagens   = gerarMensagens(...).mensagens
 */

/**
 * @callback GerarSaidas
 * @param {Dados} dados
 * @param {ResultadoConferencia} conferencia
 * @param {ResultadoCobranca} cobranca
 * @param {{saida: string, hoje: string, avisos?: string[], errosXml?: {arquivo: string, mensagem: string}[]}} opcoes
 *   saida = pasta absoluta (o CLI já criou).
 *   avisos = avisos de leitura/NF-e/conferência/cobrança, sem repetição (o CLI junta); padrão [].
 *   errosXml = lerPastaNfe().erros (XMLs que não foram lidos); padrão [].
 *   O painel mostra os dois na seção "Avisos da leitura" (§7).
 * @returns {Promise<{arquivos: string[], avisos: string[]}>}  arquivos = caminhos ABSOLUTOS gravados,
 *   na ordem de ARQUIVOS_SAIDA. Formatos e colunas: ARQUITETURA.md §7.
 */
