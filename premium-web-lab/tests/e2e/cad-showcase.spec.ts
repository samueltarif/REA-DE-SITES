const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { writeFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'

const EVIDENCE_DIR = RAIZ + '/docs/missao-02-5/evidencias'

test.describe('CAD Showcase — Pipeline FreeCAD -> Blender -> GLB', () => {
  test('carrega flange-demo.glb com escala exata em mm e captura Hero + Macro', async ({ page }) => {
    test.setTimeout(120_000)
    const consoleErrors: string[] = []
    let glbStatus = 0
    page.on('pageerror', (err) => consoleErrors.push(err.message))
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })
    page.on('response', (res) => {
      if (res.url().includes('/models/flange-demo.glb')) glbStatus = res.status()
    })

    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/lab/cad-showcase')
    await expect(page.getByTestId('studio-canvas')).toBeVisible({ timeout: 30_000 })
    await expect(page.getByTestId('cad-bounds-mm')).toContainText('180 mm', { timeout: 30_000 })
    await expect(page.getByTestId('cad-bounds-mm')).toContainText('43 mm')
    expect(glbStatus).toBe(200)

    await page.waitForTimeout(800)
    await page.screenshot({ path: `${EVIDENCE_DIR}/web-flange-hero-desktop.png` })

    await page.getByTestId('cam-macro').click()
    await page.waitForTimeout(700)
    await page.screenshot({ path: `${EVIDENCE_DIR}/web-flange-macro-desktop.png` })
    expect(consoleErrors).toEqual([])
  })

  test('alterna acabamentos PBR, estúdios e câmera 3D controlada por scroll', async ({ page }) => {
    test.setTimeout(150_000)
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/lab/cad-showcase')
    await expect(page.getByTestId('cad-bounds-mm')).toContainText('180 mm', { timeout: 30_000 })

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.65))
    await page.waitForTimeout(700)
    const chapterBadge = await page.getByTestId('active-chapter-badge').innerText()
    expect(chapterBadge).toMatch(/CAP\. 0[2-4]/)
    await page.screenshot({ path: `${EVIDENCE_DIR}/web-flange-scroll-chapter.png` })

    await page.evaluate(() => window.scrollTo(0, 0))
    await page.getByTestId('finish-brushed-stainless').click()
    await page.getByTestId('showcase-studio-industrial-light').click()
    await page.waitForTimeout(900)
    await page.screenshot({ path: `${EVIDENCE_DIR}/web-flange-brushed-light.png` })

    await page.getByTestId('finish-glb-original').click()
    await expect(page.getByTestId('finish-glb-original')).toHaveClass(/border-studio-accent/)
  })

  test('diferencia configurações reais Alto vs Ultra, persiste em reload e coleta métricas', async ({ page }) => {
    test.setTimeout(90_000)
    const consoleErrors: string[] = []
    page.on('pageerror', (err) => consoleErrors.push(err.message))
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })

    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/lab/cad-showcase')
    await expect(page.getByTestId('cad-bounds-mm')).toContainText('180 mm', { timeout: 15_000 })

    await page.getByTestId('quality-select').selectOption('high')
    await page.waitForTimeout(500)
    const highConfig = await page.getByTestId('telemetry-render-config').innerText()
    const highDpr = await page.getByTestId('telemetry-dpr').innerText()

    await page.getByTestId('quality-select').selectOption('ultra')
    await page.waitForTimeout(500)
    const ultraConfig = await page.getByTestId('telemetry-render-config').innerText()
    const ultraDpr = await page.getByTestId('telemetry-dpr').innerText()
    expect(ultraConfig).not.toEqual(highConfig)

    await page.reload()
    await expect(page.getByTestId('quality-select')).toHaveValue('ultra')
    await expect(page.getByTestId('cad-bounds-mm')).toContainText('180 mm', { timeout: 15_000 })
    await page.waitForTimeout(800)

    const metrics = {
      environment: 'Playwright Headless Chromium (SwiftShader software WebGL2, não representa GPU real)',
      viewport: '1440x900',
      boundsText: await page.getByTestId('cad-bounds-mm').innerText(),
      fpsText: await page.getByTestId('telemetry-fps').innerText(),
      frameText: await page.getByTestId('telemetry-frame').innerText(),
      callsText: await page.getByTestId('telemetry-calls').innerText(),
      high: { renderConfig: highConfig, dpr: highDpr },
      ultra: { renderConfig: ultraConfig, dpr: ultraDpr },
      consoleErrors
    }
    writeFileSync(`${EVIDENCE_DIR}/web-cad-showcase-metrics.json`, JSON.stringify(metrics, null, 2))
    expect(consoleErrors).toEqual([])
  })

  test('CAD Showcase responsivo em mobile 390x844 sem overflow horizontal', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/lab/cad-showcase')
    await expect(page.getByTestId('studio-canvas')).toBeVisible({ timeout: 30_000 })
    await expect(page.getByTestId('cad-bounds-mm')).toContainText('180 mm', { timeout: 30_000 })
    await page.waitForTimeout(700)

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    )
    expect(hasOverflow).toBe(false)
    await page.screenshot({ path: `${EVIDENCE_DIR}/web-flange-mobile.png` })
  })
})
