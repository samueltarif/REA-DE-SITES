# 05 — Ferramentas e MCPs

> Documento editável. Caminhos oficiais em `workspace.config.json` e variáveis `REA_*` (não depender do PATH). Atualizado em 2026-12-22 na consolidação do ambiente.

## Ferramentas locais (este computador: Ryzen 5 5500 · RX 7600 8 GB · 16 GB RAM)

| Ferramenta | Versão | Caminho / Notas | Estado |
|---|---|---|---|
| Blender | 5.3.1 | `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe` (`REA_BLENDER`); Python interno `5.3\python\bin\python.exe` (`REA_BLENDER_PYTHON`); Cycles **AMD HIP ativo** na RX 7600 (render 512² 32 spp em 3,01 s) | PASS |
| FreeCAD | 26.3.0 | `D:\REA SITE\FreeCAD 26.3\bin\freecadcmd.exe` (`REA_FREECADCMD`) e `freecad.exe` (`REA_FREECAD`); modelagem paramétrica e export STEP/OBJ validados | PASS |
| CloudCompare | 2.14.0 (Zaporijia) | `C:\Program Files\CloudCompare\CloudCompare.exe`; `-SILENT`, `-C2M_DIST`, `MeshIO` (Assimp 6.0), `QSTEP_IO_PLUGIN`, `QM3C2_PLUGIN.dll` (C++ nativo) | PASS |
| CloudCompare Python | 3.13.14 embutido | `plugins\Python\python.exe` (`PythonRuntime.dll`); `pycc` e `cccorelib` validados. Nota: `pym3c2.cp312-win_amd64.pyd` é ABI Py 3.12 (aviso não-fatal; `QM3C2_PLUGIN.dll` nativo carrega normalmente) | PASS (aviso `pym3c2`) |
| Python (sistema) | 3.12.10 | `C:\Users\samue\AppData\Local\Programs\Python\Python312\python.exe` | PASS |
| Python `.venv-3d` | 3.12.10 isolado | `.venv-3d\Scripts\python.exe` (`REA_PYTHON_3D`); `requirements-3d.txt` / `requirements-3d.lock.txt`: `numpy 2.5.5`, `scipy 1.18.1`, `opencv-python 5.1.0.95`, `pillow 13.0.0`, `trimesh 5.2.6`, `pygltflib 1.16.5`, `open3d 0.20.0`, `rtree` | PASS |
| Node.js (fnm) | v24.24.0 LTS (`.node-version`) | Gerenciado via `fnm 1.39.0` (sem avisos `EBADENGINE` em Nuxt/Vitest); Node 25.0.0 permanece instalado globalmente sem conflito | PASS |
| npm | 11.21.3 (Node 24) | `package-lock.json` preservados | PASS |
| `@gltf-transform/cli` / `gltf-validator` / `sharp` | globais npm | `C:\Users\samue\AppData\Roaming\npm\node_modules`; fallbacks registrados em `3d-toolchain/asset-validator/config/validator.config.json` (58/58 testes PASS) | PASS |
| Git / Git LFS | 2.56.0 / 3.8.0 | 367/367 arquivos LFS baixados | PASS |
| GitHub CLI (`gh`) | 2.108.0 | `%LOCALAPPDATA%\Programs\GitHub CLI\bin\gh.exe` (instalação portátil sem UAC) | WARN (pendente `gh auth login`) |
| `uv` / `uvx` | 0.14.0 | WinGet (`astral-sh.uv`) | PASS |
| FFmpeg | 9.0.2-full_build | Aceleração AMD AMF validada (`h264_amf`, `hevc_amf`, `av1_amf`) | PASS |
| Playwright Chromium | v1259 (Chrome 160) | `%LOCALAPPDATA%\ms-playwright\chromium-1259`; WebGL2 acelerado por hardware na RX 7600 | PASS |

## MCPs (Antigravity `mcp_config.json` e Claude Code `.claude.json`)

| MCP | Configuração | Teste real | Estado |
|---|---|---|---|
| **REA** | Ativo em ambos | `list_documents` respondeu ao vivo | PASS |
| **Context7** | Ativo em ambos | `resolve-library-id` ao vivo + handshake JSON-RPC | PASS |
| **Playwright** | Ativo em ambos | Navegação, WebGL2 e handshake JSON-RPC | PASS |
| **Fetch** | `uvx mcp-server-fetch` em ambos | Handshake JSON-RPC OK (`mcp-fetch 2026.12.18`) | PASS |
| **shadcn/ui** | `npx -y shadcn@latest mcp` em ambos | Handshake JSON-RPC OK (`shadcn 1.0.0`) | PASS |
| **Blender** | `uvx mcp-for-blender==2.6.6` em ambos + add-on `blender_mcp.py` instalado/ativado no Blender 5.3.1 | Handshake JSON-RPC OK (`MCP for Blender 1.30.0`); `get_scene_info`, `execute_code` e export GLB OK no Blender 5.3.1; socket TCP porta `9876` requer Blender aberto com interface gráfica | PASS (GUI p/ porta 9876) |
| **FreeCAD** | Não cadastrado como MCP | CLI `freecadcmd.exe` validado (modelagem paramétrica + export STEP/OBJ); `freecad-mcp` requer add-on em sessão GUI | CLI_OPERACIONAL |
| **GitHub** | Não autenticado | `gh auth status` sem sessão ativa | BLOQUEADO (auth humana) |
| **Supabase** | `disabled: true` (Antigravity) | Desabilitado até haver projeto com banco | NÃO VERIFICADO |
| **StitchMCP** | `disabled: true` (Antigravity) | Desabilitado | NÃO VERIFICADO |
| **Figma** | Conector de conta (ADR-0029) | Não retestado nesta missão | NÃO VERIFICADO |

## Ferramentas de governança e memória

- Limites oficiais de linhas (`AGENTS.md`): `node ferramentas\verificar-limites-linhas\verificar.mjs` (fonte única usada por `check:lines` nos dois sites).
- Requisitos universais (`pt-BR` e `"Design e desenvolvimento por S. Tarif"`): `ferramentas\verificar-requisitos-site\`.
- Memória CLI: `PROJECT-MEMORY\memoria.cmd` / `memoria.ps1` → `scripts\memoria.py`.
- Testes da memória: `python -m unittest discover -s "PROJECT-MEMORY\tests"`.
