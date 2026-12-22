# 07 — Próximas Etapas (Após Aprovação Estética Humana)

1. **Avaliação Visual Humana em GPU Real**:
   - Acessar `http://127.0.0.1:3000` (ou `http://localhost:3000`) no navegador desktop com GPU ativa, inspecionar `/`, `/lab/lighting`, `/lab/material` e `/lab/geometry` e registrar FPS e fluidez reais sem SwiftShader.
2. **Fornecimento de CAD / STEP Licenciado para o Produto Piloto**:
   - Obter o arquivo `.STEP`/`.IGES` oficial e desenho dimensional de catálogo (com permissão de uso) do manômetro piloto.
3. **Automação Headless FreeCAD 26.3.0 + Blender 5.3.1 (Próxima Fase)**:
   - Construir e validar os scripts de conversão `STEP -> FreeCAD (D:\REA SITES\FreeCAD 26.3\bin\freecadcmd.exe) -> Blender (D:\REA SITES\blender.exe) -> GLB (Meshopt)` respeitando escala em metros, pivô exato do ponteiro e peças separadas.
   - Copiar `node_modules/three/examples/jsm/libs/draco/` para `public/draco/` caso modelos externos utilizem Draco.
4. **Habilitação da PoC `/poc/pressure-gauge` e Laboratórios Restantes (Somente Após Aprovação Visual)**:
   - Após validação visual do GLB real no `Geometry Lab`, expandir incrementalmente para `Shader Lab`, `Assembly Lab`, `Motion Lab`, `Camera Lab` e `Performance Lab`, mantendo a arquitetura modular (`<= 200` linhas em lógica).
