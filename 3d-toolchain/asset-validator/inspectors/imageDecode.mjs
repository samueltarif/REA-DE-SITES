// @ts-check
// Identificação de formato pelo cabeçalho e decodificação de pixels (sharp quando disponível, PNG interno como alternativa).
import { optionalModule } from '../core/config.mjs';
import { decodePng } from './pngCodec.mjs';

/**
 * Lê formato, dimensões e profundidade apenas do cabeçalho (sem decodificar).
 * @param {Buffer} d
 */
export function imageHeader(d) {
  if (d.length >= 26 && d[0] === 0x89 && d[1] === 0x50 && d[2] === 0x4e && d[3] === 0x47) {
    const ct = d[25];
    return { mime: 'image/png', width: d.readUInt32BE(16), height: d.readUInt32BE(20), bitDepth: d[24], channels: { 0: 1, 2: 3, 3: 3, 4: 2, 6: 4 }[/** @type {0|2|3|4|6} */ (ct)] ?? null };
  }
  if (d.length > 4 && d[0] === 0xff && d[1] === 0xd8) {
    let i = 2;
    while (i + 9 < d.length) {
      if (d[i] !== 0xff) { i++; continue; }
      const m = d[i + 1];
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) {
        return { mime: 'image/jpeg', width: d.readUInt16BE(i + 7), height: d.readUInt16BE(i + 5), bitDepth: d[i + 4], channels: d[i + 9] };
      }
      i += 2 + d.readUInt16BE(i + 2);
    }
    return { mime: 'image/jpeg', width: 0, height: 0, bitDepth: null, channels: null };
  }
  if (d.length > 12 && d.toString('ascii', 0, 4) === 'RIFF' && d.toString('ascii', 8, 12) === 'WEBP') return { mime: 'image/webp', width: 0, height: 0, bitDepth: 8, channels: null };
  if (d.length > 12 && d[0] === 0xab && d.toString('ascii', 1, 4) === 'KTX') return { mime: 'image/ktx2', width: d.length >= 28 ? d.readUInt32LE(20) : 0, height: d.length >= 28 ? d.readUInt32LE(24) : 0, bitDepth: null, channels: null };
  return { mime: 'desconhecido', width: 0, height: 0, bitDepth: null, channels: null };
}

/**
 * Decodifica para pixels 8 bits por canal.
 * @param {Buffer} data @param {any} cfg
 * @returns {Promise<{ok:true, width:number, height:number, channels:number, pixels:Uint8Array, decoder:string} | {ok:false, error:string, unsupported?:boolean}>}
 */
export async function decodeImage(data, cfg) {
  const head = imageHeader(data);
  if (head.mime === 'image/ktx2') return { ok: false, error: 'KTX2/Basis: decodificação de pixels não disponível', unsupported: true };
  const max = cfg.limits?.maxPixelsDecoded || 67108864;
  if (head.width * head.height > max) return { ok: false, error: `imagem ${head.width}x${head.height} acima do limite de decodificação`, unsupported: true };
  const sharp = optionalModule(cfg, 'sharp');
  if (sharp) {
    try {
      const { data: px, info } = await sharp(data, { failOn: 'error' }).raw({ depth: 'uchar' }).toBuffer({ resolveWithObject: true });
      return { ok: true, width: info.width, height: info.height, channels: info.channels, pixels: new Uint8Array(px.buffer, px.byteOffset, px.length), decoder: 'sharp' };
    } catch (e) {
      return { ok: false, error: `falha de decodificação (sharp): ${/** @type {Error} */ (e).message}` };
    }
  }
  if (head.mime === 'image/png') {
    try {
      const r = decodePng(data);
      return { ok: true, width: r.width, height: r.height, channels: r.channels, pixels: r.pixels, decoder: 'png-interno' };
    } catch (e) {
      const msg = /** @type {Error} */ (e).message;
      return { ok: false, error: `falha de decodificação (PNG interno): ${msg}`, unsupported: /não suportad/.test(msg) };
    }
  }
  return { ok: false, error: `${head.mime}: decodificador indisponível (sharp ausente)`, unsupported: true };
}
