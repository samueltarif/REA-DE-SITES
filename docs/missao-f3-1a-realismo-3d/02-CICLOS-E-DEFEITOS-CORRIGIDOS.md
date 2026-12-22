# Ciclos Iterativos de Refinamento Artístico e Defeitos Corrigidos — M-F3.1A

Todos os ciclos foram inspecionados visualmente a partir dos arquivos PNG gerados no Blender 5.3.1 Cycles / AgX antes de avançar para o próximo estágio.

## Ciclo 01 — Geometria, Proporções, Silhueta e Rosca Helicoidal

- **Arquivos:** `model_frasco.py`, `model_tampa.py`, `model_rotulo.py`, `run_ciclo1.py` (`ciclo01_geometria_mestre.blend`).
- **Defeitos detectados na primeira inspeção:**
  1. `01-frasco-geometria-neutra.png` apresentava argila estourada sob softboxes de 250 W e câmera muito próxima (`y = -3.55 m`), comprimindo a margem vertical (`comparativos/ciclo01-antes-clay-estourado.png`).
  2. `ciclo01-inspecao-rosca-tampa.png` revelou quina visível do plano ciclorama (`size = 14 m`) no canto superior esquerdo.
- **Correções aplicadas e verificadas:**
  - Calibração do material neutro (`Base Color = (0.36, 0.34, 0.42)`, `exposure = -0.65`) e afastamento da câmera para `y = -4.45 m`.
  - Ampliação do ciclorama contínuo para `32 m` com curvatura suave (`r = 3.5 m`).
  - Tipografia do rótulo `rotulo_albedo.png` (`2725×540`) ampliada para leitura editorial nítida em pt-BR (`S. Tarif / Vitaminas em Gomas`), alinhada a UV cilíndrico sem espelhamento.
  - **Evidência pós-correção:** `comparativos/ciclo01-depois-clay-corrigido.png` e `previews/ciclo01-inspecao-rosca-tampa.png`.

## Ciclo 02 — Materiais PBR, Gomas 4×3, Rótulo e Fruta Isolada

- **Arquivos:** `model_gomas.py`, `mats_frutas.py`, `model_frutas.py`, `run_ciclo2.py` (`ciclo02_materiais_mestre.blend`).
- **Defeitos detectados nas inspeções visuais:**
  1. **Placa branca refratada no vidro vazio (`02`):** `Back_Gummy_Glow` estava visível aos raios de transmissão. Correção: `visible_transmission = False` e `visible_glossy = False`.
  2. **Brilho lavado no rótulo (`08`):** `Metallic = 0.18` e `Coat = 1.0` sobre as letras estouravam sob o softbox. Correção: tinta violeta acetinada (`Metallic = 0.04`, `Roughness = 0.28`, `Coat = 0.32`).
  3. **Gomas leitosas/pêssego e corte no comparativo (`05`, `06`):** `Subsurface Weight` alto (`0.65–0.72` com escala `0.065`) transformava o rubi em rosa opaco pastel, além da 3ª linha ficar abaixo do piso (`comparativos/ciclo02-antes-gomas-leitosas.png` e `comparativos/ciclo02-antes-macro-goma.png`). Correção: shader físico com **Volume Absorption rubi (`Density = 16..26`)** + `Transmission Weight = 0.88..0.96`, `Coat Normal` Voronoi (`Scale = 240`) e `12` saltos de transmissão no Cycles.
  4. **Morango isolado invertido/salmão e sépalas finas (`ciclo02-validacao-fruta-isolada.png`):** perfil inicial ficava estreito no topo e largo embaixo com abertura no polo superior e sépalas filiformes (`comparativos/ciclo02-antes-morango-estourado.png`). Correção: curva cordiforme fechada nos dois polos, alvéolos escavados ao redor de 135 sementes douradas, cálice foliar largo com talo, folha serrilhada com nervura e albedo escarlate maduro sem estourar (`comparativos/ciclo02-depois-morango.png`).

## Ciclo 03 — Três Iluminações (A/B/C), Lentes, Dispersão, Frutas e Água 3D

- **Arquivos:** `studio_luz.py`, `model_agua.py`, `run_ciclo3.py` (`ciclo03_iluminacao_e_agua_mestre.blend`).
- **Defeitos detectados e corrigidos:**
  1. Em `12-frasco-gomas-dispersao.png`, a ponta da tampa surgia recortada no canto superior direito; reposicionada (`z = 1.18`) para leitura limpa fora da borda.
  2. Em `13-frasco-com-frutas.png`, `Morango_Cortado` usava `QUADRATIC_SPHERE` invertido (ponto escuro central cercado por rosa pálido). Correção: rampa radial corrigida (casca escarlate externa -> miolo fibroso com Voronoi bump) e rotação da face cortada para a câmera.
  3. Em `14-frasco-agua-e-respingos.png`, as ondas iniciais formavam anéis espelhados muito marcados e leve linha de junção com o piso (`comparativos/ciclo03-antes-agua-e-ondas.png`). Correção: interferência orgânica assimétrica de baixa amplitude (`0.0038`) dissolvendo suavemente nas bordas (`edge_dip`) e cristas esculpidas nos arcos de respingo (`comparativos/ciclo03-depois-agua-e-ondas.png`).

## Ciclo 04 — Composições Publicitárias Finais (`1920×1080` e `1080×1920`)

- **Arquivo:** `run_ciclo4.py` (`ciclo04_composicao_publicitaria_mestre.blend`).
- **Defeito detectado e corrigido nas inspeções de `#15` (`1920×1080`) e `#16` (`1080×1920`):**
  - A primeira renderização em `16:9` com lente `85 mm` a `y = -4.45 m` cortava o topo da tampa cromada e a base líquida (`comparativos/ciclo04-antes-1920-cortado.png`), e a segunda mostrou reflexo espelhado do painel negativo `Neg_Edge_L` sobre o piso de água no canto inferior esquerdo.
  - **Correções aplicadas:** lente `50 mm` a `y = -6.20 m` em `1920×1080` (`68 mm` em `1080×1920`) e reposicionamento de `Neg_Edge_L/R` em `y = +0.55/+0.45, z = 1.25` mantendo o recorte no cromo sem refletir no piso frontal.
- União contínua ponta a ponta (sem cartão retangular, sem molduras — `REQ-AMB`) com frasco, gomas rubi, rótulo `S. Tarif`, respingo líquido, gotas aderidas ao vidro e frutas naturais em `1920×1080` (`#15`) e vertical mobile `1080×1920` (`#16`).
