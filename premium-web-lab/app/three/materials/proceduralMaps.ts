import * as THREE from 'three'
import type { ResourceRegistry } from '../core/resourceRegistry'

export type ProceduralMapKind = 'none' | 'brushed' | 'lathe' | 'cast' | 'rubber'

export interface SurfaceMapSet {
  bumpMap: THREE.Texture | null
  roughnessMap: THREE.Texture | null
}

function makePrng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

function writeGrayPixel(data: Uint8Array, idx: number, val: number): void {
  const c = Math.max(0, Math.min(255, Math.round(val)))
  data[idx] = c
  data[idx + 1] = c
  data[idx + 2] = c
  data[idx + 3] = 255
}

/**
 * Generates bump (centered at 128) and normalized roughness multiplier maps (216..255, ~0.85..1.00)
 * so physical material.roughness is never cut in half into mirror chrome.
 */
function createBrushedPair(size: number, seed: number): { bump: Uint8Array; rough: Uint8Array } {
  const rand = makePrng(seed)
  const bump = new Uint8Array(size * size * 4)
  const rough = new Uint8Array(size * size * 4)

  for (let y = 0; y < size; y++) {
    const band = (rand() - 0.5) * 42
    const harmonic = Math.sin((y / size) * Math.PI * 64) * 14
    for (let x = 0; x < size; x++) {
      const streak = Math.sin((x / size) * Math.PI * 6 + y * 0.25) * 8 + (rand() - 0.5) * 14
      const delta = band + harmonic + streak
      const idx = (y * size + x) * 4
      writeGrayPixel(bump, idx, 128 + delta * 1.1)
      writeGrayPixel(rough, idx, 236 + delta * 0.42)
    }
  }
  return { bump, rough }
}

function createLathePair(size: number, seed: number): { bump: Uint8Array; rough: Uint8Array } {
  const rand = makePrng(seed)
  const bump = new Uint8Array(size * size * 4)
  const rough = new Uint8Array(size * size * 4)

  for (let y = 0; y < size; y++) {
    const pitch = Math.sin(y * 1.45) * 26 + Math.sin(y * 3.1) * 12
    for (let x = 0; x < size; x++) {
      const micro = (rand() - 0.5) * 12
      const delta = pitch + micro
      const idx = (y * size + x) * 4
      writeGrayPixel(bump, idx, 128 + delta * 1.05)
      writeGrayPixel(rough, idx, 238 + delta * 0.36)
    }
  }
  return { bump, rough }
}

function createGrainPair(size: number, seed: number, spread: number): { bump: Uint8Array; rough: Uint8Array } {
  const rand = makePrng(seed)
  const bump = new Uint8Array(size * size * 4)
  const rough = new Uint8Array(size * size * 4)

  for (let i = 0; i < size * size; i++) {
    const n = (rand() - 0.5) * spread
    const idx = i * 4
    writeGrayPixel(bump, idx, 128 + n * 1.4)
    writeGrayPixel(rough, idx, 238 + n * 0.32)
  }
  return { bump, rough }
}

function buildDataTexture(
  bytes: Uint8Array,
  size: number,
  repeatX: number,
  repeatY: number,
  registry: ResourceRegistry
): THREE.DataTexture {
  const tex = new THREE.DataTexture(bytes, size, size, THREE.RGBAFormat)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(repeatX, repeatY)
  tex.colorSpace = THREE.NoColorSpace
  tex.generateMipmaps = true
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.anisotropy = 8
  tex.needsUpdate = true
  return registry.trackTexture(tex)
}

/**
 * Generates deterministic micro-surface DataTextures with physically calibrated roughness multipliers
 * (216..255) so brushed metals keep satin highlights and matte elastomers do not turn glossy.
 */
export class ProceduralMapCache {
  private readonly cache = new Map<ProceduralMapKind, SurfaceMapSet>()
  private readonly registry: ResourceRegistry

  constructor(registry: ResourceRegistry) {
    this.registry = registry
  }

  getMaps(kind: ProceduralMapKind): SurfaceMapSet {
    if (kind === 'none') return { bumpMap: null, roughnessMap: null }
    const existing = this.cache.get(kind)
    if (existing) return existing

    const size = 512
    let pair: { bump: Uint8Array; rough: Uint8Array }
    let repeatX = 3
    let repeatY = 3

    switch (kind) {
      case 'brushed':
        pair = createBrushedPair(size, 4109)
        repeatX = 2
        repeatY = 4
        break
      case 'lathe':
        pair = createLathePair(size, 5201)
        repeatX = 2
        repeatY = 4
        break
      case 'cast':
        pair = createGrainPair(size, 8443, 56)
        repeatX = 4
        repeatY = 4
        break
      case 'rubber':
      default:
        pair = createGrainPair(size, 3319, 44)
        repeatX = 6
        repeatY = 6
        break
    }

    const set: SurfaceMapSet = {
      bumpMap: buildDataTexture(pair.bump, size, repeatX, repeatY, this.registry),
      roughnessMap: buildDataTexture(pair.rough, size, repeatX, repeatY, this.registry)
    }
    this.cache.set(kind, set)
    return set
  }
}
