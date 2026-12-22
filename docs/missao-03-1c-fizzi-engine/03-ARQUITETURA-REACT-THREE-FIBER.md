# 03 — Arquitetura React Three Fiber (Fizzi + Motor Reutilizável)

## 1. Visão Geral

O projeto `D:\REA SITES\premium-react-engine\` utiliza **Next.js 14.2.35 (App Router)** com **React 18.3.1**, **Three.js 0.167.1**, **React Three Fiber 8.17.6**, **@react-three/drei 9.111.3**, **GSAP 3.12.5 + @gsap/react 2.1.1 (ScrollTrigger)**, **Zustand 4.5.5** e **Tailwind CSS 3.4.10**.

## 2. Separação entre Camada Comercial e Núcleo Gráfico

- **Camada Comercial / Editorial (`/`)**:
  - `src/app/page.tsx` e `src/app/[uid]/page.tsx` consomem `getPageDocument(uid)` via `src/lib/contentAdapter.ts`.
  - Os cinco slices oficiais do Fizzi (`hero`, `sky_dive`, `carousel`, `alternating_text`, `big_text`) são preservados em `src/slices/*`.
  - `src/components/FizziShell.tsx` isola `<Header />`, `<ViewCanvas />` e `<Footer />` exclusivamente para as rotas comerciais, evitando múltiplos `<Canvas>` concorrentes quando o usuário navega para `/lab/product` ou `/lab/rendering`.
- **Núcleo Gráfico Desacoplado (`src/engine/`)**:
  - `materialRegistry.ts`: catálogo de sabores, presets PBR, carregamento de texturas e validação de color space (Linear vs sRGB).
  - `qualityController.ts`: política de qualidade (`auto`, `economic`, `high`, `ultra`), histerese adaptativa exclusiva ao modo `auto`, persistência em `localStorage`, detecção de `prefers-reduced-motion` e detecção de SwiftShader vs GPU física.
  - `ParticleSystem.tsx`: motor de partículas instanciadas por GPU evoluído de `Bubbles.tsx`, com passo temporal independente de frame rate (`delta`), modos (`rise`, `swirl`, `suspend`), pausa automática em `prefers-reduced-motion` e descarte explícito de geometria/material.
  - `CameraRig.tsx` e `Hotspot.tsx`: padrões extraídos do repositório oficial `prismicio-community/suburbia` (`CameraControls` com presets interpolados e colisor de piso + hotspots `Billboard`/`Html` interativos).
  - `SceneTelemetryBridge.tsx`: leitura em tempo real de FPS, frame time, draw calls, contagem geométrica real de triângulos da cena e identificação do renderer WebGL.
  - `WebGLErrorBoundary.tsx`: React ErrorBoundary + detecção de suporte WebGL com fallback estático acessível.

## 3. Fluxo de Renderização e Isolamento de SSR

- Todos os módulos R3F, Drei, `useQualityStore` e `ViewCanvas` possuem diretiva `"use client"`.
- Em `ViewCanvas.tsx`, o `<Loader />` de Drei continua carregado via `next/dynamic(..., { ssr: false })`.
- Decoders Draco são auto-hospedados em `public/draco/` (`draco_decoder.js`, `draco_decoder.wasm`, `draco_wasm_wrapper.js`, `draco_encoder.js`) com `useGLTF.setDecoderPath("/draco/")`, eliminando dependência externa do CDN `www.gstatic.com`.

## 4. Limite de Linhas e Modularidade

Todos os 59 arquivos autorais de lógica (`.ts`, `.tsx`, `.mjs`) do `premium-react-engine` respeitam o teto de **<= 200 linhas**, validado automaticamente por `npm run check:lines` (`scripts/check-lines.mjs`).
