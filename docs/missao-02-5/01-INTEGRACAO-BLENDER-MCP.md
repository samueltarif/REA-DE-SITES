# 01 — Integração e Validação Real do Blender MCP

## 1. Objetivo e Escopo

Documentar a integração do servidor oficial `mcp-for-blender` (`https://github.com/ahujasid/mcp-for-blender`) com o Blender 5.3.1 instalado em `D:\REA SITES\blender.exe` e a configuração do cliente Antigravity, restringindo o canal exclusivamente à interface loopback (`127.0.0.1:9876`) e com modo seguro (`BLENDER_MCP_SAFE_MODE=1`) ativo.

## 2. Pré-requisitos e Verificação Local

| Componente | Versão / Caminho Verificado |
|---|---|
| Blender | `5.3.1` em `D:\REA SITES\blender.exe` (build `6dba84d904e6`, instalação MSI preservada na raiz) |
| `uv` / `uvx` | `C:\Users\<usuario>\.local\bin\uv.exe` e `C:\Users\<usuario>\.local\bin\uvx.exe` |
| Pacote PyPI | `mcp-for-blender==2.6.6` (licença `GPL-3.0-or-later`, servidor v`1.30.0`, protocolo add-on `21`) |
| Add-on Blender | `C:\Users\<usuario>\AppData\Roaming\Blender Foundation\Blender\5.3\scripts\addons\blender_mcp.py` (v`(2, 8)`) |
| Config MCP Antigravity | `C:\Users\<usuario>\.gemini\config\mcp_config.json` |
| Backup pré-alteração | `C:\Users\<usuario>\.gemini\config\mcp_config.backup.20261215-171834.json` |

## 3. Configuração Aplicada (Sem Exposição de Credenciais)

Todos os servidores pré-existentes (`StitchMCP`, `TestSprite`, `context7`, `fetch`, `github-mcp-server`, `playwright`, `shadcn-ui`, `supabase`, `rea`) foram preservados intactos. Foi adicionada apenas a entrada `blender-mcp` apontando para o caminho absoluto de `uvx.exe` (evitando erro `ENOENT` em clientes GUI no Windows):

```json
"blender-mcp": {
  "command": "C:\\Users\\<usuario>\\.local\\bin\\uvx.exe",
  "args": ["mcp-for-blender==2.6.6"],
  "env": {
    "BLENDER_HOST": "127.0.0.1",
    "BLENDER_PORT": "9876",
    "BLENDER_MCP_SAFE_MODE": "1"
  }
}
```

### Instalação e Ativação do Add-on

1. Instalação executada com `BLENDERMCP_ADDONS_DIR` apontando para o diretório oficial de add-ons do Blender 5.3:
   `uvx.exe mcp-for-blender==2.6.6 install-addon`
2. Ativação via Blender CLI e gravação em `userpref.blend`:
   `bpy.ops.preferences.addon_enable(module='blender_mcp')` + `bpy.ops.wm.save_userpref()` -> confirmado `ADDON_ENABLED: True`.

## 4. Segurança e Modo Restrito

- **Bind restrito a loopback**: o add-on `blender_mcp.py` vincula o socket TCP por padrão a `localhost` / `127.0.0.1:9876` e recusa conexões não-loopback a menos que `allow_remote_connections` seja habilitado manualmente nas preferências.
- **`BLENDER_MCP_SAFE_MODE=1`**: validado diretamente no código-fonte (`safe_mode.py`). Bloqueia módulos com acesso a SO/processos/rede (`os`, `sys`, `subprocess`, `socket`), `eval`/`exec`, `read_factory_settings` (proteção contra reset de preferências) e drivers persistentes, enquanto autoriza `bpy`, `bmesh`, `mathutils`, `bpy.ops.render.render`, `bpy.ops.wm.save_as_mainfile` e `bpy.ops.export_scene.gltf`.

## 5. Validação Real Ponta a Ponta (10 Operações)

O script `D:\REA SITES\3d-toolchain\scripts\validation\validate_blender_mcp.py` (apoiado por `mcp_stdio_client.py`) iniciou uma instância descartável do Blender 5.3.1 GUI, conectou o servidor real `uvx mcp-for-blender==2.6.6` via JSON-RPC 2.0 `stdio` e executou todas as operações contra `127.0.0.1:9876`:

| Etapa | Ferramenta MCP | Resultado | Evidência / Observação |
|---|---|---|---|
| Handshake + descoberta | `initialize`, `tools/list` | `ok: true` | 13 ferramentas anunciadas (`execute_blender_code`, `look`, `get_scene_info`, `get_addon_status`, etc.) |
| Status do add-on | `get_addon_status` | `ok: true` | `up_to_date: true`, `protocol_version: 21`, `addon_version: [2, 8]` |
| 1. Info da cena | `get_scene_info` | `ok: true` | `Scene` inicial com `Cube`, `Light`, `Camera` |
| 2. Objeto descartável | `execute_blender_code` | `ok: true` | Cilindro `MCP_Test_Cylinder` criado via `bmesh` após `read_homefile(use_empty=True)` |
| 3. Dimensões | `execute_blender_code` | `ok: true` | Redimensionado para `(0.09, 0.09, 0.04)` m |
| 4. Material metálico | `execute_blender_code` | `ok: true` | `MCP_Test_Metal` (`Principled BSDF`, `Metallic=1.0`, `Roughness=0.22`) |
| 5. Posição e rotação | `execute_blender_code` | `ok: true` | `location=(0.0, 0.0, 0.02)`, `rotation_euler=(12°, -8°, 24°)` |
| 6. Câmera e luz | `execute_blender_code` | `ok: true` | `MCP_Cam`, luz `AREA` `12 W` e `World` escuro via nós nativos independentes de idioma (`pt_BR`) |
| 7. Render PNG + Look | `execute_blender_code` + `look` | `ok: true` | `blender-mcp-validation-render.png` (`358.844` bytes) + captura `image` via `look` |
| 8. Salvar `.blend` | `execute_blender_code` | `ok: true` | `mcp-validation-test.blend` (`93.796` bytes) |
| 9. Exportar `.glb` | `execute_blender_code` | `ok: true` | `mcp-validation-test.glb` (`9.344` bytes) |
| 10. Conferência | Script de validação | `ok: true` | Todos os 3 artefatos verificados com tamanho `> 0` (`allStepsOk: true`) |

Log completo em `D:\REA SITES\docs\missao-02-5\evidencias\blender-mcp-validation.json` e imagem em `D:\REA SITES\docs\missao-02-5\evidencias\blender-mcp-validation-render.png`.

## 6. Particularidades Descobertas na Validação

1. **Auto-start apenas no Blender GUI**: em `addon.py`, `_blendermcp_ensure_server_running()` retorna `None` quando `bpy.app.background` é `True`. Por isso, o MCP opera com Blender aberto em modo GUI, enquanto o pipeline automatizado headless (`run_pipeline.py`) executa scripts `bpy` via `blender.exe --background --factory-startup --python`.
2. **Contexto de timer & localização `pt_BR`**: scripts enviados via `execute_blender_code` rodam dentro de `bpy.app.timers`, onde `bpy.context.active_object` pode estar ausente; criação direta via `bmesh` + `bpy.data.objects.new()` e seleção de nós shader por `node.type` (`BSDF_PRINCIPLED`, `ShaderNodeBackground`) evita falhas de contexto e de idioma.
3. **Recarga do Antigravity**: embora o servidor `blender-mcp` já esteja configurado em `mcp_config.json` e validado em runtime real, a sessão atual do chat não carrega servidores MCP recém-adicionados em tempo real; é necessário reiniciar o Antigravity para que as ferramentas apareçam diretamente na interface de chat.
