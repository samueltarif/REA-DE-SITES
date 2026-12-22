import * as THREE from 'three'
import type { VfxFlowState, VfxModule } from './vfxTypes'

const WATER_VERT = `
varying vec2 vUv;
varying vec3 vNormalView;
varying vec3 vViewPos;
uniform float uTime;
uniform float uFlowSpeed;

void main() {
  vUv = uv;
  vec3 pos = position;
  float ripple = sin(pos.x * 110.0 - uTime * (4.0 + uFlowSpeed * 12.0)) * 0.00055;
  pos.y += ripple;
  pos.z += cos(pos.x * 95.0 - uTime * (3.5 + uFlowSpeed * 10.0)) * 0.00045;
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  vViewPos = -mv.xyz;
  vNormalView = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * mv;
}
`

const WATER_FRAG = `
varying vec2 vUv;
varying vec3 vNormalView;
varying vec3 vViewPos;
uniform float uTime;
uniform float uOpenRatio;
uniform float uCutoff;

void main() {
  if (vUv.x > uCutoff) discard;
  vec3 viewDir = normalize(vViewPos);
  float fresnel = pow(1.0 - max(dot(normalize(vNormalView), viewDir), 0.0), 2.4);
  float streak = sin(vUv.x * 48.0 - uTime * (2.5 + uOpenRatio * 9.0) + vUv.y * 12.0) * 0.5 + 0.5;
  vec3 deepWater = vec3(0.09, 0.45, 0.68);
  vec3 refractCyan = vec3(0.55, 0.88, 0.98);
  vec3 col = mix(deepWater, refractCyan, fresnel * 0.72 + streak * 0.25);
  float alpha = mix(0.46, 0.82, fresnel * 0.7 + streak * 0.22);
  gl_FragColor = vec4(col, alpha);
}
`

const BUBBLE_VERT = `
attribute float aPhase;
varying float vAlpha;
uniform float uTime;
uniform float uOpenRatio;

void main() {
  vec3 pos = position;
  float travel = fract(aPhase + uTime * (0.08 + uOpenRatio * 0.85));
  float maxX = mix(0.44, 1.0, smoothstep(0.05, 0.35, uOpenRatio));
  float normX = travel * maxX;
  pos.x = mix(-0.105, 0.115, normX);
  pos.y += sin(uTime * 5.0 + aPhase * 28.0) * 0.0022;
  pos.z += cos(uTime * 4.2 + aPhase * 19.0) * 0.0022;
  vAlpha = sin(travel * 3.14159265) * (0.35 + 0.55 * uOpenRatio);
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_PointSize = clamp(24.0 / max(0.18, -mv.z), 2.5, 9.0);
  gl_Position = projectionMatrix * mv;
}
`

const BUBBLE_FRAG = `
varying float vAlpha;
void main() {
  vec2 d = gl_PointCoord - 0.5;
  float r = length(d);
  if (r > 0.5) discard;
  float rim = smoothstep(0.5, 0.15, r);
  gl_FragColor = vec4(0.84, 0.96, 1.0, rim * vAlpha * 0.85);
}
`

/**
 * Real-time internal water shader flow + procedural bubbles coupled to valve opening.
 * Respects depth occlusion against solid housing walls when cutaway is closed.
 */
export function createWaterFlowEffect(): VfxModule {
  const group = new THREE.Group()
  group.name = 'Vfx_WaterFlow'

  const pipeGeo = new THREE.CylinderGeometry(0.0125, 0.0125, 0.225, 36, 48, true)
  pipeGeo.rotateZ(-Math.PI / 2)

  const streamMat = new THREE.ShaderMaterial({
    vertexShader: WATER_VERT,
    fragmentShader: WATER_FRAG,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uFlowSpeed: { value: 1 },
      uOpenRatio: { value: 1 },
      uCutoff: { value: 1 }
    }
  })

  const streamMesh = new THREE.Mesh(pipeGeo, streamMat)
  streamMesh.name = 'Vfx_WaterStream'
  streamMesh.renderOrder = 3

  const count = 90
  const positions = new Float32Array(count * 3)
  const phases = new Float32Array(count)
  let s = 1337
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
  for (let i = 0; i < count; i++) {
    const angle = rand() * Math.PI * 2
    const rad = rand() * 0.0088
    positions[i * 3] = 0
    positions[i * 3 + 1] = Math.cos(angle) * rad
    positions[i * 3 + 2] = Math.sin(angle) * rad
    phases[i] = rand()
  }

  const bubbleGeo = new THREE.BufferGeometry()
  bubbleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  bubbleGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))

  const bubbleMat = new THREE.ShaderMaterial({
    vertexShader: BUBBLE_VERT,
    fragmentShader: BUBBLE_FRAG,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    uniforms: {
      uTime: { value: 0 },
      uOpenRatio: { value: 1 }
    }
  })

  const bubbles = new THREE.Points(bubbleGeo, bubbleMat)
  bubbles.name = 'Vfx_WaterBubbles'
  bubbles.renderOrder = 4
  group.add(streamMesh, bubbles)

  return {
    kind: 'water',
    group,
    update: (_deltaSec: number, elapsedSec: number, state: VfxFlowState) => {
      group.visible = state.waterEnabled && state.explodeProgress < 0.72
      if (!group.visible) return
      streamMat.uniforms.uTime!.value = elapsedSec
      streamMat.uniforms.uFlowSpeed!.value = state.openRatio
      streamMat.uniforms.uOpenRatio!.value = state.openRatio
      // When closed, downstream side empties visually behind the ball seal (x ~ 0.48)
      streamMat.uniforms.uCutoff!.value = THREE.MathUtils.lerp(0.46, 1.0, Math.min(1, state.openRatio * 2.2))
      bubbleMat.uniforms.uTime!.value = elapsedSec
      bubbleMat.uniforms.uOpenRatio!.value = state.openRatio
    },
    dispose: () => {
      pipeGeo.dispose()
      streamMat.dispose()
      bubbleGeo.dispose()
      bubbleMat.dispose()
    }
  }
}
