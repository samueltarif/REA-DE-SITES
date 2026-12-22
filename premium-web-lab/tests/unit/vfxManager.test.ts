import { describe, expect, it } from 'vitest'
import { PLANNED_VFX_EXPANSIONS, VfxManager } from '../../app/three/vfx/vfxManager'

describe('VfxManager modular real-time effects', () => {
  it('initializes water, gas and vapor layers and couples visibility to flow state', () => {
    const vfx = new VfxManager()
    expect(vfx.root.children).toHaveLength(3)
    expect(PLANNED_VFX_EXPANSIONS).toContain('cryogenic-ice')

    vfx.update(0.05, {
      openRatio: 0.75,
      cutawayRatio: 0.6,
      explodeProgress: 0,
      waterEnabled: true,
      gasEnabled: true,
      vaporEnabled: true,
      gasDensity: 0.9
    })
    expect(vfx.root.children.every((g) => g.visible)).toBe(true)

    vfx.update(0.05, {
      openRatio: 0,
      cutawayRatio: 0,
      explodeProgress: 0,
      waterEnabled: false,
      gasEnabled: false,
      vaporEnabled: false,
      gasDensity: 0.5
    })
    expect(vfx.root.children.every((g) => !g.visible)).toBe(true)
    vfx.dispose()
    expect(vfx.root.children).toHaveLength(0)
  })
})
