// Leitura de arquivos de texto da fábrica + proteção de caminhos.

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { ErroCampo } from './conversores.js';

const UTF8 = new TextDecoder('utf-8', { fatal: true });
const WIN1252 = new TextDecoder('windows-1252');

/**
 * Decodifica bytes de um arquivo da fábrica. Tenta UTF-8 estrito; se os bytes
 * não forem UTF-8 válido (o Excel PT-BR salva "CSV" em ANSI/Windows-1252),
 * decodifica como Windows-1252 e registra um aviso. Remove o BOM.
 * @param {Uint8Array} bytes
 * @param {string} nome     Nome do arquivo para o aviso.
 * @param {string[]} [avisos]
 * @returns {string}
 */
export function decodificarTexto(bytes, nome, avisos) {
  let texto;
  try {
    texto = UTF8.decode(bytes);
  } catch {
    texto = WIN1252.decode(bytes);
    avisos?.push(
      `Arquivo ${nome} estava em ANSI (Windows-1252); convertido para UTF-8. ` +
        'Da próxima vez salve como "CSV UTF-8 (delimitado por vírgulas)" no Excel.',
    );
  }
  if (texto.charCodeAt(0) === 0xfeff) texto = texto.slice(1);
  return texto;
}

/**
 * Lê um arquivo de texto (UTF-8, com fallback Windows-1252 + aviso).
 * @param {string} caminho
 * @param {string} nome
 * @param {string[]} [avisos]
 */
export function lerTextoArquivo(caminho, nome, avisos) {
  return decodificarTexto(readFileSync(caminho), nome, avisos);
}

/**
 * Resolve um caminho escrito na planilha, exigindo que fique DENTRO da pasta da fábrica.
 * Rejeita caminho absoluto (/x, C:\x) e saída por "..".
 * @param {string} pastaAbs  Pasta da fábrica (absoluta).
 * @param {string} relativo  Como escrito na planilha.
 * @returns {string} caminho absoluto
 * @throws {ErroCampo}
 */
export function caminhoDentroDaPasta(pastaAbs, relativo) {
  if (path.isAbsolute(relativo) || path.win32.isAbsolute(relativo)) {
    throw new ErroCampo(`"${relativo}" é um caminho absoluto; use um caminho relativo à pasta da fábrica (ex.: geo/T-12.geojson)`);
  }
  const abs = path.resolve(pastaAbs, relativo.replace(/\\/g, '/'));
  const rel = path.relative(pastaAbs, abs);
  if (rel === '' || rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new ErroCampo(`"${relativo}" aponta para fora da pasta da fábrica; coloque o arquivo dentro dela`);
  }
  return abs;
}
