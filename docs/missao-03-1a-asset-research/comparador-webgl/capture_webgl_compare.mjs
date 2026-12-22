const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import fs from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'

const require = createRequire(RAIZ + '/premium-web-lab/package.json')
const { chromium } = require('@playwright/test')

const BASE = 'http://127.0.0.1:3015/'
const NAV_DIR = path.resolve(RAIZ + '/docs/missao-03-1a-asset-research/evidencias/navegador')
const METRICS_FILE = path.resolve(RAIZ + '/docs/missao-03-1a-asset-research/evidencias/metricas/webgl-compare-metrics.json')

async function main() {
  fs.mkdirSync(NAV_DIR, { recursive: true })
  fs.mkdirSync(path.dirname(METRICS_FILE), { recursive: true })

  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })

  const results = []
  for (const model of ['exp1', 'exp2', 'exp3']) {
    for (const mode of ['raw', 'lit', 'optimized']) {
      await page.goto(`${BASE}?model=${model}&mode=${mode}`)
      await page.waitForFunction(() => window.__COMPARE_READY === true, null, { timeout: 60_000 })
      await page.waitForTimeout(500)
      const metrics = await page.evaluate(() => window.__COMPARE_METRICS)
      const shotPath = path.join(NAV_DIR, `${model}-webgl-${mode}.png`)
      await page.screenshot({ path: shotPath })
      results.push({ ...metrics, screenshot: shotPath })
      console.log(`CAPTURED ${model} ${mode} tris=${metrics.triangles} draws=${metrics.drawCalls}`)
    }
  }

  await browser.close()
  fs.writeFileSync(METRICS_FILE, JSON.stringify({ capturedAt: new Date().toISOString(), errors, results }, null, 2))
  if (errors.length) throw new Error(`Console errors: ${errors.join('; ')}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
