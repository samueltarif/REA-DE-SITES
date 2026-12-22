# 01 — Auditoria Estética e Gráfica (Fase A)

## 1. Objetivo e Método
Antes de construir o motor multicomponente e a página comercial, foi conduzida uma auditoria real em tempo de execução no `premium-web-lab` comparando o estado **Antes** (`D:\REA SITES\docs\missao-03-assembly-vfx\evidencias\antes\`) com os critérios estéticos definidos em `AGENTS.md` e nas referências Lumette (Sola, Calibre, Copper & Main, Nadir).

---

## 2. Achados Confirmados na Fase 0 (`antes/`)

| Item | Sintoma Observado | Causa Raiz Confirmada | Status Pós-Fase A |
| :--- | :--- | :--- | :--- |
| 1 | Troca de acabamentos em `/lab/cad-showcase` falhava ou revertia | `captureOriginals()` em `inspectionModes.ts` restaurava materiais salvos antes de limpar cache, sobrescrevendo o novo material aplicado | **Corrigido** (`replaceCurrent = false` + `materialDebug.ts`) |
| 2 | Aplicação de *Borracha Técnica* e *Vidro Transparente* no `/lab/geometry` inconsistente | Falta de sincronismo entre restauração de originais, atualização do `envMap` do estúdio e descarte parcial de overrides | **Corrigido** e validado por E2E (`#1a1d23 \| R=0.88` e `T=0.92`) |
| 3 | Aparência excessivamente cromada/espelhada nos metais escovados | `proceduralMaps.ts` gerava `roughnessMap` centrada em `128/255 (~0,50)`, multiplicando o `roughness` por ~0,50 no PBR do Three.js | **Corrigido** (`roughnessMap` normalizada em `0,85..1,00` e `bumpMap` isolado em `128`) |
| 4 | Facetas poligonais visíveis em superfícies curvas do corpo G-01 e na válvula v1 | Baixa subdivisão radial na carcaça G-01 e tesselação grossa inicial na válvula (`0,14 mm / 0,16 rad`) | **Corrigido** (G-01 com 128 segs + microchanfros; válvula FreeCAD re-tesselada em `0,025 mm / 0,045 rad`) |
| 5 | Conexão roscada simplificada no G-01 | Sextavado sem chanfro e espiga lisa | **Corrigido** (`threadedFitting.ts`: perfil V 60° com 8 filetes em `LatheGeometry` 96 segs + sextavado chanfrado `ExtrudeGeometry`) |
| 6 | Sombras e áreas oclusas excessivamente escuras | Softboxes PMREM muito concentradas e opacidade alta do plano de sombra | **Corrigido** (`pmremBuilder.ts` e `studioPresets.ts` suavizados) |
| 7 | Ausência de microvariação física em metais fundidos e usinados | Texturas procedurais uniformes e falta de mapas em alta resolução no pipeline CAD | **Corrigido** (mapas `1024×1024` de roughness + normal map no Blender e data textures normalizadas no Three.js) |
| 8 | Divergência entre renders Blender e viewport Three.js | Multiplicadores distintos de IBL/exposição e `Specular IOR Level` elevado em elastômeros | **Mitigado** (alinhamento de `Specular IOR Level = 0,24` para elastômeros no Blender e mapas empacotados no GLB) |
| 9 | Anisotropia não percebida em `Aço Inox Escovado` | Anisotropia subdimensionada e falta de padrão linear coerente nas UVs | **Corrigido** (`anisotropy: 0.72` em `materialPresets.ts` e ranhuras lineares em `proceduralMaps.ts` / `pbr_metals.py`) |
| 10 | Modo `Wireframe` exibia `48 tris` sem contabilizar arestas | `TelemetrySnapshot` lia apenas `renderer.info.render.triangles` e ignorava `lines` | **Corrigido** (`lines` adicionado a `TelemetrySnapshot` e exibido em `StudioTopBar.vue` -> `138.384 linhas` medidos) |

---

## 3. Evidências Comparativas Visuais
- Estado inicial capturado em `docs/missao-03-assembly-vfx/evidencias/antes/` (`antes-cad-showcase-*.png`, `antes-geometry-*.png`, `antes-material-*.png`).
- Estado corrigido capturado em `docs/missao-03-assembly-vfx/evidencias/depois/` (`depois-cad-showcase-*.png`, `depois-geometry-*.png`, `depois-material-*.png`), com refração transparente confirmada em `depois-geometry-glass.png` e `depois-material-glass.png`.
