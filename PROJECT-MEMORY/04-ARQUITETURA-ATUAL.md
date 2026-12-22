# 04 — Arquitetura atual

> Documento editável. Verificado por leitura do workspace em 2026-12-16 (Missão 00.1). Cada item indica a
> fonte. Atualize quando a arquitetura mudar e registre a mudança como decisão (`data/decisoes`).

## Visão geral

```text
D:\REA SITES\
├── premium-web-lab\      Nuxt 4 + Three.js (Git próprio; HEAD 78d4707)         [código]
├── 3d-toolchain\         scripts FreeCAD/Blender + asset-validator (Node puro)   [código]
├── biblioteca-3d\        modelos, texturas, materiais, HDRIs, catálogo SHA-256    [código/relatório]
├── shared-engine\        reservado para a engine compartilhada (M-06)            [README]
├── skills\               3d-asset-research, project-continuity                   [código]
├── docs\                 auditorias e relatórios de cada missão                  [relatório]
├── PROJECT-MEMORY\       memória permanente (esta pasta)                         [código]
├── legado\erp-qualitec\  ERP descontinuado — NUNCA executar                      [AGENTS.md]
├── blender.exe, 5.3\     Blender 5.3.1 (instalação MSI preservada na raiz)       [workspace.config.json]
└── FreeCAD 26.3\         FreeCAD 26.3.0 (instalação NSIS preservada na raiz)     [workspace.config.json]
```

## Laboratório gráfico — `premium-web-lab/`

- Nuxt 4.7.1, Vue 3.5, TypeScript 5.9, Tailwind 3.4, Three.js 0.186 (WebGL2), Lenis 1.3 (relatório M-02/M-03).
- Engine em `app/three/` desacoplada do Vue: `core/` (studioEngine, rendererSetup, postPipeline,
  qualityController, resourceRegistry, commercialCameraDirector), `loaders/glbImporter.ts`,
  `lighting/lightingRig.ts`, `assembly/`, `vfx/`, `geometry/inspectionModes.ts` (verificado no disco).
- Rotas: `/`, `/lab/lighting`, `/lab/material`, `/lab/geometry`, `/lab/cad-showcase`,
  `/experience/valvula-pro` (relatórios M-02.5 e M-03).
- Qualidade: `Auto` dinâmico; `Econômico`, `Alto`, `Ultra` fixos e persistidos (AGENTS.md).
- Testes: `npm run check:lines`, `npm run test:unit` (Vitest), `npm run test:e2e` (Playwright).

## Pipeline CAD → Web — `3d-toolchain/`

`FreeCAD (B-Rep/STEP/OBJ) → Blender (escala, normais, UV, materiais PBR, render) → GLB → validador → Three.js`.
Entrada principal `scripts/run_pipeline.py`; scripts em `scripts/freecad`, `scripts/blender`,
`scripts/experiments`, `scripts/validation`; testes Python em `tests/`.

## Validador — `3d-toolchain/asset-validator/`

Node puro, sem dependências novas; perfis DEVELOPMENT e COMMERCIAL_WEB; manifestos de intenção; saída
0/1/2/3. Portão técnico antes de promover GLB (ADR-0010). Não substitui a aprovação visual humana.

## Memória permanente — `PROJECT-MEMORY/`

- Fonte: registros JSON individuais em `data/` (estáveis por ID; gravação atômica; trava local com
  expiração; controle otimista de revisão; versões anteriores em `data/.versions`; histórico append-only).
- Derivados: documentos Markdown, contextos para cada IA, dashboard (`dashboard/dados.js`) — via `build`.
- Detalhes: `docs/missao-00-1-project-memory/01-ARQUITETURA-DA-MEMORIA.md`.

## Pontos de atenção conhecidos

Ver `14-PENDENCIAS-E-RISCOS.md`: texturas PBR (ERR-0001, em correção), tone mapping (ERR-0014),
liberação de GPU (ERR-0019), compressão (ERR-0020/0021/0038).
