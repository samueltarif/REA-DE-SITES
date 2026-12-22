# 10 — Performance Gráfica e Controlador de Qualidade

## 1. Medições Reais Separadas por Ambiente (Hardware GPU vs SwiftShader)

Todas as leituras foram coletadas em runtime pelo `SceneTelemetryBridge.tsx` (`metricas-performance.json`):

| Ambiente | Renderer Detectado | Rota | FPS | Frame Time | Draw Calls | Triângulos Reais | DPR |
|---|---|---|---|---|---|---|---|
| **Chromium Headed (GPU Física via Playwright MCP)** | `ANGLE (Intel(R) UHD Graphics 0x00008A56 Direct3D11)` | `/lab/product` (`Black Cherry`) | **60** | `16,79 ms` | `7` | `47.242` | `1` |
| **Chromium Headed (GPU Física via Playwright MCP)** | `ANGLE (Intel(R) UHD Graphics 0x00008A56 Direct3D11)` | `/lab/rendering` (`220` partículas + `5` materiais) | **60** | `16,69 ms` | `23` | `113.424` | `1` |
| **Chromium Headless (Software E2E)** | `ANGLE (SwiftShader Device Vulkan 1.3.0)` | `/lab/product` (`Lemon Lime`, `Field HDR`) | `2` | `557,8 ms` | `7` | `47.242` | `1` |
| **Chromium Headless (Software E2E)** | `ANGLE (SwiftShader Device Vulkan 1.3.0)` | `/lab/rendering` (`Ultra`, `Field HDR`) | `1` | `833,2 ms` | `23` | `113.424` | `1` |

> **Observação metodológica**: os `1–2 FPS` de headless representam exclusivamente emulação CPU SwiftShader. Em GPU real (`Intel UHD Graphics`), ambas as cenas mantiveram **`60 FPS` estáveis**.

## 2. Tamanho dos Principais Assets

- `Soda-can.gltf`: `3.393` bytes; `Soda-can.bin` (Draco): `91.332` bytes (`47.168` triângulos).
- `lobby.hdr`: `24.759` bytes; `field.hdr`: `25.680` bytes.
- Rótulos PNG (`5` sabores): entre `86.876` e `94.959` bytes cada.
- Imagem mobile offline `all-cans-bunched.png`: `2.091.717` bytes.

## 3. Controlador de Qualidade Persistente (`src/engine/qualityController.ts`)

- Modos: `auto` | `economic` (`DPR [1,1]`, sombras `off`, partículas `0.35x`) | `high` (`DPR [1,1.5]`, sombras `on`, partículas `1.0x`) | `ultra` (`DPR [1,2]`, sombras `on`, partículas `1.25x`).
- **Garantia anti-sobrescrita**: `resolveEffectiveQualityTier(requestedMode, autoMeasuredTier)` só permite ajuste dinâmico quando `requestedMode === "auto"`. Seleções manuais persistem em `localStorage` (`rea-fizzi-quality-mode`), comprovado em teste unitário e em recarregamento Playwright (`persistedMode === "ultra"`).
