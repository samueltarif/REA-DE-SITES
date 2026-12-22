# 02 — Auditoria do pipeline CAD → FreeCAD → Blender (Fase B)

Evidências: `dados/blender-*.json` (dump somente-leitura dos `.blend`, mtimes conferidos inalterados), `dados/qualidade-geometrica.json`, leitura dos OBJ.

## 1. FreeCAD

| Item | Achado | Evidência |
|---|---|---|
| Tesselação | `MeshPart.meshFromShape` com deflexão linear 0,025 mm e angular 0,045 rad — extremamente fina para web. | `scripts/freecad/export_valve.py`, `configs/valve-demo.json`. CONFIRMADA |
| Normais | OBJ exportado só com normais por faceta: flange `v=4528`, `vn = f = 9056`. Não há normal suave por vértice. | Contagem direta nos OBJ. CONFIRMADA |
| Volume do 4GDR | OBJ com 174 067 vértices e 348 130 faces. | CONFIRMADA |
| Bounding box | Inspeção relata 89,769 × 139,751 × 89,769 mm, malha real 81,04 × 80,98 × 139,75 mm. `Shape.BoundBox` do OCCT é folgado. | CONFIRMADA. Usar `optimalBoundingBox()`. |

Recomendação: tesselar já com alvo web (deflexão linear ≈ 0,05–0,1 mm para peça de 14 cm, angular ≈ 0,2–0,3 rad), exportar com normais suaves por vértice (`MeshPart` + `Mesh.harmonizeNormals`/exportar glTF direto do FreeCAD 1.x+ que preserva normais de face B-Rep), uma malha por sólido nomeada.

## 2. Blender — importação e limpeza

| Script / função | Problema | Evidência |
|---|---|---|
| `import_cad_meshes.py` `_clean_mesh_normals_and_uv` (l.21–46) | weld 1e-5 + EdgeSplit 38°: os flanges ficam com 9104 vértices **todos** de borda e 44 ilhas; nenhum custom normal. | `dados/blender-valve-demo.json`. CONFIRMADA |
| `exp2_industrial_cad.py` `_prepare_cad_mesh` (l.48–89) | Decimate antes do weld; EdgeSplit 40°. Shell_01: 79 778 tris, 119 963 vértices, 118 152 arestas de borda, 21 163 ilhas, 108 395 arestas sharp. | `dados/blender-exp2-generant-4gdr500b.json`. CONFIRMADA |
| `exp2` | 6 shells de 5,8 mm exportados; 17 triângulos degenerados; tangentes nulas. | `qualidade-geometrica.json`, validador. CONFIRMADA |
| GLB do fabricante 4GDR-500B | 1060 primitivas, 22 015 arestas não-manifold, sem UV, JSON = 41 % do arquivo. | `analise-glb.json`. CONFIRMADA (limitação de modelo externo) |
| `valve-demo-blender-ref` | ActuatorWheel com 240 degenerados e 143 arestas não-manifold. | CONFIRMADA |
| UV | `smart_project` automático — aceitável para texturas tileáveis, ruim para bake (ilhas pequenas e costuras em superfícies curvas → também afeta a direção da anisotropia). | PROVÁVEL |

## 3. Blender — materiais e render

* `pbr_metals._save_array_png` (l.13–18): ordem pixels→colorspace gera PNG preta. **P0.**
* `pbr_library_loader.build_cc0_pbr_material`: Mix, MapRange e BOX não exportáveis (ver 04).
* Render: AgX "Medium High Contrast", exposição −0,10/−0,12 EV, HDRI + luzes de área (`studio_lighting_pro.py`). Chão com material próprio (`process_valve._make_floor_mat`).
* Câmera explodida fixa em `exp3_valve_upgrade.py` l.132 → corte no render final.

## 4. Ordem correta recomendada (para a Missão 03.1B)

1. FreeCAD: tesselar com alvo web, um objeto por sólido, nomes estáveis, `optimalBoundingBox`.
2. Blender: escala → **weld** (1e-6 m) → remover degenerados e shells < 1 mm → normais (Smooth by Angle 30° + Weighted Normal, *sem* EdgeSplit) → decimação só se necessário (planar primeiro) → UV de bake (Smart UV com margem + pack) .
3. Materiais: grafo livre no Blender, mas **bake** obrigatório de Base Color, ORM e Normal para qualquer nó não suportado pelo exportador.
4. Exportar glTF com tangentes só quando houver normal map; gerar relatório (validador + métricas) e falhar o build se houver erro.
