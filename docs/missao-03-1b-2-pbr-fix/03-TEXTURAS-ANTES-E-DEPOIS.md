# 03 — Estatísticas das Texturas PBR (Antes vs Depois)

Comparação direta gerada por [`audit_staging_parity.py`](file:///D:/REA%20SITES/3d-toolchain/scripts/validation/audit_staging_parity.py) e consolidada em [`estatisticas-texturas.json`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/estatisticas-texturas.json), confrontando os PNGs originais preservados em `backups/textures/` contra os **`22` PNGs 1024×1024** regenerados em `staging/*/textures/`.

## 1. Resumo comparativo por arquivo de textura

| Modelo | Arquivo PNG (`1024x1024`) | Média Antes (RGBA) | `% Preto Antes` | Média Depois (RGBA) | Desvio Padrão Depois | `% Preto Depois` | Cores Distintas Depois |
| :--- | :--- | :--- | :---: | :--- | :--- | :---: | ---: |
| `flange-demo` | `inox_escovado_normal.png` | `[0.0, 0.0, 0.0, 1.0]` | **100,0%** | `[0.498, 0.4983, 0.9789, 1.0]` | `[0.0143, 0.1338, 0.0219, 0.0]` | **0,0%** | 5.779 |
| `flange-demo` | `inox_escovado_roughness.png` | `[0.0, 0.0, 0.0, 1.0]` | **100,0%** | `[0.2865, 0.2865, 0.2865, 1.0]` | `[0.023, 0.023, 0.023, 0.0]` | **0,0%** | 42 |
| `flange-demo` | `inox_usinado_normal.png` | `[0.0, 0.0, 0.0, 1.0]` | **100,0%** | `[0.498, 0.498, 0.9819, 1.0]` | `[0.0883, 0.0883, 0.0125, 0.0]` | **0,0%** | 13.366 |
| `flange-demo` | `inox_usinado_roughness.png` | `[0.0, 0.0, 0.0, 1.0]` | **100,0%** | `[0.2079, 0.2079, 0.2079, 1.0]` | `[0.0145, 0.0145, 0.0145, 0.0]` | **0,0%** | 17 |
| `valve-demo-blender-ref` | 4 mapas Inox Escovado/Usinado | `[0.0, 0.0, 0.0, 1.0]` | **100,0%** | Idênticos aos acima | Idênticos aos acima | **0,0%** | 17 – 13.366 |
| `valve-demo` | `cast_bronze_normal.png` | `[0.0, 0.0, 0.0, 1.0]` | **100,0%** | `[0.498, 0.498, 0.9772, 1.0]` | `[0.0999, 0.1, 0.0185, 0.0]` | **0,0%** | 26.630 |
| `valve-demo` | `cast_bronze_roughness.png` | `[0.0, 0.0, 0.0, 1.0]` | **100,0%** | `[0.4081, 0.4081, 0.4081, 1.0]` | `[0.0146, 0.0146, 0.0146, 0.0]` | **0,0%** | 31 |
| `valve-demo` | `epdm_seal_normal.png` | `[0.0, 0.0, 0.0, 1.0]` | **100,0%** | `[0.498, 0.498, 0.9875, 1.0]` | `[0.0713, 0.0713, 0.0097, 0.0]` | **0,0%** | 15.450 |
| `valve-demo` | `epdm_seal_roughness.png` | `[0.0, 0.0, 0.0, 1.0]` | **100,0%** | `[0.878, 0.878, 0.878, 1.0]` | `[0.0106, 0.0106, 0.0106, 0.0]` | **0,0%** | 26 |
| `valve-demo` | `grip_rubber_normal.png` | `[0.0, 0.0, 0.0, 1.0]` | **100,0%** | `[0.498, 0.498, 0.9913, 1.0]` | `[0.0571, 0.0568, 0.0062, 0.0]` | **0,0%** | 10.586 |
| `valve-demo` | `grip_rubber_roughness.png` | `[0.0, 0.0, 0.0, 1.0]` | **100,0%** | `[0.698, 0.698, 0.698, 1.0]` | `[0.0102, 0.0102, 0.0102, 0.0]` | **0,0%** | 25 |
| `valve-demo` | `inox_escovado_{normal,roughness}` | `[0.0, 0.0, 0.0, 1.0]` | **100,0%** | `[0.498, 0.4983, 0.9789]` / `0.2865` | `[0.0143, 0.1338]` / `0.023` | **0,0%** | 5.779 / 42 |
| `valve-demo` | `inox_polido_normal.png` | `[0.0, 0.0, 0.0, 1.0]` | **100,0%** | `[0.498, 0.498, 0.9956, 1.0]` | `[0.0367, 0.0127, 0.0016, 0.0]` | **0,0%** | 1.865 |
| `valve-demo` | `inox_polido_roughness.png` | `[0.0, 0.0, 0.0, 1.0]` | **100,0%** | `[0.1779, 0.1779, 0.1779, 1.0]` | `[0.0059, 0.0059, 0.0059, 0.0]` | **0,0%** | 14 |
| `valve-demo` | `inox_usinado_{normal,roughness}` | `[0.0, 0.0, 0.0, 1.0]` | **100,0%** | `[0.498, 0.498, 0.9819]` / `0.2079` | `[0.0883, 0.0883]` / `0.0145` | **0,0%** | 13.366 / 17 |
| `valve-demo` | `machined_brass_normal.png` | `[0.0, 0.0, 0.0, 1.0]` | **100,0%** | `[0.498, 0.498, 0.98, 1.0]` | `[0.0933, 0.0933, 0.0137, 0.0]` | **0,0%** | 17.426 |
| `valve-demo` | `machined_brass_roughness.png` | `[0.0, 0.0, 0.0, 1.0]` | **100,0%** | `[0.278, 0.278, 0.278, 1.0]` | `[0.0132, 0.0132, 0.0132, 0.0]` | **0,0%** | 22 |

- Todos os `22` mapas antes possuíam `0` de desvio padrão, `1` cor distinta e `100,0%` de pixels pretos (`20.726 bytes` por PNG em `flange-demo`/`valve-demo`).
- Após a correção, todos os normal maps exibem vetor médio em espaço tangente próximo de `(0.5, 0.5, ~0.98)` e todas as roughness maps refletem exatamente as faixas do manifesto (`epdm 0.878`, `grip 0.698`, `bronze 0.4081`, `inox escovado 0.2865`, `brass 0.278`, `inox usinado 0.2079`, `inox polido 0.1779`).
