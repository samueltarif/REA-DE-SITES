# 01 — Inventário de Ferramentas, Hardware e Ambiente

Auditoria de preparação executada na Fase A em `D:\REA SITES` respeitando as restrições de isolamento (`premium-web-lab` preservado no commit `78d4707`, ERP legado `legado\erp-qualitec\` intacto, projeto externo `D:\itk soft\` intocado e orçamento financeiro `R$ 0,00`).

## 1. Hardware, sistema operacional e armazenamento

| Recurso | Especificação Medida | Observações Operacionais |
| :--- | :--- | :--- |
| **Sistema Operacional** | Windows | PowerShell 5.1; regras de sandbox tratadas por ferramenta |
| **GPU Detectada** | `Intel(R) UHD Graphics` (`VRAM: 1 GB`) | Driver `31.0.101.2140` — renderização Cycles em CPU; WebGL no Chromium headless usa **SwiftShader** |
| **Disco (`D:\`)** | `354,93 GB` livres (`110,71 GB` usados) | Orçamento da missão limitado a `5 GB`; consumo real final em `biblioteca-3d`: ~`480,37 MB` em downloads originais (`503.706.767 bytes`) + artefatos experimentais |

## 2. Ferramentas locais validadas (via `workspace.config.json`)

| Ferramenta | Caminho Oficial (`workspace.config.json`) | Versão / Estado | Modo de Execução Comprovado |
| :--- | :--- | :--- | :--- |
| **Blender** | `D:\REA SITES\blender.exe` (Python: `5.3\python\bin\python.exe`) | `5.3.1` (`cycles`, `AgX`, `glTF-Blender-IO` com Draco/Meshopt DLL) | Background seguro `--factory-startup --disable-autoexec` dentro do sandbox |
| **FreeCAD** | `D:\REA SITES\FreeCAD 26.3\bin\freecadcmd.exe` (GUI: `freecad.exe`) | `26.3.0` (`Part`, `Mesh`) | CLI com `BypassSandbox: true` obrigatório no Windows |
| **Python Sistema** | `C:\Python314\python.exe` | Python 3.14 + `Pillow 11.3.0` | Pesquisa HTTP, downloads (`BypassSandbox: true`), `unittest` e compositing PNG |
| **Node.js / Playwright** | `C:\Program Files\nodejs\node.exe` | Node + `@playwright/test` (`chromium`) | Comparador WebGL local (`127.0.0.1:3015`) e validação da galeria (`BypassSandbox: true`) |
| **REA MCP** | `D:\Ferramentas\rea\scripts\rea.mjs` (cópia em `ferramentas/rea-main/`) | Ativo | Referência e inspeção técnica preservada sem alterações |
| **Three.js Local** | `D:\REA SITES\premium-web-lab\node_modules\three` | `0.186.0` (MIT) | Reutilizado somente em leitura pelo comparador isolado; `HDRLoader.js`, `Water.js`, `Water2.js`, `Reflector.js`, `Refractor.js`, `MarchingCubes.js` |

## 3. Estado dos MCPs na missão

- **`playwright` / Node `@playwright/test` Chromium**: operacional para capturas reais (`1440x900`), telemetria de renderização WebGL2 e validação DOM/console.
- **`blender-mcp`**: configurado no ambiente para conexão local `127.0.0.1:9876`; validado quanto ao comportamento de janela GUI vs execução headless segura (`--factory-startup --disable-autoexec`).
- **`context7`**: `resolve-library-id` resolveu `/mrdoob/three.js` (`r186`); `query-docs` apresentou erro externo transitório `TypeError: fetch failed`, compensado por inspeção direta dos módulos instalados em `node_modules/three/examples/jsm/`.
- **`fetch` / `rea`**: disponíveis para consulta HTTP/análise técnica de documentação e artefatos locais.
- **`StitchMCP` / `supabase_mcp`**: não necessários para o escopo desta missão de pesquisa, aquisição e validação 3D offline/local.
- **`TestSprite`**: não utilizado por ausência de escopo SaaS/API externo e indisponibilidade operacional registrada; substituído por `unittest` + Playwright real.

## 4. Isolamento e preservação do baseline

- Checkpoint `78d4707` em `D:\REA SITES\premium-web-lab` preservado intacto (nenhum arquivo de rota ou componente existente foi modificado).
- Projetos originais em `D:\REA SITES\biblioteca-3d\modelos\{flange-demo,valve-demo,valve-demo-blender-ref}` preservados sem sobrescrita.
