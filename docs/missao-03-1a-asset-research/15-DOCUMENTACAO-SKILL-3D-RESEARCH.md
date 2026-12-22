# 15 — Documentação da Skill Reutilizável `3d-asset-research`

Para consolidar o processo como capacidade permanente do workspace sem editar configurações globais externas, foi criada a skill [`3d-asset-research`](file:///D:/REA%20SITES/skills/3d-asset-research/SKILL.md) em `D:\REA SITES\skills\3d-asset-research\`, já referenciada pelo manifesto local [`D:\REA SITES\.agents\skills.json`](file:///D:/REA%20SITES/.agents/skills.json).

## 1. Arquitetura de arquivos e módulos

Todos os scripts de lógica seguem o teto obrigatório de `<= 200` linhas e responsabilidade única:

| Arquivo | Função | Observações |
| :--- | :--- | :--- |
| [`SKILL.md`](file:///D:/REA%20SITES/skills/3d-asset-research/SKILL.md) | Instruções operacionais compatíveis com Antigravity e Claude Code | Define regras de orçamento `R$ 0,00`, `5 GB`, quarentena e comandos |
| [`scripts/catalog_schema.py`](file:///D:/REA%20SITES/skills/3d-asset-research/scripts/catalog_schema.py) | `AssetRecord`, 5 classes de licença, SHA-256, trava de `5 GB`, export JSON/CSV | `FORBIDDEN_EXECUTABLE_EXTS` e `is_safe_asset_member` |
| [`scripts/fetch_sources.py`](file:///D:/REA%20SITES/skills/3d-asset-research/scripts/fetch_sources.py) | Sondagem de 19 plataformas + coleta Generant, Poly Haven e ambientCG | Gera `pesquisa-completa.json` |
| [`scripts/download_assets.py`](file:///D:/REA SITES/skills/3d-asset-research/scripts/download_assets.py) | Download seletivo Generant CAD + Poly Haven modelos e HDRIs | Valida SHA-256 e grava metadados |
| [`scripts/download_materials_vfx.py`](file:///D:/REA SITES/skills/3d-asset-research/scripts/download_materials_vfx.py) | Download e extração segura de 16 materiais PBR e 3 packs VFX ambientCG | Unifica os 45 ativos em `catalogo-consolidado.{json,csv}` |
| [`scripts/inspect_cad_freecad.py`](file:///D:/REA SITES/skills/3d-asset-research/scripts/inspect_cad_freecad.py) | Auditoria `.STEP` no FreeCAD (`Part.read`) + exportação `.OBJ` | Requer `BypassSandbox: true` no Windows |
| [`scripts/inspect_model_blender.py`](file:///D:/REA SITES/skills/3d-asset-research/scripts/inspect_model_blender.py) | Auditoria `.blend`/`.glb` no Blender com `--factory-startup --disable-autoexec` | Gera JSONs em `biblioteca-3d/validacao/` |
| [`scripts/build_comparisons_and_gallery.py`](file:///D:/REA SITES/skills/3d-asset-research/scripts/build_comparisons_and_gallery.py) | Gera trípticos `comp-*.png` (Pillow 11.3.0) e `galeria-visual.html` | Sem dependências de CDN |
| [`tests/test_asset_research.py`](file:///D:/REA SITES/skills/3d-asset-research/tests/test_asset_research.py) | Suíte unitária cobrindo schema, SHA-256, trava 5 GB e segurança ZIP | Executável com `python -m unittest discover` |

## 2. Scripts complementares de laboratório (`3d-toolchain/scripts/experiments/`)

Os experimentos visuais residem separados da skill principal em `D:\REA SITES\3d-toolchain\scripts\experiments\`:
- `pbr_library_loader.py` (carregador de texturas CC0 + `Principled BSDF`)
- `studio_lighting_pro.py` (rig HDRI + softboxes + `Cycles AgX` + ciclorama sem bordas)
- `exp1_artistic_model.py`, `exp2_industrial_cad.py` e `exp3_valve_upgrade.py`.
