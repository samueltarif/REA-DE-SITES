// @ts-check
// Leitura do contêiner GLB 2.0: cabeçalho, chunks, alinhamento e JSON. Não interpreta o conteúdo glTF.
import { Collector } from './result.mjs';

const MAGIC = 0x46546c67; // 'glTF'
const CHUNK_JSON = 0x4e4f534a;
const CHUNK_BIN = 0x004e4942;

/**
 * @typedef {Object} GlbContainer
 * @property {boolean} ok           JSON legível (análise pode continuar)
 * @property {any} json
 * @property {Buffer|null} bin
 * @property {{version:number, declaredLength:number, actualLength:number}} header
 * @property {{type:string, length:number, offset:number}[]} chunks
 * @property {import('./result.mjs').Check[]} checks
 */

/**
 * @param {Buffer} buf
 * @returns {GlbContainer}
 */
export function readGlb(buf) {
  const c = new Collector();
  const cat = 'estrutura';
  /** @type {GlbContainer} */
  const res = { ok: false, json: null, bin: null, header: { version: 0, declaredLength: 0, actualLength: buf.length }, chunks: [], checks: c.items };
  if (buf.length < 12) {
    c.fail('GLB_HEADER', cat, 'P0', `Arquivo com ${buf.length} bytes: menor que o cabeçalho GLB (12 bytes).`, { nature: 'ERRO_COMPROVADO' });
    return res;
  }
  const magic = buf.readUInt32LE(0);
  if (magic !== MAGIC) {
    c.fail('GLB_MAGIC', cat, 'P0', `Magic bytes inválidos (0x${magic.toString(16)}); esperado "glTF".`, { nature: 'ERRO_COMPROVADO' });
    return res;
  }
  c.pass('GLB_MAGIC', cat, 'Magic bytes "glTF" presentes.');
  res.header.version = buf.readUInt32LE(4);
  res.header.declaredLength = buf.readUInt32LE(8);
  if (res.header.version !== 2) c.fail('GLB_VERSION', cat, 'P0', `Versão do contêiner ${res.header.version}; esperado 2.`, { nature: 'ERRO_COMPROVADO' });
  else c.pass('GLB_VERSION', cat, 'Contêiner GLB versão 2.');
  if (res.header.declaredLength !== buf.length) {
    const truncated = res.header.declaredLength > buf.length;
    c.fail('GLB_LENGTH', cat, 'P0', `Comprimento declarado ${res.header.declaredLength} ≠ real ${buf.length}${truncated ? ' (arquivo truncado)' : ''}.`, { nature: 'ERRO_COMPROVADO', evidence: { ...res.header } });
  } else c.pass('GLB_LENGTH', cat, `Comprimento declarado = real (${buf.length} bytes).`);

  readChunks(buf, res, c);
  const jsonChunk = res.chunks[0];
  if (!jsonChunk || jsonChunk.type !== 'JSON') {
    c.fail('GLB_JSON_CHUNK', cat, 'P0', 'Primeiro chunk não é JSON.', { nature: 'ERRO_COMPROVADO' });
    return res;
  }
  try {
    const text = buf.toString('utf8', jsonChunk.offset, jsonChunk.offset + jsonChunk.length);
    res.json = JSON.parse(text.replace(/[\u0000\s]+$/, ''));
    c.pass('GLB_JSON_PARSE', cat, 'Chunk JSON legível.');
    res.ok = true;
  } catch (err) {
    c.fail('GLB_JSON_PARSE', cat, 'P0', `JSON inválido: ${/** @type {Error} */ (err).message}`, { nature: 'ERRO_COMPROVADO' });
    return res;
  }
  const binChunk = res.chunks.find((ch, i) => i === 1 && ch.type === 'BIN');
  if (binChunk) res.bin = buf.subarray(binChunk.offset, Math.min(buf.length, binChunk.offset + binChunk.length));
  checkBinAgainstBuffer(res, c);
  return res;
}

/** @param {Buffer} buf @param {GlbContainer} res @param {Collector} c */
function readChunks(buf, res, c) {
  let off = 12;
  let aligned = true;
  while (off + 8 <= buf.length) {
    const length = buf.readUInt32LE(off);
    const typeCode = buf.readUInt32LE(off + 4);
    const type = typeCode === CHUNK_JSON ? 'JSON' : typeCode === CHUNK_BIN ? 'BIN' : `0x${typeCode.toString(16)}`;
    if (length % 4 !== 0 || off % 4 !== 0) aligned = false;
    res.chunks.push({ type, length, offset: off + 8 });
    if (off + 8 + length > buf.length) {
      c.fail('GLB_CHUNK_BOUNDS', 'estrutura', 'P0', `Chunk ${type} declara ${length} bytes mas o arquivo termina antes (faltam ${off + 8 + length - buf.length}).`, { nature: 'ERRO_COMPROVADO' });
      return;
    }
    off += 8 + length;
  }
  if (off !== buf.length) c.warn('GLB_TRAILING', 'estrutura', 'P2', `${buf.length - off} bytes soltos após o último chunk.`, { nature: 'ANOMALIA_PROVAVEL' });
  if (!aligned) c.fail('GLB_ALIGNMENT', 'estrutura', 'P1', 'Chunks não alinhados a 4 bytes (viola GLB 2.0).', { nature: 'ERRO_COMPROVADO' });
  else c.pass('GLB_ALIGNMENT', 'estrutura', `Chunks alinhados a 4 bytes (${res.chunks.map((x) => x.type).join(', ')}).`);
  const unknown = res.chunks.filter((x) => x.type !== 'JSON' && x.type !== 'BIN');
  if (unknown.length) c.pass('GLB_UNKNOWN_CHUNKS', 'estrutura', `${unknown.length} chunk(s) de tipo desconhecido ignorados (permitido pela especificação).`);
}

/** @param {GlbContainer} res @param {Collector} c */
function checkBinAgainstBuffer(res, c) {
  const buffers = res.json.buffers || [];
  const b0 = buffers[0];
  if (b0 && b0.uri === undefined) {
    if (!res.bin) {
      c.fail('GLB_BIN_MISSING', 'estrutura', 'P0', 'buffers[0] referencia o chunk BIN, mas ele não existe.', { nature: 'ERRO_COMPROVADO' });
    } else if (res.bin.length < b0.byteLength) {
      c.fail('GLB_BIN_TRUNCATED', 'estrutura', 'P0', `Chunk BIN com ${res.bin.length} bytes < buffers[0].byteLength ${b0.byteLength} (buffer truncado).`, { nature: 'ERRO_COMPROVADO' });
    } else if (res.bin.length - b0.byteLength > 3) {
      c.warn('GLB_BIN_PADDING', 'estrutura', 'P3', `Chunk BIN ${res.bin.length - b0.byteLength} bytes maior que buffers[0] (padding acima de 3).`, { nature: 'ANOMALIA_PROVAVEL' });
    } else c.pass('GLB_BIN', 'estrutura', `Chunk BIN compatível com buffers[0] (${b0.byteLength} bytes).`);
  } else if (res.bin) {
    c.warn('GLB_BIN_UNUSED', 'estrutura', 'P3', 'Chunk BIN presente mas nenhum buffer o referencia.', { nature: 'ANOMALIA_PROVAVEL' });
  }
}
