# 04 — Arquitetura atual

> Documento editável. Atualize quando a arquitetura mudar e registre a mudança como decisão (`data/decisoes`).

## Visão geral

```text
<raiz do repositório>\
├── premium-react-engine\  Next.js 14 + React 18 + R3F (referência comercial principal, ADR-0019)
├── premium-web-lab\       Nuxt 4 + Vue 3 + Three.js 0.186 (laboratório preservado)
├── experimentos-3d\       Estudos CAD/Blender/GLB e laboratório do catálogo (:3160)
├── 3d-toolchain\          scripts FreeCAD/Blender + asset-validator (Node puro, 58 testes)
├── biblioteca-3d\         modelos, texturas, materiais, HDRIs, catálogo SHA-256
├── ferramentas\           utilitários portáveis, verificadores de site e limites de linhas
├── shared-engine\         reservado para futura engine compartilhada (M-06)
├── skills\                3d-asset-research, project-continuity
├── docs\                  auditorias, relatórios e evidências de cada missão
├── PROJECT-MEMORY\        memória permanente (esta pasta)
├── .venv-3d\              ambiente virtual Python isolado para automação 3D (fora do Git)
├── .agents\ e .claude\    regras e ponteiros sincronizados com AGENTS.md
└── legado\erp-qualitec\   ERP descontinuado — NUNCA executar (fora do Git)
```

## Laboratórios gráficos

- **`premium-react-engine/`**: Next.js 14.2.35, React 18.3.1, TypeScript, Three.js 0.167.1, R3F 8, Drei 9, GSAP 3, Zustand 4. Rotas: `/vitaminas`, `/industrial`, `/lab/vitaminas`, `/lab/criogenico`, `/lab/product`, `/lab/rendering`.
- **`premium-web-lab/`**: Nuxt 4.7.1, Vue 3.5, TypeScript 5.9, Tailwind 3.4, Three.js 0.186 (WebGL2), Lenis 1.3. Engine em `app/three/` desacoplada do Vue (`shallowRef`).
- **`experimentos-3d/laboratorio-catalogo/`**: servidor HTTP Node local (`127.0.0.1:3160`) para inspeção de HEROSE 01331 e Generant 4GDR-500B-V-C refinado.
- **Qualidade**: `Auto` dinâmico; `Econômico`, `Alto` e `Ultra` fixos e persistidos em `localStorage`.

## Pipeline CAD → Web — `3d-toolchain/` e `.venv-3d/`

`FreeCAD 26.3 (B-Rep/STEP/OBJ) → Blender 5.3.1 (escala, normais, UV, materiais PBR, render HIP) → GLB → asset-validator → Three.js / R3F`, com inspeção geométrica via `.venv-3d` (`trimesh`, `pygltflib`, `numpy`, `scipy`, `opencv-python`, `pillow`, `open3d`) e CloudCompare 2.14.0 (`-SILENT` e PythonRuntime).

## Validadores

- **Limites de linhas:** `ferramentas/verificar-limites-linhas/verificar.mjs` (fonte única usada por `check:lines` em ambos os projetos web; regras em `AGENTS.md`).
- **Requisitos universais:** `ferramentas/verificar-requisitos-site/` (`pt-BR` e `"Design e desenvolvimento por S. Tarif"`).
- **GLB:** `3d-toolchain/asset-validator/` (Node puro + módulos opcionais `gltf-validator` e `sharp`).

## Memória permanente — `PROJECT-MEMORY/`

- Fonte: registros JSON individuais em `data/` (gravação atômica, controle de revisão, versões anteriores em `data/.versions`, histórico append-only).
- Derivados: documentos Markdown, contextos para cada IA e `dashboard/dados.js` via `memoria build`.
