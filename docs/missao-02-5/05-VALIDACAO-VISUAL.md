# 05 — Validação Visual Comparativa (Blender vs Three.js)

## 1. Critério de Avaliação

Seguindo as regras do workspace (`AGENTS.md`), aprovações em testes unitários, paridade dimensional ou métricas de FPS **não** validam a qualidade estética. Todas as renderizações de referência no Blender e as capturas reais no navegador foram inspecionadas diretamente, com ciclos iterativos de correção visual antes da entrega.

## 2. Ciclos de Correção Executados

### Ciclo 1 — Eliminação de Facetas e Ajuste da Iluminação de Estúdio no Blender

- **Defeito identificado na primeira inspeção (`blender-render-flange-hero.png` e `macro`)**:
  1. Paredes cilíndricas, furação e chanfros exibiam facetas planas visíveis porque o OBJ exportado pelo FreeCAD continha normais customizadas por face e tesselação de `0,10 rad`.
  2. Superfícies horizontais do flange estavam excessivamente escuras em contraste com o fundo claro por falta de banda reflexiva zenital no `World` procedural e baixa frequência UV (`2.5×`).
- **Correções aplicadas**:
  - Refinamento da tesselação no FreeCAD (`configs/flange-demo.json`: `linearDeflectionMm: 0.015`, `angularDeflectionRad: 0.04`).
  - Limpeza explícita de normais customizadas (`customdata_custom_splitnormals_clear()`), remoção de atributos `sharp_edge`/`sharp_face`, `shade_smooth()` e modificador `EDGE_SPLIT` a `38°` em `import_cad_meshes.py`.
  - Aumento da escala UV para `12.0` (`pbr_metals.py`) e ajuste de `ShaderNodeValToRGB` com interpolação `EASE` no `World` procedural (`studio_render.py`).
- **Resultado na segunda inspeção**: paredes externas, furo central (`Ø 76 mm`), 8 furos e chanfros passaram a apresentar curvatura contínua com realce metálico nítido nas arestas de `45°`.

### Ciclo 2 — Interface Responsiva e HUD em `390×844` no Three.js

- **Defeito identificado na primeira captura web (`web-flange-mobile.png`)**:
  1. Em `390×844`, a barra superior sem quebra de linha gerava overflow horizontal e o rótulo esquerdo do HUD sobrepunha parcialmente o selo do capítulo ativo (`CAP. 01`).
  2. Em desktop `1440×900`, `lg:h-screen` fazia a barra inferior de câmera ultrapassar a primeira dobra ao clicar em `Macro`.
- **Correções aplicadas**:
  - `flex-wrap` no `<nav>` de `StudioTopBar.vue` e `min-w-0` / `overflow-x-hidden` em `cad-showcase.vue`.
  - Redução de `hud-label` para `CAD // FLANGE DEMO (GLB)` e altura sticky desktop para `lg:h-[calc(100vh-44px)]`.
- **Resultado na segunda inspeção**: zero overflow horizontal e zero sobreposição em `390×844`, enquadramento integral em `1440×900`.

## 3. Comparação Honesta: Blender (`EEVEE`) vs Three.js (`WebGL2`)

| Aspecto Visual | Render de Referência Blender (`evidencias/blender-render-flange-*.png`) | Visualização Web Three.js (`evidencias/web-flange-*.png`) |
|---|---|---|
| Silhueta e proporções (`180 × 43 × 180 mm`) | Idênticas ao B-Rep (`±0,004 mm`) | Idênticas (`180 × 43 × 180 mm` medidos no DOM via `measureBoundsMm`) |
| Suavização de cilindros e chanfros | Contínua, sem facetas visíveis; realces nítidos nos chanfros de `45°` | Contínua e fiel ao Blender; normais e tangentes preservadas na exportação glTF |
| Aço inox em fundo escuro (`Estúdio Escuro`) | Bom contraste entre placa acetinada, furo central e ranhura de vedação | Excelente contraste metálico com reflexos PMREM, halo especular azulado/quente e sombra suave no piso |
| Aço inox escovado em fundo claro (`Estúdio Claro`) | Não aplicável (render de referência focado em estúdio escuro) | Superfície legível com sombra projetada suave, porém com contraste metálico naturalmente mais claro frente ao fundo editorial branco (`web-flange-brushed-light.png`) |
| Câmera macro e scroll 3D | Enquadramento estático de estúdio (`75 mm`) | Transição real da câmera e alvo entre 4 capítulos acompanhando o scroll (`web-flange-scroll-chapter.png`) + órbita livre sob demanda |

## 4. Posição em Relação às Referências Lumette

Os renders e capturas comprovam um pipeline funcional e visualmente coerente de peças industriais CAD para WebGL2 em escala métrica real. **Não** declaramos equivalência estética definitiva às referências *Sola*, *Calibre*, *Copper & Main* ou *Nadir*: essa avaliação exige inspeção humana direta em GPU dedicada (fora do renderizador por software SwiftShader do ambiente headless) e comparação com produtos comerciais completos com textura dedicada e direção de cena de múltiplas peças.
