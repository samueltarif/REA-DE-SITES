export type StudioPresetId = 'industrial-light' | 'industrial-dark' | 'technical-neutral'

export type QualityMode = 'auto' | 'economic' | 'high' | 'ultra'

export type QualityTier = 'economic' | 'high' | 'ultra'

export type MaterialPresetId =
  | 'polished-stainless'
  | 'brushed-stainless'
  | 'machined-brass'
  | 'cast-bronze'
  | 'copper'
  | 'painted-cast-iron'
  | 'rubber'
  | 'clear-glass'

export type CameraViewPreset = 'front' | 'side' | 'top' | 'iso' | 'macro'

export type InspectionMode = 'pbr' | 'wireframe' | 'blueprint' | 'normals'

export interface TelemetrySnapshot {
  fps: number
  frameTimeMs: number
  p95FrameMs: number
  calls: number
  triangles: number
  lines: number
  programs: number
  geometries: number
  textures: number
  dpr: number
  qualityMode: QualityMode
  activeTier: QualityTier
  shadowMapSize: number
  msaaSamples: number
  textureAnisotropy: number
  contextLost: boolean
}

export interface BoundsMm {
  width: number
  height: number
  depth: number
}

export interface HierarchyNodeInfo {
  id: string
  name: string
  type: string
  meshCount: number
  children: HierarchyNodeInfo[]
}

export interface StudioConfig {
  id: StudioPresetId
  label: string
  description: string
  backgroundHex: string
  floorHex: string
  floorOpacity: number
  exposure: number
  envIntensity: number
  envRotationDeg: number
  keyIntensity: number
  keyColor: string
  fillIntensity: number
  rimIntensity: number
  underIntensity: number
  bloomEnabled: boolean
  bloomThreshold: number
  bloomStrength: number
  bloomRadius: number
  useNeutralEnv: boolean
}

export interface MaterialPresetSpec {
  id: MaterialPresetId
  label: string
  category: 'metal' | 'polymer' | 'glass'
  notes: string
  colorHex: string
  metalness: number
  roughness: number
  anisotropy: number
  anisotropyRotation: number
  clearcoat: number
  clearcoatRoughness: number
  ior: number
  envMapIntensity: number
  bumpScale: number
  opacity: number
  transparent: boolean
  transmission: number
  thickness: number
  useNeutralEnv: boolean
  mapKind: 'none' | 'brushed' | 'lathe' | 'cast' | 'rubber'
}

export interface QualityProfile {
  tier: QualityTier
  dprCap: number
  minDpr: number
  renderScale: number
  shadowMapSize: number
  samples: number
  textureAnisotropy: number
  allowBloom: boolean
}
