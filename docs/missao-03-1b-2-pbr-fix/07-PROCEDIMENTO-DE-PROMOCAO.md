# 07 — Procedimento Seguro de Promoção Posterior (Staging → Biblioteca e Produção)

Por determinação da missão, os GLBs originais da biblioteca e de `premium-web-lab/public/models/` foram preservados intactos durante todo o processo. A promoção **não deve ser feita para `valve-demo-blender-ref.glb`** (reprovado por falhas geométricas P1 pré-existentes no atuador) e **só deve ocorrer para `flange-demo.glb` e `valve-demo.glb` após aprovação visual humana no comparador `http://127.0.0.1:3025` e decisão sobre compressão de textura (WebP/KTX2 no `valve-demo.glb` de `21,86 MB`)**.

## 1. Pré-requisitos de promoção

1. Inspeção humana aprovada em [`relatorio-visual.html`](http://127.0.0.1:3025/) e no comparador 3D [`http://127.0.0.1:3025/3d`](http://127.0.0.1:3025/3d).
2. Backups originais preservados em `D:\REA SITES\docs\missao-03-1b-2-pbr-fix\backups\`.

## 2. Comandos sugeridos (executar apenas após aprovação humana)

```powershell
# 1. Promover texturas corrigidas (Flange + Valve)
Copy-Item "D:\REA SITES\docs\missao-03-1b-2-pbr-fix\staging\flange-demo\textures\*.png" "D:\REA SITES\biblioteca-3d\texturas\flange-demo\" -Force
Copy-Item "D:\REA SITES\docs\missao-03-1b-2-pbr-fix\staging\valve-demo\textures\*.png" "D:\REA SITES\biblioteca-3d\texturas\valve-demo\" -Force

# 2. Promover GLBs aprovados em DEV (Flange também passa COMMERCIAL sem WARN P0/P1/P2)
Copy-Item "D:\REA SITES\docs\missao-03-1b-2-pbr-fix\staging\flange-demo\flange-demo.glb" "D:\REA SITES\biblioteca-3d\modelos\flange-demo\web\flange-demo.glb" -Force
Copy-Item "D:\REA SITES\docs\missao-03-1b-2-pbr-fix\staging\flange-demo\flange-demo.glb" "D:\REA SITES\premium-web-lab\public\models\flange-demo.glb" -Force

# Para valve-demo.glb (21,86 MB antes da Missão 03.1B.3 WebP/KTX2):
Copy-Item "D:\REA SITES\docs\missao-03-1b-2-pbr-fix\staging\valve-demo\valve-demo.glb" "D:\REA SITES\biblioteca-3d\modelos\valve-demo\web\valve-demo.glb" -Force
Copy-Item "D:\REA SITES\docs\missao-03-1b-2-pbr-fix\staging\valve-demo\valve-demo.glb" "D:\REA SITES\premium-web-lab\public\models\valve-demo.glb" -Force

# 3. Revalidar conjunto público e atualizar snapshot quando autorizado
node "D:\REA SITES\3d-toolchain\asset-validator\cli\index.mjs" validate --set comercial --profile DEVELOPMENT
```

## 3. Procedimento de Rollback imediato

Caso seja necessário restaurar instantaneamente o estado anterior à promoção:

```powershell
Copy-Item "D:\REA SITES\docs\missao-03-1b-2-pbr-fix\backups\library-glb\flange-demo.glb" "D:\REA SITES\biblioteca-3d\modelos\flange-demo\web\flange-demo.glb" -Force
Copy-Item "D:\REA SITES\docs\missao-03-1b-2-pbr-fix\backups\library-glb\valve-demo.glb" "D:\REA SITES\biblioteca-3d\modelos\valve-demo\web\valve-demo.glb" -Force
Copy-Item "D:\REA SITES\docs\missao-03-1b-2-pbr-fix\backups\public-glb\*.glb" "D:\REA SITES\premium-web-lab\public\models\" -Force
```
