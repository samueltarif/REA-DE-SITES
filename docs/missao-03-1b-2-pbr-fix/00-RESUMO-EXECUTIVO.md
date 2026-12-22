# 00 — Resumo Executivo: Missão 03.1B.2 (Correção dos Mapas PBR Corrompidos)

**Status técnico**: Causa raiz **confirmada e corrigida** em `pbr_metals.py` (`_save_array_png`); **`22` texturas PBR regeneradas em staging** com zero pixels pretos; **todas as `9` ocorrências críticas P0 originais (`18` contando cópias públicas) foram eliminadas (`9 → 0`)** conforme verificação do validador independente do Claude (`asset-validator`). Todos os arquivos originais da biblioteca e de produção (`public/models/`) permaneceram **100% preservados**.

## 1. Sumário dos resultados

| Indicador | Antes (Originais) | Depois (Staging Corrigido) | Evidência Principal |
| :--- | :---: | :---: | :--- |
| **Ocorrências P0 (`NORMAL_MAP_INVALID`, únicas / c/ cópias)** | **9 / 18** | **0 / 0** | [`comparacao-p0-p1.csv`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/comparacao-p0-p1.csv) |
| **`flange-demo.glb` (`DEVELOPMENT`)** | `REPROVADO` (`P0:2F`, `P1:2F/2W`) | **`APROVADO_COM_RESSALVAS`** (`P0:0`, `P1:0/0`) | [`resultados-depois.json`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/resultados-depois.json) |
| **`valve-demo-blender-ref.glb` (`DEVELOPMENT`)** | `REPROVADO` (`P0:1F`, `P1:4F/1W`) | `REPROVADO` (**`P0:0`**, `P1:3F/0W` geométricos pré-existentes) | [`04-VALIDACAO-DOS-GLBS.md`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/04-VALIDACAO-DOS-GLBS.md) |
| **`valve-demo.glb` (`DEVELOPMENT`)** | `REPROVADO` (`P0:6F`, `P1:6F/6W`) | **`APROVADO_COM_RESSALVAS`** (`P0:0`, `P1:0/0`) | [`resultados-depois.json`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/resultados-depois.json) |
| **Mapas PNG (`1024x1024`) regenerados** | `22` mapas `100%` pretos | **`22` mapas reais (`0,0%` pretos)** | [`estatisticas-texturas.json`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/estatisticas-texturas.json) |
| **Paridade geométrica (meshes/vértices/tris)** | Baseline | **`allGeometryParityOk = True`** (`100%`) | [`geometry-parity.json`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/metricas/geometry-parity.json) |
| **Testes (`3d-toolchain` / `asset-validator`)** | `4` pass + `1` falha | **`5/5` + `58/58` aprovados** | [`06-TESTES-E-REGRESSOES.md`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/06-TESTES-E-REGRESSOES.md) |
| **Validação WebGL (`/experience/valvula-pro`, `/lab/cad-showcase`)** | Mapas pretos/espelho | Interceptação staging com `0` erros console | [`browser-validation.json`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/metricas/browser-validation.json) |

## 2. Causa raiz comprovada

Em `D:\REA SITES\3d-toolchain\scripts\blender\pbr_metals.py` (`_save_array_png`), atribuir `img.colorspace_settings.name = colorspace` **após** `img.pixels.foreach_set(flat)` no Blender `5.3.1` reinicializa o buffer interno da imagem para `[0.0, 0.0, 0.0, 1.0]` antes mesmo da gravação em disco — reproduzido isoladamente em [`reproducao-bug.json`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/testes/reproducao-bug.json) para `Non-Color` e `sRGB`. Configurar `colorspace_settings.name`, `alpha` e `alpha_mode` **antes** de `foreach_set`, somado a uma guarda explícita pós-gravação, eliminou 100% do defeito.

## 3. Índice de entregas em `D:\REA SITES\docs\missao-03-1b-2-pbr-fix\`

- **Painel e comparador 3D ao vivo (`http://127.0.0.1:3025`)**: [`relatorio-visual.html`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/relatorio-visual.html) · `/3d`
- [`01-REPRODUCAO-DO-PROBLEMA.md`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/01-REPRODUCAO-DO-PROBLEMA.md)
- [`02-CORRECAO-IMPLEMENTADA.md`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/02-CORRECAO-IMPLEMENTADA.md)
- [`03-TEXTURAS-ANTES-E-DEPOIS.md`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/03-TEXTURAS-ANTES-E-DEPOIS.md)
- [`04-VALIDACAO-DOS-GLBS.md`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/04-VALIDACAO-DOS-GLBS.md)
- [`05-COMPARACAO-VISUAL.md`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/05-COMPARACAO-VISUAL.md)
- [`06-TESTES-E-REGRESSOES.md`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/06-TESTES-E-REGRESSOES.md)
- [`07-PROCEDIMENTO-DE-PROMOCAO.md`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/07-PROCEDIMENTO-DE-PROMOCAO.md)
- [`08-PENDENCIAS-E-LIMITACOES.md`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/08-PENDENCIAS-E-LIMITACOES.md)
