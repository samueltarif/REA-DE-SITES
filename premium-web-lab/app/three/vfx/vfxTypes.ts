import type * as THREE from 'three'

export type VfxKind = 'water' | 'gas' | 'vapor'

export type FutureVfxRoadmapKind =
  | 'cryogenic-ice'
  | 'viscous-fluid'
  | 'foam'
  | 'droplets'
  | 'smoke'
  | 'organic-liquid'

export interface VfxFlowState {
  openRatio: number
  cutawayRatio: number
  explodeProgress: number
  waterEnabled: boolean
  gasEnabled: boolean
  vaporEnabled: boolean
  gasDensity: number
}

export interface VfxModule {
  readonly kind: VfxKind
  readonly group: THREE.Group
  update: (deltaSec: number, elapsedSec: number, state: VfxFlowState) => void
  dispose: () => void
}
