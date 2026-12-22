# 04 — Desempenho em GPU Física, Renderização por Software e Procedimento Mobile

> Missão: **M-F1** · Executor: **Antigravity** · Data: **2026-12-17**  
> Dados brutos em: [f1-diagnostico-baseline.json](metricas/f1-diagnostico-baseline.json) e [f1-validacao-pos-correcoes.json](metricas/f1-validacao-pos-correcoes.json).

---

## 1. Hardware de Vídeo da Máquina
- **GPU física detectada (WMI `Win32_VideoController`):** `Intel(R) UHD Graphics` · Driver `31.0.101.2140` · VRAM `1.073.741.824` bytes (`1 GB`).
- **Renderer WebGL ativo no Chromium (modo com aceleração física via ANGLE D3D11):**  
  `ANGLE (Intel, Intel(R) UHD Graphics (0x00008A56) Direct3D11 vs_5_0 ps_5_0, D3D11)`
- **Renderer WebGL em headless padrão (software):**  
  `ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)`

---

## 2. Comparativo de Desempenho Medido

| Cenário / Rota | Modo / Hardware | FPS Médio | FPS Mínimo | Tempo de Quadro Médio / Máx | Draw Calls | Triângulos | Peso / Carregamento |
|---|---|---|---|---|---|---|---|
| **`/` (Hero em repouso, pós-correções)** | **GPU Física** (`Intel UHD`, Chromium D3D11, `1440×900`) | **60,3 FPS** | **59,5 FPS** | `16,59 ms` / `16,80 ms` | `7` | `238.336` | `1.583.143 B` (`36` recursos, `0` externos) |
| **`/` (Hero em repouso, baseline)** | **GPU Física** (`Intel UHD`, Chromium D3D11, `1440×900`) | `59,4 FPS` | `23,4 FPS` | `16,82 ms` / `42,70 ms` | `7` | `238.336` | `1.490.270 B` (`DCL 169 ms`, `Load 644 ms`) |
| **`/` (Durante rolagem contínua, baseline)** | **GPU Física** (`Intel UHD`, Chromium D3D11, `1440×900`) | `55,5 FPS` | `3,7 FPS` *(pico de compilação de shaders ao entrar nas seções)* | `18,02 ms` / `267,10 ms` | `7+` | `238.336` | — |
| **`/` (Hero em repouso, baseline)** | **Software** (`SwiftShader` headless, `1440×900`) | `5,3 FPS` | `3,3 FPS` | `188,09 ms` / `300,10 ms` | — | — | `1.488.562 B` (`DCL 106 ms`, `Load 436 ms`) |
| **`/` (Hero + Carrossel)** | **Emulação Mobile Playwright** (`390×844` na GPU Intel UHD de desktop — **NÃO é celular físico**) | `60,2 FPS` | `58,5 FPS` | `16,62 ms` / `17,10 ms` | `7` (Carrossel) | `94.416` (Carrossel) | `3.582.287 B` (inclui `all-cans-bunched.png` de `2,09 MB`) |
| **`/lab/product` (baseline)** | **GPU Física** (`Intel UHD`, `DPR 1`) | `60 FPS` | — | `16,69 ms` | `7` | `47.242` (`15` geoms) | — |
| **`/lab/rendering` (baseline)** | **GPU Física** (`Intel UHD`, `DPR 1`) | `62 FPS` | — | `16,13 ms` | `23` | `93.404` (`21` geoms) | — |
| **`/` em celular físico real (`ERR-0042`)** | **BLOCKED** (sem aparelho físico conectado) | — | — | — | — | — | — |

### Pesos dos Principais Recursos em `/`
- `public/images/all-cans-bunched.png` (carregada só em `< 768px`): `2.091.717 B` (`~2,0 MB`, `1603×1791`)
- `public/labels/*.png` (5 rótulos): `86.876 B` – `94.959 B` cada (`1086×583` px; total `~450 KB`)
- `public/Soda-can.gltf` + `public/Soda-can.bin`: `3.393 B` + `91.332 B` (`94,7 KB`)
- `public/textures/cloud.png`: `92.279 B` (`~90,1 KB`, agora local em vez de CDN externo)
- `public/hdr/lobby.hdr` + `public/hdr/field.hdr`: `24.759 B` + `25.680 B` (`~50,4 KB`)
- `public/draco/*` (runtime web usa `draco_wasm_wrapper.js` + `draco_decoder.wasm`): `12.048 B` + `63.758 B` transferidos (`~75,8 KB` comprimido)
- `public/fonts/Alpino-Variable.woff2`: `44.544 B`

---

## 3. Verificação do `ERR-0040` (Cor de Fundo ao Voltar ao Topo)

1. **Antes da correção (baseline):**
   - Ao rolar até o fim da página `/` e voltar para `scrollY = 0`, `document.body` ficava **preso permanentemente em `rgb(217, 249, 157)` (`#D9F99D` — verde-limão)** mesmo após `2.200 ms`, nunca retornando a `rgb(253, 224, 71)` (`#FDE047` — amarelo).
   - **Causa raiz comprovada:** `src/slices/SkyDive/Scene.tsx` usava `.to("body", { backgroundColor: "#C0F0F5", overwrite: "auto" })`, fazendo o GSAP matar o tween de `backgroundColor` de `src/slices/Hero/index.tsx`.
   - Evidência antes: [err0040-01-topo-inicial.png](screenshots/err0040-01-topo-inicial.png) e [err0040-05-retorno-estabilizado-2200ms.png](screenshots/err0040-05-retorno-estabilizado-2200ms.png).
2. **Depois da correção (`Hero/index.tsx` + `SkyDive/Scene.tsx`):**
   - Carga inicial no topo (`scrollY = 0`): `rgb(253, 224, 71)` (`#FDE047`).
   - Retorno imediato (`100% -> 0%`): `150 ms` -> `rgb(251, 225, 77)`, `700 ms` -> `rgb(253, 224, 71)`, `1700 ms` -> `rgb(253, 224, 71)`, `2300 ms` -> `rgb(253, 224, 71)`.
   - Ida e volta rápida (`0 -> 100% -> 40% -> 90% -> 0%`): `rgb(253, 224, 71)` (`#FDE047`).
   - Evidência depois: [err0040-fix-01-topo.png](screenshots/err0040-fix-01-topo.png) e [err0040-fix-03-retorno-2300ms.png](screenshots/err0040-fix-03-retorno-2300ms.png).

---

## 4. Limitação Real e Procedimento Simples para Samuel Testar no Celular Físico (`ERR-0042`)

A medição em **aparelho celular real** ficou **`BLOCKED`** nesta sessão porque não há smartphone físico conectado ao ambiente (a emulação do Playwright a `390×844` utiliza a GPU de desktop e não reflete restrições térmicas/GPU mobile reais).

Para testar em seu celular na mesma rede Wi-Fi local (somente durante o teste, depois encerrando):
1. Abra o PowerShell em `D:\REA SITES\premium-react-engine` e rode:
   ```powershell
   npx next start -H 0.0.0.0 -p 3100
   ```
2. Descubra o IPv4 local do computador rodando `ipconfig` (ex.: `192.168.1.50`).
3. No navegador do celular (conectado ao mesmo Wi-Fi), acesse `http://<SEU-IP-LOCAL>:3100`.
4. Observe: carregamento da Hero, fluidez ao rolar por SkyDive e Carrossel, troca de sabores nas setas, retorno ao topo (cor amarela `#FDE047`), e visibilidade da assinatura `"Design e desenvolvimento por S. Tarif"` no rodapé.
5. Ao terminar, pressione `Ctrl+C` no terminal do PowerShell para encerrar o servidor imediatamente.
