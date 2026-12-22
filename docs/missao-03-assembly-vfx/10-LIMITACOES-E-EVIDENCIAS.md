# 10 — Limitações Documentadas e Inventário de Evidências

## 1. Limitações Técnicas e Escopo Honesto
1. **Produto Conceitual Sem Certificação**: A Série V-08 (`valve-demo`) é uma válvula de controle conceitual paramétrica original (`demonstrativeOnly: true`, `certifiedStandard: null`), construída para comprovar montagem FreeCAD → Blender → GLB, corte interno e VFX. Não representa norma ASME/ISO/ANSI específica nem deve ser usada para engenharia de fabricação.
2. **VFX Gráficos vs CFD**: Os shaders de água, partículas de gás e pluma de vapor são visualizações interativas em tempo real (`THREE.ShaderMaterial` e `THREE.Points`) acopladas à abertura da esfera, **não** simulações fluidodinâmicas numéricas (CFD/ANSYS/OpenFOAM). O selo *"Gás: representação ilustrativa (não CFD)"* permanece visível na UI quando ativo.
3. **Execução de FreeCAD e Node/Nuxt no Windows Sandbox**: No sandbox padrão, `freecadcmd.exe` falha na inicialização (`Unknown runtime error occurred while initializing FreeCAD.`), e `vitest`/`nuxt build` exigem execução fora do sandbox (`BypassSandbox: true`). No fluxo fora do sandbox, todas as ferramentas operam em 100% de capacidade.
4. **`look()` do Blender MCP em arquivo `.blend` sem luzes**: Como `process_valve.py` salva `valve-demo.blend` antes de montar o estúdio temporário de renderização `_render_valve_stills`, uma chamada rápida de `look(what="viewport")` sobre `.blend` puro retorna quadro escuro (`0` luzes na cena base), enquanto os renders EEVEE em `evidencias/blender-fc-*.png` capturam o estúdio iluminado completo.
5. **Ausência de GPU Dedicada nos Testes Headless**: FPS medidos (`4,0–9,9 FPS`) refletem SwiftShader CPU. Medição em navegador com GPU dedicada pelo usuário final permanece necessária para validar fluidez nativa em `60 FPS` e aprovação estética.
6. **TestSprite Inativo**: Bloqueado por `Invalid TestSprite API Key`, substituído por Playwright E2E + Vitest + Python `unittest`.

---

## 2. Inventário Completo de Artefatos e Evidências (`D:\REA SITES\docs\missao-03-assembly-vfx\evidencias\`)

### Capturas Comparativas Fase A (`antes/` e `depois/` — `1440×900`)
- `antes/antes-cad-showcase-{original,brushed,brass}.png`, `antes-geometry-{default,rubber,glass,wireframe}.png`, `antes-material-{brushed,rubber,glass}.png`, `antes-metrics.json`
- `depois/depois-cad-showcase-{original,brushed,brass}.png`, `depois-geometry-{default,rubber,glass,wireframe}.png`, `depois-material-{brushed,rubber,glass}.png`, `depois-metrics.json`

### Renders de Estúdio no Blender 5.3.1 (`1280×720` EEVEE + AgX)
- **Referência Blender-Only**: `blender-ref-valve-hero.png` (`993.751` bytes), `blender-ref-valve-exploded.png` (`1.000.268` bytes)
- **FreeCAD → Blender (Válvula Final)**: `blender-fc-valve-hero.png` (`985.699` bytes), `blender-fc-valve-cutaway.png` (`1.030.037` bytes), `blender-fc-valve-exploded.png` (`977.400` bytes)

### Capturas Reais da Experiência Comercial (`/experience/valvula-pro` via Playwright)
- `comercial-hero-desktop.png` (`141.293` bytes — `1440×900`)
- `comercial-exploded.png` (`150.088` bytes — 9 peças visíveis dentro do quadro + destaque na esfera)
- `comercial-cutaway-water.png` (`154.814` bytes — corte interno aberto + água GLSL e bolhas alinhadas ao furo)
- `comercial-gas-vapor.png` (`181.620` bytes — sticky ativo no Cap. 04 + linhas de corrente + aviso CFD + pluma de vapor)
- `comercial-cta-desktop.png` (`182.431` bytes — modal de proposta local aberto)
- `comercial-mobile.png` (`54.778` bytes — `390×844` sem overflow horizontal)

### Gravações de Vídeo WebM (`evidencias/videos/`, `1280×720`)
- `animacao-montagem-reversa.webm` (`4.969.428` bytes — desmontagem `0 -> 1`, destaque de componente e remontagem reversa `1 -> 0`)
- `animacao-vfx-agua-gas-vapor.webm` (`5.427.712` bytes — corte interno com água GLSL modulada `100% -> 15% -> 100%`, gás ilustrativo e vapor)

### Relatórios JSON Técnicos
- `comparacao-blender-vs-freecad.json` (`2.501` bytes — comparativo completo + auditoria 21 passos)
- `missao-03-performance-metrics.json` (`209` bytes — HTTP `200` + telemetria SwiftShader)
- Arquivos CAD/Blender em `D:\REA SITES\biblioteca-3d\modelos\valve-demo\`: `valve-demo.FCStd` (`105.367` B), `valve-demo.step` (`309.033` B), `valve-demo.blend` (`2.450.193` B), `valve-demo.glb` (`3.812.800` B), `valve-demo.validation-report.json`.
