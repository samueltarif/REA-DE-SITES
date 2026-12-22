# 11 — Plano Técnico para a Missão 03 (`D:\REA SITES\premium-web-lab\`)

| Metadado | Valor |
|---|---|
| **Data** | 2026-12-15 |
| **Diretório Futuro** | `D:\REA SITES\premium-web-lab\` (projeto independente; **não criado nem iniciado ainda**) |
| **Preservação do Legado** | `D:\REA SITES` (ERP parcial) permanecerá intocado e isolado |
| **Compatibilidades Verificadas (Context7)** | Nuxt 4 (`4.2+`), Vue 3 (`3.5+`), Three.js (`r186+`), Lenis (`1.3.27`), `shadcn-vue` / `shadcn-nuxt` |

---

## 1. Stack Consolidada e Compatibilidade Verificada

| Camada | Tecnologia Definida | Evidência de Compatibilidade (Context7 / Auditoria) |
|---|---|---|
| **Meta-framework & UI** | **Nuxt 4** + **Vue 3** + **TypeScript** + **Tailwind CSS** | Verificado em `/nuxt/nuxt`: `<ClientOnly>` / `.client.vue` para isolamento total de WebGL do SSR |
| **Biblioteca UI (Labs / HUD)** | **`shadcn-vue`** (`shadcn-nuxt`) | Verificado em `/unovue/shadcn-vue`: compatível com `nuxt >= 3.17.0` via `npx nuxi@latest module add shadcn-nuxt` e Tailwind CSS |
| **Motor 3D** | **Three.js puro** (`three` + `@types/three`) | Verificado em `/mrdoob/three.js`: controle direto de `WebGL2`, `PMREMGenerator`, `onBeforeCompile`, `GLTFLoader` + `KTX2Loader` + `MeshoptDecoder` / `DRACOLoader` |
| **Backend Gráfico & Shaders** | **WebGL 2.0 + GLSL ES 3.00** | 100% adotado nas 6 demos Lumette; previsível em Windows ANGLE e Safari; renderer base em saída linear |
| **Smooth Scroll** | **Lenis** (`lenis`) | Verificado em `/darkroomengineering/lenis`: `autoRaf: false` sincronizado ao loop único |
| **Design System / Prototipação** | **StitchMCP** (auxiliar editorial) | Disponível e validado nesta sessão (`list_projects`) |
| **QA & Regressão** | **Playwright** + **REA** (`analyze_javascript_application`, `inspect_playwright_trace`) | Ambos operacionais no host Windows |

---

## 2. Regras Rígidas de Código e Arquitetura Modular

1. **Limites de linhas por arquivo**:
   - **Arquivos de lógica** (`*.ts`, `*.glsl.ts`, composables, módulos Three.js, loaders, diretor): **máximo 200 linhas**.
   - **Demais arquivos** (`*.vue`, `*.css`, `nuxt.config.ts`, JSONs de contrato): **máximo 500 linhas**.
2. **Desacoplamento absoluto**: Todo código Three.js reside em `app/three/` sem importar `vue` ou `nuxt`; componentes `.client.vue` apenas montam o canvas, encaminham eventos e exibem estados leves reativos (`shallowRef`).
3. **Gestão explícita de GPU**: Classe/helper `GpuResourceRegistry` obrigatória para registrar e executar `.dispose()` de geometrias, materiais, texturas e `WebGLRenderTarget`s no `onBeforeUnmount` e no `webglcontextlost`.

---

## 3. Estrutura Planejada de `D:\REA SITES\premium-web-lab\`

```text
D:\REA SITES\premium-web-lab\
├── nuxt.config.ts
├── package.json
├── app/
│   ├── assets/css/main.css
│   ├── components/
│   │   ├── ui/                      # Componentes shadcn-vue
│   │   ├── lab/                     # LabShell.vue, TelemetryHud.vue, BlueprintToggle.vue
│   │   └── viewport/LabCanvas.client.vue
│   ├── composables/
│   │   └── useThreeLab.ts           # Ciclo de vida, ResizeObserver, cleanup (<= 200 linhas)
│   ├── pages/
│   │   ├── index.vue                # Hub dos laboratórios da PoC
│   │   └── lab/
│   │       ├── geometry.vue         # Laboratório 1 (essencial)
│   │       ├── material.vue         # Laboratório 2 (essencial)
│   │       └── lighting.vue         # Laboratório 3 (essencial)
│   └── three/
│       ├── core/                    # renderer.ts, resourceRegistry.ts, telemetry.ts, contextRecovery.ts
│       ├── lighting/                # studioPresets.ts, pmremFactory.ts, shadowRig.ts
│       ├── materials/               # metalFactory.ts, glassMaterial.ts, dialCanvasTexture.ts
│       ├── loaders/                 # glbLoader.ts (Meshopt/Draco/KTX2)
│       └── products/pressure-gauge/ # specs.ts, proceduralParts.ts, needleMotion.ts, blueprintOverlay.ts
└── public/
    ├── models/                      # GLBs otimizados do manômetro (quando fornecidos/exportados)
    └── references/                  # Imagens ortogonais de sobreposição do Geometry Lab
```

---

## 4. Plano Preciso de Execução da Missão 03 (Passo a Passo)

### Pré-requisitos Antes da Primeira Linha de Código da PoC
1. **Receber do usuário os insumos reais do Manômetro Industrial de Aço Inox**: desenho técnico com cotas em mm, fotos reais de referência (frontal do mostrador + lateral + traseira) e arquivo `.STEP`/`.IGES` (se disponível).
2. **Autorização para instalar dependências NPM** no novo diretório `D:\REA SITES\premium-web-lab\` (e, caso haja arquivo STEP, autorização para instalar FreeCAD/Blender no Windows).

### Etapas da Missão 03
- **Etapa 3.1 — Bootstrap Isolado**: Inicializar `D:\REA SITES\premium-web-lab\` com Nuxt 4, TypeScript, Tailwind CSS, `shadcn-nuxt`, `three`, `@types/three` e `lenis`; inicializar Git dedicado dentro de `premium-web-lab/`.
- **Etapa 3.2 — Núcleo Gráfico & Resource Registry**: Implementar `renderer.ts` (WebGL2 `srgb-linear`), `resourceRegistry.ts` (`dispose()` completo), `telemetry.ts` (FPS sem spy + `renderer.info`) e `LabCanvas.client.vue`.
- **Etapa 3.3 — Os 3 Laboratórios Essenciais**:
  - `Lighting Lab` com os 3 estúdios PMREM (`Claro`, `Escuro Cinematográfico`, `Técnico Neutro`) e separação de `envNeutral` para inox.
  - `Material Lab` com os 8 presets industriais calibráveis (focando em inox escovado, inox polido, latão usinado, vidro e `CanvasTexture` do mostrador).
  - `Geometry Lab` com vistas ortogonais, grid métrico em mm, cálculo de `Box3`, modo *Blueprint* (arestas) e sobreposição do desenho técnico oficial.
- **Etapa 3.4 — Primeiro Objeto Piloto (Manômetro de Aço Inox)**: Integrar geometria real (CAD -> Blender -> GLB ou híbrido cotado) + mostrador `CanvasTexture` `1024–2048 px` + ponteiro funcional com pivô no centro e controle de pressão `0..100%`.
- **Etapa 3.5 — Validação Técnica & Gate Humano**: Rodar Playwright (`1440×900`, `390×844`, `0` erros console, `>= 60 FPS` desktop), gerar capturas de evidência e submeter à **aprovação estética humana** antes de liberar os demais 5 laboratórios (`Shader`, `Assembly`, `Motion`, `Camera`, `Performance`).
