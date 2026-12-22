// @ts-check
// Estatísticas de pixels determinísticas: média/desvio/min/max por canal, pretos/brancos, entropia,
// transparência, média linear (sRGB→linear), vetores de normal map e miniatura.
import { createHash } from 'node:crypto';
import { encodePng } from './pngCodec.mjs';

const LIN = new Float64Array(256).map((_, i) => { const c = i / 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });

/**
 * @param {{width:number, height:number, channels:number, pixels:Uint8Array}} img
 * @param {{blackMax:number, whiteMin:number, opaqueMin:number, normal?: {minLength:number, maxLength:number}}} opts
 */
export function computeStats(img, opts) {
  const { width, height, channels: ch, pixels } = img;
  const n = width * height;
  const sum = new Float64Array(ch); const sq = new Float64Array(ch);
  const min = new Array(ch).fill(255); const max = new Array(ch).fill(0);
  const lin = new Float64Array(3);
  const hist = new Uint32Array(256);
  const color = ch >= 3;
  const alphaIdx = ch === 4 ? 3 : ch === 2 ? 1 : -1;
  let black = 0; let white = 0; let transparent = 0;
  let nInvalid = 0; let lenSum = 0; const nSum = [0, 0, 0];
  const nrm = opts.normal && color ? opts.normal : null;
  for (let i = 0, p = 0; i < n; i++, p += ch) {
    for (let k = 0; k < ch; k++) {
      const v = pixels[p + k];
      sum[k] += v; sq[k] += v * v;
      if (v < min[k]) min[k] = v;
      if (v > max[k]) max[k] = v;
    }
    const r = pixels[p]; const g = color ? pixels[p + 1] : r; const b = color ? pixels[p + 2] : r;
    lin[0] += LIN[r]; lin[1] += LIN[g]; lin[2] += LIN[b];
    hist[(r * 54 + g * 183 + b * 19) >> 8]++;
    if (r <= opts.blackMax && g <= opts.blackMax && b <= opts.blackMax) black++;
    if (r >= opts.whiteMin && g >= opts.whiteMin && b >= opts.whiteMin) white++;
    if (alphaIdx >= 0 && pixels[p + alphaIdx] < opts.opaqueMin) transparent++;
    if (nrm) {
      const x = r / 127.5 - 1; const y = g / 127.5 - 1; const z = b / 127.5 - 1;
      const len = Math.sqrt(x * x + y * y + z * z);
      lenSum += len; nSum[0] += x; nSum[1] += y; nSum[2] += z;
      if (z <= 0 || len < nrm.minLength || len > nrm.maxLength) nInvalid++;
    }
  }
  const porCanal = Array.from({ length: ch }, (_, k) => {
    const mean = sum[k] / n;
    return { mean: round(mean, 3), stdev: round(Math.sqrt(Math.max(0, sq[k] / n - mean * mean)), 3), min: min[k], max: max[k] };
  });
  let entropy = 0;
  for (const h of hist) if (h) { const pr = h / n; entropy -= pr * Math.log2(pr); }
  return {
    width, height, channels: ch,
    porCanal,
    linearMeanRGB: [...lin].map((v) => round(v / n, 5)),
    blackPct: round((100 * black) / n, 4),
    whitePct: round((100 * white) / n, 4),
    maxStdev: Math.max(...porCanal.map((c) => c.stdev)),
    entropy: round(entropy, 4),
    alpha: alphaIdx >= 0 ? { present: true, min: min[alphaIdx], transparentPct: round((100 * transparent) / n, 4) } : { present: false },
    pixelHash: createHash('sha256').update(`${width}x${height}x${ch}`).update(pixels).digest('hex'),
    normal: nrm ? { invalidPct: round((100 * nInvalid) / n, 4), meanLength: round(lenSum / n, 4), meanVector: nSum.map((v) => round(v / n, 4)) } : undefined,
    thumbnail: thumbnail(img, 64),
  };
}

/** @param {number} v @param {number} d */
function round(v, d) { const f = 10 ** d; return Math.round(v * f) / f; }

/**
 * Miniatura PNG (vizinho mais próximo) em base64 para o relatório HTML.
 * @param {{width:number, height:number, channels:number, pixels:Uint8Array}} img @param {number} size
 */
export function thumbnail(img, size) {
  const s = Math.min(1, size / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * s)); const h = Math.max(1, Math.round(img.height * s));
  const ch = img.channels;
  const out = new Uint8Array(w * h * ch);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const sx = Math.min(img.width - 1, Math.floor(x / s)); const sy = Math.min(img.height - 1, Math.floor(y / s));
    const src = (sy * img.width + sx) * ch; const dst = (y * w + x) * ch;
    for (let k = 0; k < ch; k++) out[dst + k] = img.pixels[src + k];
  }
  return 'data:image/png;base64,' + encodePng(w, h, ch, out).toString('base64');
}

/** Converte sRGB 8 bits para linear. @param {number} v */
export const srgbToLinear = (v) => LIN[Math.max(0, Math.min(255, Math.round(v)))];
