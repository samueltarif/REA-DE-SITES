# 09 — Performance, Compressão e Resultados Completos de Testes

## 1. Condições de Medição e Separação SwiftShader vs GPU Real
Todas as medições web no ambiente headless do Windows foram obtidas no **Chromium Playwright sobre ANGLE / SwiftShader (renderização em CPU)**, sem aceleração de placa de vídeo dedicada. Logo:
- FPS e *frame times* medidos aqui refletem **pior caso sintético em software rendering** e **não** devem ser extrapolados como métricas de GPU dedicada nem reduzidos sacrificado o detalhamento visual.

### Telemetria Diretamente Observada (`1440×900` em SwiftShader)

| Cenário Medido | FPS | Frame Time / Draws | Triângulos / Linhas | Fonte |
| :--- | :---: | :---: | :---: | :--- |
| Geometry Lab (`antes`, Wireframe G-01) | `4,4 FPS` | `228,6 ms (p95 250,0)` / `24 draws` | `48 tris` (`linhas` oculto) | `antes-metrics.json` |
| Geometry Lab (`depois`, Wireframe G-01) | `4,4 FPS` | `225,9 ms (p95 250,0)` / `20 draws` | `48 tris` / **`138.384 linhas`** | `depois-metrics.json` |
| Material Lab (`depois-material-glass.png`) | `5,8 FPS` | `171,4 ms` / `5 draws` | `7.632 tris` / `DPR 0,85` | Captura direta |
| Geometry Lab (`depois-geometry-glass.png`) | `4,3 FPS` | `233,9 ms` / `21 draws` | `46.272 tris` / `DPR 0,85` | Captura direta |
| `/experience/valvula-pro` Hero (`3.81 MB` GLB) | `9,9 FPS` | `19 draws` | `80.068 tris` | `comercial-hero-desktop.png` |
| `/experience/valvula-pro` Explodida 100% | `5,1 FPS` | `19 draws` | `80.068 tris` | `comercial-exploded.png` |
| `/experience/valvula-pro` Corte + Água GLSL | `4,5 FPS` | `19 draws` | `80.068 tris` + 90 bolhas | `comercial-cutaway-water.png` |
| `/experience/valvula-pro` Gás + Vapor (`missao-03-performance-metrics.json`) | `4,0 FPS` | `22 draws` | `80.068 tris` + 170 gás + 84 vapor | `missao-03-performance-metrics.json` |
| `/experience/valvula-pro` Mobile (`390×844`) | `9,6 FPS` | `19 draws` | Zero overflow horizontal | `comercial-mobile.png` |

> Status HTTP `/models/valve-demo.glb` confirmado em `200`; zero erros de console e zero `pageerror` em desktop e mobile.

---

## 2. Análise de Estratégias de Otimização de Assets (Draco, Meshopt, KTX2, LOD)
- **Draco & Meshopt (`glbImporter.ts`)**: O importador do `premium-web-lab` já instancia `DRACOLoader` (`/draco/`) e `MeshoptDecoder`. O modelo FreeCAD→Blender atual (`3.812.800` bytes / `80.068` tris) carrega rápido em rede local (`localhost`), sendo o principal peso originado pelas **12 imagens PNG `1024×1024` empacotadas**.
- **Recomendação sem perda visual**:
  1. **KTX2 / Basis Universal (`UASTC`)** para mapas PBR (`roughnessMap` + `normalMap`) reduziria VRAM e tempo de *decode* na GPU, mantendo 100% da resolução `1024×1024`.
  2. **Meshopt** no pipeline Blender para quantizar atributos mantendo precisão dimensional sub-milimétrica (`<= 0,05 mm`), preferível ao Draco em peças com bordas divididas por *smoothing angle* para evitar desvios de tangente.
  3. **LOD progressivo**: útil apenas se cenas futuras exibirem múltiplos conjuntos simultâneos (ex.: planta industrial com dezenas de válvulas); para produto herói unitário, preservar a malha fina (`0,025 mm / 0,045 rad`) prioriza qualidade visual.

---

## 3. Bateria Completa de Testes Executada

| Verificação | Comando / Ferramenta | Resultado Final |
| :--- | :--- | :--- |
| Limite de linhas Web (`<= 200` / `<= 500`) | `npm run check:lines` | **74 arquivos verificados sem violações** (`exit 0`) |
| Limite de linhas `3d-toolchain/` | `Get-Content` PowerShell em `.py/.mjs/.json` | **100% dentro do limite** (máximo `197` linhas em `valve_parts_builder.py`) |
| Checagem de tipos TypeScript | `npm run typecheck` | **Aprovado (`exit 0`)** |
| Testes unitários Vitest | `npm run test:unit` | **18/18 aprovados em 7 arquivos** (`6,0s–8,7s`) |
| Testes pipeline Python FreeCAD/GLB | `python -m unittest discover -s 3d-toolchain/tests -v` | **4/4 aprovados (`1,648s`)** |
| Auditoria B-Rep FreeCAD (t=0) | `freecadcmd.exe` (`common().Volume`) | **`VOL_CAP_STEM_T0 0.0`** |
| Auditoria AABB 21 passos | `compare_valve_pipelines.py` | **`collisionFreeAtFinal: true`, `collisionFreeTrajectory: true`** |
| Build de produção Nuxt | `npm run build` | **Aprovado (`26,5s`, Client 2,42 MB / 641,24 kB gzip)** |
| Suíte E2E Playwright completa | `npm run test:e2e` (`task-2065`, 1 worker) | **17/17 aprovados (`11.5m`)**, zero regressões nos 14 testes anteriores |
| Gravação de auditoria WebM | `record_experience_video.mjs` (`task-1991`) | **2/2 vídeos salvos** (`4.969.428` e `5.427.712` bytes) |

---

## 4. Status Real dos MCPs Disponíveis
- **`blender-mcp`**: **Operacional diretamente pela IDE** quando Blender GUI está aberto em `127.0.0.1:9876`. Validado diretamente com `get_addon_status` (`2.8`, protocolo `21`), `execute_blender_code` (abertura de `valve-demo.blend` com 9 meshes / 80.068 polígonos), `get_scene_info` e `look`.
- **`Playwright` (`@playwright/test`)**: **Operacional** via scripts Node/Playwright para E2E, screenshots comparativos e vídeos `.webm`.
- **`REA MCP`, `Context7`, `Fetch`, `StitchMCP`**: Disponíveis na infraestrutura do ambiente; nas etapas práticas desta missão prevaleceram Blender CLI/MCP, FreeCAD CLI e Playwright para execução direta e validação visual/física.
- **`TestSprite`**: **Indisponível neste ambiente** — `testsprite_check_account_info` retornou `"status": "Invalid TestSprite API Key"` (`API key was detected but no account was found`). Substituído integralmente por Vitest + `unittest` Python + Playwright E2E.
- **`supabase_mcp`**: Não aplicável e não acionado (experiência opera sem banco de dados; modal comercial local em memória).
