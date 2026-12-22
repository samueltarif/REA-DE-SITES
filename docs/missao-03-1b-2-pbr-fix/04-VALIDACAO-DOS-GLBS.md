# 04 — Validação Independente dos GLBs (`asset-validator` do Claude Code)

Validação executada via CLI oficial [`D:\REA SITES\3d-toolchain\asset-validator\cli\index.mjs`](file:///D:/REA%20SITES/3d-toolchain/asset-validator/cli/index.mjs) utilizando os manifestos equivalentes originais (`manifests/{flange-demo,valve-demo-blender-ref,valve-demo}.json`), sem qualquer alteração nas regras, tolerâncias ou código do validador.

## 1. Comparação Antes vs Depois (`DEVELOPMENT` e `COMMERCIAL_WEB --strict`)

| Modelo | Perfil | Veredito Antes | `P0` Antes → Depois | `P1` Antes → Depois | Veredito Depois (`DEV` / `COM --strict`) | Pendências Restantes (Não-P0) |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| **`flange-demo.glb`** | `DEVELOPMENT` | `REPROVADO` | **2F → 0F** | **2F / 2W → 0F / 0W** | **`APROVADO_COM_RESSALVAS`** (`DEV` e `COM --strict`*) | `P3:GEOMETRY_UNCOMPRESSED` (apenas WARN P3) |
| **`valve-demo-blender-ref.glb`** | `DEVELOPMENT` | `REPROVADO` | **1F → 0F** | **4F / 1W → 3F / 0W** | `REPROVADO` (`DEV` e `COM --strict`) | `3` falhas P1 geométricas pré-existentes no atuador (`KHRONOS_ACCESSOR_VECTOR3_NON_UNIT`, `TANGENTS_INVALID`, `DEGENERATE_TRIANGLES`) + P2/P3 geom./compressão |
| **`valve-demo.glb`** | `DEVELOPMENT` | `REPROVADO` | **6F → 0F** | **6F / 6W → 0F / 0W** | `DEV`: **`APROVADO_COM_RESSALVAS`** / `COM --strict`: `REPROVADO` | Em `COMMERCIAL_WEB`: `P2:BUDGET_maxFileBytes` (`21,86 MB > 10 MB`), `BUDGET_TARGET`, `TEXTURE_COMPRESSION_OPPORTUNITY`, `P3:GEOMETRY_UNCOMPRESSED` |
| **Total Sem Duplicatas (`3` GLBs)** | `DEVELOPMENT` | `3 REPROVADO` | **9 → 0** | **12F / 9W → 3F / 0W** | `2` aprovados c/ ressalvas (`DEV`), `1` reprovado (geometria pré-existente) | Todas as ocorrências `NORMAL_MAP_INVALID`, `MR_ROUGHNESS_ZERO` e `MATERIAL_ROUGHNESS` zeradas |
| **Total Contando Cópias Públicas (`6` GLBs no baseline)** | `DEVELOPMENT` | `6 REPROVADO` | **18 → 0 em staging** | **24F / 18W** | Cópias em `public/models/` preservadas intactas até aprovação para promoção | Promoção segura documentada em `07-PROCEDIMENTO-DE-PROMOCAO.md` |

*\*Nota: no modo `--strict`, qualquer `WARN` (como `P3:GEOMETRY_UNCOMPRESSED`) retorna código de saída `1`, mesmo sem `FAIL` técnico.*

## 2. Paridade geométrica e divergência pré-existente documentada (`geometry-parity.json`)

- **Geometria bruta (malhas, vértices, triângulos e nomes de nós)**: [`audit_staging_parity.py`](file:///D:/REA%20SITES/3d-toolchain/scripts/validation/audit_staging_parity.py) confirmou **`allGeometryParityOk = True`** nos 3 modelos:
  - `flange-demo`: `4` meshes, `47.954` vértices, `49.522` triângulos (`2.681.772 B` → `7.987.240 B`).
  - `valve-demo-blender-ref`: `9` meshes, `19.992` vértices, `21.566` triângulos (`956.856 B` → `3.314.052 B`).
  - `valve-demo`: `9` meshes, `64.489` vértices, `80.068` triângulos (`3.812.408 B` → `21.863.652 B`).
- **Transformações dos nós (`translation`/`rotation`/`scale`)**:
  - `flange-demo` e `valve-demo` apresentaram **`TRANSFORMS_EXACT_MATCH = True`** byte a byte.
  - Em `valve-demo-blender-ref` (staging), observou-se que os nós montados preservaram as translações originais de `valve_parts_builder.py` (ex.: `Valve_InletFlange t=[-0.088, 0, 0]`, `Valve_ActuatorWheel t=[0.042, 0.106, 0]`), enquanto no GLB antigo da biblioteca (`export_valve_demo.py` l.79) um bug pré-existente zerava `obj.location = Vector((0,0,0))` após os stills, colapsando o GLB exportado na origem. Esse modelo segue não promovível nesta missão devido às 3 falhas geométricas pré-existentes no atuador.

## 3. Arquivos gerados nesta validação

- [`resultados-antes.json`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/resultados-antes.json) · [`resultados-depois.json`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/resultados-depois.json)
- [`comparacao-p0-p1.csv`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/comparacao-p0-p1.csv) · [`hashes-antes-depois.json`](file:///D:/REA%20SITES/docs/missao-03-1b-2-pbr-fix/hashes-antes-depois.json)
- Relatórios por modelo em `D:\REA SITES\docs\missao-03-1b-2-pbr-fix\validacoes\`.
