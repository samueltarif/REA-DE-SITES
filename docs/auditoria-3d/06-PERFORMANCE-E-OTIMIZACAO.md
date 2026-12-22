# 06 — Performance Gráfica, Telemetria Empírica e Otimização

| Metadado | Valor |
|---|---|
| **Data das Medições** | 2026-12-15 |
| **Ambiente de Teste Real** | Windows · Playwright Chromium · `ANGLE (Intel, Intel(R) UHD Graphics (0x00008A56) Direct3D11 vs_5_0 ps_5_0, D3D11)` · WebGL 2.0 (`GLSL ES 3.00`) |
| **Viewport / DPR** | `929 × 861` px · `devicePixelRatio = 1` · `MAX_TEXTURE_SIZE = 16384` |
| **Metodologia de Medição** | Janela de `1.500 ms`–`2.000 ms` por demo via `requestAnimationFrame` + spy temporário em `WebGL2RenderingContext.prototype` (restaurado no bloco `finally`) |

---

## 1. Telemetria Empírica Real nas 6 Referências Lumette

Todas as medições abaixo foram coletadas diretamente ao vivo nesta máquina de auditoria (GPU integrada Intel UHD — cenário propositalmente exigente que representa notebooks corporativos e clientes B2B sem placa dedicada):

| Demo | FPS Médio | Frame Médio (ms) | p95 Frame (ms) | Máx Frame (ms) | Draw Calls / Frame | Instanced Calls | Triângulos / Frame | Pontos / Frame | Programas Shader | FBOs / Frame | JS Heap Usado / Total (MB) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| **Copper & Main** | **59,9** | 16,69 | 16,80 | 17,30 | 108 | 0 (+1 InstBufGeo) | 106.450 | 0 | 10 (15 totais) | 8 | 54,2 / 59,1 |
| **Shoyu** | **55,3** | 18,08 | 33,30 | 33,80 | 43 | 7 | 240.240 | 0 | 18 | 14 | 23,3 / 31,6 |
| **Stamen** | **53,4** | 18,72 | 33,70 | 34,00 | 33 | 26 | 1.346.552 | 0 | 13 | 1 | 23,9 / 35,9 |
| **Calibre** | **40,2** *(46,7 pré-spy)* | 24,89 | 33,60 | 50,00 | 254 | 0 | 372.945 | 0 | 21 | 16 | 120,5–146,5 / 193,9–218 |
| **Nadir** | **36,6** | 27,30 | 33,50 | 50,10 | 121 | 0 | 40.004 | 2.106.834 | 20 | 25 | 44,3 / 63,2 |
| **Sola** | **29,6** | 33,74 | 33,60 | 50,00 | 123 | 49 | 1.015.949 | 534 | 31 | 13 | 63,2 / 87,6 |

### Observações Diretas Sobre os Números Reais
1. **Copper & Main atingiu 59,9 FPS cravados mesmo em Intel UHD** com estabilidade excepcional (`p95 = 16,8 ms`, `max = 17,3 ms`), combinando ~108 draw calls, 106k triângulos no estado inicial e pipeline enxuto de 10–15 shaders.
2. **Stamen provou que Draw Calls pesam mais que Triângulos**: Com **1.346.552 triângulos** (maior contagem de todas), manteve **53,4 FPS** porque concentrou a cena em apenas **33 draw calls** (26 instanciados) e `1` FBO de sombra atualizado apenas quando o dia muda.
3. **Calibre sofreu pelo número de Draw Calls (254) e FBOs (16)** em GPU integrada: O próprio HUD da página acusou `"102 parts · 44 fps on this device"`, confirmando telemetria adaptativa nativa no motor.
4. **Sola ficou em 29,6 FPS (~33,7 ms)** na abertura nesta GPU integrada devido ao combo de `1.015.949` triângulos, `31` programas ativos, `13` FBOs e cópia entre múltiplos canvases (`8` canvases no DOM).
5. **Tempos de carregamento observados no Playwright (`domContentLoaded` / `load`)**:
   - `Sola`: 633 ms (recursos já em cache após pré-carregamento parcial / warm)
   - `Stamen`: 1.121 ms
   - `Shoyu`: 1.342 ms
   - `Nadir`: 1.788 ms
   - `Calibre`: 1.896 ms
   - `Copper & Main`: 3.511 ms (carregamento inicial completo com 7 chunks lazy pós-first-paint; nota oficial da Lumette em RTX 3060 reporta mediana de 1,6 s para 90% dos triângulos em build de produção).

---

## 2. Estratégias de Otimização Confirmadas nas Referências

| Estratégia | Evidência Empírica / Técnica | Onde Confirmada |
|---|---|---|
| **First Paint instantâneo + Lazy Loading do 3D** | Bundle inicial leve (`90 KB`) pinta pôster `/stills/hero-d-1600.avif` (`43 KB`) antes do import assíncrono de `engine`, `geo`, `materials`, `tools`, `water`, `sewer`, `board` | `Copper & Main` (`Confirmado`) |
| **Construção Incremental em Idle** | Propriedades `idleMs`, `buildMs` e uso de `requestIdleCallback` no `engine` dividem a construção de cenas em fatias sem travar a thread principal | `Copper & Main` (`Confirmado`) |
| **Fila de Pré-Compilação de Shaders** | Compila os shaders em fila antes do primeiro frame da vista e mantém luzes fixas na cena (nunca remove/adiciona luzes dinamicamente) | `Sola`, `Stamen` (`Confirmado`) |
| **Saída Linear para Evitar Compilação Dupla** | `outputColorSpace = "srgb-linear"` no renderer base (evita recompilações de shader no Windows/ANGLE quando há passes de pós-processamento) | `Copper & Main`, `Shoyu` (`Confirmado`) |
| **Escada de Qualidade Adaptativa** | Monitora FPS contra a taxa da tela: primeiro reduz `devicePixelRatio` / resolução; abaixo de `40 FPS` desliga bloom ou troca MSAA por FXAA; `Sola` possui *safety brake* que desativa 3D se travar a página | `Calibre`, `Nadir`, `Sola`, `Copper & Main`, `Shoyu` (`Confirmado`) |
| **Tier Mobile Dedicado** | Reduz resolução de SDF (`0,03 mm -> 0,06 mm`), segmentos de curvas (`2.400 -> 1.200`), nuvem de pontos (~1/3), tamanho de shadow map e aplica cap de DPR (`1.25` a `1.5`, teto de 6M pixels em telas gigantes) | `Calibre`, `Nadir`, `Stamen`, `Shoyu` (`Confirmado`) |
| **Offloading em Web Worker** | Geração pesada de ~1M de pontos transferida para `cloud.worker-D-A-VPg1.js` | `Nadir` (`Confirmado`) |
| **Suspensão em Abas Inativas e Fora da Viewport** | Listeners `visibilitychange` (`onVis`) e pausa automática de views fora da tela (`IntersectionObserver` / bounding check) | `Copper & Main`, `Sola` (`Confirmado`) |
| **Recuperação de Contexto Perdido** | Handler explícito para `webglcontextlost` reconstruindo renderer e recursos GPU | `Calibre`, `Nadir`, `Copper & Main` (`Confirmado`) |
| **Fallbacks sem WebGL2 e `prefers-reduced-motion`** | Renderizações estáticas/ilustrações por capítulo garantem site 100% utilizável e acessível sem WebGL2; `reduced-motion` congela oscilações e partículas | Todas as 6 demos (`Confirmado`) |

---

## 3. Orçamento Alvo de Performance Recomendado para o Nosso Projeto

Com base nos dados empíricos obtidos na Intel UHD (pior caso corporativo B2B) e visando manter **60 FPS fluidos em desktop** e **>= 30–60 FPS estáveis em notebooks integrados e mobile**:

| Métrica | Orçamento Alvo (Desktop Integrado / Alvo B2B) | Orçamento Alvo (Mobile Tier) |
|---|---|---|
| **FPS Alvo** | 60 FPS (`<= 16,6 ms/frame`) | >= 30–60 FPS (`<= 33 ms/frame`) |
| **Draw Calls por Frame** | `<= 80` (máximo absoluto `120`) | `<= 50` |
| **Triângulos por Frame** | `80.000` – `250.000` (com LOD + `InstancedMesh`) | `40.000` – `120.000` |
| **Programas Shader Ativos** | `<= 18` | `<= 12` |
| **FBOs / Render Targets** | `<= 8` | `<= 4` (sem bloom abaixo de 40 FPS) |
| **Device Pixel Ratio (DPR)** | `Math.min(window.devicePixelRatio, 2)` (cap 6M px totais) | `Math.min(window.devicePixelRatio, 1.5)` (passo adaptativo até `1.0`) |
| **Bundle Inicial (First Paint)** | `< 120 KB` gzip antes do pôster AVIF/WebP; motor 3D lazy | Idem, com chunks texturas KTX2 sob demanda |
| **Assets 3D por Produto** | `< 2,5 MB` GLB comprimido (Draco/Meshopt + KTX2) | `< 1,5 MB` (LOD1 + texturas 512/1K) |

---

## 4. Limitações das Medições

- Todas as medições foram efetuadas em **uma única máquina Windows com Intel UHD Graphics, viewport `929×861` e `DPR = 1`**. Não foram realizados benchmarks em GPUs dedicadas (ex.: RTX 3060), Safari/macOS ou smartphones físicos Android/iOS; qualquer comportamento nesses dispositivos citado acima provém das especificações documentadas pelos próprios kits Lumette.
- A inserção do spy de `WebGL2RenderingContext.prototype` adiciona leve sobrecarga de JS por draw call (observada em `Calibre`: `46,7 FPS` pré-spy vs `40,2 FPS` durante o spy); portanto, os valores de FPS das demais demos durante os 1.500 ms de spy podem estar conservadoramente ~5–12% abaixo do FPS sem instrumentação.
