# 07 — VFX Especializados: Névoa/Vapor e Arquitetura de Expansão

## 1. Efeito Reutilizável Implementado (`vaporMistEffect.ts`)
Para comprovar a extensibilidade além de líquidos e gases canalizados, foi construído o módulo `createVaporMistEffect()`:
- **`84` partículas volumétricas macias** (`THREE.Points` + `VAPOR_VERT` / `VAPOR_FRAG`) ancoradas em duas zonas físicas da válvula:
  - Saída a jusante (`X ∈ [+0,098, +0,110 m]`, `Y ≈ 0`).
  - Gaxeta / castelo superior (`|X| ≤ 0,009 m`, `Y = +0,078 m`).
- **Dinâmica Ascendente**: vida cíclica `fract(aSeed + uTime * 0.24)` com elevação térmica (`+0,095 m` em Y), deriva lateral dependente de `openRatio`, turbulência senoidal em X/Z e expansão de tamanho (`6 px .. 34 px`).
- **Renderização**: decaimento suave `pow(max(0.0, 1.0 - r), 2.1)` em azul-acinzentado frio (`vec3(0.84, 0.89, 0.96)`), `transparent: true`, `depthWrite: false`, `renderOrder: 6`.
- Visualizado em conjunto com o fluxo de gás em `evidencias/comercial-gas-vapor.png` e no vídeo `evidencias/videos/animacao-vfx-agua-gas-vapor.webm`.

---

## 2. Fundação Modular (`VfxManager` & `vfxTypes.ts`)
O orquestrador `VfxManager` (`app/three/vfx/vfxManager.ts`) desacopla completamente cada efeito do ciclo de render da página:
- Interface única `VfxModule`: `{ kind, group, update(deltaSec, elapsedSec, state), dispose() }`.
- Contrato compartilhado `VfxFlowState`: `{ openRatio, cutawayRatio, explodeProgress, waterEnabled, gasEnabled, vaporEnabled, gasDensity }`.
- Lista tipada `PLANNED_VFX_EXPANSIONS` declarada em código (`vfxTypes.ts` / `vfxManager.ts`) para evolução incremental sem alterar o núcleo `StudioEngine`:

| Tipo Planejado (`FutureVfxRoadmapKind`) | Aplicação Industrial / Comercial | Estratégia Técnica Prevista |
| :--- | :--- | :--- |
| `cryogenic-ice` | Válvulas criogênicas (-196 °C / GNL) | Camada de geada procedural por *triplanar noise* + cristais em `InstancedMesh` |
| `viscous-fluid` | Óleos pesados, xaropes, polímeros | Shader de fluxo laminar lento com especular alto (`clearcoat`) e espessura aumentada |
| `foam` | Indústria alimentícia, bebidas, saneamento | Bolhas celulares animadas com *alpha mask* Voronoi no fragment shader |
| `droplets` | Condensação e gotejamento em bicos/selos | Sistema de partículas com gravidade balística e colisão simples em plano/piso |
| `smoke` | Vapor de alta temperatura / exaustão | *Flipbook* de ruído FBM ou *billboards* procedurais com iluminação direcional |
| `organic-liquid` | Perfumaria, cosméticos, bebidas premium | Transmissão óptica / absorção Beer-Lambert combinada a `TubeGeometry` dinâmica |
