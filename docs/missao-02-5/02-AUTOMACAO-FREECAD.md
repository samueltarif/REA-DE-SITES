# 02 — Automação Paramétrica no FreeCAD

## 1. Aviso de Finalidade e Procedência

O modelo gerado nesta etapa (`flange-demo`) é **estritamente demonstrativo e fictício**, criado exclusivamente para validar a cadeia paramétrica `FreeCAD -> Blender -> GLB -> Three.js`. **Não** corresponde a nenhuma norma industrial (ASME/ANSI, DIN, EN ou ABNT) e **não possui certificação dimensional, estrutural ou de fabricação**.

## 2. Arquitetura Modular (`3d-toolchain/scripts/freecad/`)

| Arquivo | Linhas | Responsabilidade |
|---|---|---|
| `config_loader.py` | 29 | Leitura de `D:\REA SITES\workspace.config.json` e `D:\REA SITES\3d-toolchain\configs\flange-demo.json` |
| `flange_builder.py` | 117 | Construção B-Rep paramétrica dos 4 sólidos, furação uniforme, chanfros e validação `isValid()` / `Volume > 0` |
| `export_flange.py` | 112 | Exportação de `.FCStd`, `.step`, malhas `.obj` via `MeshPart.meshFromShape` e manifesto JSON |

## 3. Especificação Paramétrica (`configs/flange-demo.json`)

- **Unidade nativa CAD**: milímetros (`mm`), com fator `mmToMetersFactor = 0.001` registrado no manifesto.
- **Dimensões nominais configuradas**:
  - Diâmetro externo da placa principal: `180,0 mm` (`espessura 22,0 mm`).
  - Furo passante central: `Ø 76,0 mm`.
  - Círculo de furação (PCD): `Ø 142,0 mm` com `8` furos distribuídos uniformemente (`Ø 16,0 mm`).
  - Colar estrutural traseiro: `Ø 108,0 mm × 18,0 mm` (`Z = 0,0` a `18,0 mm`).
  - Face elevada de vedação: `Ø 122,0 mm × 3,0 mm` (`Z = 40,0` a `43,0 mm`), com alojamento anelar usinado (`Ø 92,0–96,0 mm`, profundidade `1,2 mm`).
  - Anel concêntrico de acabamento macro: assentado entre `Z = 41,8` e `43,0 mm` com folga radial de `0,05 mm`.
  - Chanfros: externo `2,0 mm`, furo central `1,5 mm`, furos de fixação `1,0 mm`, colar `1,8 mm`, face elevada `0,8 mm`, anel `0,25 mm`.

## 4. Tesselação e Malhas Intermediárias

Após a primeira inspeção visual apontar facetas com `angularDeflectionRad = 0.10`, a tesselação foi calibrada em `MeshPart.meshFromShape(..., LinearDeflection=0.015, AngularDeflection=0.04, Relative=False)`:

| Peça | Material Associado | Volume (`mm³`) | Vértices (`OBJ`) | Facetas (`OBJ`) | Limites `Z` (`mm`) |
|---|---|---:|---:|---:|---|
| `Flange_CollarHub` | `Mat_Inox_Escovado` | 82.423,953 | 2.206 | 4.412 | `0,0 – 18,0` |
| `Flange_MainPlate` | `Mat_Inox_Escovado` | 421.706,585 | 17.499 | 35.030 | `18,0 – 40,0` |
| `Flange_RaisedFace` | `Mat_Inox_Usinado` | 20.496,535 | 3.150 | 6.300 | `40,0 – 43,0` |
| `Flange_MachinedRing` | `Mat_Inox_Usinado` | 654,849 | 1.890 | 3.780 | `41,8 – 43,0` |

- **Bounding Box Global FreeCAD (`flange-demo.manifest.json`)**: `180,0 × 180,0 × 43,0 mm` (`widthMm=180.0`, `depthMm=180.0`, `heightMm=43.0`).
- **Artefatos salvos em `D:\REA SITES\biblioteca-3d\modelos\flange-demo\source\`**:
  - `flange-demo.FCStd`
  - `flange-demo.step` (`1.415` entidades OCCT gravadas com sucesso)
  - `meshes/*.obj` (4 malhas separadas preservando nomes)
  - `flange-demo.manifest.json`
