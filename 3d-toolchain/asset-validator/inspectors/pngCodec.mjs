// @ts-check
// Codec PNG puro (zlib do Node): decodificação 8/16 bits não entrelaçada e codificação RGBA 8 bits.
// Usado como alternativa ao sharp e para gerar miniaturas e fixtures sem dependências.
import { inflateSync, deflateSync, crc32 } from 'node:zlib';

const SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const CHANNELS = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };

/**
 * @param {Buffer} data
 * @returns {{width:number, height:number, channels:number, bitDepth:number, pixels:Uint8Array}}
 */
export function decodePng(data) {
  if (!data.subarray(0, 8).equals(SIG)) throw new Error('assinatura PNG inválida');
  let off = 8; let width = 0; let height = 0; let bitDepth = 0; let colorType = 0; let interlace = 0;
  /** @type {Buffer[]} */
  const idat = [];
  /** @type {Buffer|null} */
  let palette = null;
  /** @type {Buffer|null} */
  let trns = null;
  while (off + 8 <= data.length) {
    const len = data.readUInt32BE(off);
    const type = data.toString('ascii', off + 4, off + 8);
    if (off + 12 + len > data.length) throw new Error(`chunk ${type} truncado`);
    const body = data.subarray(off + 8, off + 8 + len);
    if (type === 'IHDR') { width = body.readUInt32BE(0); height = body.readUInt32BE(4); bitDepth = body[8]; colorType = body[9]; interlace = body[12]; }
    else if (type === 'PLTE') palette = body;
    else if (type === 'tRNS') trns = body;
    else if (type === 'IDAT') idat.push(body);
    else if (type === 'IEND') break;
    off += 12 + len;
  }
  if (!width || !height) throw new Error('PNG sem dimensões');
  if (interlace) throw new Error('PNG entrelaçado não suportado pelo decodificador interno');
  if (bitDepth < 8) throw new Error(`profundidade ${bitDepth} bits não suportada pelo decodificador interno`);
  const srcCh = CHANNELS[/** @type {keyof CHANNELS} */ (colorType)];
  if (!srcCh) throw new Error(`colorType ${colorType} inválido`);
  const bpp = srcCh * (bitDepth / 8);
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * bpp;
  if (raw.length < height * (stride + 1)) throw new Error('dados IDAT insuficientes (imagem truncada)');
  const unf = unfilter(raw, width, height, bpp);
  const outCh = colorType === 3 ? (trns ? 4 : 3) : srcCh;
  const pixels = new Uint8Array(width * height * outCh);
  const step = bitDepth / 8;
  for (let i = 0, p = 0; i < width * height; i++) {
    if (colorType === 3) {
      const e = unf[i] * 3;
      if (!palette || e + 2 >= palette.length) throw new Error('índice de paleta inválido');
      pixels[p++] = palette[e]; pixels[p++] = palette[e + 1]; pixels[p++] = palette[e + 2];
      if (outCh === 4) pixels[p++] = trns && unf[i] < trns.length ? trns[unf[i]] : 255;
    } else for (let k = 0; k < srcCh; k++) pixels[p++] = unf[(i * srcCh + k) * step]; // 16 bits: byte mais significativo
  }
  return { width, height, channels: outCh, bitDepth, pixels };
}

/** @param {Buffer} raw @param {number} w @param {number} h @param {number} bpp */
function unfilter(raw, w, h, bpp) {
  const stride = w * bpp;
  const out = new Uint8Array(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)];
    const src = y * (stride + 1) + 1;
    const row = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? out[row + x - bpp] : 0;
      const b = y ? out[row - stride + x] : 0;
      const cc = x >= bpp && y ? out[row - stride + x - bpp] : 0;
      let v = raw[src + x];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const p = a + b - cc; const pa = Math.abs(p - a); const pb = Math.abs(p - b); const pc = Math.abs(p - cc); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : cc; }
      else if (f !== 0) throw new Error(`filtro PNG ${f} inválido`);
      out[row + x] = v & 255;
    }
  }
  return out;
}

/**
 * Codifica pixels 8 bits (1, 2, 3 ou 4 canais) em PNG.
 * @param {number} width @param {number} height @param {number} channels @param {Uint8Array} pixels
 */
export function encodePng(width, height, channels, pixels) {
  const colorType = { 1: 0, 2: 4, 3: 2, 4: 6 }[/** @type {1|2|3|4} */ (channels)];
  if (colorType === undefined) throw new Error(`canais ${channels} inválidos`);
  const stride = width * channels;
  const raw = Buffer.alloc(height * (stride + 1));
  for (let y = 0; y < height; y++) raw.set(pixels.subarray(y * stride, (y + 1) * stride), y * (stride + 1) + 1);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0); ihdr.writeUInt32BE(height, 4); ihdr[8] = 8; ihdr[9] = colorType;
  return Buffer.concat([SIG, chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

/** @param {string} type @param {Buffer} body */
function chunk(type, body) {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(body.length, 0); head.write(type, 4, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), body])) >>> 0, 0);
  return Buffer.concat([head, body, crc]);
}
