# 06 — VFX de Gases em Tempo Real

## 1. Implementação e Transparência Técnica (`gasFlowEffect.ts`)
Como gases industriais como ar comprimido, nitrogênio ou oxigênio são invisíveis a olho nu, a interface e o módulo técnico identificam explicitamente o efeito como **representação ilustrativa (não CFD)**:
- Na interface (`valvula-pro.vue` e `ExperienceControlsDock.vue`), a ativação do gás exibe o selo permanente `data-testid="gas-illustrative-notice"`: *"Gás: representação ilustrativa (não CFD)"*.

---

## 2. Camadas Visuais em GPU
1. **Nuvem de Partículas Gaussianas (`170` pontos em `THREE.Points`)**:
   - Atributo `aSeed` determinístico (LCG `9001`).
   - Vertex shader (`GAS_VERT`): calcula avanço `flow = fract(aSeed + uTime * (0.14 + uOpenRatio * 1.15))`, modula alcance longitudinal `span` por `openRatio` e aplica expansão lateral na saída (`exitSpread = smoothstep(0.72, 1.0, p) * uOpenRatio`).
   - Fragment shader (`GAS_FRAG`): perfil radial gaussiano `exp(-r * r * 3.2)` em tom esverdeado-ciano (`vec3(0.54, 0.88, 0.78)`) com `THREE.AdditiveBlending` e alpha controlado por `uDensity` (`gasDensity` de `10%` a `100%`).
2. **Linhas de Corrente (`3` `TubeGeometry` sobre `CatmullRomCurve3`)**:
   - Travessia curva de `-0,11 m` a `+0,13 m` no interior da válvula (`offsetY ∈ {-0.0048, 0, +0.0048}`).
   - Fragment shader (`STREAMLINE_FRAG`): pulsos direcionais móveis cortados na esfera quando fechada (`vUv.x > maxU`) e modulados pela densidade escolhida pelo usuário.

---

## 3. Evidências
- Captura verificada em `D:\REA SITES\docs\missao-03-assembly-vfx\evidencias\comercial-gas-vapor.png` mostrando simultaneamente as linhas de corrente no interior da câmara cortada, o aviso visual `Gás: representação ilustrativa (não CFD)` e a transição para o Capítulo 04.
- Gravado em funcionamento no clipe `evidencias/videos/animacao-vfx-agua-gas-vapor.webm`.
- Ciclo de vida GPU coberto por `dispose()` (geometria e material das partículas + 3 `TubeGeometry` + `lineMat`) e verificado em `tests/unit/vfxManager.test.ts`.
