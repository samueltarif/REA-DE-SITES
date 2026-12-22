# 06 — Testes, Métricas Dimensionais e Performance

## 1. Paridade Dimensional Ponta a Ponta

| Etapa | Largura (`X`) | Altura Vertical | Profundidade | Desvio Máx. vs FreeCAD |
|---|---|---|---|---|
| **FreeCAD 26.3.0** (`flange-demo.manifest.json`, Z-up) | `180,000 mm` | `43,000 mm` (`Z`) | `180,000 mm` (`Y`) | Referência B-Rep |
| **Blender 5.3.1** (`flange-demo.blender-report.json`, Z-up) | `179,996 mm` (`0,179996 m`) | `43,000 mm` (`0,043 m`) | `179,998 mm` (`0,179998 m`) | `0,004 mm` (`X`) |
| **GLB Binário** (`flange-demo.validation-report.json`, Y-up) | `179,996 mm` | `43,000 mm` (`Y`) | `179,998 mm` (`Z`) | `0,004 mm` (`X`) / `0,002 mm` (`Z`) |
| **Three.js DOM** (`cad-bounds-mm` via `measureBoundsMm`) | `180 mm` | `43 mm` | `180 mm` | Arredondado a `0,1 mm` no HUD |

## 2. Estatísticas da Malha e Artefato Web

| Métrica | Valor Medido |
|---|---|
| Malhas / Primitivas / Nós GLB | `4` malhas (`Flange_CollarHub`, `Flange_MainPlate`, `Flange_RaisedFace`, `Flange_MachinedRing`), `4` primitivas, `5` nós (`Flange_Demo_Assembly`) |
| Vértices / Triângulos | `47.954` vértices · `49.522` triângulos (no runtime Three.js com piso + shadow pass: `99.092 tris`, `9 draws`) |
| Materiais / Imagens embutidas | `2` materiais (`Mat_Inox_Escovado`, `Mat_Inox_Usinado`) · `4` texturas PNG `1024×1024` |
| Tamanho do `.glb` final | `2.679.252` bytes (`~2,55 MB`) |
| Tempo de carregamento medido no headless | `3.585 – 5.093 ms` (incluindo decodificação e upload de texturas no navegador headless) |

## 3. Telemetria Gráfica Web (Software vs GPU Real)

> **Nota crítica de hardware**: as medições automatizadas do Playwright ocorreram em Chromium headless com renderizador por software **SwiftShader** (`viewport 1440×900`), **não** em GPU dedicada. Em GPUs físicas dedicadas espera-se desempenho substancialmente superior, pendente de medição local pelo usuário.

| Indicador (`web-cad-showcase-metrics.json`) | Valor Observado em SwiftShader (`1440×900`) |
|---|---|
| FPS / Frame Time (`Auto -> Econômico`) | `8,3 FPS` · `128,1 ms` (`p95 250,0 ms`) · `9 draws` |
| Qualidade **Alto** (`telemetry-render-config`, `DPR`) | `Shadow 2048 · MSAA 4x` · `DPR 1.00` |
| Qualidade **Ultra** (`telemetry-render-config`, `DPR`) | `Shadow 4096 · MSAA 4x` · `DPR 1.50` |
| Erros de console / `pageerror` | `[]` (zero erros) |

## 4. Suíte Completa de Verificações Executadas

| Verificação | Comando | Resultado | Escopo |
|---|---|---|---|
| Limite de linhas (`premium-web-lab`) | `npm run check:lines` | **Aprovado** (`54` arquivos, `0` violações) | Todos os `.ts`, `.js`, `.mjs`, `.glsl`, `.vue`, `.css`, `.json`, `.html` autorais |
| Limite de linhas (`3d-toolchain`) | Inspeção PowerShell `*.py`, `*.json` | **Aprovado** (`13` arquivos entre `29` e `160` linhas) | Todos os scripts FreeCAD, Blender, validação, config e testes Python |
| TypeScript / Nuxt | `npm run typecheck` | **Aprovado** (exit `0`) | Projeto completo |
| Testes Python do Pipeline | `python -m unittest discover -s "D:\REA SITES\3d-toolchain\tests" -v` | **3/3 aprovados** (`0,041 s`) | `workspace.config.json`, manifesto FreeCAD, paridade GLB e sync em `public/models/` |
| Testes Unitários (Vitest) | `npm run test:unit` | **12/12 aprovados** (`4` arquivos, `3,01 s`) | `qualityController` (4), `presetsAndBounds` (4), `resourceRegistry` (2), `scrollCameraDirector` (2) |
| Build de Produção | `npm run build` | **Aprovado** (`16,2 s`, Client `2,37 MB` / `624,34 kB gzip`) | Nitro `node-server` + Vite 8.4.4 |
| Validação Real Blender MCP | `validate_blender_mcp.py` | **10/10 etapas aprovadas** (`allStepsOk: true`) | Protocolo JSON-RPC `stdio` + add-on `blender_mcp` em `127.0.0.1:9876` |
| Testes E2E (Playwright) | `npm run test:e2e` | **14/14 aprovados** (`7,1 min`) | `cad-showcase.spec.ts` (4), `labs.spec.ts` (6), `quality.spec.ts` (4, incluindo lock Ultra por 62 s) |
