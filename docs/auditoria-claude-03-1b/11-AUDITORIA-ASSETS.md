# 11 — Automação de assets (Fase K)

Escopo: `skills/3d-asset-research/` (SKILL.md, `scripts/`, `tests/`), `biblioteca-3d/catalogos/`, `biblioteca-3d/validacao/`. Somente leitura; nenhum script da skill foi executado.

## 1. Por que o catálogo tem componentes e polígonos zerados

**CONFIRMADA.** O catálogo consolidado (`biblioteca-3d/catalogos/catalogo-consolidado.{json,csv}`) é gerado com os defaults de `catalog_schema.py` (`componentes=0`, `poligonos=0`). As inspeções existem e gravam resultados reais em `biblioteca-3d/validacao/*.json` (`inspect_cad_freecad.py`, `inspect_model_blender.py`), mas **nenhum passo lê a validação e funde de volta no catálogo**. Os 45 assets ficam com zero.

Proposta de sincronização:

1. Chave estável por asset (`id` do catálogo = nome do arquivo de validação, ex.: `blender-art-camera_01`).
2. Script `sync_catalog_from_validation.py`: lê cada JSON de validação, atualiza `componentes`, `poligonos`, `vertices`, `materiais`, `texturas`, `tamanho_bytes`, `bbox_mm`, `validador_glTF`, `data_inspecao`, e registra `fonte_metricas` (arquivo de origem).
3. Escrita atômica (arquivo temporário + rename) e relatório de divergências (asset sem validação, validação sem asset).
4. Teste: após rodar, nenhum asset inspecionado com polígonos = 0.

## 2. Segurança e robustez do download

| Achado | Arquivo / linha | Risco | Evidência |
|---|---|---|---|
| `download_file` sem limite de tamanho, sem checar `Content-Type` nem assinatura (magic bytes), escrita não atômica | `scripts/download_assets.py` l.32 | Disco cheio, arquivo HTML de erro salvo como `.glb`, arquivo corrompido em interrupção | CONFIRMADA (leitura) |
| `_safe_extract_zip` sem limite de descompressão (zip bomb) | `scripts/download_materials_vfx.py` l.56 | Esgotar disco | CONFIRMADA |
| Verificação de traversal por `startswith` de string | `download_materials_vfx.py` l.66 | `D:\lib\x` aceita `D:\lib\x-mal\...` (prefixo); usar `Path.is_relative_to` | CONFIRMADA |
| Filtro por lista negra de extensões | `download_materials_vfx.py` | Extensões não previstas passam; usar lista branca (`.png .jpg .exr .glb .gltf .bin .step .stp .blend .txt`) | CONFIRMADA |
| 10 caminhos absolutos fixos (`D:\REA SITES\...`) | `catalog_schema.py` l.13, `download_assets.py` l.27–29, `fetch_sources.py` l.15, `inspect_*` l.14–16, `build_comparisons_and_gallery.py` l.10 | Quebra em outra máquina; deveria ler `workspace.config.json` (que já existe e é lido em `catalog_schema.py`) | CONFIRMADA |
| `.blend` baixados podem conter scripts | — | Abrir sempre com `--factory-startup --disable-autoexec` | Recomendação |

## 3. Licenças

33 assets CC0 (Poly Haven / ambientCG) com licença registrada em `evidencias/licencas/`; 12 marcados `SOMENTE_ESTUDO` (modelos Generant de fabricante). Os modelos Generant **não podem** ir para site comercial sem autorização do fabricante. Camera_01 é CC0, mas mostra marcas registradas (Leica/Summilux): CC0 cobre o direito autoral do modelo, não o uso de marca.

## 4. Potencial de automação

| Etapa | Automatizável hoje? | Observação |
|---|---|---|
| Pesquisa de candidatos | Sim (`fetch_sources.py`) | Fontes fixas; ok |
| Download autorizado | Sim, após correções de segurança | |
| Organização | Sim | |
| Inspeção (FreeCAD/Blender) | Sim | Já funciona |
| Catálogo com métricas | Não (falta sync) | Item 1 |
| Conversão CAD → GLB web | Parcial | Falta o pipeline weld/normais/bake |
| Bake de materiais | Não implementado | Blender headless permite |
| Otimização | Sim (gltf-transform) | Sem KTX2 |
| Portão de qualidade | Não | Validador + textura uniforme + paridade de material |
| Aprovação estética | **Não automatizável** | Exige humano (AGENTS.md) |
