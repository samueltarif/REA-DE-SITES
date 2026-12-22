# 16 — Documento para Integração com a Memória Permanente (`PROJECT-MEMORY`)

> **Destinado ao Claude Code / governança `M-00.1`**. Conforme instrução da Missão `03.1C`, este arquivo reúne todas as decisões e aprendizados em separado para revisão e incorporação controlada via CLI da `PROJECT-MEMORY`. Nenhum arquivo de `PROJECT-MEMORY/` foi alterado nesta missão.

## 1. Mudança de Arquitetura Frontend Aprovada

- **Decisão**: O stack oficial do gerador de sites comerciais 3D premium passa a ser **Next.js + React + TypeScript + Three.js + React Three Fiber (`R3F`) + `@react-three/drei` + GSAP + `@gsap/react` + ScrollTrigger + Zustand + Tailwind CSS + gltfjsx**.
- **Diretório ativo**: `D:\REA SITES\premium-react-engine\` (porta de preview local `3100`).
- **Preservação do legado laboratorial Nuxt**: `D:\REA SITES\premium-web-lab\` (`78d4707`, porta `3000`) permanece preservado como referência anterior; não deve ser destruído.

## 2. Motivo Técnico da Adoção do Fizzi e Suburbia

- **Fizzi (`prismicio-community/course-fizzi-next`, Apache-2.0)**: comprova arquitetura comercial completa de página única contínua com `<View>` múltiplos em um único `<Canvas>` fixo (`ViewCanvas`), GSAP `ScrollTrigger`, partículas instanciadas (`Bubbles`), texto 3D + nuvens (`SkyDive`), carrossel com swap de textura PBR (`Carousel`) e carregamento Draco compacto (`91.332` B `.bin` para `47.168` triângulos).
- **Suburbia (`prismicio-community/suburbia`)**: fornece padrões reutilizáveis de configurador (`CameraControls` com `setTarget`/`setPosition` interpolados e colisor de piso, `Hotspot` com `Billboard`, troca de variantes e estado de customização).

## 3. O Que Foi Construído na Missão `03.1C`

- **Rota `/` (`src/app/page.tsx`)**: Experiência completa do Fizzi com adaptador de conteúdo local (`src/lib/contentAdapter.ts`, `src/data/fizziLocalContent.ts`, `src/data/fizziHomeSlices.ts`), decodificador Draco auto-hospedado (`/draco/`), imagem mobile local (`/images/all-cans-bunched.png`), zero dependência obrigatória de rede externa e suporte opcional preservado para Prismic (`USE_PRISMIC_REMOTE=1`).
- **Rota `/lab/product` (`src/app/lab/product/page.tsx`)**: Configurador R3F com troca dos 5 sabores, 5 presets de câmera + órbita/zoom/reset, alternância de HDRI (`lobby.hdr`, `field.hdr`, contraste), sliders PBR ao vivo, wireframe, hotspots interativos e telemetria real.
- **Rota `/lab/rendering` (`src/app/lab/rendering/page.tsx`)**: Palco de comparação de 5 materiais PBR (`Alumínio Fizzi`, `Rótulo Acetinado`, `Latão Usinado`, `Borracha Técnica`, `Vidro Transparente`), iluminação HDRI + sombras, motor `<ParticleSystem>` parametrizável (`rise`, `swirl`, `suspend`), controlador de qualidade persistente (`auto`/`economic`/`high`/`ultra`), detecção `[Hardware GPU]` vs `[SwiftShader]`, suporte a `prefers-reduced-motion` e fallback `WebGLErrorBoundary`.

## 4. Pipeline `gltfjsx` Adotado

- Fluxo padrão validado: `FreeCAD / Blender -> GLB/glTF -> npx gltfjsx <modelo>.glb --types -> componente R3F tipado + materialRegistry`.
- Prova de conceito executada com `gltfjsx@6.5.3` em `public/Soda-can.gltf` (`evidencias/gltfjsx-Soda-can.tsx`) e comparada com inspeção no Blender 5.3.1 (`47.168` triângulos).

## 5. Regras Permanentes Incorporadas (Incluindo Aprendizado da Missão `03.1B.2`)

- **Limites de linhas**: máximo **200 linhas** por arquivo `.ts`/`.tsx`/`.mjs` de lógica (validado por `npm run check:lines`), máximo **500 linhas** demais arquivos autorais (exceção para auditorias).
- **Prevenção de regressão PBR (`03.1B.2`)**: `configureTextureForRole` e `validateMaterialTextureColorSpaces` em `src/engine/materialRegistry.ts` garantem que mapas de cor (`baseColor`, `emissive`) fiquem em `SRGBColorSpace` e mapas de dados PBR (`normalMap`, `roughnessMap`, `metalnessMap`, `aoMap`) permaneçam estritamente lineares (`NoColorSpace`), com `flipY = false` para glTF. Coberto por testes unitários automatizados (`npm run test:unit`).
- **Controlador de qualidade**: somente `auto` ajusta qualidade dinamicamente; `economic`, `high` e `ultra` são fixos e persistidos em `localStorage`.
- **Restrições preservadas**: orçamento `R$ 0,00`; nenhuma promoção dos modelos de `03.1B.2` realizada; pendência de `07-PROCEDIMENTO-DE-PROMOCAO.md` mantida intacta para resolução do Claude.

## 6. Erros Encontrados e Soluções Registradas

1. **Escalada de módulos fora do projeto (`D:\node_modules`)**: `tsc` e Webpack tentaram resolver `@types/*` e `process` fora da pasta. **Solução**: `baseUrl: "."` + `typeRoots: ["./node_modules/@types"]` em `tsconfig.json` e `config.resolve.modules = [localNodeModules]` + `fallback.process = false` em `next.config.mjs`.
2. **`ERR_INVALID_URL` em `PrismicNextImage` com caminho local**: `imgix-url-builder` falha ao receber `/images/...`. **Solução**: fallback automático para `next/image` quando `url.startsWith("/")`.
3. **Leitura enganosa de `gl.info.render.triangles` com `<ContactShadows>`**: `<ContactShadows>` zera `gl.info.render` no pass final de shadow blur (exibia `Draws: 1, Tris: 2`). **Solução**: soma real de geometria e instâncias visíveis via `scene.traverse` em `SceneTelemetryBridge.tsx` (`47.242` tris em `/lab/product`, `113.424` tris em `/lab/rendering`).
4. **Overflow horizontal por `w-screen` (`100vw`)**: barra vertical no Windows causava `scrollWidth > innerWidth`. **Solução**: `w-full` nos slices + `overflow-x-hidden` em `<html>` e `<body>`.
5. **Next.js `hasNecessaryDependencies` na sandbox Windows**: `fs.promises.realpath` falha com `EPERM` dentro da sandbox no Node v24; `tsc`/`check:lines`/`test:unit` rodam dentro da sandbox e `next build` / `next start` / `E2E` contra servidor local rodam em comando fora da sandbox.

## 7. Como Retomar em Próximas Sessões

- Ler `PROJECT-MEMORY`, iniciar/verificar `http://127.0.0.1:3100`, rodar `npm run check:lines`, `npm run typecheck`, `npm run test:unit` e `npm run test:e2e` em `D:\REA SITES\premium-react-engine\`.
