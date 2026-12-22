const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(RAIZ + '/premium-web-lab/package.json')
const { chromium } = require('@playwright/test')

const phase = process.argv[2] === 'depois' ? 'depois' : 'antes'
const baseUrl = 'http://127.0.0.1:3000'
const outDir = `${RAIZ}/docs/missao-03-assembly-vfx/evidencias/${phase}`
mkdirSync(outDir, { recursive: true })

async function run() {
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const report = { phase, capturedAt: new Date().toISOString(), telemetry: {} }

  // 1. CAD Showcase
  await page.goto(`${baseUrl}/lab/cad-showcase`)
  await page.getByTestId('cad-bounds-mm').waitFor({ timeout: 20_000 })
  await page.waitForTimeout(900)
  await page.screenshot({ path: `${outDir}/${phase}-cad-showcase-original.png` })

  await page.getByTestId('finish-brushed-stainless').click()
  await page.waitForTimeout(900)
  await page.screenshot({ path: `${outDir}/${phase}-cad-showcase-brushed.png` })

  await page.getByTestId('finish-machined-brass').click()
  await page.waitForTimeout(900)
  await page.screenshot({ path: `${outDir}/${phase}-cad-showcase-brass.png` })

  // 2. Geometry Lab (G-01 + threaded connection + rubber + glass + wireframe)
  await page.goto(`${baseUrl}/lab/geometry`)
  await page.getByTestId('bounds-mm').waitFor({ timeout: 20_000 })
  await page.waitForTimeout(900)
  await page.screenshot({ path: `${outDir}/${phase}-geometry-default.png` })

  const matSelect = page.locator('select').nth(1)
  await matSelect.selectOption('rubber')
  await page.waitForTimeout(800)
  await page.screenshot({ path: `${outDir}/${phase}-geometry-rubber.png` })

  await matSelect.selectOption('clear-glass')
  await page.waitForTimeout(800)
  await page.screenshot({ path: `${outDir}/${phase}-geometry-glass.png` })

  await matSelect.selectOption('original')
  await page.getByTestId('inspect-wireframe').click()
  await page.waitForTimeout(900)
  report.telemetry.wireframeCalls = await page.getByTestId('telemetry-calls').innerText()
  report.telemetry.wireframeTopBar = await page.locator('header').innerText()
  await page.screenshot({ path: `${outDir}/${phase}-geometry-wireframe.png` })

  // 3. Material Lab
  await page.goto(`${baseUrl}/lab/material`)
  await page.getByTestId('mat-brushed-stainless').waitFor({ timeout: 20_000 })
  await page.waitForTimeout(900)
  await page.screenshot({ path: `${outDir}/${phase}-material-brushed.png` })

  await page.getByTestId('mat-rubber').click()
  await page.waitForTimeout(800)
  await page.screenshot({ path: `${outDir}/${phase}-material-rubber.png` })

  await page.getByTestId('mat-clear-glass').click()
  await page.waitForTimeout(800)
  await page.screenshot({ path: `${outDir}/${phase}-material-glass.png` })

  writeFileSync(`${outDir}/${phase}-metrics.json`, JSON.stringify(report, null, 2))
  await browser.close()
  console.log(`CAPTURE_${phase.toUpperCase()}_OK`)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
