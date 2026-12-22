# 11 — Experimento 2: CAD Industrial Real (`Generant 4GDR-500B` STEP -> FreeCAD -> Blender -> GLB)

## 1. Objetivo e dados reais de entrada

Testar se um arquivo `.STEP` oficial de fabricante (**Regulador de Pressão Generant `4GDR-500B`**, 1/2" FNPT, classificado como `SOMENTE_ESTUDO`) pode atingir padrão comercial fotorealista após conversão via FreeCAD, correção topológica no Blender, projeção UV e aplicação de materiais PBR CC0 de microdesgaste (`ambientCG Metal008`).

## 2. Inspeção FreeCAD (`freecad-4gdr-500b.json`) vs GLB oficial do fabricante

| Métrica | `4GDR-500B.step` (FreeCAD `26.3.0`) | `4GDR-500B.glb` oficial Generant | `exp2-generant-4gdr500b.glb` (Pipeline Próprio) |
| :--- | :---: | :---: | :---: |
| **Sólidos / Shells / Objetos** | `1` sólido (`7` B-Rep shells, `1.062` faces) | `1` objeto mesh | **`7` shells mecânicos limpos** |
| **Triângulos / Facetas** | `348.130` facetas na tesselação inicial | `24.025` tris | `81.996` tris |
| **Dimensões (mm)** | `89,769 x 139,751 x 89,769 mm` | Escala original sem UV | Escala preservada + UV `Smart Project` |
| **Mapas UV (`allMeshesHaveUv`)** | N/A (B-Rep) | **`false`** (`0` imagens) | **`true`** (texturas 2K CC0 empacotadas) |
| **Arestas não-manifóldicas** | N/A | **`22.015`** | Tratado c/ `remove_doubles` + `recalc_face_normals` |
| **Tamanho GLB (bytes)** | `3.952.465` (STEP) | `1.224.252` | `25.693.008` |

## 3. Depuração técnica realizada durante o experimento

1. **Correção do `ShaderNodeMix` (`pbr_library_loader.py`)**: no Blender `5.3`, ao configurar `data_type='RGBA'`, a busca por nome `inputs["A"]` retornava o socket escalar `FLOAT` em vez do socket vetorial `RGBA`, causando perda da matiz metálica até a seleção explícita por `s.type == 'RGBA'`.
2. **Correção da ordem de separação topológica (`exp2_industrial_cad.py`)**: inicialmente `bpy.ops.mesh.separate(type="LOOSE")` rodava *após* `EDGE_SPLIT`, fragmentando a malha em mais de `13.159` objetos individuais e travando a exportação glTF. Ao mover `separate(type="LOOSE")` para *antes* do `EDGE_SPLIT` (unindo pequenos fragmentos `< 200` faces), o conjunto estabilizou em **`7` shells limpos**, com exportação GLB concluída em `2,94 s`.
3. **Calibração de macro DOF e latão**: primeira captura macro (`105mm f/5.0`) borrou as roscas FNPT frontais; o ajuste para `f/16.0` focado na porta frontal direita + `Metal008` (`tint_mix=0.72`) revelou microarranhões de latão forjado e nitidez completa na rosca e na seta de fluxo em alto-relevo.

## 4. Evidências visuais geradas

- [`exp2-ciclo0-cad-cru.png`](file:///D:/REA%20SITES/docs/missao-03-1a-asset-research/evidencias/renders-originais/exp2-ciclo0-cad-cru.png) — Malha crua cinza neutra após FreeCAD -> OBJ.
- [`exp2-ciclo1-pbr.png`](file:///D:/REA%20SITES/docs/missao-03-1a-asset-research/evidencias/refinamento-01/exp2-ciclo1-pbr.png) — Aplicação do latão forjado CC0 `Metal008` com mapa de rugosidade/normal.
- [`exp2-ciclo2-iluminacao.png`](file:///D:/REA%20SITES/docs/missao-03-1a-asset-research/evidencias/refinamento-02/exp2-ciclo2-iluminacao.png) — Iluminação HDRI `studio_small_09` + softboxes + AgX `85mm`.
- [`exp2-final-cinematografico.png`](file:///D:/REA%20SITES/docs/missao-03-1a-asset-research/evidencias/renders-finais/exp2-final-cinematografico.png) — Render final `1920x1080` com leitura precisa dos chanfros, corpo sextavado e seta de fluxo.
- [`exp2-final-macro.png`](file:///D:/REA%20SITES/docs/missao-03-1a-asset-research/evidencias/renders-finais/exp2-final-macro.png) — Macro `105mm f/16` nas roscas internas FNPT.

*Limitação comprovada*: por ser um `.STEP` de envelope único (`solids = 1`), o modelo **não possui diafragma, mola nem pistão internos modelados**; não é adequado para vista explodida mecânica sem modelagem interna complementar.
