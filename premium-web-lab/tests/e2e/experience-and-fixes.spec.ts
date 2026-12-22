const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from '@playwright/test'

const EVIDENCES = path.resolve(RAIZ + '/docs/missao-03-assembly-vfx/evidencias')

test.describe('Fase A Fixes + Valve Commercial Experience & VFX', () => {
  test('verifies CAD Showcase & Geometry Lab material overrides and wireframe line counter', async ({ page }) => {
    test.setTimeout(90_000)
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })

    await page.goto('/lab/cad-showcase')
    await expect(page.getByTestId('studio-canvas')).toBeVisible()
    await page.waitForTimeout(800)
    await page.getByTestId('finish-machined-brass').click()
    await expect(page.getByTestId('active-material-debug')).toContainText('#d4ae66')

    await page.goto('/lab/geometry')
    await expect(page.getByTestId('studio-canvas')).toBeVisible()
    await page.waitForTimeout(800)
    await page.getByTestId('geometry-material-select').selectOption('rubber')
    await expect(page.getByTestId('geometry-material-debug')).toContainText('#1a1d23 | R=0.88')
    await page.getByTestId('geometry-material-select').selectOption('clear-glass')
    await expect(page.getByTestId('geometry-material-debug')).toContainText('T=0.92')

    await page.getByTestId('inspect-wireframe').click()
    await expect(page.getByTestId('telemetry-lines')).toContainText('linhas')
    expect(errors).toEqual([])
  })

  test('validates /experience/valvula-pro assembly, VFX, scroll chapters, CTA and saves screenshots', async ({ page }) => {
    test.setTimeout(240_000)
    fs.mkdirSync(EVIDENCES, { recursive: true })
    const errors: string[] = []
    let glbStatus = 0
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
    page.on('response', (res) => { if (res.url().includes('/models/valve-demo.glb')) glbStatus = res.status() })

    await page.goto('/experience/valvula-pro')
    await expect(page.getByTestId('studio-canvas')).toBeVisible()
    await page.waitForTimeout(1600)
    expect(glbStatus).toBe(200)
    await page.screenshot({ path: path.join(EVIDENCES, 'comercial-hero-desktop.png') })

    // Reversible scroll forward then back
    const maxY = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)
    await page.evaluate((y) => window.scrollTo(0, y), Math.round(maxY * 0.48))
    await page.waitForTimeout(700)
    await page.evaluate((y) => window.scrollTo(0, y), Math.round(maxY * 0.12))
    await page.waitForTimeout(500)

    // Exploded view & part highlight (reframe camera using chapter 2 so top lever fits)
    await page.getByTestId('commercial-chapter-1').click()
    await page.getByTestId('exp-slider-explode').fill('1')
    await page.getByTestId('part-chip-Valve_ControlBall').click()
    await expect(page.getByTestId('selected-part-callout')).toContainText('Esfera de Controle')
    await page.waitForTimeout(650)
    await page.screenshot({ path: path.join(EVIDENCES, 'comercial-exploded.png') })

    // Reverse reassembly + Cutaway + Water VFX + Opening modulation
    await page.getByTestId('commercial-chapter-2').click()
    await page.getByTestId('exp-slider-explode').fill('0')
    await page.getByTestId('exp-slider-open').fill('0.85')
    await page.waitForTimeout(750)
    await page.screenshot({ path: path.join(EVIDENCES, 'comercial-cutaway-water.png') })

    // Gas (illustrative) + Vapor VFX
    await page.getByTestId('commercial-chapter-3').click()
    await expect(page.getByTestId('gas-illustrative-notice')).toBeVisible()
    await page.waitForTimeout(750)
    await page.screenshot({ path: path.join(EVIDENCES, 'comercial-gas-vapor.png') })

    // CTA Drawer + Escape close
    await page.getByTestId('exp-open-cta').click()
    await expect(page.getByTestId('quote-modal')).toBeVisible()
    await page.getByTestId('quote-input-company').fill('Indústria Piloto S/A')
    await page.screenshot({ path: path.join(EVIDENCES, 'comercial-cta-desktop.png') })
    await page.keyboard.press('Escape')
    await expect(page.getByTestId('quote-modal')).toBeHidden()

    const fpsText = await page.getByTestId('exp-telemetry-fps').textContent()
    fs.writeFileSync(
      path.join(EVIDENCES, 'missao-03-performance-metrics.json'),
      JSON.stringify({
        environment: 'Playwright Chromium Headless (SwiftShader / CPU)',
        viewport: '1440x900',
        valveGlbStatus: glbStatus,
        telemetryBadge: fpsText?.trim() ?? '',
        measuredAt: new Date().toISOString()
      }, null, 2)
    )
    expect(errors).toEqual([])
  })

  test('supports mobile 390x844 without overflow, reduced motion and WebGL fallback', async ({ browser }) => {
    test.setTimeout(60_000)
    const mobCtx = await browser.newContext({ viewport: { width: 390, height: 844 } })
    const mobPage = await mobCtx.newPage()
    await mobPage.goto('/experience/valvula-pro')
    await expect(mobPage.getByTestId('studio-canvas')).toBeVisible()
    await mobPage.waitForTimeout(1000)
    const overflow = await mobPage.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)
    expect(overflow).toBe(false)
    await mobPage.screenshot({ path: path.join(EVIDENCES, 'comercial-mobile.png') })
    await mobCtx.close()

    const rmCtx = await browser.newContext({ reducedMotion: 'reduce' })
    const rmPage = await rmCtx.newPage()
    await rmPage.goto('/experience/valvula-pro')
    await expect(rmPage.getByTestId('exp-toggle-scroll')).toContainText('Controle Livre')
    await rmCtx.close()

    const fbCtx = await browser.newContext()
    const fbPage = await fbCtx.newPage()
    await fbPage.addInitScript(() => {
      const orig = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (type: string, ...args: unknown[]) {
        if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') return null
        return orig.apply(this, [type, ...(args as [])] as never)
      }
    })
    await fbPage.goto('/experience/valvula-pro')
    await expect(fbPage.getByTestId('webgl-fallback')).toBeVisible()
    await fbCtx.close()
  })
})
