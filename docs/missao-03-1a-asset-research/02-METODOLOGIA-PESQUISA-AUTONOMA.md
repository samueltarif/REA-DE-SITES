# 02 — Metodologia Autônoma de Pesquisa, Aquisição, Quarentena e Validação

A metodologia construída nesta missão automatiza o ciclo completo de descoberta, triagem jurídica, aquisição gratuita (`R$ 0,00`), inspeção segura de geometria CAD/PBR e verificação visual em Cycles e WebGL.

## 1. Fluxo ponta a ponta em 6 estágios

1. **Sondagem de fontes públicas (`fetch_sources.py`)**: consulta APIs abertas e páginas públicas de fabricantes sem realizar login automatizado, preenchimento de formulários ou contorno de proteção anti-bot. Registra código HTTP, exigência de cadastro, formatos disponíveis e URLs de origem em `evidencias/candidatos/pesquisa-completa.json`.
2. **Triagem jurídica e limite de orçamento (`catalog_schema.py`)**: aplica obrigatoriamente o teto financeiro de `R$ 0,00`, trava global de disco em `5 GB` (`MAX_BUDGET_BYTES = 5368709120`), deduplicação por **SHA-256** e classificação em 5 estados (`COMERCIAL_WEB_APROVADO`, `ATRIBUICAO_NECESSARIA`, `SOMENTE_ESTUDO`, `LICENCA_PENDENTE`, `UTILIZACAO_RESTRITA`).
3. **Download seletivo e descompactação segura (`download_assets.py` + `download_materials_vfx.py`)**:
   - Calcula SHA-256 de todo arquivo baixado antes da catalogação.
   - Bloqueia por lista explícita (`FORBIDDEN_EXECUTABLE_EXTS`) qualquer extensão potencialmente executável dentro de pacotes ZIP (`.exe`, `.msi`, `.bat`, `.cmd`, `.ps1`, `.vbs`, `.js`, `.dll`, `.scr`, `.com`, `.pif`, `.py`) e previne *path traversal* (`is_safe_asset_member`).
4. **Inspeção geométrica em FreeCAD (`inspect_cad_freecad.py`)**: lê arquivos `.STEP`/`.IGES` via `Part.read`, contabiliza sólidos, *shells*, faces e dimensões reais em milímetros (bounding box), e exporta malhas intermediárias `.OBJ` preservando escala física sem inventar peças internas inexistentes.
5. **Inspeção segura em Blender (`inspect_model_blender.py`)**: executa sempre em processo isolado com `--background --factory-startup --disable-autoexec` — impedindo qualquer execução automática de scripts Python embutidos em arquivos `.blend` externos — e gera JSONs estruturados em `biblioteca-3d/validacao/` (contagem de vértices/triângulos, UV, arestas não-manifóldicas, imagens ausentes e custo WebGL estimado).
6. **Validação estética e comparativa (`experiments/*.py` + `comparador-webgl/`)**: executa ciclos graduais (`Ciclo 0` original -> `Ciclo 1` PBR -> `Ciclo 2` HDRI/estúdio -> `Ciclo 3` 1080p) em cópias isoladas (`biblioteca-3d/modelos/experimentais/`), exporta `.glb`, renderiza em Three.js WebGL2 real via Playwright e gera trípticos comparativos + `galeria-visual.html`.

## 2. Diretrizes de prevenção de risco e qualidade

- **Nunca aceitar link sem inspeção**: o arquivo `4GDR-500B.glb` oficial da Generant chegou sem mapas UV (`allMeshesHaveUv: false`) e com `22.015` arestas não-manifóldicas; a inspeção automatizada detectou imediatamente a necessidade de passar pelo pipeline `.STEP -> FreeCAD -> Blender clean -> GLB`.
- **Diferenciação rigorosa entre ambiente gráfico real e renderização em software**: medições WebGL no Chromium headless sem GPU discreta refletem SwiftShader e não devem ser extrapoladas como desempenho final em GPU dedicada do usuário.
