// @ts-check
// Utilidades de arquivos: hash SHA-256, descoberta de GLBs e instantâneo de integridade.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { extname, join, relative } from 'node:path';

/** @param {Uint8Array} data */
export function sha256(data) {
  return createHash('sha256').update(data).digest('hex');
}

/** @param {string} file */
export function sha256File(file) {
  return sha256(readFileSync(file));
}

/**
 * Lista arquivos com as extensões dadas, sem descer em diretórios excluídos.
 * @param {string} root @param {{extensions:string[], excludeDirs:string[]}} opts
 * @returns {string[]}
 */
export function discover(root, opts) {
  if (!existsSync(root)) throw new Error(`Caminho inexistente: ${root}`);
  if (statSync(root).isFile()) return [root];
  const exts = opts.extensions.map((e) => e.toLowerCase());
  const excluded = new Set(opts.excludeDirs);
  /** @type {string[]} */
  const out = [];
  /** @param {string} dir */
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!excluded.has(entry.name)) walk(full);
      } else if (exts.includes(extname(entry.name).toLowerCase())) out.push(full);
    }
  };
  walk(root);
  return out.sort();
}

/**
 * Instantâneo de integridade (hash + tamanho + data) de uma lista de arquivos.
 * @param {string[]} files @param {string} base
 */
export function snapshot(files, base) {
  return files.map((f) => {
    if (!existsSync(f)) return { arquivo: relative(base, f), existe: false };
    const st = statSync(f);
    return { arquivo: relative(base, f), existe: true, bytes: st.size, modificadoEm: st.mtime.toISOString(), sha256: sha256File(f) };
  });
}

/**
 * Compara dois instantâneos (antes × depois).
 * @param {any[]} before @param {any[]} after
 */
export function compareSnapshots(before, after) {
  const map = new Map(after.map((a) => [a.arquivo, a]));
  const rows = before.map((b) => {
    const a = map.get(b.arquivo);
    const igual = !!a && a.existe === b.existe && a.sha256 === b.sha256 && a.bytes === b.bytes;
    return { arquivo: b.arquivo, sha256Antes: b.sha256, sha256Depois: a?.sha256, igual };
  });
  return { total: rows.length, preservados: rows.filter((r) => r.igual).length, alterados: rows.filter((r) => !r.igual), linhas: rows };
}
