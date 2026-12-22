import * as THREE from 'three'
import type { VfxFlowState, VfxModule } from './vfxTypes'

const VAPOR_VERT = `
attribute float aSeed;
varying float vAlpha;
uniform float uTime;
uniform float uOpenRatio;

void main() {
  float life = fract(aSeed + uTime * 0.24);
  vec3 pos = position;
  pos.y += life * 0.095;
  pos.x += (0.012 + uOpenRatio * 0.03) * life + sin(uTime * 1.9 + aSeed * 19.0) * 0.009 * life;
  pos.z += cos(uTime * 1.6 + aSeed * 15.0) * 0.009 * life;

  vAlpha = sin(life * 3.14159265) * 0.52;
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_PointSize = clamp((36.0 + life * 54.0) / max(0.2, -mv.z), 6.0, 34.0);
  gl_Position = projectionMatrix * mv;
}
`

const VAPOR_FRAG = `
varying float vAlpha;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  if (r > 1.0) discard;
  float soft = pow(max(0.0, 1.0 - r), 2.1);
  gl_FragColor = vec4(0.84, 0.89, 0.96, soft * vAlpha);
}
`

/**
 * Reusable condensation / vapor plume effect anchored to the valve outlet and bonnet gland.
 */
export function createVaporMistEffect(): VfxModule {
  const group = new THREE.Group()
  group.name = 'Vfx_VaporMist'

  const count = 84
  const positions = new Float32Array(count * 3)
  const seeds = new Float32Array(count)
  let s = 4421
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }

  for (let i = 0; i < count; i++) {
    const isBonnet = i % 3 === 0
    positions[i * 3] = isBonnet ? (rand() - 0.5) * 0.018 : 0.098 + rand() * 0.012
    positions[i * 3 + 1] = isBonnet ? 0.078 : (rand() - 0.5) * 0.014
    positions[i * 3 + 2] = (rand() - 0.5) * 0.014
    seeds[i] = rand()
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))

  const mat = new THREE.ShaderMaterial({
    vertexShader: VAPOR_VERT,
    fragmentShader: VAPOR_FRAG,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uOpenRatio: { value: 1 }
    }
  })

  const points = new THREE.Points(geo, mat)
  points.renderOrder = 6
  group.add(points)

  return {
    kind: 'vapor',
    group,
    update: (_deltaSec: number, elapsedSec: number, state: VfxFlowState) => {
      group.visible = state.vaporEnabled
      if (!group.visible) return
      mat.uniforms.uTime!.value = elapsedSec
      mat.uniforms.uOpenRatio!.value = state.openRatio
    },
    dispose: () => {
      geo.dispose()
      mat.dispose()
    }
  }
}
