# 03 — Modelagem Procedural, Assets e Pipeline Externo

## 1. Separação Arquitetural (Híbrida)

A implementação separa estritamente:
- **Componentes procedurais matemáticos de calibração** (construídos em código para validar iluminação, materiais PBR, escala em milímetros e ferramentas de inspeção);
- **Ativos industriais comerciais externos**, que devem entrar via importador `.glb`/`.gltf` ([`glbImporter.ts`](file:///d:/REA%20SITES/premium-web-lab/app/three/loaders/glbImporter.ts)) após conversão em CAD/Blender quando o STEP oficial licenciado existir.

---

## 2. Corpos Não Comerciais Criados para Validação

### 2.1. `PrecisionSpecimen_M01` ([`precisionSpecimen.ts`](file:///d:/REA%20SITES/premium-web-lab/app/three/geometry/precisionSpecimen.ts))
- Utilizado no `/lab/material` nos modos **Multi-Superfície M-01** (`swatch`) e **Conjunto Mecânico** (`assembly`).
- Combina domo esférico superior, platô plano, chanfros torneados a 45°, canal cilíndrico rebaixado e placa plana lateral separada com folga real de ~7 mm (`x=0.072 m, z=0.022 m, r=0.018 m`).
- Normais na costura radial da `LatheGeometry` são soldadas via [`weldLatheSeamNormals`](file:///d:/REA%20SITES/premium-web-lab/app/three/geometry/latheNormals.ts) preservando coordenadas UV contínuas `0..1`.

### 2.2. `InstrumentCalibrationBody_G01` ([`instrumentTestBody.ts`](file:///d:/REA%20SITES/premium-web-lab/app/three/geometry/instrumentTestBody.ts) + [`dialCanvasTexture.ts`](file:///d:/REA%20SITES/premium-web-lab/app/three/geometry/dialCanvasTexture.ts))
- Corpo paramétrico em escala física (`1 unidade = 1 metro`), medindo `103,4 mm × 146,7 mm × 54,2 mm` no `Box3` do `/lab/geometry`.
- Composto por 13 malhas nomeadas: carcaça torneada em aço escovado (`weldLatheSeamNormals`), bisel polido, mostrador em papel técnico fosco `#e4e2da` (`1024×1024`) com dois parafusos fenda e legenda explícita `CORPO G-01 • NÃO COMERCIAL`, pivô de ponteiro com movimento ilustrativo (`0–10 bar`), lente Fresnel óptica sem distorção, vedação superior em elastômero e conexão inferior em latão com colar chanfrado, sextavado e anéis de rosca torneada.
- **Não simula nem substitui** mecanismos internos comerciais (ex.: tubo de Bourdon, engrenagens de movimento) nem usa logotipos de fabricantes.

---

## 3. Ferramentas CAD e Importação GLB

- **Importador Local Web ([`glbImporter.ts`](file:///d:/REA%20SITES/premium-web-lab/app/three/loaders/glbImporter.ts))**: Suporta `.glb`/`.gltf` locais com `MeshoptDecoder` e `DRACOLoader` configurado para caminho local `/draco/`, alinhando a base em `Y = 0` sem distorcer as dimensões originais e extraindo a árvore hierárquica via [`inspectionModes.ts`](file:///d:/REA%20SITES/premium-web-lab/app/three/geometry/inspectionModes.ts).
- **Ferramentas Locais Validadas no Workspace**:
  - **Blender 5.3.1** em [`D:\REA SITES\blender.exe`](file:///d:/REA%20SITES/blender.exe) (`build date: 2026-12-08`).
  - **FreeCAD 26.3.0** (`Revision: 20261203`, Python `3.13.18`) em `D:\REA SITES\FreeCAD 26.3\bin\freecadcmd.exe`.
- O fluxo externo `STEP/IGES -> FreeCAD -> Blender -> GLB otimizado` já conta com os executáveis locais confirmados, aguardando apenas o fornecimento de arquivo CAD oficial licenciado.
