# 02 — Correção Implementada na Causa Raiz

## 1. Varredura em todos os scripts de criação de imagens

A varredura completa em `D:\REA SITES\3d-toolchain\scripts\**\*.py` (`Select-String` por `foreach_set`, `colorspace_settings`, `images.new` e `_save_array_png`) confirmou que [`pbr_metals.py`](file:///D:/REA%20SITES/3d-toolchain/scripts/blender/pbr_metals.py) concentra o único gravador de buffers numpy para imagens PBR (`_save_array_png`), importado diretamente por [`valve_materials.py`](file:///D:/REA%20SITES/3d-toolchain/scripts/blender/valve_materials.py). O script experimental `pbr_library_loader.py` apenas lê imagens existentes do disco antes de associá-las ao nó `ShaderNodeTexImage`.

## 2. Alteração aplicada em `_save_array_png` (`pbr_metals.py`)

A função `_save_array_png` em `D:\REA SITES\3d-toolchain\scripts\blender\pbr_metals.py` (mantida com `177` linhas totais) foi corrigida para seguir a ordem segura exigida pelo Blender `5.3.1`:

1. **Normalização de canais e detecção de alfa real**: aceita arrays RGB (`c == 3`) ou RGBA (`c == 4`) e verifica se existe transparência real (`np.any(arr_rgba_u8[..., 3] < 255)`). Para mapas opacos (`normal`, `roughness`, `ao`), define `alpha=False` e `alpha_mode="NONE"` — eliminando também o alerta secundário `ALPHA_UNNEEDED` (P2).
2. **Configuração prévia obrigatória**: define `img.colorspace_settings.name = colorspace`, `img.alpha_mode`, `img.filepath_raw` e `img.file_format = "PNG"` **antes** de `img.pixels.foreach_set(flat)`.
3. **Atualização e guarda de integridade pós-gravação**: chama `img.update()`, executa `img.save()`, lê novamente o buffer `img.pixels.foreach_get(check)` e levanta `RuntimeError` caso uma entrada não preta resulte em média RGB `<= 0.0`, antes de executar `img.pack()`.

## 3. Convenções de espaços de cor e eixos preservadas

- **Normal maps** (`_height_to_normal_rgba`): mantida a convenção **OpenGL (`+Y` / `+Z`)** nativa do Blender e do Three.js (`nx = -gx, ny = -gy, nz = +1`) gravada em **`Non-Color`**. Nenhuma inversão arbitrária de canais foi aplicada.
- **Roughness maps**: mantidos em **`Non-Color`** com faixas físicas calibradas de `pbr_metals.py` e `valve_materials.py` (no empacotamento automático glTF do Blender, o canal R de `roughness` é transportado corretamente no canal **G** de `metallicRoughnessTexture`).
- **Base Color**: nos materiais metálicos/borracha de `pbr_metals.py` e `valve_materials.py`, a cor base utiliza fator linear direto no `Principled BSDF` (`baseColorFactor`), validado no glTF sem necessidade de textura de cor adicional.
