# Desempenho F3.6 × F3.7

Medido com `scripts/perf.mjs`, Chromium headless com GPU Intel integrada (ANGLE/D3D11), servidor de produção local. O celular é EMULADO (viewport 390×844 na mesma GPU): não é medição de aparelho físico.

| Métrica | Computador antes | Computador depois | Celular (emulado) antes | Celular (emulado) depois |
|---|---|---|---|---|
| Cortina sai (ms) | 6892 | 7061 | 3829 | 2714 |
| Transferido (kB) | 8313 | 3723 | 8100 | 3510 |
| Heap JS (MB) | 59 | 32.5 | 37.8 | 25.4 |
| Texturas na GPU, estimativa (MB) | 36.1 | 23.1 | 29.7 | 16.7 |
| Programas WebGL | 34 | 36 | 34 | 36 |
| Draw calls | 199 | 199 | 133 | 133 |
| Triângulos da cena | 117605 | 117605 | 78615 | 78615 |
| Renderizações/s em repouso | 262 | 180 | 362 | 180 |
| Rolagem contínua: mediana (ms) | 16.7 | 16.7 | 16.7 | 16.7 |
| Rolagem contínua: p99 (ms) | 66.6 | 50 | 33.4 | 16.8 |
| Quadros > 33 ms | 212 | 137 | 47 | 1 |
| Quadros > 50 ms | 29 | 11 | 2 | 1 |
| 1% mais lentos (fps) | 15 | 20 | 29.9 | 59.5 |
