# 05 — Auditoria do comparador WebGL (Fase E)

Arquivos: `docs/missao-03-1a-asset-research/comparador-webgl/{viewer.mjs (174 l.), server.mjs, capture_webgl_compare.mjs, index.html}`. Leitura apenas; o servidor não foi iniciado.

## 1. Defeitos de implementação

| # | Achado | Linhas | Evidência | Prioridade |
|---|---|---|---|---|
| E1 | Texturas não liberadas na troca (só geometria e material). | 49–68 | CONFIRMADA (código) | P1 p/ medições |
| E2 | `loadState` assíncrono sem cancelamento → corrida entre trocas rápidas. | 76 | CONFIRMADA (código); não exercitada | P2 |
| E3 | RAW / LIT / OPTIMIZED usam o **mesmo GLB**; só mudam luz e tone mapping. Não há estágio de otimização sendo comparado. | 76–106 | CONFIRMADA | P1 (metodologia) |
| E4 | OPTIMIZED força anisotropia ≥ 0,35 e muda `envMapIntensity`. | 116–123 | CONFIRMADA | P1 |
| E5 | Tone mapping: LIT = ACES, OPTIMIZED = AgX exposição 1,08; Blender = AgX MHC −0,10 EV. | 84–91 | CONFIRMADA | P1 |
| E6 | Luzes direcionais (dura) vs luzes de área no Blender. | 99–104 | CONFIRMADA | P1 |
| E7 | `environmentRotation.y = rotRad` (rotação Z do Blender): conversão de eixos não verificada. | 97 | HIPÓTESE (pode estar certa) | P2 |
| E8 | Sem chão → sem sombra de contato; câmera de sombra padrão ±5 m. | 27–28, 99–102 | CONFIRMADA | P1 |
| E9 | Vetor de câmera com norma 1,123 e fit por esfera → produto pequeno. | 132–139 | CONFIRMADA | P1 |
| E10 | Sem decodificadores Draco/Meshopt/KTX2: não consegue carregar GLB otimizado. | — | CONFIRMADA | P1 |

## 2. Limitações da metodologia de teste

* Captura com SwiftShader (CPU) — tempos de carga (ex.: 11 570 ms) e FPS sem valor de desempenho.
* DPR 1, 1440 × 900: não representa celular nem telas retina.
* Cada modo é capturado com recarga de página: o vazamento (E1) e a corrida (E2) nunca são exercitados.
* Sem métrica objetiva de diferença de imagem (SSIM/ΔE) entre Blender e WebGL; a comparação é só visual e com câmeras diferentes.

## 3. Comparador recomendado

1. Uma cena de referência compartilhada (HDRI, rotação, tone mapping, exposição, câmera com FOV e posição exportadas do Blender como JSON).
2. Modos que significam algo: **Original** × **Otimizado (WebP/KTX2 + Meshopt)** × **Render Blender** (imagem sobreposta com slider).
3. Métricas automáticas: SSIM e ΔE médio por máscara do produto; tamanho, VRAM estimada, draw calls.
4. Teste de estresse de troca (20 trocas, `renderer.info.memory` estável).
5. Captura em GPU real (Chrome com aceleração) além do SwiftShader, rotulando qual foi usado.
