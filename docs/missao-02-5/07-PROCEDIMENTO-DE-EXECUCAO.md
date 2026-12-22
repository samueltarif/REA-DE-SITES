# 07 — Procedimento de Execução e Comandos Reproduzíveis

## 1. Comando Único Reproduzível do Pipeline Completo (FreeCAD -> Blender -> GLB)

Para regenerar integralmente o modelo paramétrico (`flange-demo`), os renders de estúdio no Blender (`hero` e `macro`), o `.glb` otimizado e a validação automática de paridade dimensional:

```powershell
C:\Python314\python.exe "D:\REA SITES\3d-toolchain\scripts\run_pipeline.py" flange-demo
```

Esse comando lê exclusivamente `D:\REA SITES\workspace.config.json` (sem depender do `PATH` do Windows) e executa:
1. `D:\REA SITES\FreeCAD 26.3\bin\freecadcmd.exe` -> `scripts/freecad/export_flange.py`
2. `D:\REA SITES\blender.exe` -> `scripts/blender/process_flange.py`
3. `C:\Python314\python.exe` -> `scripts/validation/validate_glb.py`

## 2. Testes do Toolchain Python

```powershell
C:\Python314\python.exe -m unittest discover -s "D:\REA SITES\3d-toolchain\tests" -v
```

## 3. Execução Local do `premium-web-lab`

```powershell
Set-Location "D:\REA SITES\premium-web-lab"
npm run check:lines
npm run typecheck
npm run test:unit
npm run build
$env:PORT='3000'; $env:HOST='127.0.0.1'; node "D:\REA SITES\premium-web-lab\.output\server\index.mjs"
```

- **URL do Showcase CAD-to-Web**: `http://127.0.0.1:3000/lab/cad-showcase`
- **Suíte E2E completa**: `npm run test:e2e` (com o servidor ativo em `127.0.0.1:3000`).

## 4. Instruções Exatas para Uso Interativo do Blender MCP no Antigravity

O servidor `blender-mcp` já está gravado em `C:\Users\<usuario>\.gemini\config\mcp_config.json` e o add-on já foi ativado no Blender 5.3.1, mas sessões abertas do Antigravity não recarregam novos servidores MCP automaticamente. Para usá-lo diretamente no chat:

1. **Feche completamente o Antigravity** (inclusive o processo na bandeja do sistema do Windows, se houver) e **abra-o novamente** para que o cliente carregue a entrada `blender-mcp`.
2. **Abra o Blender normalmente** pelo atalho ou executando `D:\REA SITES\blender.exe` (sem `--background`, pois o add-on inicia o servidor socket apenas na interface gráfica).
3. **Confirme o servidor no Blender**: pressione `N` na Viewport 3D -> abra a aba **MCP for Blender** -> confirme que o status está conectado em `127.0.0.1:9876` (ou clique em **Start MCP Server**, se estiver parado).
4. Para reexecutar manualmente o teste automatizado do MCP a qualquer momento:
   ```powershell
   C:\Python314\python.exe "D:\REA SITES\3d-toolchain\scripts\validation\validate_blender_mcp.py"
   ```
