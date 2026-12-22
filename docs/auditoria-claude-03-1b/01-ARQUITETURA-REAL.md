# 01 — Arquitetura real (Fase A)

Levantamento feito por leitura de arquivos e execução somente-leitura. Dados brutos em `inventario.json`.

## 1. Estrutura efetiva

| Área | Caminho | Estado real |
|---|---|---|
| Laboratório web | `premium-web-lab/` (Nuxt 4, Three.js **0.186.1** instalado; docs citam 0.186.0) | Único repositório git (branch `master`, limpo, 4 commits de checkpoint, último `78d4707`). |
| Engine 3D | `premium-web-lab/app/three/` (core, lighting, loaders, assembly, vfx) | Todos os arquivos de lógica ≤ 200 linhas. |
| Página comercial | `premium-web-lab/app/pages/experience/valvula-pro.vue` | Carrega `/models/valve-demo.glb` (l.106) — o GLB com texturas pretas (ver 08, achado P0). |
| Toolchain CAD/Blender | `3d-toolchain/scripts/{blender,freecad,experiments}` | Funcional; `3d-toolchain/README.md` desatualizado ("Reservado/Vazio"). |
| Configuração de peça | `configs/valve-demo.json` | Offsets de explosão duplicados em outros dois lugares. |
| Biblioteca | `biblioteca-3d/` (catálogos, texturas, validação, modelos) | Catálogo com 45 assets, todos `componentes=0`, `poligonos=0`. |
| Skill | `skills/3d-asset-research/` | Pesquisa/download; ver 11. |
| Comparador | `docs/missao-03-1a-asset-research/comparador-webgl/` | Ferramenta de evidência dentro da pasta de docs. |
| Legado | `legado/erp-qualitec/` | Não tocado. |

## 2. Ferramentas instaladas (verificado)

| Ferramenta | Situação |
|---|---|
| Blender 5.3.1 | `D:\REA SITES\blender.exe`, operando em `--background --factory-startup --disable-autoexec`. |
| FreeCAD 26.3 | `FreeCAD 26.3\bin\freecadcmd.exe`. |
| Node | v24.20.0 (há múltiplas instalações; `C:\nodejs` é a usada pelo CLI global). |
| glTF-Transform CLI 4.4.0 | Global, com `sharp`, `draco3dgltf`, `meshoptimizer`. **Operacional** para WebP/Meshopt/Draco/resize (testado). |
| gltf-pipeline 4.3.1 | Presente. |
| meshoptimizer 1.1.1 | Dependência de dev do lab. |
| toktx / KTX-Software / basisu | **Ausentes** → não há como gerar KTX2/Basis. A presença de `basis_transcoder` em `three/examples` é só o decodificador do lado do cliente. |
| gltfpack | Ausente. |
| gltf-validator | Usado via pacote npm (rodou nesta auditoria). |

## 3. Fluxo de dados real

```
STEP (fabricante/CAD)
  └─ FreeCAD (scripts/freecad/export_valve.py, MeshPart.meshFromShape)
       → OBJ por peça (só normais por faceta, vértices duplicados)
  └─ Blender (import_cad_meshes.py / exp2 / exp3)
       weld 1e-5 → [Decimate] → EdgeSplit 38–40° → smart_project UV
       materiais: pbr_metals.py (procedural numpy → PNG)  ← bug P0 de colorspace
                  pbr_library_loader.py (CC0 + Mix/MapRange/BOX) ← perdidos no glTF
       render Cycles (AgX MHC)  +  export glTF (sem compressão)
  └─ GLB → public/models (produção) ou comparador (evidência)
  └─ Three.js: glbImporter (Meshopt ok, Draco sem /draco/, sem KTX2)
       rendererSetup (Neutral) · lightingRig (PMREM procedural) · assembly · vfx
```

## 4. Pontos estruturais

1. **Não há fonte única da verdade** entre Blender e web: materiais, offsets de explosão, câmera e iluminação são definidos separadamente nos dois lados.
2. **Não há portão de qualidade de asset** entre exportação e uso: o GLB com texturas pretas chegou à produção.
3. **O comparador não compara estágios de otimização**: RAW/LIT/OPTIMIZED carregam o mesmo GLB e só mudam luz/tone mapping.
4. **Arquitetura Vue/Three bem desacoplada** (shallowRef, módulos pequenos, registro de recursos) — base boa; os problemas são pontuais (descarte de texturas, MSAA, controlador de qualidade).
5. **Limites de linha**: atendidos nos arquivos de lógica medidos; páginas `.vue` têm até 384 linhas no total (o bloco `<script>` isolado não foi medido).
