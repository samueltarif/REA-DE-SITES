// Laboratório local do catálogo. Só este computador acessa (127.0.0.1). Uso: node servidor.mjs [porta]
import { createServer } from "node:http";
import { readFile, readdir, stat } from "node:fs/promises";
import { createReadStream } from "node:fs";
import { dirname, extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const RAIZ = dirname(fileURLToPath(import.meta.url)), PUBLICO = join(RAIZ, "publico"), PRODUTOS = join(RAIZ, "produtos");
const PORTA = Number(process.argv[2] ?? 3160);
const TIPOS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".glb": "model/gltf-binary", ".hdr": "application/octet-stream", ".jpg": "image/jpeg", ".txt": "text/plain; charset=utf-8" };
const CSP = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; connect-src 'self' blob:; base-uri 'none'; form-action 'none'; frame-ancestors 'self'";
const SLUG = /^[a-z0-9-]+$/;

/** Arquivos restritos vêm do pacote privado e podem não existir neste computador. */
const existe = async (slug, nome) => {
  const mapa = JSON.parse(await readFile(join(PRODUTOS, slug, "arquivos.json"), "utf8"));
  return Object.hasOwn(mapa, nome) && !!(await stat(resolve(RAIZ, mapa[nome])).catch(() => null));
};

/** Dados do produto, só com as referências presentes neste computador. */
async function produto(slug) {
  const p = JSON.parse(await readFile(join(PRODUTOS, slug, "produto.json"), "utf8"));
  const presentes = await Promise.all(p.referencias.map((r) => existe(slug, r.imagem ?? r.arquivo)));
  return { ...p, referencias: p.referencias.filter((_, i) => presentes[i]), disponivel: await existe(slug, "computador.glb") };
}

async function lista() {
  const itens = [];
  for (const slug of (await readdir(PRODUTOS)).filter((s) => SLUG.test(s))) {
    const p = await produto(slug);
    itens.push({ slug, nome: p.nome, codigo: p.codigo, fabricante: p.fabricante, disponivel: p.disponivel });
  }
  return itens;
}

/** Caminho em disco para uma URL. Arquivos pesados vêm de arquivos.json (lista fechada), sem cópias. */
async function resolver(url) {
  if (url === "/catalogo" || url === "/catalogo/") return join(PUBLICO, "indice.html");
  let m = url.match(/^\/catalogo\/([a-z0-9-]+)\/?$/);
  if (m) return (await stat(join(PRODUTOS, m[1])).catch(() => null)) && join(PUBLICO, "index.html");
  m = url.match(/^\/produtos\/([a-z0-9-]+)\/([a-z0-9.-]+)$/);
  if (m) {
    const mapa = JSON.parse(await readFile(join(PRODUTOS, m[1], "arquivos.json"), "utf8").catch(() => "{}"));
    return Object.hasOwn(mapa, m[2]) ? resolve(RAIZ, mapa[m[2]]) : null;
  }
  const alvo = normalize(join(PUBLICO, url));
  return alvo.startsWith(PUBLICO) ? alvo : null;
}

createServer(async (req, res) => {
  try {
    if (!["GET", "HEAD"].includes(req.method)) { res.writeHead(405).end(); return; }
    const url = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (url === "/") { res.writeHead(302, { Location: "/catalogo" }).end(); return; }
    const cab = { "Content-Security-Policy": CSP, "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer", "Cache-Control": "no-cache" };
    if (url === "/api/produtos") { res.writeHead(200, { ...cab, "Content-Type": TIPOS[".json"] }).end(JSON.stringify(await lista())); return; }
    const dados = url.match(/^\/produtos\/([a-z0-9-]+)\/produto\.json$/)?.[1];
    if (dados && await stat(join(PRODUTOS, dados)).catch(() => null)) { res.writeHead(200, { ...cab, "Content-Type": TIPOS[".json"] }).end(JSON.stringify(await produto(dados))); return; }
    const arq = await resolver(url), info = arq && await stat(arq).catch(() => null);
    if (!info?.isFile()) { res.writeHead(404, { ...cab, "Content-Type": "text/plain; charset=utf-8" }).end("Não encontrado"); return; }
    const etag = `"${info.size.toString(36)}-${Math.round(info.mtimeMs).toString(36)}"`, tipo = TIPOS[extname(arq)] ?? "application/octet-stream";
    Object.assign(cab, { ETag: etag, "Content-Type": tipo });
    if (req.headers["if-none-match"] === etag) { res.writeHead(304, cab).end(); return; }
    if (/text|json/.test(tipo) && /gzip/.test(req.headers["accept-encoding"] ?? "")) {
      const corpo = gzipSync(await readFile(arq));
      res.writeHead(200, { ...cab, "Content-Encoding": "gzip", "Content-Length": corpo.length }).end(req.method === "HEAD" ? undefined : corpo);
      return;
    }
    res.writeHead(200, { ...cab, "Content-Length": info.size });
    if (req.method === "HEAD") res.end(); else createReadStream(arq).pipe(res);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) res.writeHead(500);
    res.end();
  }
}).listen(PORTA, "127.0.0.1", () => console.log(`Laboratório em http://127.0.0.1:${PORTA}/catalogo`));
