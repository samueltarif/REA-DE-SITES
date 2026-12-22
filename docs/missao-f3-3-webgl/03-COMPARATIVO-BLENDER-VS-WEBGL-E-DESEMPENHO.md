# M-F3.3 — Comparativo Blender × Navegador WebGL e Desempenho Real

**Rota testada:** `http://127.0.0.1:3133/lab/vitaminas` (`next build` + `next start` em produção)  
**GPU física identificada:** `ANGLE (Intel, Intel(R) UHD Graphics (0x00008A56) Direct3D11 vs_5_0 ps_5_0, D3D11)`  
**Tempo de carregamento até WebGL pronto (`loadMs`):** `6.842 ms` (`~6,8 s`)  
**Erros de console / página (Playwright):** `0` console errors · `0` page errors

---

## 1. Desempenho Medido por Resolução (GPU Física Intel UHD D3D11 vs. Sandbox SwiftShader)

| Resolução | Variante Ativa | FPS Médio Medido | Tempo de Quadro | Draw Calls | Triângulos em Cena | Aceleração / Driver |
|---|---|---:|---:|---:|---:|---|
| **1920×1080** | Desktop (`1,50 MB`) | **39 FPS** | `25,5 ms` | 192 | 151.928 | GPU física Intel UHD D3D11 |
| **1440×900** | Desktop (`1,50 MB`) | **44 FPS** | `22,9 ms` | 192 | 151.928 | GPU física Intel UHD D3D11 |
| **1366×768** | Desktop (`1,50 MB`) | **57 FPS** | `17,6 ms` | 192 | 151.928 | GPU física Intel UHD D3D11 |
| **768×1024** | Desktop (`1,50 MB`) | **60 FPS** | `16,7 ms` | 192 | 151.928 | GPU física Intel UHD D3D11 |
| **390×844** | Mobile (`1,13 MB`) | **60 FPS** | `16,7 ms` | 126 | 103.662 | Emulação viewport mobile sobre D3D11 |
| **360×800** | Mobile (`1,13 MB`) | n/d (captura visível OK) | — | — | — | Emulação viewport mobile sobre D3D11 |
| *Sandbox (referência)* | Desktop (`1,50 MB`) | *0 FPS (~0,37 FPS)* | *2.714,2 ms* | *100* | *93.253* | *SwiftShader CPU (não é GPU real)* |

*Transparência metodológica:*
- Testes em `390×844` e `360×800` representam **emulação de tela móvel no Chromium desktop (D3D11)**, não aparelho celular físico (permanece registrado como `ERR-0042` para teste manual de celular real quando aplicável).
- O resultado em `SwiftShader` (`2.714,2 ms`) é registrado apenas para demonstrar por que renderização por software não deve ser confundida com GPU real; a medição oficial usa `ANGLE Intel UHD Graphics Direct3D11`.

---

## 2. Verificação `ADR-0025` (`verificar_estatico.py` + `verificar_execucao.mjs`)

- **Estático (`src/`):** `62` arquivos analisados -> **PASS** (`REQ-IDI-02`: `lang="pt-BR"`, `REQ-ASS-01/02`: rodapé exato `"Design e desenvolvimento por S. Tarif"`, zero textos em inglês detectados na interface).
- **Em execução (`/lab/vitaminas`):** **10/10 PASS** em `computador (1440×900)` e `celular (390×844)`, com fonte `12 px`/`11 px`, opacidade `1` e contraste **`15.49:1`** (mínimo `4.5:1`).

---

## 3. Comparação Honesta Blender Cycles × Navegador WebGL (Pranchas `01` a `09`)

| Prancha | Semelhanças Alcançadas | Diferenças Visuais Reais e Causa Técnica | Próximo Ajuste Recomendado |
|---|---|---|---|
| **01. Frasco Frontal** | Silhueta ampulheta, tampa cromada, rótulo e distribuição de frutas coerentes. | Blender tem campo horizontal mais fechado (`lens_unit=FOV`) e cáusticas nítidas na água; WebGL integra o piso suavemente com névoa lavanda. | Ajustar FOV equivalente na F3.6 e manter piso infinito sem borda dura. |
| **02. Perspectiva** | Reflexos especulares da tampa e curvatura da cintura preservados. | Água no Cycles reflete sombras de estúdio escuras; WebGL usa reflexão HDRI clara. | Shader de água dedicado na F3.5. |
| **03. Tampa Cromada** | Acabamento espelhado HDRI (`studio_small_09_2k.hdr`) e chanfros fiéis. | Realces de estúdio no WebGL suavizados por `ACESFilmicToneMapping`. | Manter `envMapIntensity ~1.6–1.7` e considerar micro-risco sutil em F3.7. |
| **04. Gomas Internas** | Gomas 3D legíveis através do vidro (`MeshPhysicalMaterial` sem transmissão dupla). | No `.blend` simplificado para glTF, Cycles sem retroiluminação escureceu as gomas; WebGL trouxe rubi mais vivo graças ao `emissive` + `sheen` + `clearcoat` sem transmissão dupla. | Na F3.4, criar textura/SSS fake (rim + fresnel) nas gomas para maior variação interna. |
| **05. Rótulo S. Tarif (A+B)** | Altíssima fidelidade: tipografia *S. Tarif*, losango superior, pílula `#20084E` com `VITAMINAS EM GOMAS` e escovado metálico (`NormalGL`). | Diferença mínima de brilho especular nos cantos da cinta. | Opcional: padding para `2048×512` visando KTX2 na F3.7. |
| **06. Transparência** | Vidro limpo exibindo todas as gomas e gotas de condensação sem fosco branco. | Blender faz múltiplos rebotes internos; WebGL usa passagem única de `transmissionRenderTarget`. | Manter `transparent: false` + `transmission` apenas em vidro/água (não nas gomas). |
| **07. Frasco Aberto** | Rosca helicoidal do gargalo, tampa suspensa com rosca interna visível e giro alinhado ao eixo Y. | No WebGL (`Abierto`), tampa sobe e gira fielmente via `Pivot_Tampa_Rosca` com amortecimento suave (`MathUtils.damp`). | Sincronizar curva com ScrollTrigger na F3.6. |
| **08. Composição Completa** | Enquadramento amplo sem card retangular, integração contínua ao fundo lavanda e sombras de contato ancoradas. | No morango cortado (`Morango_Hero_Cortado`), polpa branca depende de pintura por vértice e fica lisa no WebGL; água tem menor contraste especular. | Textura UV da polpa na F3.4 e shader de respingos na F3.5. |
| **09. Mobile (`390×844`)** | Produto totalmente visível acima da dobra, tampa desimpedida, ~46 gomas preenchidas até o topo, `60 FPS`, rodapé visível sem scroll. | Navbar do laboratório em 390 px ocupa mais altura vertical que uma navbar comercial enxuta. | Na página comercial definitiva (F3.6), usar cabeçalho minimalista de 1 linha. |

---

## 4. Problemas Encontrados e Soluções Aplicadas Durante a M-F3.3

1. **P0 — `ERR-0033` Reincidente em Node 24 (`next build` e `next dev` na sandbox):** `fs.promises.realpath` falhou com `EPERM` na sandbox do Windows ao checar dependências TS. **Solução:** compilação e testes Playwright em `BypassSandbox: true` (`npm run build` EXIT `0`).
2. **Armadilha de `gltf-transform optimize` / Meshopt:** colapsava pivôs independentes (`Pivot_Tampa_Rosca`, `Pivot_Rotulo`) e gerava `P0 BUFFERS/EMPTY_GEOMETRY` no validador. **Solução:** decimação seletiva por categoria no Blender + `gltf-transform webp` + `resize` no Mobile (`1,50 MB` Desktop / `1,13 MB` Mobile, `0 FAIL`).
3. **Bug Crítico de Dupla Transmissão no Three.js (`Goma_Mat*` invisíveis atrás do vidro):** descoberto na primeira inspeção visual de `vp-1440x900.png`! Objetos com `transmission > 0` não entram no `transmissionRenderTarget` refratado pelo vidro, deixando o interior branco/vazio. **Solução:** `Goma_Mat*` convertido para material físico sem `transmission` (com `emissive` rubi + `sheen` + `clearcoat`) + `Vidro_Frasco_Crystal` com `transparent: false`, restaurando refração real de todas as gomas e levando FPS de `0 FPS` (SwiftShader) para `44–60 FPS` (D3D11).
4. **Topo do frasco Mobile parcialmente vazio:** ordenação alfabética `[:40]` mantinha apenas as gomas inferiores. **Solução:** amostragem estratificada por altura (`loc.z`) mantendo ~46 gomas distribuídas da base até o gargalo + ajuste da câmera `mobile` e botões flutuantes no rodapé direito.
5. **Reuso seguro de geometria em `useGLTF`:** `disposeMaterialsAndGeometries` evitou descartar geometrias cacheadas pelo `useGLTF` na troca dinâmica entre variantes (`Master Web` ↔ `Desktop` ↔ `Mobile`).

---

## 5. Evidências Produzidas

- **Vídeo interativo:** `docs/missao-f3-3-webgl/capturas/demo-interacao-lab-vitaminas.webm` (testes de iluminação `Lavanda/Porcelana/Violeta`, giro, abertura helicoidal da tampa, dispersão experimental de gomas, explosão de peças e reset).
- **Capturas das 6 resoluções:** `docs/missao-f3-3-webgl/capturas/vp-{1920x1080,1440x900,1366x768,768x1024,390x844,360x800}.png`.
- **Capturas e pranchas comparativas (`01`..`09`):** `docs/missao-f3-3-webgl/comparativos/comp-{01..09}.png`.
- **Galeria portátil:** `docs/missao-f3-3-webgl/galeria.html` e `docs/missao-f3-3-webgl/S-Tarif-F3-3-Entregas-Portatil.zip`.
