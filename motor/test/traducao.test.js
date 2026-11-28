// Testes da tradução (glossário + IA com cliente MOCK). Nenhuma chamada de rede.
// Rodar: npm test

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Anthropic from '@anthropic-ai/sdk';

import { traduzir, traduzirPorGlossario, mesclarGlossario, GLOSSARIO, schemaSaida } from '../src/traducao/index.js';
import { lerPastaFabrica } from '../src/entrada/index.js';
import { coletarTextos } from '../src/textos.js';
import { MODELO_TRADUCAO } from '../src/contratos.js';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const EXEMPLO = path.join(AQUI, '..', 'exemplos', 'fabrica-exemplo');
const IDIOMAS = ['en', 'de', 'es'];

const TEXTOS = [
  { chave: 'produto.X.categoria', texto: 'Sala de jantar', contexto: 'categoria' },
  { chave: 'produto.X.madeira', texto: 'Pinus maciço de reflorestamento, seco em estufa (8–12 %)' },
  { chave: 'produto.X.nome', texto: 'Mesa de jantar Serra 180' },
  { chave: 'produto.X.descricao', texto: 'Para 6 lugares. Pernas removíveis.' },
];

/** Mock do cliente: guarda os parâmetros e devolve (ou lança) o que mandarem. */
function mock(resposta) {
  const chamadas = [];
  return {
    chamadas,
    beta: {
      messages: {
        create: async (params) => {
          chamadas.push(params);
          if (resposta instanceof Error) throw resposta;
          return typeof resposta === 'function' ? resposta(params) : resposta;
        },
      },
    },
  };
}

/** Mensagem no formato do SDK com o JSON como bloco de texto. */
function mensagem(json, stop_reason = 'end_turn') {
  return {
    id: 'msg_mock',
    type: 'message',
    role: 'assistant',
    model: MODELO_TRADUCAO,
    content: [{ type: 'text', text: typeof json === 'string' ? json : JSON.stringify(json) }],
    stop_reason,
    stop_details: null,
    usage: { input_tokens: 1, output_tokens: 1 },
  };
}

/** Resposta da "IA" que traduz tudo o que recebeu com um prefixo por idioma. */
function iaQueTraduzTudo(params) {
  const corpo = params.messages[0].content;
  const { textos } = JSON.parse(corpo.slice(corpo.indexOf('{')));
  return mensagem({
    traducoes: textos.map((t) => ({ chave: t.chave, en: `EN:${t.texto}`, de: `DE:${t.texto}`, es: `ES:${t.texto}` })),
  });
}

describe('glossário', () => {
  const g = mesclarGlossario();

  test('traduz termos técnicos e frases compostas, mantendo números', () => {
    const madeira = 'Pinus maciço de reflorestamento, seco em estufa (8–12 %)';
    assert.equal(traduzirPorGlossario(madeira, 'en', g), 'Solid plantation pine, kiln-dried (8–12 %)');
    assert.equal(traduzirPorGlossario(madeira, 'de', g), 'Massivholz Plantagenkiefer, technisch getrocknet (8–12 %)');
    assert.equal(traduzirPorGlossario(madeira, 'es', g), 'Madera maciza de pino de plantación, secado en cámara (8–12 %)');
    assert.equal(
      traduzirPorGlossario("Verniz à base d'água, fosco – natural ou branco", 'de', g),
      'Wasserlack, matt – natur oder weiß',
    );
    assert.equal(traduzirPorGlossario('Óleo-cera duro – natural', 'es', g), 'Aceite-cera duro – natural');
    assert.equal(traduzirPorGlossario('Sala de jantar', 'en', g), 'Dining room');
    // apóstrofo tipográfico também casa
    assert.equal(traduzirPorGlossario('Verniz à base d’água', 'en', g), 'Water-based lacquer');
  });

  test('termos fixos exigidos pelo plano (DE/ES)', () => {
    assert.equal(GLOSSARIO['madeira maciça'].de, 'Massivholz');
    assert.equal(GLOSSARIO.desmontado.de, 'zerlegt');
    assert.equal(GLOSSARIO['umidade da madeira'].de, 'Holzfeuchte');
    assert.equal(GLOSSARIO['código hs'].de, 'Zolltarifnummer');
    assert.equal(GLOSSARIO['prazo de entrega'].de, 'Lieferzeit');
    assert.equal(GLOSSARIO['madeira maciça'].es, 'madera maciza');
    assert.equal(GLOSSARIO.desmontado.es, 'desmontado');
    assert.equal(GLOSSARIO['prazo de entrega'].es, 'plazo de entrega');
    assert.equal(GLOSSARIO['código hs'].es, 'código arancelario');
  });

  test('não traduz por chute: um trecho desconhecido deixa o texto inteiro pendente', () => {
    assert.equal(traduzirPorGlossario('Mesa de jantar Serra 180', 'en', g), null);
    assert.equal(traduzirPorGlossario('Pinus maciço, tratado com xyz', 'en', g), null);
    assert.equal(traduzirPorGlossario('(8–12 %)', 'en', g), null); // só número não conta como tradução
  });

  test('glossário extra (opcoes.glossario) tem prioridade', () => {
    const g2 = mesclarGlossario({ 'Sala de Jantar': { en: 'dining' } });
    assert.equal(traduzirPorGlossario('Sala de jantar', 'en', g2), 'Dining');
    assert.equal(traduzirPorGlossario('Sala de jantar', 'de', g2), 'Esszimmer');
  });
});

describe('traduzir sem IA (fallback)', () => {
  test('resultado sempre completo; pendências ficam em PT e geram aviso', async () => {
    const r = await traduzir(TEXTOS, { idiomas: IDIOMAS, cliente: null });
    for (const i of IDIOMAS) {
      assert.deepEqual(Object.keys(r.traducoes[i]).sort(), TEXTOS.map((t) => t.chave).sort());
      assert.deepEqual(r.naoTraduzidas[i], ['produto.X.nome', 'produto.X.descricao']);
      assert.equal(r.traducoes[i]['produto.X.nome'], 'Mesa de jantar Serra 180');
    }
    assert.equal(r.traducoes.de['produto.X.categoria'], 'Esszimmer');
    assert.equal(r.avisos.length, 1, 'um aviso só quando os 3 idiomas têm a mesma pendência');
    assert.match(r.avisos[0], /^Tradução EN\/DE\/ES: 2 texto/);
    assert.match(r.avisos[0], /pendente de tradução/);
    assert.match(r.avisos[0], /produto\.X\.nome/);
  });

  test('com a fábrica-exemplo inteira, sem cliente', async () => {
    const dados = lerPastaFabrica(EXEMPLO, { hoje: '2026-11-28' });
    const textos = coletarTextos(dados);
    const r = await traduzir(textos, { idiomas: IDIOMAS });
    for (const i of IDIOMAS) assert.equal(Object.keys(r.traducoes[i]).length, textos.length);
    // madeira, acabamento e categoria vêm do glossário; nomes e descrições ficam pendentes
    assert.equal(r.traducoes.en['produto.SR-B160.acabamento'], 'Hard-wax oil – natural');
    assert.equal(r.traducoes.es['produto.SR-N50.categoria'], 'Dormitorio');
    assert.ok(r.naoTraduzidas.en.includes('produto.SR-T180.nome'));
    assert.ok(!r.naoTraduzidas.en.includes('produto.SR-T180.madeira'));
  });

  test('rejeita só argumento inválido', async () => {
    await assert.rejects(traduzir('x', { idiomas: ['en'] }), /textos/);
    await assert.rejects(traduzir(TEXTOS, { idiomas: [] }), /idiomas/);
    await assert.rejects(traduzir(TEXTOS, { idiomas: ['fr'] }), /não suportado/);
    await assert.rejects(traduzir([TEXTOS[0], TEXTOS[0]], { idiomas: ['en'] }), /repetida/);
    await assert.rejects(traduzir(TEXTOS, { idiomas: ['en'], cliente: {} }), /beta\.messages\.create/);
  });
});

describe('traduzir com IA (cliente mock)', () => {
  test('sucesso: usa a IA no que o glossário não cobre; parâmetros da chamada corretos', async () => {
    const cli = mock(iaQueTraduzTudo);
    const r = await traduzir(TEXTOS, { idiomas: IDIOMAS, cliente: cli });

    assert.equal(cli.chamadas.length, 1, 'uma única chamada em lote');
    const p = cli.chamadas[0];
    assert.equal(p.model, 'claude-opus-5-5');
    assert.equal(p.max_tokens, 16000);
    assert.equal(p.output_config.effort, 'low');
    assert.equal(p.output_config.format.type, 'json_schema');
    assert.deepEqual(p.output_config.format.schema, schemaSaida(IDIOMAS));
    assert.match(p.system, /furniture/);
    assert.match(p.system, /Massivholz/, 'glossário vai no system');
    // só os textos que o glossário não resolveu vão para a IA
    const enviados = JSON.parse(p.messages[0].content.slice(p.messages[0].content.indexOf('{'))).textos.map((t) => t.chave);
    assert.deepEqual(enviados, ['produto.X.nome', 'produto.X.descricao']);

    assert.equal(r.traducoes.de['produto.X.nome'], 'DE:Mesa de jantar Serra 180');
    assert.equal(r.traducoes.de['produto.X.categoria'], 'Esszimmer', 'glossário continua valendo');
    for (const i of IDIOMAS) assert.deepEqual(r.naoTraduzidas[i], []);
    assert.ok(r.avisos.some((a) => /revisão de um nativo/.test(a)));
  });

  test('envia o fallback do lado do servidor (betas + fallbacks) para recusas', async () => {
    const cli = mock(iaQueTraduzTudo);
    await traduzir(TEXTOS, { idiomas: IDIOMAS, cliente: cli });
    assert.equal(cli.chamadas.length, 1);
    assert.deepEqual(cli.chamadas[0].betas, ['server-side-fallback-2026-07-01']);
    assert.equal(cli.chamadas[0].fallbacks, 'default');
    assert.equal(cli.chamadas[0].model, 'claude-opus-5-5');
    assert.ok(cli.chamadas[0].output_config.format, 'saída estruturada continua');
  });

  test('cliente sem beta.messages.create é argumento inválido', async () => {
    await assert.rejects(
      traduzir(TEXTOS, { idiomas: ['en'], cliente: { messages: { create: async () => ({}) } } }),
      /beta\.messages\.create/,
    );
  });

  test('refusal (cadeia inteira recusou): aviso e fallback no glossário', async () => {
    const resp = mensagem('', 'refusal');
    resp.stop_details = { type: 'refusal', category: 'cyber', explanation: null };
    const r = await traduzir(TEXTOS, { idiomas: IDIOMAS, cliente: mock(resp) });
    assert.ok(r.avisos.some((a) => /recusada/.test(a) && /cyber/.test(a)));
    assert.deepEqual(r.naoTraduzidas.en, ['produto.X.nome', 'produto.X.descricao']);
    assert.equal(r.traducoes.en['produto.X.categoria'], 'Dining room');
  });

  test('max_tokens: aviso e fallback', async () => {
    const r = await traduzir(TEXTOS, { idiomas: IDIOMAS, cliente: mock(mensagem('{"traducoes": [', 'max_tokens')) });
    assert.ok(r.avisos.some((a) => /max_tokens/.test(a)));
    assert.equal(r.naoTraduzidas.de.length, 2);
  });

  test('JSON inválido e JSON fora do formato: aviso e fallback', async () => {
    const r1 = await traduzir(TEXTOS, { idiomas: IDIOMAS, cliente: mock(mensagem('isto não é json')) });
    assert.ok(r1.avisos.some((a) => /não é JSON válido/.test(a)));
    assert.equal(r1.naoTraduzidas.es.length, 2);
    const r2 = await traduzir(TEXTOS, { idiomas: IDIOMAS, cliente: mock(mensagem({ itens: [] })) });
    assert.ok(r2.avisos.some((a) => /fora do formato/.test(a)));
    assert.equal(r2.naoTraduzidas.es.length, 2);
  });

  test('resposta parcial: o que faltou fica pendente', async () => {
    const cli = mock(mensagem({ traducoes: [{ chave: 'produto.X.nome', en: 'Serra Dining Table 180', de: 'Serra Esstisch 180', es: 'Mesa de comedor Serra 180' }] }));
    const r = await traduzir(TEXTOS, { idiomas: IDIOMAS, cliente: cli });
    assert.equal(r.traducoes.en['produto.X.nome'], 'Serra Dining Table 180');
    assert.deepEqual(r.naoTraduzidas.en, ['produto.X.descricao']);
    assert.ok(r.avisos.some((a) => /não devolveu todos/.test(a)));
  });

  test('erros tipados do SDK nunca rejeitam: viram aviso em português', async () => {
    const casos = [
      [new Anthropic.AuthenticationError(401, { type: 'error' }, 'invalid x-api-key', new Headers()), /chave da API inválida/],
      [new Anthropic.RateLimitError(429, { type: 'error' }, 'rate limited', new Headers()), /limite de uso/],
      [new Anthropic.APIConnectionError({ message: 'Connection error.' }), /sem conexão/],
      [new Anthropic.InternalServerError(500, { type: 'error' }, 'boom', new Headers()), /erro da API 500/],
      [new TypeError('falha qualquer'), /erro inesperado/],
    ];
    for (const [erro, re] of casos) {
      const r = await traduzir(TEXTOS, { idiomas: ['en'], cliente: mock(erro) });
      assert.ok(r.avisos.some((a) => re.test(a)), `aviso para ${erro.constructor.name}: ${r.avisos.join(' | ')}`);
      assert.deepEqual(r.naoTraduzidas.en, ['produto.X.nome', 'produto.X.descricao']);
      assert.equal(r.traducoes.en['produto.X.categoria'], 'Dining room');
    }
  });

  test('sem nada pendente no glossário, não chama a IA', async () => {
    const cli = mock(iaQueTraduzTudo);
    await traduzir([TEXTOS[0], TEXTOS[1]], { idiomas: IDIOMAS, cliente: cli });
    assert.equal(cli.chamadas.length, 0);
  });
});
