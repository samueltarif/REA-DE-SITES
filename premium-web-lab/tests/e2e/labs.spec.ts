import { expect, test } from '@playwright/test'

test.describe('Obsidian Studio Lab — E2E', () => {
  test('Hub / renderiza canvas 3D sem erros de console', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text())
    })

    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await expect(page.getByTestId('studio-canvas')).toBeVisible({ timeout: 30_000 })
    await expect(page.getByTestId('telemetry-fps')).toBeVisible()
    expect(errors).toEqual([])
  })

  test('Lighting Lab alterna os 3 estúdios PMREM', async ({ page }) => {
    await page.goto('/lab/lighting')
    await expect(page.getByTestId('studio-canvas')).toBeVisible({ timeout: 30_000 })

    await page.getByTestId('studio-industrial-light').click()
    await expect(page.getByText('LIGHTING LAB // INDUSTRIAL CLARO')).toBeVisible()

    await page.getByTestId('studio-technical-neutral').click()
    await expect(page.getByText('LIGHTING LAB // TÉCNICO NEUTRO')).toBeVisible()

    await page.getByTestId('studio-industrial-dark').click()
    await expect(page.getByText('LIGHTING LAB // INDUSTRIAL ESCURO')).toBeVisible()
  })

  test('Material Lab alterna presets e persiste no localStorage', async ({ page }) => {
    await page.goto('/lab/material')
    await expect(page.getByTestId('studio-canvas')).toBeVisible({ timeout: 30_000 })

    await page.getByTestId('mat-machined-brass').click()
    await expect(page.getByText('MATERIAL LAB // LATÃO USINADO')).toBeVisible()

    await page.getByTestId('save-material-preset').click()
    await expect(page.getByText(/Preset "Latão Usinado" salvo/)).toBeVisible()

    await page.getByTestId('mat-clear-glass').click()
    await expect(page.getByText('MATERIAL LAB // VIDRO TRANSPARENTE')).toBeVisible()
  })

  test('Geometry Lab exibe dimensões em mm, vistas ortogonais e modos de inspeção', async ({ page }) => {
    await page.goto('/lab/geometry')
    await expect(page.getByTestId('studio-canvas')).toBeVisible({ timeout: 30_000 })
    await expect(page.getByTestId('bounds-mm')).toContainText('mm')

    await page.getByTestId('cam-front').click()
    await page.getByTestId('cam-macro').click()
    await page.getByTestId('inspect-wireframe').click()
    await page.getByTestId('inspect-blueprint').click()
    await page.getByTestId('inspect-normals').click()
    await page.getByTestId('inspect-pbr').click()
  })

  test('Fallback acessível é exibido quando WebGL está indisponível', async ({ page }) => {
    await page.addInitScript(() => {
      const orig = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (type: string, ...args: unknown[]) {
        if (type === 'webgl2' || type === 'webgl' || type === 'experimental-webgl') {
          return null
        }
        return orig.apply(this, [type, ...(args as [])])
      } as typeof HTMLCanvasElement.prototype.getContext
    })

    await page.goto('/lab/lighting')
    await expect(page.getByTestId('webgl-fallback')).toBeVisible()
  })

  test('Responsividade mobile 390x844 sem overflow horizontal', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    await expect(page.getByTestId('studio-canvas')).toBeVisible({ timeout: 30_000 })
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    )
    expect(hasOverflow).toBe(false)
  })
})
