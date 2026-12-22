# 06 — Biblioteca de Materiais PBR Adquiridos

Todos os `16` pacotes de materiais PBR industriais abaixo foram baixados gratuitamente (`R$ 0,00`) via API v2 do **ambientCG** em resolução **2K-JPG** sob licença **CC0 1.0 Universal** (`COMERCIAL_WEB_APROVADO`), extraídos com verificação de extensão segura para `D:\REA SITES\biblioteca-3d\texturas\originais\` e validados por SHA-256 em `D:\REA SITES\biblioteca-3d\catalogos\catalogo-consolidado.json`.

## 1. Inventário completo dos 16 pacotes PBR CC0

| ID Catálogo | Material / Finalidade | Código Fonte | Tamanho ZIP (bytes) | SHA-256 (prefixo 12) | Pasta Extraída |
| :--- | :--- | :--- | ---: | :--- | :--- |
| `acg-metal049a` | Aço Inox Escovado | `Metal049A` | 7.188.932 | `7c9da1f87d9c` | `biblioteca-3d/texturas/originais/metal049a` |
| `acg-metal032` | Aço Usinado Escovado Fino | `Metal032` | 13.036.124 | `4b8884843c49` | `biblioteca-3d/texturas/originais/metal032` |
| `acg-metal009` | Aço com Microarranhões | `Metal009` | 16.660.145 | `6f79f53d5073` | `biblioteca-3d/texturas/originais/metal009` |
| `acg-metal038` | Aço Galvanizado Industrial | `Metal038` | 18.287.653 | `9c4cd701a53e` | `biblioteca-3d/texturas/originais/metal038` |
| `acg-metal007` | Liga Escovada Controlada | `Metal007` | 16.979.246 | `172d573a1c4c` | `biblioteca-3d/texturas/originais/metal007` |
| `acg-metal048a` | Latão / Bronze Polido Industrial | `Metal048A` | 6.440.847 | `9de59c0c6065` | `biblioteca-3d/texturas/originais/metal048a` |
| `acg-metal008` | Bronze / Latão Escovado Natural | `Metal008` | 17.742.343 | `2a1143753639` | `biblioteca-3d/texturas/originais/metal008` |
| `acg-metal047b` | Cobre Metálico Escovado | `Metal047B` | 20.746.878 | `f0a7f7df3f6c` | `biblioteca-3d/texturas/originais/metal047b` |
| `acg-metal055a` | Ferro Fundido Escuro | `Metal055A` | 13.993.341 | `f3d4d3e7b5fb` | `biblioteca-3d/texturas/originais/metal055a` |
| `acg-metal012` | Metal Usinado Circular / Estriado | `Metal012` | 12.867.425 | `68eba86af3ab` | `biblioteca-3d/texturas/originais/metal012` |
| `acg-paintedmetal004` | Pintura Eletrostática Industrial | `PaintedMetal004` | 25.745.782 | `2ebc9feab92e` | `biblioteca-3d/texturas/originais/paintedmetal004` |
| `acg-metal027` | Metal Pintado Industrial | `Metal027` | 24.858.268 | `17a17e2e8334` | `biblioteca-3d/texturas/originais/metal027` |
| `acg-rubber004` | Borracha Industrial Texturizada | `Rubber004` | 30.486.130 | `dc1566f645f6` | `biblioteca-3d/texturas/originais/rubber004` |
| `acg-rubber001` | Elastômero Técnico Fosco | `Rubber001` | 30.344.118 | `f98b7b58f5f2` | `biblioteca-3d/texturas/originais/rubber001` |
| `acg-plastic013a` | Polímero / PTFE Industrial | `Plastic013A` | 26.490.010 | `df2bd7a76a4f` | `biblioteca-3d/texturas/originais/plastic013a` |
| `acg-plastic010` | Plástico Técnico Liso | `Plastic010` | 12.649.692 | `81aebd803039` | `biblioteca-3d/texturas/originais/plastic010` |

*Nota*: Além dos materiais metálicos, poliméricos e elastoméricos acima, vidros óticos e industriais transparentes (`Transmission = 1.0`, `IOR = 1.48–1.52`, `Roughness` controlada por microvariação) são implementados via `MeshPhysicalMaterial` / `Principled BSDF` combinando `Roughness`/`Normal` de micro-imperfecções sem depender de mapas opacos.

## 2. Aplicação prática comprovada nos experimentos

O módulo reutilizável `D:\REA SITES\3d-toolchain\scripts\experiments\pbr_library_loader.py` carrega automaticamente mapas `Color`, `Roughness`, `Metalness`, `NormalGL` (padrão OpenGL para Blender e Three.js, evitando inversão de eixo Y do formato DirectX) e `AmbientOcclusion`, aplicando `MapRange` calibrado em `Roughness` e controle de `Mix Color` (`data_type='RGBA'`, selecionando sockets `RGBA` para evitar colisão de nome com sockets `FLOAT` do Blender 5.3).

- **Experimento 2 (`Generant 4GDR-500B`)**: `metal008` calibrado em latão forjado real revelou microarranhões e desgaste plausível em faces planas e chanfros fresados.
- **Experimento 3 (`valve-demo` upgrade)**: combinou `metal008` (bronze fundido), `metal049a` (inox escovado dos flanges), `metal032` (inox polido da esfera e haste), `metal048a` (latão usinado do castelo sextavado), `rubber001` (sedes de vedação EPDM) e `plastic013a` (grip da alavanca).
