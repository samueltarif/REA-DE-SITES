import type { QualityMode, QualityProfile, QualityTier } from './types'

const PROFILES: Record<QualityTier, QualityProfile> = {
  economic: {
    tier: 'economic',
    dprCap: 1.0,
    minDpr: 0.75,
    renderScale: 0.85,
    shadowMapSize: 1024,
    samples: 0,
    textureAnisotropy: 2,
    allowBloom: false
  },
  high: {
    tier: 'high',
    dprCap: 1.5,
    minDpr: 1.0,
    renderScale: 1.0,
    shadowMapSize: 2048,
    samples: 4,
    textureAnisotropy: 8,
    allowBloom: true
  },
  ultra: {
    tier: 'ultra',
    dprCap: 2.0,
    minDpr: 1.5,
    renderScale: 1.0,
    shadowMapSize: 4096,
    samples: 8,
    textureAnisotropy: 16,
    allowBloom: true
  }
}

/**
 * Adaptive quality selector with hysteresis.
 * Auto is the ONLY mode permitted to alter activeTier dynamically; manual modes
 * ('economic' | 'high' | 'ultra') lock activeTier until the user changes mode.
 */
export class QualityController {
  private mode: QualityMode = 'auto'
  private activeTier: QualityTier = 'high'
  private slowWindowCount = 0
  private fastWindowCount = 0
  private lastSwitchMs = 0
  private readonly cooldownMs = 3500

  constructor(initialMode: QualityMode = 'auto') {
    this.setMode(initialMode)
  }

  getMode(): QualityMode {
    return this.mode
  }

  getActiveTier(): QualityTier {
    return this.activeTier
  }

  getProfile(): QualityProfile {
    return PROFILES[this.activeTier]
  }

  /**
   * Computes real canvas pixel ratio so Economic, High and Ultra produce
   * distinct rendering resolutions even on standard DPR=1 displays.
   */
  computeEffectiveDpr(devicePixelRatio: number): number {
    const safeNative = Math.max(1, devicePixelRatio || 1)
    const p = this.getProfile()
    if (p.renderScale < 1) {
      const scaled = Math.min(safeNative, p.dprCap) * p.renderScale
      return Number(Math.max(p.minDpr, scaled).toFixed(2))
    }
    const clamped = Math.min(Math.max(safeNative, p.minDpr), p.dprCap)
    return Number(clamped.toFixed(2))
  }

  setMode(mode: QualityMode): QualityProfile {
    this.mode = mode
    this.slowWindowCount = 0
    this.fastWindowCount = 0
    if (mode === 'auto') {
      this.lastSwitchMs = 0
    } else {
      this.activeTier = mode
    }
    return this.getProfile()
  }

  /**
   * Evaluates recent p95 frame time (ms) strictly when mode === 'auto'.
   * Returns a new QualityProfile if tier changed, otherwise null.
   */
  evaluate(p95FrameMs: number, nowMs: number): QualityProfile | null {
    if (this.mode !== 'auto' || p95FrameMs <= 0) return null
    if (nowMs - this.lastSwitchMs < this.cooldownMs) return null

    if (p95FrameMs > 28) {
      this.slowWindowCount += 1
      this.fastWindowCount = 0
      if (this.slowWindowCount >= 2 && this.activeTier !== 'economic') {
        this.activeTier = this.activeTier === 'ultra' ? 'high' : 'economic'
        this.slowWindowCount = 0
        this.lastSwitchMs = nowMs
        return this.getProfile()
      }
      return null
    }

    if (p95FrameMs < 14.5) {
      this.fastWindowCount += 1
      this.slowWindowCount = 0
      if (this.fastWindowCount >= 3 && this.activeTier !== 'ultra') {
        this.activeTier = this.activeTier === 'economic' ? 'high' : 'ultra'
        this.fastWindowCount = 0
        this.lastSwitchMs = nowMs
        return this.getProfile()
      }
      return null
    }

    this.slowWindowCount = 0
    this.fastWindowCount = 0
    return null
  }
}
