# 17 — Decisão Arquitetural e Estratégias de Evolução

## 1. Síntese da Decisão

Fica consolidado o uso de **React + Next.js + React Three Fiber + Drei + GSAP + Zustand + Tailwind CSS + gltfjsx** como motor comercial padrão para novos sites 3D no workspace `D:\REA SITES\`, substituindo o antigo foco em Nuxt para páginas comerciais 3D enquanto preserva `premium-web-lab` (`78d4707`) como referência histórica.

## 2. Separação Clara de Responsabilidades

1. **Blender 5.3.1 & FreeCAD 26.3.0 (`3d-toolchain`)**: produção paramétrica CAD, retopologia, UVs, materiais PBR corretos (alinhados ao validador `asset-validator`) e exportação glTF/GLB.
2. **Tipagem & Contrato 3D (`gltfjsx --types`)**: geração local de wrappers TSX tipados por produto sem dependência de serviços web externos.
3. **Núcleo Reutilizável (`premium-react-engine/src/engine/`)**: câmera (`CameraRig`), hotspots (`Hotspot`), partículas (`ParticleSystem`), materiais e guardas de color space (`materialRegistry`), qualidade/acessibilidade (`qualityController`), fallback WebGL (`WebGLErrorBoundary`) e telemetria (`SceneTelemetryBridge`).
4. **Camada Editorial/Comercial (`src/slices/*`, `src/lib/contentAdapter.ts`)**: adaptável para conteúdo JSON/TypeScript local (zero custo/rede), Prismic opcional ou futuras integrações autorizadas (Supabase, APIs próprias, e-commerce).

## 3. Estratégia Anti-Regressão

- Bloqueio automático de arquivos com > 200 linhas (`npm run check:lines`).
- Testes unitários de color space Linear vs sRGB e persistência de qualidade (`npm run test:unit`).
- Validação E2E real com screenshots e detecção de overflow horizontal (`npm run test:e2e`).
- Inspeção visual humana obrigatória de Samuel Tarif antes de qualquer promoção para produção.
