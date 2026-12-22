const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'

const PORT = 3015
const ROOTS = {
  '/three/': path.resolve(RAIZ + '/premium-web-lab/node_modules/three'),
  '/lib/': path.resolve(RAIZ + '/biblioteca-3d'),
  '/': path.resolve(RAIZ + '/docs/missao-03-1a-asset-research/comparador-webgl'),
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.hdr': 'application/octet-stream',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.css': 'text/css; charset=utf-8',
}

function resolveFile(reqUrl) {
  const cleanUrl = decodeURIComponent((reqUrl || '/').split('?')[0])
  for (const [prefix, dir] of Object.entries(ROOTS)) {
    if (cleanUrl.startsWith(prefix)) {
      const rel = cleanUrl.slice(prefix.length) || 'index.html'
      const full = path.resolve(dir, rel)
      if (full.startsWith(dir) && fs.existsSync(full) && fs.statSync(full).isFile()) {
        return full
      }
    }
  }
  return null
}

const server = http.createServer((req, res) => {
  const filePath = resolveFile(req.url)
  if (!filePath) {
    res.writeHead(404)
    res.end('Not found')
    return
  }
  const ext = path.extname(filePath).toLowerCase()
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-store' })
  fs.createReadStream(filePath).pipe(res)
})

server.listen(PORT, '127.0.0.1', () => {
  console.log(`COMPARE_SERVER_LISTENING http://127.0.0.1:${PORT}`)
})
