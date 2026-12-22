import * as THREE from 'three'
import { createGasFlowEffect } from './gasFlowEffect'
import { createVaporMistEffect } from './vaporMistEffect'
import type { FutureVfxRoadmapKind, VfxFlowState, VfxModule } from './vfxTypes'
import { createWaterFlowEffect } from './waterFlowEffect'

export const PLANNED_VFX_EXPANSIONS: FutureVfxRoadmapKind[] = [
  'cryogenic-ice',
  'viscous-fluid',
  'foam',
  'droplets',
  'smoke',
  'organic-liquid'
]

/**
 * Coordinates modular real-time VFX layers attached to an industrial assembly
 * and guarantees explicit GPU disposal.
 */
export class VfxManager {
  readonly root = new THREE.Group()
  private readonly modules: VfxModule[]
  private elapsedSec = 0

  constructor() {
    this.root.name = 'VfxManagerRoot'
    this.modules = [
      createWaterFlowEffect(),
      createGasFlowEffect(),
      createVaporMistEffect()
    ]
    for (const mod of this.modules) {
      this.root.add(mod.group)
    }
  }

  update(deltaSec: number, state: VfxFlowState): void {
    this.elapsedSec += deltaSec
    for (const mod of this.modules) {
      mod.update(deltaSec, this.elapsedSec, state)
    }
  }

  dispose(): void {
    for (const mod of this.modules) {
      mod.dispose()
    }
    this.root.clear()
  }
}
