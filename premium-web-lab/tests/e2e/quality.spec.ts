import { expect, test } from '@playwright/test'

async function getCanvasPixelWidth(page: import('@playwright/test').Page): Promise<number> {
  return page.getByTestId('studio-canvas').evaluate((el) => (el as HTMLCanvasElement).width)
}

test.describe('Controlador de Qualidade Gráfica — Persistência e Estabilidade', () => {
  test('Ultra permanece fixo por mais de 60 segundos sem retornar para Alto', async ({ page }) => {
    test.setTimeout(130_000)
    await page.goto('/')
    await expect(page.getByTestId('studio-canvas')).toBeVisible({ timeout: 30_000 })

    await page.getByTestId('quality-select').selectOption('ultra')
    await expect(page.getByTestId('applied-quality-badge')).toHaveText('Fixo: Ultra')
    await expect(page.getByTestId('telemetry-dpr')).toContainText('DPR 1.50')

    const persisted = await page.evaluate(() =>
      localStorage.getItem('obsidian-studio:quality-mode:v1')
    )
    expect(persisted).toBe('ultra')

    // Amostra contínua por 62 segundos sob FPS reduzido em SwiftShader
    for (let i = 0; i < 6; i++) {
      await page.waitForTimeout(10_500)
      await expect(page.getByTestId('quality-select')).toHaveValue('ultra')
      await expect(page.getByTestId('applied-quality-badge')).toHaveText('Fixo: Ultra')
      await expect(page.getByTestId('telemetry-dpr')).toContainText('DPR 1.50')
    }
  })

  test('Econômico, Alto e Ultra aplicam configurações reais distintas e permanecem fixos', async ({ page }) => {
    await page.goto('/lab/lighting')
    await expect(page.getByTestId('studio-canvas')).toBeVisible({ timeout: 30_000 })

    await page.getByTestId('quality-select').selectOption('economic')
    await expect(page.getByTestId('applied-quality-badge')).toHaveText('Fixo: Econômico')
    await expect(page.getByTestId('telemetry-dpr')).toContainText('DPR 0.85')
    await expect(page.getByTestId('telemetry-render-config')).toContainText('Shadow 1024 · MSAA 0x')
    const econWidth = await getCanvasPixelWidth(page)

    await page.waitForTimeout(1500)
    await expect(page.getByTestId('quality-select')).toHaveValue('economic')

    await page.getByTestId('quality-select').selectOption('high')
    await expect(page.getByTestId('applied-quality-badge')).toHaveText('Fixo: Alto')
    await expect(page.getByTestId('telemetry-dpr')).toContainText('DPR 1.00')
    await expect(page.getByTestId('telemetry-render-config')).toContainText('Shadow 2048')
    const highWidth = await getCanvasPixelWidth(page)

    await page.getByTestId('quality-select').selectOption('ultra')
    await expect(page.getByTestId('applied-quality-badge')).toHaveText('Fixo: Ultra')
    await expect(page.getByTestId('telemetry-dpr')).toContainText('DPR 1.50')
    await expect(page.getByTestId('telemetry-render-config')).toContainText('Shadow 4096')
    const ultraWidth = await getCanvasPixelWidth(page)

    expect(econWidth).toBeLessThan(highWidth)
    expect(highWidth).toBeLessThan(ultraWidth)
  })

  test('Preserva preferência Ultra ao navegar entre os 3 laboratórios e após reload', async ({ page }) => {
    test.setTimeout(180_000)
    await page.goto('/')
    await expect(page.getByTestId('studio-canvas')).toBeVisible({ timeout: 30_000 })
    await page.getByTestId('quality-select').selectOption('ultra')
    await expect(page.getByTestId('applied-quality-badge')).toHaveText('Fixo: Ultra')

    for (const navText of ['Lighting Lab', 'Material Lab', 'Geometry Lab']) {
      await page.getByRole('link', { name: navText, exact: true }).click({ timeout: 60_000 })
      await expect(page.getByTestId('studio-canvas')).toBeVisible({ timeout: 30_000 })
      await expect(page.getByTestId('quality-select')).toHaveValue('ultra')
      await expect(page.getByTestId('applied-quality-badge')).toHaveText('Fixo: Ultra')
      await expect(page.getByTestId('telemetry-dpr')).toContainText('DPR 1.50')
    }

    await page.reload()
    await expect(page.getByTestId('studio-canvas')).toBeVisible({ timeout: 30_000 })
    await expect(page.getByTestId('quality-select')).toHaveValue('ultra')
    await expect(page.getByTestId('applied-quality-badge')).toHaveText('Fixo: Ultra')
    await expect(page.getByTestId('telemetry-dpr')).toContainText('DPR 1.50')
  })

  test('Retornar ao modo Auto separa modo vs aplicado e reativa ajuste adaptativo', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByTestId('studio-canvas')).toBeVisible({ timeout: 30_000 })

    await page.getByTestId('quality-select').selectOption('ultra')
    await expect(page.getByTestId('applied-quality-badge')).toHaveText('Fixo: Ultra')

    await page.getByTestId('quality-select').selectOption('auto')
    await expect(page.getByTestId('quality-select')).toHaveValue('auto')
    await expect(page.getByTestId('applied-quality-badge')).toContainText('Auto -> Aplicado:')

    // Em SwiftShader (p95 > 28ms), apenas o modo Auto rebaixa para Econômico
    await expect(page.getByTestId('applied-quality-badge')).toHaveText('Auto -> Aplicado: Econômico', {
      timeout: 18_000
    })
    await expect(page.getByTestId('quality-select')).toHaveValue('auto')
  })
})
