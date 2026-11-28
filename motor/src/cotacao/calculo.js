// Cálculo de ocupação de contêiner (cubagem + limite de peso).
// Contrato: ARQUITETURA.md §5.3 e `ResultadoContainer` em src/contratos.js.
//
// Regras de arredondamento (explícitas):
//   - NADA é arredondado no meio da conta: m³ exatos (C×L×A / 1e6).
//   - Só jogos (caixas) inteiros: floor() em volume e em peso.
//   - +1e-9 no floor do volume evita perder um jogo por erro de ponto flutuante
//     (ex.: 68 / 0.17 = 399.99999999999994 → 400).
//   - Arredondamento só na exibição (HTML/CSV), feito em formatos.js.

import { CONTAINERS } from '../contratos.js';

/**
 * Premissas de contêiner usadas pela cotação. Por padrão são as de
 * `CONTAINERS` (contratos.js):
 *   20DV 28 m³ / 28.000 kg · 40DV 58 m³ / 26.500 kg · 40HC 68 m³ / 26.000 kg.
 *
 * Volume útil = o que se ocupa na prática, não o volume interno
 * (interno típico: 20' ≈ 33 m³, 40' ≈ 67 m³, 40' HC ≈ 76 m³; o útil fica
 * ~85–90 % disso por folgas de estiva, portas e cantos).
 * [HIPÓTESE: confirmar com despachante] volumes úteis e cargas úteis (kg):
 * o peso máximo real depende do contêiner (tara na porta), do armador e do
 * limite rodoviário no Brasil e no destino — muitas vezes menor que o máximo
 * do contêiner. 40HC = 68 m³ é a premissa da demo (04-catalogo-notas.md).
 *
 * Para usar outros valores, passe um objeto com o mesmo formato como 3º
 * argumento de `calcularContainer` ou em `gerarCotacao(dados, {containers})`.
 */
export const PREMISSAS_CONTAINER = CONTAINERS;

/** Folga de ponto flutuante no floor do volume (ver contrato). */
const EPS = 1e-9;

function numeroPositivo(v) {
  return typeof v === 'number' && Number.isFinite(v) && v > 0;
}

/**
 * Confere o produto e lança Error em português claro se algo impedir a conta.
 * @param {import('../contratos.js').Produto} produto
 */
function validarProduto(produto) {
  if (!produto || typeof produto !== 'object') {
    throw new Error('Cálculo de contêiner: produto ausente ou inválido.');
  }
  const id = `Produto ${produto.codigo ?? '(sem código)'}`;
  if (!Array.isArray(produto.caixas) || produto.caixas.length === 0) {
    throw new Error(`${id}: sem caixas de embalagem. Informe as medidas em caixas_cm (ex.: 186x96x14).`);
  }
  produto.caixas.forEach((c, i) => {
    for (const lado of ['comprimento', 'largura', 'altura']) {
      if (!numeroPositivo(c?.[lado])) {
        throw new Error(
          `${id}: caixa ${i + 1} com ${lado} inválido (${c?.[lado]}). Use medidas maiores que zero, em cm.`,
        );
      }
    }
  });
  if (!numeroPositivo(produto.pesoBrutoKg)) {
    throw new Error(`${id}: peso bruto inválido (${produto.pesoBrutoKg}). Use um número maior que zero, em kg por peça.`);
  }
  if (!Number.isInteger(produto.pecasPorCaixa) || produto.pecasPorCaixa < 1) {
    throw new Error(`${id}: peças por caixa inválido (${produto.pecasPorCaixa}). Use um número inteiro a partir de 1.`);
  }
}

/**
 * Calcula quantas peças de um produto cabem num tipo de contêiner.
 * Função pura e síncrona.
 *
 * @param {import('../contratos.js').Produto} produto
 * @param {import('../contratos.js').TipoContainer} tipoContainer
 * @param {Record<string, {nome: string, volumeUtilM3: number, cargaUtilKg: number}>} [premissas]
 * @returns {import('../contratos.js').ResultadoContainer & {ocupacaoVolumePct: number, ocupacaoPesoPct: number}}
 */
export function calcularContainer(produto, tipoContainer, premissas = PREMISSAS_CONTAINER) {
  const cont = premissas?.[tipoContainer];
  if (!cont) {
    throw new Error(
      `Tipo de contêiner desconhecido: "${tipoContainer}". Use um destes: ${Object.keys(premissas ?? {}).join(', ')}.`,
    );
  }
  if (!numeroPositivo(cont.volumeUtilM3) || !numeroPositivo(cont.cargaUtilKg)) {
    throw new Error(`Premissas do contêiner ${tipoContainer} inválidas: volume útil e carga útil precisam ser maiores que zero.`);
  }
  validarProduto(produto);

  const { volumeUtilM3, cargaUtilKg } = cont;
  const ppc = produto.pecasPorCaixa;

  const m3PorCaixa = produto.caixas.map((c) => (c.comprimento * c.largura * c.altura) / 1e6);
  const m3PorJogo = m3PorCaixa.reduce((s, v) => s + v, 0);
  const m3PorPeca = m3PorJogo / ppc;

  const jogosPorVolume = Math.floor(volumeUtilM3 / m3PorJogo + EPS);
  const pecasPorVolume = jogosPorVolume * ppc;
  const pecasPorPeso = Math.floor(Math.floor(cargaUtilKg / produto.pesoBrutoKg) / ppc) * ppc;

  const pecas = Math.min(pecasPorVolume, pecasPorPeso);
  const limitante = pecasPorPeso < pecasPorVolume ? 'peso' : 'volume';
  const jogos = pecas / ppc;
  const caixas = jogos * produto.caixas.length;
  const volumeUsadoM3 = jogos * m3PorJogo;
  const pesoBrutoTotalKg = pecas * produto.pesoBrutoKg;

  return {
    tipo: tipoContainer,
    volumeUtilM3,
    cargaUtilKg,
    m3PorCaixa,
    m3PorJogo,
    m3PorPeca,
    jogosPorVolume,
    pecasPorVolume,
    pecasPorPeso,
    pecas,
    limitante,
    caixas,
    volumeUsadoM3,
    pesoBrutoTotalKg,
    // Extras (fora do contrato mínimo, não quebram ninguém):
    ocupacaoVolumePct: (volumeUsadoM3 / volumeUtilM3) * 100,
    ocupacaoPesoPct: (pesoBrutoTotalKg / cargaUtilKg) * 100,
  };
}
