const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import fs from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'

const require = createRequire(RAIZ + '/premium-web-lab/package.json')
const { chromium } = require('@playwright/test')

const BASE = 'http://127.0.0.1:3000'
const ROOT = path.resolve(RAIZ + '/docs/missao-03-1b-2-pbr-fix')
const NAV_DIR = path.join(ROOT, 'evidencias', 'navegador')
const METRICS_FILE = path.join(ROOT, 'metricas', 'browser-validation.json')
const STG_VALVE = path.join(ROOT, 'staging', 'valve-demo', 'valve-demo.glb')
const STG_FLANGE = path.join(ROOT, 'staging', 'flange-demo', 'flange-demo.glb')

async function runValve(browser, variant) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  if (variant === 'depois') {
    const buf = fs.readFileSync(STG_VALVE)
    await page.route('**/models/valve-demo.glb', (r) => r.fulfill({ status: 200, contentType: 'model/gltf-binary', body: buf }))
  }
  const t0 = Date.now()
  await page.goto(`${BASE}/experience/valvula-pro`, { waitUntil: 'networkidle' })
  await page.locator('[data-testid="part-chip-Valve_BodyCore"]').waitFor({ timeout: 45_000 })
  await page.waitForTimeout(800)
  const loadMs = Date.now() - t0

  await page.selectOption('[data-testid="quality-select"]', 'economic')
  await page.waitForTimeout(300)
  await page.screenshot({ path: path.join(NAV_DIR, `valvula-pro-${variant}-hero.png`) })

  // Zoom / rotacao + selecao de componente
  const box = await page.locator('canvas').first().boundingBox()
  await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5)
  await page.mouse.down(); await page.mouse.move(box.x + box.width * 0.62, box.y + box.height * 0.45, { steps: 6 }); await page.mouse.up()
  await page.mouse.wheel(0, -180)
  await page.locator('[data-testid="part-chip-Valve_ControlBall"]').click()
  await page.waitForTimeout(250)

  // Corte interno + VFX
  await page.locator('[data-testid="exp-toggle-cutaway"]').click()
  await page.locator('[data-testid="vfx-toggle-water"]').click()
  await page.locator('[data-testid="vfx-toggle-gas"]').click()
  await page.locator('[data-testid="vfx-toggle-vapor"]').click()
  await page.waitForTimeout(450)
  await page.screenshot({ path: path.join(NAV_DIR, `valvula-pro-${variant}-cutaway-vfx.png`) })

  // Desmontar / explodida + voltar qualidade para ultra e validar persistencia
  await page.locator('[data-testid="exp-slider-explode"]').evaluate((el) => { el.value = '1'; el.dispatchEvent(new Event('input', { bubbles: true })) })
  await page.waitForTimeout(400)
  await page.screenshot({ path: path.join(NAV_DIR, `valvula-pro-${variant}-explodida.png`) })

  await page.selectOption('[data-testid="quality-select"]', 'ultra')
  await page.waitForTimeout(200)
  await page.reload({ waitUntil: 'networkidle' })
  await page.locator('[data-testid="quality-select"]').waitFor({ timeout: 30_000 })
  const persistedQuality = await page.locator('[data-testid="quality-select"]').inputValue()
  const fpsText = await page.locator('[data-testid="exp-telemetry-fps"]').textContent()
  const glInfo = await page.evaluate(() => {
    const c = document.createElement('canvas')
    const gl = c.getContext('webgl2') || c.getContext('webgl')
    const dbg = gl?.getExtension('WEBGL_debug_renderer_info')
    return {
      dpr: window.devicePixelRatio,
      renderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl?.getParameter(gl.RENDERER),
    }
  })
  await ctx.close()
  return { route: '/experience/valvula-pro', variant, loadMs, persistedQuality, fpsText: fpsText?.trim(), ...glInfo, errors }
}

async function runFlange(browser, variant) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  if (variant === 'depois') {
    const buf = fs.readFileSync(STG_FLANGE)
    await page.route('**/models/flange-demo.glb', (r) => r.fulfill({ status: 200, contentType: 'model/gltf-binary', body: buf }))
  }
  const t0 = Date.now()
  await page.goto(`${BASE}/lab/cad-showcase`, { waitUntil: 'networkidle' })
  await page.waitForSelector('canvas', { timeout: 30_000 })
  await page.waitForTimeout(1000)
  const loadMs = Date.now() - t0
  await page.screenshot({ path: path.join(NAV_DIR, `cad-showcase-${variant}-hero.png`) })
  await ctx.close()
  return { route: '/lab/cad-showcase', variant, loadMs, errors }
}

async function main() {
  fs.mkdirSync(NAV_DIR, { recursive: true })
  const browser = await chromium.launch()
  const results = [
    await runValve(browser, 'antes'),
    await runValve(browser, 'depois'),
    await runFlange(browser, 'antes'),
    await runFlange(browser, 'depois'),
  ]
  await browser.close()
  fs.writeFileSync(METRICS_FILE, JSON.stringify({ capturedAt: new Date().toISOString(), results }, null, 2))
  console.log('BROWSER_PBR_VALIDATION_OK', results.map((r) => `${r.route}:${r.variant}:errs=${r.errors.length}`).join(' | '))
  if (results.some((r) => r.errors.length > 0)) process.exit(1)
}

main().catch((e) => { console.error(e); process.exit(1) })
