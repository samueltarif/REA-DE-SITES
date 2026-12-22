import type * as THREE from 'three'
import type { QualityMode, QualityTier, TelemetrySnapshot } from './types'

export interface TelemetryMeta {
  qualityMode: QualityMode
  activeTier: QualityTier
  shadowMapSize: number
  msaaSamples: number
  textureAnisotropy: number
  contextLost: boolean
}

/**
 * Measures real render-loop frame times, p95 latency and WebGLRenderer counters
 * without attaching invasive proxies to Three.js render calls.
 */
export class TelemetryTracker {
  private readonly samples: number[] = []
  private readonly maxSamples = 60
  private lastSamplePushMs = 0

  recordFrame(deltaMs: number): void {
    const clamped = Math.min(Math.max(deltaMs, 0.1), 250)
    this.samples.push(clamped)
    if (this.samples.length > this.maxSamples) {
      this.samples.shift()
    }
    this.lastSamplePushMs = performance.now()
  }

  clear(): void {
    this.samples.length = 0
  }

  getLastUpdateMs(): number {
    return this.lastSamplePushMs
  }

  snapshot(renderer: THREE.WebGLRenderer, meta: TelemetryMeta): TelemetrySnapshot {
    const count = this.samples.length
    let avgMs = 0
    let p95Ms = 0

    if (count > 0) {
      let sum = 0
      for (const value of this.samples) sum += value
      avgMs = sum / count
      const sorted = [...this.samples].sort((a, b) => a - b)
      const p95Idx = Math.min(count - 1, Math.floor(count * 0.95))
      p95Ms = sorted[p95Idx] ?? avgMs
    }

    const fps = avgMs > 0 ? Math.min(240, 1000 / avgMs) : 0

    return {
      fps: Number(fps.toFixed(1)),
      frameTimeMs: Number(avgMs.toFixed(2)),
      p95FrameMs: Number(p95Ms.toFixed(2)),
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      lines: renderer.info.render.lines,
      programs: renderer.info.programs?.length ?? 0,
      geometries: renderer.info.memory.geometries,
      textures: renderer.info.memory.textures,
      dpr: Number(renderer.getPixelRatio().toFixed(2)),
      qualityMode: meta.qualityMode,
      activeTier: meta.activeTier,
      shadowMapSize: meta.shadowMapSize,
      msaaSamples: meta.msaaSamples,
      textureAnisotropy: meta.textureAnisotropy,
      contextLost: meta.contextLost
    }
  }
}
