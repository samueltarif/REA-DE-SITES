# 03 — Arquitetura do Pipeline CAD-to-Web

## 1. Fluxo Ponta a Ponta

Como o Blender 5.3.1 não importa arquivos `.STEP` diretamente sem add-ons externos proprietários, o pipeline adota uma etapa intermediária validada com controle explícito de deflexão e preservação de nomes:

```text
configs/flange-demo.json + workspace.config.json
  └─▶ [1] FreeCAD 26.3.0 (freecadcmd.exe)
        ├─ Constrói sólidos B-Rep e valida isValid() + Volume > 0
        ├─ Exporta .FCStd, .step e malhas .obj por componente (mm)
        └─ Gera flange-demo.manifest.json
              └─▶ [2] Blender 5.3.1 (blender.exe --background --factory-startup)
                    ├─ import_cad_meshes.py: importa OBJ, escala 0.001 (mm -> m), preserva pivôs
                    ├─ Limpa custom split normals, aplica shade_smooth + EDGE_SPLIT (38°) + Smart UV
                    ├─ pbr_metals.py: gera texturas 1024x1024 PNG e materiais Principled BSDF
                    ├─ studio_render.py: renderiza stills hero e macro de referência (1280x720)
                    └─ process_flange.py: salva .blend e exporta .glb (Y-up, m) -> public/models/
                          └─▶ [3] Validador GLB (validate_glb.py)
                                ├─ Lê cabeçalho binário GLB e accessors POSITION
                                ├─ Confere paridade dimensional FreeCAD vs Blender vs GLB (<= 0,5 mm)
                                └─ Confirma materiais, imagens embutidas e sincronia em public/models/
```

## 2. Módulos Implementados em `D:\REA SITES\3d-toolchain\`

Todos os scripts de lógica respeitam com folga o limite máximo de 200 linhas (entre 29 e 160 linhas):

- `scripts/run_pipeline.py` (58 linhas): orquestrador único que lê `workspace.config.json` e dispara sequencialmente FreeCAD, Blender e validador GLB sem depender de `PATH`.
- `scripts/freecad/config_loader.py` (29 linhas), `flange_builder.py` (117 linhas), `export_flange.py` (112 linhas).
- `scripts/blender/import_cad_meshes.py` (113 linhas), `pbr_metals.py` (160 linhas), `studio_render.py` (151 linhas), `process_flange.py` (116 linhas).
- `scripts/validation/validate_glb.py` (122 linhas), `mcp_stdio_client.py` (119 linhas), `validate_blender_mcp.py` (134 linhas).
- `tests/test_pipeline_validation.py` (53 linhas): suíte `unittest` (3/3 aprovados em 0,041 s).

## 3. Preservação de Escala, Pivôs e Separação de Artefatos

- **Fonte vs Web**: arquivos-fonte (`FCStd`, `step`, `obj`, `blend`, `manifest.json`) ficam isolados em `biblioteca-3d/modelos/flange-demo/source/`, enquanto o binário otimizado destinado ao navegador (`flange-demo.glb`, `2.679.252` bytes) é gravado em `biblioteca-3d/modelos/flange-demo/web/` e sincronizado para `premium-web-lab/public/models/flange-demo.glb`.
- **Conversão de coordenadas e escala**:
  - FreeCAD trabalha em `Z-up` e milímetros (`180,0 × 180,0 × 43,0 mm`).
  - No Blender, `import_cad_meshes.py` aplica fator `0,001` (`transform_apply(scale=True)`) preservando cada peça sob o nó pai `Flange_Demo_Assembly` na origem `(0, 0, 0)`.
  - Na exportação glTF (`export_yup=True`), o eixo vertical `Z` do CAD torna-se `Y` no Three.js, mantendo `1 unidade = 1 metro` (`0,1800 × 0,0430 × 0,1800 m`).
- **Desvio máximo medido**: `0,004 mm` no eixo `X` e `0,002 mm` no eixo `Z` (decorrente exclusivamente da discretização cordal das curvas circulares na tesselação `0,015 mm`), muito abaixo da tolerância configurada de `0,5 mm`.
