import { describe, expect, it } from 'vitest'
import { ResourceRegistry } from '../../app/three/core/resourceRegistry'
import { buildChamferedHexBossGeometry, buildThreadedStubGeometry } from '../../app/three/geometry/threadedFitting'
import { MATERIAL_PRESETS } from '../../app/three/materials/materialPresets'
import { ProceduralMapCache } from '../../app/three/materials/proceduralMaps'

describe('Material calibration & geometric upgrades (Fase A)', () => {
  it('keeps procedural roughness maps normalized above 0.80 mean so metals do not blow out', () => {
    const registry = new ResourceRegistry()
    const cache = new ProceduralMapCache(registry)
    for (const kind of ['brushed', 'lathe', 'cast', 'rubber'] as const) {
      const pair = cache.getMaps(kind)
      const data = pair.roughnessMap.image.data as Uint8Array
      let sum = 0
      const pixels = data.length / 4
      for (let i = 0; i < data.length; i += 4) sum += data[i] / 255
      const mean = sum / pixels
      expect(mean).toBeGreaterThanOrEqual(0.8)
      expect(mean).toBeLessThanOrEqual(1.0)
    }
    registry.disposeAll()
  })

  it('preserves calibrated physical presets for rubber, clear-glass and brushed stainless', () => {
    const rubber = MATERIAL_PRESETS.rubber
    const glass = MATERIAL_PRESETS['clear-glass']
    const inox = MATERIAL_PRESETS['brushed-stainless']
    expect(rubber.roughness).toBeGreaterThanOrEqual(0.85)
    expect(rubber.envMapIntensity).toBeLessThanOrEqual(0.5)
    expect(glass.transmission).toBeGreaterThanOrEqual(0.9)
    expect(glass.colorHex).toBe('#ffffff')
    expect(inox.anisotropy).toBeGreaterThanOrEqual(0.6)
  })

  it('builds non-empty high-density threaded stub and chamfered hex geometries', () => {
    const stub = buildThreadedStubGeometry(0.088, 0.09, 8)
    const hex = buildChamferedHexBossGeometry(0.11, 0.044)
    expect(stub.getAttribute('position').count).toBeGreaterThan(200)
    expect(stub.getAttribute('normal')).toBeDefined()
    expect(hex.getAttribute('position').count).toBeGreaterThan(24)
    stub.dispose()
    hex.dispose()
  })
})
