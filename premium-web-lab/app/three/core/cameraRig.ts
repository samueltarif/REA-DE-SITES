import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import type { CameraViewPreset } from './types'

interface TransitionState {
  startMs: number
  durationMs: number
  fromPos: THREE.Vector3
  toPos: THREE.Vector3
  fromTarget: THREE.Vector3
  toTarget: THREE.Vector3
}

/**
 * Encapsulates PerspectiveCamera, OrbitControls and smooth view-preset transitions
 * scaled in physical meters (1 unit = 1 m).
 */
export class CameraRig {
  readonly camera: THREE.PerspectiveCamera
  readonly controls: OrbitControls
  private readonly center = new THREE.Vector3(0, 0.06, 0)
  private baseRadius = 0.09
  private transition: TransitionState | null = null

  constructor(canvas: HTMLCanvasElement, aspect: number) {
    this.camera = new THREE.PerspectiveCamera(35, aspect, 0.004, 40)
    this.camera.position.set(0.18, 0.14, 0.24)

    this.controls = new OrbitControls(this.camera, canvas)
    this.controls.enableDamping = true
    this.controls.dampingFactor = 0.065
    this.controls.minDistance = 0.04
    this.controls.maxDistance = 3.0
    this.controls.target.copy(this.center)
    this.controls.update()
  }

  resize(aspect: number): void {
    this.camera.aspect = aspect
    this.camera.updateProjectionMatrix()
  }

  /**
   * Computes subject center and bounding radius so orthogonal and macro views fit cleanly.
   */
  focusBounds(box: THREE.Box3, immediate = true): void {
    if (box.isEmpty()) return
    const size = new THREE.Vector3()
    box.getCenter(this.center)
    box.getSize(size)
    this.baseRadius = Math.max(0.04, size.length() * 0.5)
    this.controls.minDistance = Math.max(0.03, this.baseRadius * 0.65)
    this.controls.maxDistance = Math.max(1.2, this.baseRadius * 14)

    if (immediate) {
      this.setPresetView('iso', true)
    }
  }

  setPresetView(preset: CameraViewPreset, reducedMotion: boolean): void {
    const dist = (this.baseRadius / Math.sin(THREE.MathUtils.degToRad(this.camera.fov * 0.5))) * 1.15
    const dir = new THREE.Vector3()

    switch (preset) {
      case 'front':
        dir.set(0, 0, 1)
        break
      case 'side':
        dir.set(1, 0, 0)
        break
      case 'top':
        dir.set(0, 1, 0.001)
        break
      case 'macro':
        dir.set(0.32, 0.2, 0.92).normalize()
        break
      case 'iso':
      default:
        dir.set(0.75, 0.48, 0.95).normalize()
        break
    }

    const baseScale = preset === 'macro' ? 0.52 : 1.0
    const aspectPad = this.camera.aspect < 0.9 ? Math.min(1.55, 0.95 / Math.max(0.35, this.camera.aspect)) : 1.0
    const nextPos = this.center.clone().addScaledVector(dir, dist * baseScale * aspectPad)
    const nextTarget = this.center.clone()

    if (reducedMotion) {
      this.transition = null
      this.camera.position.copy(nextPos)
      this.controls.target.copy(nextTarget)
      this.controls.update()
      return
    }

    this.transition = {
      startMs: performance.now(),
      durationMs: 460,
      fromPos: this.camera.position.clone(),
      toPos: nextPos,
      fromTarget: this.controls.target.clone(),
      toTarget: nextTarget
    }
  }

  update(nowMs: number): void {
    if (this.transition) {
      const elapsed = nowMs - this.transition.startMs
      const rawT = Math.min(1, elapsed / this.transition.durationMs)
      const eased = 1 - Math.pow(1 - rawT, 3)

      this.camera.position.lerpVectors(this.transition.fromPos, this.transition.toPos, eased)
      this.controls.target.lerpVectors(
        this.transition.fromTarget,
        this.transition.toTarget,
        eased
      )

      if (rawT >= 1) {
        this.transition = null
      }
    }

    this.controls.update()
  }

  dispose(): void {
    this.controls.dispose()
  }
}
