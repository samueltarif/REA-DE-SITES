// @ts-check
// Construtor de GLBs pequenos e controlados para os testes (gerados em memória; nenhum original é tocado).
import { encodePng } from '../../inspectors/pngCodec.mjs';

const CT = { FLOAT: 5126, U16: 5123, U32: 5125 };

export class GlbBuilder {
  constructor() {
    /** @type {any} */
    this.json = { asset: { version: '2.0', generator: 'rea-asset-validator fixtures' }, scene: 0, scenes: [{ nodes: [] }], nodes: [], meshes: [], materials: [], accessors: [], bufferViews: [], buffers: [] };
    /** @type {Buffer[]} */
    this.parts = [];
    this.length = 0;
  }

  /** @param {Buffer} data @param {number} [target] */
  view(data, target) {
    const pad = (4 - (this.length % 4)) % 4;
    if (pad) { this.parts.push(Buffer.alloc(pad)); this.length += pad; }
    this.json.bufferViews.push({ buffer: 0, byteOffset: this.length, byteLength: data.length, ...(target ? { target } : {}) });
    this.parts.push(data); this.length += data.length;
    return this.json.bufferViews.length - 1;
  }

  /** @param {number[]} values @param {string} type @param {number} [ct] @param {boolean} [minmax] */
  accessor(values, type, ct = CT.FLOAT, minmax = false) {
    const n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[/** @type {'SCALAR'} */ (type)];
    const arr = ct === CT.FLOAT ? new Float32Array(values) : ct === CT.U16 ? new Uint16Array(values) : new Uint32Array(values);
    const bv = this.view(Buffer.from(arr.buffer), ct === CT.FLOAT ? 34962 : 34963);
    /** @type {any} */
    const acc = { bufferView: bv, componentType: ct, count: values.length / n, type };
    if (minmax) {
      acc.min = []; acc.max = [];
      for (let k = 0; k < n; k++) { const col = values.filter((_, i) => i % n === k); acc.min.push(Math.min(...col)); acc.max.push(Math.max(...col)); }
    }
    this.json.accessors.push(acc);
    return this.json.accessors.length - 1;
  }

  /** @param {Buffer} png @param {string} name @param {string} [mime] */
  texture(png, name, mime = 'image/png') {
    this.json.images ||= []; this.json.textures ||= []; this.json.samplers ||= [{}];
    this.json.images.push({ name, mimeType: mime, bufferView: this.view(png) });
    this.json.textures.push({ source: this.json.images.length - 1, sampler: 0 });
    return this.json.textures.length - 1;
  }

  /** @param {any} mat */
  material(mat) { this.json.materials.push(mat); return this.json.materials.length - 1; }

  /**
   * @param {{positions:number[], indices?:number[], normals?:number[], uvs?:number[], tangents?:number[], material?:number, name?:string, nodeName?:string, mode?:number}} g
   */
  mesh(g) {
    /** @type {any} */
    const attributes = { POSITION: this.accessor(g.positions, 'VEC3', CT.FLOAT, true) };
    if (g.normals) attributes.NORMAL = this.accessor(g.normals, 'VEC3');
    if (g.uvs) attributes.TEXCOORD_0 = this.accessor(g.uvs, 'VEC2');
    if (g.tangents) attributes.TANGENT = this.accessor(g.tangents, 'VEC4');
    /** @type {any} */
    const prim = { attributes };
    if (g.indices) prim.indices = this.accessor(g.indices, 'SCALAR', CT.U16);
    if (g.material !== undefined) prim.material = g.material;
    if (g.mode !== undefined) prim.mode = g.mode;
    this.json.meshes.push({ name: g.name || `mesh${this.json.meshes.length}`, primitives: [prim] });
    this.json.nodes.push({ name: g.nodeName || g.name || `node${this.json.nodes.length}`, mesh: this.json.meshes.length - 1 });
    this.json.scenes[0].nodes.push(this.json.nodes.length - 1);
    return this.json.meshes.length - 1;
  }

  build() {
    const bin = Buffer.concat(this.parts);
    const binPadded = Buffer.concat([bin, Buffer.alloc((4 - (bin.length % 4)) % 4)]);
    if (binPadded.length) this.json.buffers = [{ byteLength: bin.length }];
    else delete this.json.buffers;
    for (const k of ['meshes', 'materials', 'accessors', 'bufferViews', 'nodes']) if (!this.json[k]?.length) delete this.json[k];
    let text = Buffer.from(JSON.stringify(this.json));
    text = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, 0x20)]);
    const chunks = [chunk(text, 0x4e4f534a)];
    if (binPadded.length) chunks.push(chunk(binPadded, 0x004e4942));
    const body = Buffer.concat(chunks);
    const header = Buffer.alloc(12);
    header.write('glTF', 0, 'ascii'); header.writeUInt32LE(2, 4); header.writeUInt32LE(12 + body.length, 8);
    return Buffer.concat([header, body]);
  }
}

/** @param {Buffer} data @param {number} type */
function chunk(data, type) {
  const h = Buffer.alloc(8);
  h.writeUInt32LE(data.length, 0); h.writeUInt32LE(type, 4);
  return Buffer.concat([h, data]);
}

/** PNG sólido. @param {number} w @param {number} h @param {number[]} rgba */
export function solidPng(w, h, rgba) {
  const ch = rgba.length;
  const px = new Uint8Array(w * h * ch);
  for (let i = 0; i < w * h; i++) px.set(rgba, i * ch);
  return encodePng(w, h, ch, px);
}

/** PNG com ruído determinístico ao redor de uma base. @param {number} w @param {number} h @param {number[]} base @param {number} amp */
export function noisyPng(w, h, base, amp, seed = 7) {
  let s = seed;
  const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const px = new Uint8Array(w * h * base.length);
  for (let i = 0; i < w * h; i++) base.forEach((b, k) => { px[i * base.length + k] = Math.max(0, Math.min(255, Math.round(b + (rnd() - 0.5) * 2 * amp))); });
  return encodePng(w, h, base.length, px);
}

/** Cubo com 24 vértices (normais por face, UV por face = costuras e arestas duras legítimas). @param {number} s */
export function cube(s = 0.1) {
  const faces = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]];
  const positions = []; const normals = []; const uvs = []; const tangents = []; const indices = [];
  for (const n of faces) {
    const t = Math.abs(n[1]) === 1 ? [1, 0, 0] : [-n[2] || 0, 0, n[0] || 0].map((v) => v) ;
    const tt = Math.hypot(...t) ? t : [1, 0, 0];
    const b = [n[1] * tt[2] - n[2] * tt[1], n[2] * tt[0] - n[0] * tt[2], n[0] * tt[1] - n[1] * tt[0]];
    const base = positions.length / 3;
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
      const p = [0, 1, 2].map((k) => (n[k] + (u * 2 - 1) * tt[k] + (v * 2 - 1) * b[k]) * s / 2);
      positions.push(...p); normals.push(...n); uvs.push(u, v); tangents.push(...tt, 1);
    }
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  return { positions, normals, uvs, tangents, indices };
}

/** Esfera UV; smooth=false gera normais por face (facetamento com divisões rasas). @param {number} seg @param {boolean} smooth */
export function sphere(seg, smooth) {
  const P = []; const N = []; const UV = [];
  for (let i = 0; i <= seg; i++) for (let j = 0; j <= seg; j++) {
    const th = (i / seg) * Math.PI; const ph = (j / seg) * 2 * Math.PI;
    const p = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)];
    P.push(p); N.push(p); UV.push([j / seg, i / seg]);
  }
  const tris = [];
  for (let i = 0; i < seg; i++) for (let j = 0; j < seg; j++) {
    const a = i * (seg + 1) + j; const b = a + seg + 1;
    if (i) tris.push([a, b, a + 1]);
    if (i < seg - 1) tris.push([a + 1, b, b + 1]);
  }
  const positions = []; const normals = []; const uvs = []; const indices = [];
  if (smooth) {
    for (let k = 0; k < P.length; k++) { positions.push(...P[k]); normals.push(...N[k]); uvs.push(...UV[k]); }
    for (const t of tris) indices.push(...t);
  } else {
    for (const t of tris) {
      const [a, b, c] = t.map((k) => P[k]);
      const u = [0, 1, 2].map((k) => b[k] - a[k]); const v = [0, 1, 2].map((k) => c[k] - a[k]);
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const l = Math.hypot(...n) || 1;
      for (const k of t) { positions.push(...P[k]); normals.push(...n.map((x) => x / l)); uvs.push(...UV[k]); indices.push(indices.length); }
    }
  }
  return { positions, normals, uvs, indices };
}
