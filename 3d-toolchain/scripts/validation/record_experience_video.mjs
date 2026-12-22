const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import fs from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'

const require = createRequire(RAIZ + '/premium-web-lab/package.json')
const { chromium } = require('@playwright/test')

const BASE_URL = 'http://127.0.0.1:3000/experience/valvula-pro'
const VIDEO_DIR = path.resolve(RAIZ + '/docs/missao-03-assembly-vfx/evidencias/videos')

async function recordClip(name, runFlow) {
  fs.mkdirSync(VIDEO_DIR, { recursive: true })
  const browser = await chromium.launch()
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: { dir: VIDEO_DIR, size: { width: 1280, height: 720 } },
  })
  const page = await context.newPage()
  await page.goto(BASE_URL, { waitUntil: 'networkidle' })
  await page.waitForTimeout(1400)
  await runFlow(page)
  const video = page.video()
  await context.close()
  await browser.close()
  if (video) {
    const srcPath = await video.path()
    const dstPath = path.join(VIDEO_DIR, `${name}.webm`)
    if (fs.existsSync(dstPath)) fs.unlinkSync(dstPath)
    fs.renameSync(srcPath, dstPath)
    console.log(`VIDEO_SAVED ${dstPath}`)
  }
}

async function main() {
  await recordClip('animacao-montagem-reversa', async (page) => {
    await page.getByTestId('commercial-chapter-1').click()
    await page.getByTestId('exp-slider-explode').fill('0')
    await page.getByTestId('exp-play-explode').click()
    await page.waitForTimeout(3200)
    await page.getByTestId('part-chip-Valve_ControlBall').click()
    await page.waitForTimeout(900)
    await page.getByTestId('exp-play-assemble').click()
    await page.waitForTimeout(3200)
  })

  await recordClip('animacao-vfx-agua-gas-vapor', async (page) => {
    await page.getByTestId('commercial-chapter-2').click()
    await page.waitForTimeout(1400)
    await page.getByTestId('exp-slider-open').fill('0.15')
    await page.waitForTimeout(1100)
    await page.getByTestId('exp-slider-open').fill('1')
    await page.waitForTimeout(900)
    await page.getByTestId('commercial-chapter-3').click()
    await page.waitForTimeout(1600)
  })
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
