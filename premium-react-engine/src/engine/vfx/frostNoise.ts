import * as THREE from "three";

/**
 * Textura de ruído periódica (RGBA, 256²) gerada uma única vez no cliente para os shaders de gelo.
 * R: fbm de baixa frequência (manchas térmicas) · G: fbm fino (microgranulação)
 * B: distância Voronoi F1 (aglomerados de cristais) · A: valor aleatório por célula (facetas/brilhos).
 * Substitui fbm procedural por pixel (3 oitavas × várias chamadas) por buscas de textura baratas.
 */
const N = 256;

function hash2(x: number, y: number, s: number): number {
  const h = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
  return h - Math.floor(h);
}

function valueNoise(x: number, y: number, period: number, seed: number): number {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const w = (a: number) => ((a % period) + period) % period;
  const a = hash2(w(xi), w(yi), seed), b = hash2(w(xi + 1), w(yi), seed);
  const c = hash2(w(xi), w(yi + 1), seed), d = hash2(w(xi + 1), w(yi + 1), seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(px: number, py: number, base: number, oct: number, seed: number): number {
  let sum = 0, amp = 0.5, norm = 0, f = base;
  for (let o = 0; o < oct; o++) {
    sum += amp * valueNoise((px / N) * f, (py / N) * f, f, seed + o * 13);
    norm += amp;
    amp *= 0.5;
    f *= 2;
  }
  return sum / norm;
}

function voronoi(px: number, py: number, cells: number): [number, number] {
  const x = (px / N) * cells, y = (py / N) * cells;
  const xi = Math.floor(x), yi = Math.floor(y);
  let best = 9, id = 0;
  for (let j = -1; j <= 1; j++) {
    for (let i = -1; i <= 1; i++) {
      const cx = xi + i, cy = yi + j;
      const wx = ((cx % cells) + cells) % cells, wy = ((cy % cells) + cells) % cells;
      const fx = cx + hash2(wx, wy, 3.1), fy = cy + hash2(wx, wy, 5.7);
      const d = Math.hypot(fx - x, fy - y);
      if (d < best) {
        best = d;
        id = hash2(wx, wy, 9.3);
      }
    }
  }
  return [Math.min(1, best / 0.85), id];
}

let shared: THREE.DataTexture | null = null;

export function getFrostNoiseTexture(): THREE.DataTexture {
  if (shared) return shared;
  const data = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      // Domain warping leve: as manchas de geada ficam orgânicas, sem padrão de grade.
      const wx = x + (fbm(x, y, 4, 2, 41) - 0.5) * 38;
      const wy = y + (fbm(x + 71, y + 13, 4, 2, 57) - 0.5) * 38;
      const [vd, vid] = voronoi(x, y, 24);
      const k = (y * N + x) * 4;
      data[k] = Math.round(fbm(wx, wy, 4, 4, 1) * 255);
      data[k + 1] = Math.round(fbm(x, y, 16, 3, 7) * 255);
      data[k + 2] = Math.round(vd * 255);
      data[k + 3] = Math.round(vid * 255);
    }
  }
  const tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.colorSpace = THREE.NoColorSpace;
  tex.needsUpdate = true;
  shared = tex;
  return tex;
}
