const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'

const PORT = 3025
const MISSION_ROOT = path.resolve(RAIZ + '/docs/missao-03-1b-2-pbr-fix')
const COMP_DIR = path.join(MISSION_ROOT, 'comparador-staging')
const THREE_ROOT = path.resolve(RAIZ + '/premium-web-lab/node_modules/three')
const HDRI_ROOT = path.resolve(RAIZ + '/biblioteca-3d/iluminacao/hdri')

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.hdr': 'application/octet-stream',
  '.png': 'image/png',
  '.csv': 'text/csv; charset=utf-8',
}

function sendSafe(res, baseDir, rel) {
  const clean = decodeURIComponent(rel).replace(/^\/+/, '')
  const fp = path.resolve(baseDir, clean)
  if (!fp.startsWith(baseDir) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
    res.statusCode = 404
    return res.end('Not found')
  }
  res.setHeader('Content-Type', MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream')
  fs.createReadStream(fp).pipe(res)
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0]
  if (urlPath === '/' || urlPath === '/index.html') return sendSafe(res, MISSION_ROOT, 'relatorio-visual.html')
  if (urlPath === '/3d' || urlPath === '/3d/') return sendSafe(res, COMP_DIR, 'viewer.html')
  if (urlPath.startsWith('/comparador-staging/')) return sendSafe(res, COMP_DIR, urlPath.slice('/comparador-staging/'.length))
  if (urlPath.startsWith('/three/')) return sendSafe(res, THREE_ROOT, urlPath.slice('/three/'.length))
  if (urlPath.startsWith('/hdri/')) return sendSafe(res, HDRI_ROOT, urlPath.slice('/hdri/'.length))
  if (urlPath.startsWith('/assets/')) return sendSafe(res, MISSION_ROOT, urlPath.slice('/assets/'.length))
  return sendSafe(res, MISSION_ROOT, urlPath)
})

server.listen(PORT, '127.0.0.1', () => {
  console.log(`STAGING_COMPARATOR_LISTENING http://127.0.0.1:${PORT}`)
})
