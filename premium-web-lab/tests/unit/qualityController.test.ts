import { beforeEach, describe, expect, it } from 'vitest'
import { QualityController } from '../../app/three/core/qualityController'
import {
  loadPersistedQualityMode,
  QUALITY_STORAGE_KEY,
  savePersistedQualityMode
} from '../../app/three/core/qualityPersistence'

describe('QualityController, perfis reais e persistência', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('produz diferenças reais de renderização entre Econômico, Alto e Ultra', () => {
    const qc = new QualityController('economic')
    const econ = qc.getProfile()
    const econDpr = qc.computeEffectiveDpr(1)

    const high = qc.setMode('high')
    const highDpr = qc.computeEffectiveDpr(1)

    const ultra = qc.setMode('ultra')
    const ultraDpr = qc.computeEffectiveDpr(1)

    expect(econDpr).toBeLessThan(highDpr)
    expect(highDpr).toBeLessThan(ultraDpr)
    expect(econ.shadowMapSize).toBe(1024)
    expect(high.shadowMapSize).toBe(2048)
    expect(ultra.shadowMapSize).toBe(4096)
    expect(econ.samples).toBe(0)
    expect(high.samples).toBe(4)
    expect(ultra.samples).toBe(8)
    expect(econ.textureAnisotropy).toBeLessThan(high.textureAnisotropy)
    expect(high.textureAnisotropy).toBeLessThan(ultra.textureAnisotropy)
    expect(econ.allowBloom).toBe(false)
    expect(ultra.allowBloom).toBe(true)
  })

  it('mantém Ultra, Alto e Econômico estritamente travados mesmo com variações severas de FPS por >120s', () => {
    for (const fixedMode of ['ultra', 'high', 'economic'] as const) {
      const qc = new QualityController(fixedMode)
      for (let t = 500; t <= 125_000; t += 500) {
        const fakeP95 = t % 2000 === 0 ? 4 : 210
        expect(qc.evaluate(fakeP95, t)).toBeNull()
        expect(qc.getMode()).toBe(fixedMode)
        expect(qc.getActiveTier()).toBe(fixedMode)
      }
    }
  })

  it('habilita ajuste adaptativo com histerese exclusivamente ao retornar para Auto', () => {
    const qc = new QualityController('ultra')
    expect(qc.evaluate(180, 5000)).toBeNull()
    expect(qc.evaluate(180, 6000)).toBeNull()
    expect(qc.getActiveTier()).toBe('ultra')

    // Ao retornar para Auto, permite rebaixamento gradual por p95 elevado
    qc.setMode('auto')
    expect(qc.getMode()).toBe('auto')
    expect(qc.evaluate(34, 7000)).toBeNull()
    const step1 = qc.evaluate(35, 7500)
    expect(step1?.tier).toBe('high')

    // Cooldown respeitado antes da próxima redução
    expect(qc.evaluate(36, 9000)).toBeNull()
    expect(qc.evaluate(36, 11500)).toBeNull()
    const step2 = qc.evaluate(36, 12000)
    expect(step2?.tier).toBe('economic')

    // Subida gradual em frames rápidos após cooldown
    expect(qc.evaluate(10, 16000)).toBeNull()
    expect(qc.evaluate(10, 16500)).toBeNull()
    const up = qc.evaluate(10, 17000)
    expect(up?.tier).toBe('high')
  })

  it('persiste preferência em localStorage e trata valores inválidos com segurança', () => {
    expect(loadPersistedQualityMode()).toBe('auto')
    savePersistedQualityMode('ultra')
    expect(localStorage.getItem(QUALITY_STORAGE_KEY)).toBe('ultra')
    expect(loadPersistedQualityMode()).toBe('ultra')

    localStorage.setItem(QUALITY_STORAGE_KEY, 'corrupted-tier')
    expect(loadPersistedQualityMode()).toBe('auto')
  })
})
