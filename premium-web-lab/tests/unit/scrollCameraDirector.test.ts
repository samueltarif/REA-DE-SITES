import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { CAD_SHOWCASE_CHAPTERS, sampleCameraKeyframe } from '~/three/core/scrollCameraDirector'

describe('scrollCameraDirector', () => {
  const center = new THREE.Vector3(0, 0.0215, 0)
  const radius = 0.095

  it('clamps progress below 0 and above 1 safely', () => {
    const start = sampleCameraKeyframe(-0.5, center, radius, 35, 1.5)
    const zero = sampleCameraKeyframe(0, center, radius, 35, 1.5)
    expect(start.chapterIndex).toBe(0)
    expect(start.position.distanceTo(zero.position)).toBeLessThan(1e-6)

    const end = sampleCameraKeyframe(1.8, center, radius, 35, 1.5)
    const one = sampleCameraKeyframe(1, center, radius, 35, 1.5)
    expect(end.chapterIndex).toBe(CAD_SHOWCASE_CHAPTERS.length - 1)
    expect(end.position.distanceTo(one.position)).toBeLessThan(1e-6)
  })

  it('interpolates smoothly between macro and overview chapters', () => {
    const ch0 = sampleCameraKeyframe(0, center, radius, 35, 1.5)
    const ch1 = sampleCameraKeyframe(1 / 3, center, radius, 35, 1.5)
    const mid = sampleCameraKeyframe(0.16, center, radius, 35, 1.5)

    expect(ch1.position.distanceTo(ch1.target)).toBeLessThan(ch0.position.distanceTo(ch0.target))
    expect(mid.position.distanceTo(ch0.position)).toBeGreaterThan(0.005)
    expect(mid.position.distanceTo(ch1.position)).toBeGreaterThan(0.005)
  })
})
