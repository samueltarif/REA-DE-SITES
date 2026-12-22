# 07 — Recursos de Iluminação e HDRIs

## 1. HDRIs profissionais adquiridos (CC0 1.0 — Poly Haven 2K `.hdr`)

Foram avaliados `15` HDRIs da categoria `studio` (dentre `101` HDRIs catalogados na consulta ao Poly Haven) e selecionados `6` arquivos `.hdr` equiretangulares de 2K com excelente equilíbrio entre definição especular para metais usinados e leitura de chanfros, totalizando ~`36,7 MB`:

| ID Catálogo | Arquivo Local (`biblioteca-3d/iluminacao/hdri/`) | Perfil de Uso | Tamanho (bytes) | SHA-256 (prefixo 12) | Licença |
| :--- | :--- | :--- | ---: | :--- | :--- |
| `hdri-ph-studio_small_09` | `studio_small_09_2k.hdr` | Estúdio escuro de alto contraste (hero cinematográfico) | 6.312.947 | `36724313c0fc` | CC0 1.0 |
| `hdri-ph-studio_small_08` | `studio_small_08_2k.hdr` | Metais com reflexos controlados e transição suave | 5.930.381 | `6e677b7421f4` | CC0 1.0 |
| `hdri-ph-brown_photostudio_02` | `brown_photostudio_02_2k.hdr` | Tom quente editorial p/ latão, cobre e bronze | 6.492.863 | `153ca0cb8995` | CC0 1.0 |
| `hdri-ph-photo_studio_01` | `photo_studio_01_2k.hdr` | Estúdio claro publicitário (catálogo técnico/editorial) | 6.375.901 | `b6178cf04ea2` | CC0 1.0 |
| `hdri-ph-cayley_interior` | `cayley_interior_2k.hdr` | Iluminação lateral natural com gradiente orgânico | 6.693.660 | `848a809b9035` | CC0 1.0 |
| `hdri-ph-studio_small_03` | `studio_small_03_2k.hdr` | Softbox ampla e difusa para peças polidas | 6.673.807 | `156c2946a6cd` | CC0 1.0 |

## 2. Rig cinematográfico padronizado (`studio_lighting_pro.py`)

Nos experimentos em Blender 5.3.1 (`Cycles` + `Color Management AgX` + look `Medium High Contrast`) e no comparador WebGL (`Three.js 0.186.0` + `PMREMGenerator` + `ACESFilmicToneMapping`), a iluminação foi estruturada com separação clara entre:

1. **IBL direcional via HDRI** com rotação no eixo Z (`Mapping` no `World` do Blender e rotação de ambiente no Three.js) para posicionar faixas especulares ao longo dos chanfros cilíndricos e sextavados.
2. **Softboxes físicos de apoio** (Key quente `1.00 / 0.96 / 0.90`, Rim frio `0.84 / 0.92 / 1.00`, Fill suave `0.94 / 0.96 / 1.00`) somente para modelagem de silhueta e recorte contra o ciclorama sem bordas (`Shadow Catcher` / piso infinito).
3. **Calibração de exposição por experimento**: identificou-se que exposições acima de `+0.1` combinadas com `Exp3_Key = 10.0` estouravam altas luzes em bordas horizontais de bronze/inox; o ajuste para `exposure = -0.10` a `-0.12` com intensidades reduzidas (`Key 3.8–5.5`, `Rim 5.2–7.5`) preservou textura e leitura dos chanfros.

## 3. Fluxo de carregamento Three.js r186

A verificação direta em `D:\REA SITES\premium-web-lab\node_modules\three\examples\jsm\loaders\` confirmou que na versão `0.186.0` o carregador de arquivos `.hdr` equiretangulares chama-se `HDRLoader` (`HDRLoader.js` / `UltraHDRLoader.js`, substituindo `RGBELoader`), permitindo carregar os mesmos `.hdr` CC0 da biblioteca para o `PMREMGenerator` com zero re-trabalho de pipeline.
