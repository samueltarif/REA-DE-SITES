# 03 — Auditoria binária dos GLB (Fase C)

Ferramenta própria: `scripts/analyze_glb.mjs` (parser binário puro, sem dependências) → `analise-glb.json`. Complementos: `scripts/image_stats.mjs` → `dados/estatisticas-imagens.json`; `scripts/geometry_quality.mjs` → `dados/qualidade-geometrica.json`; `gltf-validator`.

## 1. Composição

| GLB | Bytes | Texturas | Geometria | Tris | Vértices | VRAM texturas (sem/com mips) | Validador |
|---|---|---|---|---|---|---|---|
| exp1 Camera_01 | 35 621 200 | 96,65 % (9 PNG 2048² RGB, 34,43 MB) | 3,33 % (1,19 MB) | 26 987 | — | 144 / 192 MiB | 1 info (`UNUSED_MESH_TANGENT`) |
| exp2 Generant | 25 693 008 | 72,47 % (17,76 MiB; cor/normal JPEG, MR PNG) | 27,5 % (6,74 MiB; tangentes 2,03 MB) | 81 996 | 126 968 (39 891 posições únicas) | — | **ERROR** `ACCESSOR_VECTOR3_NON_UNIT` |
| exp3 Válvula | 69 478 040 | 94,83 % (18 imagens, 62,83 MiB) | 3,41 MiB | 80 068 | — | 288 / 384 MiB | limpo |
| valve-demo (público) | 3,64 MB | 12 imagens, **2 hashes únicos (pretas)** | — | — | — | — | limpo — o validador não detecta textura preta |

Observações confirmadas:

* exp3: normal maps JPEG de 8,0 MB (Plastic013A) e 8,8 MB (Rubber001) — normais em JPEG também introduzem artefatos de bloco.
* Sem imagens duplicadas dentro do mesmo arquivo, mas Metal008/Metal049A idênticas byte a byte entre exp2 e exp3 (oportunidade de cache compartilhado se forem servidas como arquivos externos).
* exp1 exportou PNG embora as fontes tivessem JPG (~5,9 MB no total).
* exp2 declara `KHR_texture_transform` em `extensionsRequired` (necessário porque a escala de UV vai na extensão).
* Accessors não usados: ver `analise-glb.json` → `unusedAccessors`.

## 2. Leitura

* Tamanho é **dominado por texturas** em exp1 e exp3 → compressão de imagem resolve a maior parte.
* Em exp2, mais de um quarto é geometria inflada pela triplicação de vértices; soldar e quantizar resolve.
* VRAM é o problema escondido: WebP/JPEG não reduzem VRAM; só KTX2 (Basis) ou redução de resolução.

## 3. Teste exploratório de compressão (scratchpad, originais intactos)

Ver `dados/teste-compressao.json`.

| Modelo | Original | WebP q85 | WebP + Meshopt | WebP 1K + Meshopt | Meta pedida |
|---|---|---|---|---|---|
| Camera_01 | 35,62 MB | 4,24 MB | 3,29 MB | 0,96 MB | 5–8 MB → **viável**, com folga |
| Generant | 25,69 MB | 8,10 MB | 2,21 MB | 1,37 MB | 4–7 MB → **viável** |
| Válvula exp3 | 69,48 MB | 11,27 MB | 8,29 MB | 1,76 MB | 6–10 MB → **viável** |

**Limitação**: as saídas não foram inspecionadas visualmente contra o original; não declaro equivalência visual. A meta deve ser validada com o protocolo de captura do doc 14.
