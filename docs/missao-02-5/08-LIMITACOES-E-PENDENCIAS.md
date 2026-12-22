# 08 — Limitações, Bloqueios e Pendências

## 1. Limitações do Ambiente e Ferramentas

1. **TestSprite MCP indisponível**: permanece bloqueado por credencial (`Invalid TestSprite API Key`). A validação funcional e visual foi executada com **Playwright** e **Vitest** locais.
2. **Renderização headless via software (SwiftShader)**: nos testes automatizados do Playwright em Windows headless, o WebGL2 roda sobre `ANGLE / SwiftShader`, produzindo FPS artificialmente baixo (~4–5 FPS) que **não representa o desempenho de GPU dedicada**. As medições em navegador headless foram registradas separadamente dessa limitação.
3. **Recarga manual do Antigravity para MCPs novos**: a sessão em andamento não expõe dinamicamente as ferramentas do `blender-mcp` após a edição de `C:\Users\<usuario>\.gemini\config\mcp_config.json`; por isso, a validação real dos 10 passos MCP foi executada via cliente `stdio` JSON-RPC 2.0 real contra `uvx mcp-for-blender==2.6.6` acoplado ao Blender 5.3.1 GUI na porta `127.0.0.1:9876`. O usuário precisa reiniciar o Antigravity para invocar ferramentas `blender-mcp` direto no chat.
4. **Modo `--background` do Blender no add-on `blender_mcp`**: o próprio código oficial do add-on desabilita o auto-start do socket quando `bpy.app.background == True`. Assim, o pipeline headless (`run_pipeline.py`) executa `bpy` diretamente via CLI sem depender do socket TCP, enquanto o MCP atende sessões interativas do Blender GUI.
5. **Anisotropia no exportador glTF 2.0**: embora configurada no `Principled BSDF` do Blender (`Anisotropic 0.30 / 0.55`), a exportação glTF padrão prioriza `baseColor`, `metallic`, `roughnessTexture` e `normalTexture`. No navegador, a anisotropia física completa é suprida pelos presets `MaterialFactory` (`MeshPhysicalMaterial.anisotropy`) disponíveis no painel de acabamentos do `/lab/cad-showcase`.
6. **Compressão Draco no Blender `export_scene.gltf`**: nesta PoC optou-se por exportar o `.glb` sem compressão Draco (`2.679.252` bytes, sendo a maior parte ocupada pelas 4 texturas PNG `1024×1024` embutidas) para compatibilidade universal imediata e inspeção direta por `validate_glb.py`, embora a DLL `bf_intern_draco_bridge.dll` esteja disponível no Blender 5.3.1.

## 2. Pendências

- **Aprovação estética humana**: conforme regra do workspace, testes técnicos aprovados não substituem avaliação visual humana da qualidade do metal, iluminação e câmera em GPU real.
- **Substituição por produto real**: `flange-demo` é uma peça demonstrativa fictícia não certificada; produtos comerciais reais da futura etapa exigirão CAD oficial ou desenhos dimensionais aprovados do cliente/fabricante.
