import * as THREE from 'three'
import type { VfxFlowState, VfxModule } from './vfxTypes'

const GAS_VERT = `
attribute float aSeed;
varying float vAlpha;
uniform float uTime;
uniform float uOpenRatio;
uniform float uDensity;

void main() {
  vec3 pos = position;
  float flow = fract(aSeed + uTime * (0.14 + uOpenRatio * 1.15));
  float span = mix(0.45, 1.0, smoothstep(0.06, 0.35, uOpenRatio));
  float p = flow * span;
  pos.x = mix(-0.11, 0.145, p);

  float exitSpread = smoothstep(0.72, 1.0, p) * uOpenRatio;
  pos.y += (sin(uTime * 3.4 + aSeed * 31.0) * 0.0055) * (0.6 + exitSpread * 2.6);
  pos.z += (cos(uTime * 2.9 + aSeed * 23.0) * 0.0055) * (0.6 + exitSpread * 2.6);

  vAlpha = sin(flow * 3.14159265) * uDensity * (0.35 + 0.65 * uOpenRatio);
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_PointSize = clamp((38.0 + exitSpread * 28.0) / max(0.18, -mv.z), 4.0, 22.0);
  gl_Position = projectionMatrix * mv;
}
`

const GAS_FRAG = `
varying float vAlpha;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  if (r > 1.0) discard;
  float glow = exp(-r * r * 3.2);
  gl_FragColor = vec4(0.54, 0.88, 0.78, glow * vAlpha * 0.55);
}
`

const STREAMLINE_VERT = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const STREAMLINE_FRAG = `
varying vec2 vUv;
uniform float uTime;
uniform float uOpenRatio;
uniform float uDensity;

void main() {
  float maxU = mix(0.46, 1.0, smoothstep(0.05, 0.3, uOpenRatio));
  if (vUv.x > maxU) discard;
  float pulse = pow(sin(vUv.x * 24.0 - uTime * (3.0 + uOpenRatio * 10.0)) * 0.5 + 0.5, 3.0);
  float edge = sin(vUv.x * 3.14159265);
  gl_FragColor = vec4(0.62, 0.94, 0.84, pulse * edge * uDensity * 0.65);
}
`

/**
 * Illustrative gas-flow representation (non-CFD visualization): volumetric procedural
 * particles + directional streamlines driven by valve actuation and density setting.
 */
export function createGasFlowEffect(): VfxModule {
  const group = new THREE.Group()
  group.name = 'Vfx_GasFlow_Illustrative'

  const count = 170
  const pos = new Float32Array(count * 3)
  const seeds = new Float32Array(count)
  let s = 9001
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
  for (let i = 0; i < count; i++) {
    const a = rand() * Math.PI * 2
    const r = rand() * 0.0095
    pos[i * 3 + 1] = Math.cos(a) * r
    pos[i * 3 + 2] = Math.sin(a) * r
    seeds[i] = rand()
  }

  const pGeo = new THREE.BufferGeometry()
  pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  pGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
  const pMat = new THREE.ShaderMaterial({
    vertexShader: GAS_VERT,
    fragmentShader: GAS_FRAG,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: true,
    uniforms: {
      uTime: { value: 0 },
      uOpenRatio: { value: 1 },
      uDensity: { value: 0.8 }
    }
  })
  group.add(new THREE.Points(pGeo, pMat))

  const lineGeos: THREE.TubeGeometry[] = []
  const lineMat = new THREE.ShaderMaterial({
    vertexShader: STREAMLINE_VERT,
    fragmentShader: STREAMLINE_FRAG,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uOpenRatio: { value: 1 },
      uDensity: { value: 0.8 }
    }
  })

  for (const offsetY of [-0.0048, 0, 0.0048]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.11, offsetY, offsetY * 0.5),
      new THREE.Vector3(-0.04, offsetY * 0.6, -offsetY * 0.4),
      new THREE.Vector3(0.0, 0, 0),
      new THREE.Vector3(0.04, -offsetY * 0.6, offsetY * 0.4),
      new THREE.Vector3(0.13, offsetY * 1.4, -offsetY * 0.7)
    ])
    const tube = new THREE.TubeGeometry(curve, 36, 0.0012, 8, false)
    lineGeos.push(tube)
    const mesh = new THREE.Mesh(tube, lineMat)
    mesh.renderOrder = 5
    group.add(mesh)
  }

  return {
    kind: 'gas',
    group,
    update: (_deltaSec: number, elapsedSec: number, state: VfxFlowState) => {
      group.visible = state.gasEnabled && state.explodeProgress < 0.75
      if (!group.visible) return
      pMat.uniforms.uTime!.value = elapsedSec
      pMat.uniforms.uOpenRatio!.value = state.openRatio
      pMat.uniforms.uDensity!.value = state.gasDensity
      lineMat.uniforms.uTime!.value = elapsedSec
      lineMat.uniforms.uOpenRatio!.value = state.openRatio
      lineMat.uniforms.uDensity!.value = state.gasDensity
    },
    dispose: () => {
      pGeo.dispose()
      pMat.dispose()
      for (const g of lineGeos) g.dispose()
      lineMat.dispose()
    }
  }
}
