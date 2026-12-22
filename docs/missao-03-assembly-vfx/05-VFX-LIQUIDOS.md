# 05 — VFX de Líquidos em Tempo Real

## 1. Implementação Real (`waterFlowEffect.ts`)
O efeito de escoamento de água interna foi implementado como módulo isolado em `D:\REA SITES\premium-web-lab\app\three\vfx\waterFlowEffect.ts` seguindo a interface `VfxModule`:

- **Geometria do Fluxo**: `CylinderGeometry(0.0125, 0.0125, 0.225, 36, 48, true)` rotacionada `-π/2` no eixo Z para atravessar coaxialmente a entrada (`-X`), a esfera e a saída (`+X`), posicionada em `vfx.root.position.copy(loaded.group.position)`.
- **Vertex Shader (`WATER_VERT`)**: aplica ondulação senoidal contínua acoplada a `uTime` e `uFlowSpeed` (`openRatio`) sem realocar buffers por frame.
- **Fragment Shader (`WATER_FRAG`)**: calcula efeito Fresnel (`pow(1.0 - max(dot(N, V), 0.0), 2.4)`), faixas de corrente em cyan translúcido (`deepWater` -> `refractCyan`), alpha dinâmico (`0,46..0,82`) e recorte longitudinal via uniform `uCutoff`.
- **Acoplamento Mecânico (`openRatio`)**: quando a válvula fecha (`openRatio` próximo de `0`), `uCutoff` recua suavemente de `1,0` até `0,46` (`THREE.MathUtils.lerp(0.46, 1.0, Math.min(1, openRatio * 2.2))`), interrompendo visualmente a passagem à jusante da esfera obturadora.
- **Microbolhas Procedurais**: `90` partículas `THREE.Points` (`BUBBLE_VERT` / `BUBBLE_FRAG`) com avanço cíclico `fract(aPhase + uTime * (0.08 + uOpenRatio * 0.85))`, recorte circular suave em `gl_PointCoord` e atenuação proporcional à abertura.

---

## 2. Oclusão por Sólidos e Alinhamento
- Os materiais `ShaderMaterial` usam `depthTest: true` e `depthWrite: false` (`renderOrder` `3` para o jato e `4` para bolhas), garantindo que, com o `Valve_CutawayCap` fechado (`cutaway = 0`), a parede em bronze fundido oclua o fluxo interno; ao abrir o corte interno (`comercial-cutaway-water.png`), o fluxo aparece apenas dentro dos recortes usinados do corpo e dentro dos flanges.
- O desvio vertical inicial observado na primeira inspeção (`~52 mm` abaixo do furo porque o `glbImporter.ts` apoia `box.min.y` em `Y=0`) foi corrigido vinculando `vfx.root.position` diretamente à posição ajustada do `loaded.group`.

---

## 3. Verificações e Limites Técnicos
- **Escopo ilustrativo**: representa visualização gráfica em tempo real com shader Fresnel e partículas; não simula equações de Navier-Stokes ou perda de carga CFD certificada.
- **Evidências**: validado por teste unitário (`tests/unit/vfxManager.test.ts`), E2E (`comercial-cutaway-water.png`) e vídeo `.webm` (`animacao-vfx-agua-gas-vapor.webm` com variação ao vivo do slider de abertura de `100%` para `15%` e retorno a `100%`).
- **Descarte GPU**: `dispose()` descarta explicitamente `pipeGeo`, `streamMat`, `bubbleGeo` e `bubbleMat`.
