// @ts-check
// Carrega um asset (GLB ou glTF + recursos externos locais) em uma estrutura única para os inspetores.
// Nunca executa código nem acessa rede: URIs http(s) são registradas como não verificadas.
import { readFileSync, existsSync, statSync } from 'node:fs';
import { dirname, extname, resolve, relative, isAbsolute } from 'node:path';
import { readGlb } from './glbReader.mjs';
import { Collector } from './result.mjs';
import { sha256 } from './files.mjs';

/**
 * @typedef {Object} Asset
 * @property {string} name
 * @property {string|null} path
 * @property {number} bytes
 * @property {string} sha256
 * @property {boolean} ok
 * @property {any} json
 * @property {(i:number)=>Buffer|null} buffer   dados do buffer i (null se indisponível)
 * @property {(i:number)=>{data:Buffer|null, external:boolean, uri?:string}} imageBytes
 * @property {import('./result.mjs').Check[]} checks
 * @property {any} container
 */

/**
 * @param {string|Buffer} input caminho ou Buffer (testes)
 * @param {string} [name]
 * @returns {Asset}
 */
export function loadAsset(input, name) {
  const path = typeof input === 'string' ? resolve(input) : null;
  const raw = typeof input === 'string' ? readFileSync(input) : input;
  const baseDir = path ? dirname(path) : null;
  const isGltf = path ? extname(path).toLowerCase() === '.gltf' : raw[0] === 0x7b;
  const c = new Collector();
  /** @type {any} */
  let container = null;
  let json = null;
  /** @type {Buffer|null} */
  let bin = null;
  if (isGltf) {
    try { json = JSON.parse(raw.toString('utf8')); c.pass('GLTF_JSON_PARSE', 'estrutura', 'Arquivo .gltf legível.'); }
    catch (e) { c.fail('GLTF_JSON_PARSE', 'estrutura', 'P0', `JSON inválido: ${/** @type {Error} */ (e).message}`, { nature: 'ERRO_COMPROVADO' }); }
  } else {
    container = readGlb(raw);
    c.merge(container.checks);
    json = container.json;
    bin = container.bin;
  }
  /** @type {Map<string, Buffer|null>} */
  const cache = new Map();
  /** @param {string} uri */
  const resolveUri = (uri) => {
    if (cache.has(uri)) return cache.get(uri) ?? null;
    let data = null;
    if (uri.startsWith('data:')) data = Buffer.from(uri.slice(uri.indexOf(',') + 1), uri.includes(';base64,') ? 'base64' : 'utf8');
    else if (!/^[a-z]+:\/\//i.test(uri) && baseDir) {
      const target = resolve(baseDir, decodeURIComponent(uri));
      const rel = relative(baseDir, target);
      const inside = !rel.startsWith('..') && !isAbsolute(rel);
      if (inside && existsSync(target) && statSync(target).isFile()) data = readFileSync(target);
    }
    cache.set(uri, data);
    return data;
  };
  const buffers = json?.buffers || [];
  /** @param {number} i */
  const buffer = (i) => {
    const b = buffers[i];
    if (!b) return null;
    if (b.uri === undefined) return i === 0 ? bin : null;
    return resolveUri(b.uri);
  };
  /** @param {number} i */
  const imageBytes = (i) => {
    const img = json?.images?.[i];
    if (!img) return { data: null, external: false };
    if (img.uri !== undefined) return { data: resolveUri(img.uri), external: !img.uri.startsWith('data:'), uri: img.uri.startsWith('data:') ? 'data:' : img.uri };
    const bv = json.bufferViews?.[img.bufferView];
    const src = bv ? buffer(bv.buffer) : null;
    if (!bv || !src) return { data: null, external: false };
    const start = bv.byteOffset || 0;
    if (start + bv.byteLength > src.length) return { data: null, external: false };
    return { data: src.subarray(start, start + bv.byteLength), external: false };
  };
  return {
    name: name || (path ? path : 'buffer'),
    path,
    bytes: raw.length,
    sha256: sha256(raw),
    ok: !!json,
    json,
    buffer,
    imageBytes,
    checks: c.items,
    container,
  };
}
