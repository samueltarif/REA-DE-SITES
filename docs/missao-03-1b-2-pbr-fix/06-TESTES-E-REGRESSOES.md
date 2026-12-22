# 06 — Testes Automatizados, Regressões e Verificação de Integridade

## 1. Teste de regressão de geração PBR (`3d-toolchain/tests/`)

- Arquivo criado: [`test_pbr_texture_generation.py`](file:///D:/REA%20SITES/3d-toolchain/tests/test_pbr_texture_generation.py) (`75` linhas).
- **Execução antes da correção** ([`regressao-antes-falha.txt`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/testes/regressao-antes-falha.txt)): `FAILED (failures=1)` — `AssertionError: 100.0 not less than 1.0 : Mat_Inox_Usinado:roughness está preto (100.0%)`.
- **Execução depois da correção** ([`regressao-depois-sucesso.txt`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/testes/regressao-depois-sucesso.txt)): `OK (Ran 1 test in 1.623s)`.

## 2. Suíte completa do `3d-toolchain` (`python -m unittest discover -s "D:\REA SITES\3d-toolchain\tests" -v`)

- **Resultado final**: **`5/5` testes aprovados** (`Ran 5 tests in 27.566s — OK`):
  - `test_generated_pbr_pngs_preserve_normal_and_roughness_channels` (`test_pbr_texture_generation`)
  - `test_freecad_manifest_valid`
  - `test_glb_parity_and_web_sync`
  - `test_valve_freecad_manifest_and_collision_audit`
  - `test_workspace_config_paths_exist`

## 3. Suíte independente do validador do Claude (`D:\REA SITES\3d-toolchain\asset-validator`)

- Comando executado sem modificar nenhum arquivo ou regra do validador: `npm test` (`node --test "tests/*.test.mjs"`).
- **Resultado final**: **`58/58` testes aprovados** (`fail: 0`, `skipped: 0`, `duration_ms: 4116.78`).

## 4. Auditoria de integridade e preservação dos originais (`integrity verify`)

Executada contra [`integrity-before.json`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/baseline/integrity-before.json) gravando [`integrity-verify.json`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/metricas/integrity-verify.json):
- **`358/359` arquivos protegidos preservados** byte a byte (incluindo os `3` GLBs originais em `biblioteca-3d/`, os `3` GLBs públicos em `premium-web-lab/public/models/`, todas as texturas originais, todos os arquivos de `exp1`/`exp2`/`exp3`, `asset-validator/` e `premium-web-lab/`).
- **`1` arquivo alterado (esperado)**: `3d-toolchain/scripts/blender/pbr_metals.py` (correção de `_save_array_png`).
- **`5` novos arquivos registrados em `3d-toolchain/`**: `scripts/blender/regenerate_pbr_staging.py`, `scripts/validation/{test_pbr_colorspace_bug.py,audit_staging_parity.py,render_pbr_comparison.py,build_mission_visuals.py}` (além do novo teste em `tests/test_pbr_texture_generation.py`).

## 5. Auditoria de limites de linhas e `premium-web-lab`

- Todos os `11` scripts/arquivos criados ou editados nesta missão respeitaram os limites (`<= 200` linhas lógica, `<= 500` demais; máximo observado: `177` linhas em `pbr_metals.py`).
- `D:\REA SITES\premium-web-lab`: `HEAD = 78d4707`, working tree limpo, `npm run check:lines` aprovado (`74` arquivos sem violações).
- Servidor comparador porta `3025` validado em Playwright: `11/11` imagens carregadas (`naturalWidth > 0`) e visualizador `/3d` pronto em `valve-demo` e `flange-demo` com `0` erros de console.
