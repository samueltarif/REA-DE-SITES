# 04 — Validação Pós-Organização das Ferramentas e Baseline

Todas as execuções abaixo foram realizadas **após** as movimentações e criação de arquivos na raiz de `D:\REA SITES`.

---

## 1. Blender 5.3.1 (Preservado na Raiz — MSI)

- **Executável**: `D:\REA SITES\blender.exe`
- **Python interno**: `D:\REA SITES\5.3\python\bin\python.exe` (`3.13.13`)
- **Comando de validação (headless background)**:
  ```powershell
  & "D:\REA SITES\blender.exe" --background --factory-startup --python-expr "import sys, bpy; print('PY:', sys.executable, sys.version.split()[0]); print('BLENDER:', bpy.app.version_string); print('GLTF_OP:', hasattr(bpy.ops.export_scene, 'gltf'))"
  ```
- **Resultado observado**:
  - `PY: D:\REA SITES\5.3\python\bin\python.exe 3.13.13`
  - `BLENDER: 5.3.1` (`hash 6dba84d904e6 built 2026-12-08 02:50:58`)
  - `GLTF_OP: True`

---

## 2. FreeCAD 26.3.0 (Preservado na Raiz — NSIS)

- **Executáveis**: `D:\REA SITES\FreeCAD 26.3\bin\freecad.exe` e `D:\REA SITES\FreeCAD 26.3\bin\freecadcmd.exe`
- **Python interno**: `D:\REA SITES\FreeCAD 26.3\bin\python.exe` (`3.13.18`)
- **Comando de validação (headless fora do sandbox Windows)**:
  ```powershell
  & "D:\REA SITES\FreeCAD 26.3\bin\freecadcmd.exe" -c "import sys, FreeCAD, Part, Mesh; print('PY:', sys.executable, sys.version.split()[0]); print('FC:', FreeCAD.Version()[:3]); b=Part.makeBox(10,10,10); print('PART_VOL:', b.Volume, 'STEP_EXPORT:', hasattr(b, 'exportStep'), 'MESH_OK:', hasattr(Mesh, 'Mesh'))"
  ```
- **Resultado observado**:
  - `PY: D:\REA SITES\FreeCAD 26.3\bin\freecadcmd.exe 3.13.18`
  - `FC: ['26', '3', '0']`
  - `PART_VOL: 999.9999999999998`, `STEP_EXPORT: True`, `MESH_OK: True`

---

## 3. REA MCP Operacional e Cópia de Referência

- **Servidor MCP ativo**: `D:\Ferramentas\rea\scripts\rea.mjs` (`PID 40472`, `Test-Path` = `True`, intocado).
- **Cópia de referência movida**: `D:\REA SITES\ferramentas\rea-main\`.

---

## 4. Runtimes de Sistema Verificados

- **Node.js**: `C:\Program Files\nodejs\node.exe` (`24.20.0.0`)
- **NPM**: `C:\Program Files\nodejs\npm.ps1` / `npm.cmd` (`11.19.0`)
- **Python de sistema**: `C:\Python314\python.exe` (`3.14.7150.1013`)

---

## 5. Revalidação Completa da Baseline do [`premium-web-lab`](file:///d:/REA%20SITES/premium-web-lab)

| Gate | Comando | Resultado Pós-Organização |
|---|---|---|
| **Limite de Linhas** | `npm run check:lines` | **Passou (`exit 0`)** — `49 arquivos verificados sem violações` |
| **TypeScript / Nuxt** | `npm run typecheck` | **Passou (`exit 0`)** |
| **Testes Unitários** | `npm run test:unit` *(BypassSandbox)* | **Passou (`exit 0`)** — `3 arquivos, 10/10 testes aprovados` em `11.33s` |
| **Build de Produção** | `npm run build` *(BypassSandbox)* | **Passou (`exit 0`)** em `1m 25s` (Client `2.35 MB` / `618.70 kB` gzip, Server `170.65 kB`, Nitro `3.88 MB`) |
| **Testes E2E Playwright** | `npm run test:e2e` (porta `3000`) | **Passou (`exit 0`)** em `6.1m` — **`10/10 testes aprovados`** (`labs.spec.ts` 6/6 + `quality.spec.ts` 4/4, incluindo >60s em `Ultra`) |

**Divergências em relação à baseline anterior**: **Nenhuma (0 regressões)**.
