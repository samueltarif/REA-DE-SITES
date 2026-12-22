# 06 — Auditoria da engine `premium-web-lab/app/three` (Fase F)

Leitura de: `loaders/glbImporter.ts`, `core/{rendererSetup,postPipeline,studioEngine,resourceRegistry,qualityController,commercialCameraDirector}.ts`, `lighting/{lightingRig,studioPresets}.ts`, `assembly/{assemblyEngine,valveAssemblyManifest}.ts`, `vfx/{waterFlowEffect,vfxManager}.ts`, `pages/experience/valvula-pro.vue`.

## 1. Pontos fortes (confirmados)

* Separação Vue/Three via `shallowRef`; módulos pequenos de responsabilidade única.
* `ResourceRegistry.disposeAll` libera geometrias, materiais, texturas e render targets.
* `glbImporter` configura `MeshoptDecoder` (l.2, l.50).
* Controlador de qualidade com modos fixos persistidos e `Auto` como único adaptativo, como pede o AGENTS.md.

## 2. Defeitos e riscos

| # | Achado | Arquivo / linhas | Evidência | Prioridade |
|---|---|---|---|---|
| F1 | Página comercial carrega GLB com normal/MR pretos. | `pages/experience/valvula-pro.vue` l.106 | CONFIRMADA | **P0** |
| F2 | `disposeSubtree` não libera texturas, contrariando o comentário. | `core/resourceRegistry.ts` l.103–123 | CONFIRMADA (código) | P2 |
| F3 | `DRACOLoader.setDecoderPath('/draco/')` mas `public/` só tem `models/` → GLB Draco falha. | `loaders/glbImporter.ts` l.51–53 | CONFIRMADA | P2 |
| F4 | Sem `KTX2Loader` → texturas KTX2 não suportadas. | `loaders/glbImporter.ts` | CONFIRMADA | P2 |
| F5 | `NeutralToneMapping` (terceiro tone mapper do projeto). | `core/rendererSetup.ts` l.26 | CONFIRMADA | P1 |
| F6 | Ambiente PMREM procedural, não HDRI → reflexos diferentes dos renders. | `lighting/lightingRig.ts` | CONFIRMADA | P1 |
| F7 | MSAA (`samples`) só existe no caminho do composer, que só roda com bloom; todos os presets têm `bloomEnabled:false` → o canvas usa `antialias:true` sempre e a telemetria de `msaaSamples` é enganosa. | `core/postPipeline.ts` l.36–90; `core/rendererSetup.ts` l.21 | CONFIRMADA (código) | P3 |
| F8 | `Auto` só sobe de nível com p95 < 14,5 ms medido pelo intervalo de RAF; em monitor 60 Hz o intervalo é ~16,7 ms → nunca sobe acima de "alto". | `core/qualityController.ts` l.96–115 | CONFIRMADA (aritmética) | P2 |
| F9 | `ultra` com `minDpr 1.5` força supersampling mesmo em telas DPR 1. | `core/qualityController.ts` l.27, 74–76 | CONFIRMADA | P3 |
| F10 | Renderização contínua por RAF mesmo parado (consumo/bateria). | `core/studioEngine.ts` | CONFIRMADA | P2 |
| F11 | Câmera de sombra fixa ±0,35 m: estados explodidos podem sair da área de sombra. | `lighting/lightingRig.ts` l.39–42 | PROVÁVEL | P2 |
| F12 | Enquadramento por `distanceScale` estático por capítulo; não recalcula a caixa do estado explodido. | `core/commercialCameraDirector.ts` l.146–149 | PROVÁVEL | P1 |
| F13 | Offsets de explosão duplicados (manifest TS, `configs/valve-demo.json`, script exp3 com remapeamento de eixos). | `assembly/valveAssemblyManifest.ts` l.13–71 | CONFIRMADA | P2 |

## 3. Avaliação

A arquitetura suporta a evolução para qualidade comercial. Os problemas visuais vêm majoritariamente do asset e da divergência de cena (tone mapping, ambiente), não de limitação do Three.js. Correções de engine são pequenas e localizadas (F2–F12), exceto a decisão de cena de referência única (F5/F6), que é de direção de arte.
