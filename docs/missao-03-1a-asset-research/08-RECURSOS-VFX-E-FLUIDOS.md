# 08 — Recursos de VFX, Líquidos, Gases, Gelo e Criogenia

## 1. Packs PBR de gelo, condensação e criogenia baixados (CC0 1.0)

Para subsidiar efeitos de válvulas criogênicas, geada superficial e condensação sem custo financeiro, foram adquiridos e extraídos `3` pacotes completos **2K-JPG** do **ambientCG** (CC0 1.0 Universal):

| ID Catálogo | Recurso VFX | Código | Tamanho (bytes) | SHA-256 (prefixo 12) | Localização (`biblioteca-3d/`) |
| :--- | :--- | :--- | ---: | :--- | :--- |
| `acg-ice003` | Gelo / Criogenia Superficial | `Ice003` | 15.559.387 | `7e46df581805` | `vfx/gelo/ice003` |
| `acg-ice002` | Geada / Condensação Congelada | `Ice002` | 19.813.045 | `a4b534fd7fbb` | `vfx/gelo/ice002` |
| `acg-snow014` | Camada Fria / Geada Granular | `Snow014` | 25.218.759 | `363ceceed328` | `vfx/vapor/snow014` |

Cada pacote contém mapas `Color`, `Displacement`, `NormalGL`/`NormalDX` e `Roughness` (10 a 11 arquivos extraídos por pacote) prontos para blends de acumulação de gelo/geada na superfície externa de válvulas criogênicas (`Generant CRV-500B`, `CRV-4`) usando máscara por altura ou fator de abertura criogênica em shader GLSL/principled.

## 2. Módulos oficiais Three.js 0.186.0 (MIT) já presentes localmente

Inspeção direta do diretório `D:\REA SITES\premium-web-lab\node_modules\three\examples\jsm\objects\` confirmou disponibilidade local (sem novas dependências NPM e sob licença **MIT**) dos seguintes módulos de base para o futuro motor VFX:

| Módulo Local (`examples/jsm/objects/`) | Capacidade Principal | Uso Recomendado |
| :--- | :--- | :--- |
| `Water.js` / `WaterMesh.js` | Superfície de água com mapa de normais animado e reflexão planar | Superfícies abertas e fluxo interno simplificado |
| `Water2.js` / `Water2Mesh.js` | Água com flowmap duplo (`flowMap`), refração e movimento direcional | Fluxo contínuo dentro de tubulações/corpos transparentes |
| `Refractor.js` / `Reflector.js` | Render targets de refração e reflexão planar em tempo real | Vidro de visores de manômetro, água sob vidro e planos reflexivos |
| `MarchingCubes.js` | Geração dinâmica de malhas orgânicas / metaballs | Gotas acumuladas, bolhas coesas e fluidos viscosos em tempo real |
| `GaussianSplat.js` | Suporte experimental de splats no ecossistema Three.js r186 | Estudo futuro (não necessário para a linha industrial atual) |

## 3. Estrutura reservada na biblioteca

A árvore `D:\REA SITES\biblioteca-3d\vfx\` foi criada e segregada em `agua/`, `gas/`, `vapor/`, `gelo/`, `particulas/`, `noise/` e `flowmaps/` (ver [14-ESTRUTURA-BIBLIOTECA-3D.md](file:///D:/REA%20SITES/docs/missao-03-1a-asset-research/14-ESTRUTURA-BIBLIOTECA-3D.md)), mantendo os assets CC0 baixados isolados dos shaders autorais já validados na Missão 03.
