# 05 — Pipeline Externo de Modelagem (STEP/IGES → FreeCAD → Blender → GLB → Three.js)

| Metadado | Valor |
|---|---|
| **Data** | 2026-12-15 |
| **Verificação Local (Atualizada Missão 03)** | `D:\REA SITES\blender.exe`: **Blender 5.3.1** · `D:\REA SITES\FreeCAD 26.3\bin\freecadcmd.exe`: **FreeCAD 26.3.0 (Rev 20261203)** · `python`: **Instalado** (`C:\Python314\python.exe`) |
| **Documentação Oficial (Context7)** | `/mrdoob/three.js` (`GLTFLoader`, `KTX2Loader`, `MeshoptDecoder`, `DRACOLoader`) |

---

## 1. Diagnóstico do Ambiente Local

Antes de projetar qualquer automação de conversão CAD, o ambiente Windows local foi auditado novamente na Missão 03 por caminhos explícitos do workspace (sem depender do `PATH` e sem mover ou reinstalar os programas):
- **`FreeCAD 26.3.0`**: Confirmado em `D:\REA SITES\FreeCAD 26.3\bin\freecad.exe`, `D:\REA SITES\FreeCAD 26.3\bin\freecadcmd.exe` (`FreeCAD 26.3.0 Revision: 20261203`) e Python embutido `3.13.18` (`D:\REA SITES\FreeCAD 26.3\bin\python.exe`). Em execução automatizada no Windows, deve-se chamar o caminho explícito com ambiente compatível (fora de restrições de `GetFinalPathNameByHandle` do sandbox).
- **`Blender 5.3.1`**: Confirmado em `D:\REA SITES\blender.exe` (`build date: 2026-12-08`, commit `6dba84d904e6`).
- **`Python`**: `C:\Python314\python.exe` presente no host (útil para scripts auxiliares de orquestração, enquanto scripts internos de FreeCAD e Blender usam seus interpretadores embutidos).

**Implicação**: A estação local já possui os dois binários necessários para converter `.STEP`/`.IGES` -> `.GLB`; a única pendência para conversão de peças comerciais reais é a obtenção/fornecimento de arquivos CAD oficiais licenciados.

---

## 2. Especificação Completa do Fluxo CAD-to-Web

```text
[CAD Original: STEP / IGES]
        │
        ▼ (Etapa 1: FreeCAD Headless Python)
  Tessellation controlada (deflexão linear/angular),
  preservação de nomes de sólidos e escala métrica
        │
        ▼ (OBJ / glTF intermediário ou STEP direto se addon)
[Etapa 2: Blender CLI Python]
  Limpeza de malha, chanfros (bevels), Weighted Normals,
  separação por peça/material, ajuste de pivôs mecânicos,
  UV unwrapping, Bake AO/Normal, LODs (LOD0 / LOD1)
        │
        ▼ (Export GLB 2.0)
[Etapa 3: Otimização & Compressão]
  Meshopt (gltfpack -cc -tc) ou Draco + BasisU KTX2
        │
        ▼
[Etapa 4: Three.js Runtime]
  GLTFLoader + MeshoptDecoder/DRACOLoader + KTX2Loader
  + validação nos Laboratórios (Geometry / Material / Assembly)
```

---

## 3. Regras Técnicas Obrigatórias em Cada Etapa

### 3.1. Preservação de Escala e Sistema de Coordenadas
- **Unidade canônica**: **1 unidade Three.js = 1 metro** (padrão físico do PBR, `PMREM`, sombras e `transmission thickness`). Exemplo: um manômetro de `100 mm` de diâmetro deve ter `0.100` unidades de largura no `.glb`, nunca `100` unidades cruas (que quebram `near`/`far`, `shadowBias` e profundidade de câmera!).
- **Eixos**: Converter Z-up (CAD/Blender) para Y-up (glTF/Three.js — aplicado automaticamente pelo exportador glTF do Blender com `Apply Transforms` e escalas `1, 1, 1`).

### 3.2. Separação de Componentes, Hierarquia e Pivôs Mecânicos
- Cada peça móvel ou com material distinto deve ser um nó nomeado com prefixo semântico (ex.: `case_stainless`, `bezel_ring`, `glass_visor`, `dial_plate`, `needle_pointer`, `hex_stem_brass`).
- **Pivô no ponto cinemático real**: Antes de exportar do Blender, o `Origin` de `needle_pointer` deve estar exatamente no centro do eixo do ponteiro (e não no centro geométrico da agulha); volantes de válvulas devem ter a origem no eixo da haste. Isso elimina transformações compensatórias frágeis em runtime.

### 3.3. Normais, Retopologia, Chanfros e UV
- **Retopologia / Decimação**: Arquivos STEP exportados por CAD costumam gerar `200k–1M` triângulos desnecessários em furos minúsculos. No Blender, aplicar *Weld/Merge by Distance*, remover faces internas invisíveis e manter orçamento de **`30k–120k` triângulos** para o objeto hero completo (LOD0).
- **Chanfros (`Bevels`) e *Weighted Normals***: Arestas vivas de 90° em CAD não refletem luz nas bordas. Adicionar chanfro mínimo (`0.3 mm – 0.8 mm`) nas arestas externas visíveis e aplicar modificador **Weighted Normal** (*Keep Sharp*) para superfícies planas perfeitas sem *shading artifacts*.
- **UV Unwrapping**: Toda peça metálica que receberá `roughnessMap`, `anisotropy` ou `aoMap` precisa de UVs limpas e orientadas (peças torneadas em UV cilíndrica para que o escovado siga o giro da peça!).

### 3.4. Materiais PBR e Compressão (`Context7 /mrdoob/three.js`)
- Conforme exemplo oficial `webgl_loader_gltf_compressed.html` consultado no Context7:
  - **Geometria**: Compressão `EXT_meshopt_compression` (via `gltfpack -cc -tc` + `MeshoptDecoder`) ou `KHR_draco_mesh_compression` (`DRACOLoader` WASM). **`Meshopt` é preferido** quando há necessidade de decodificação ultrarrápida em GPU/CPU sem peso inicial do decoder Draco (~400 KB), mantendo excelente taxa de compressão.
  - **Texturas**: `KHR_texture_basisu` (`.ktx2` via `KTX2Loader.detectSupport(renderer)`), usando UASTC para mapas de normal/anisotropia/roughness (sem artefatos de bloco) e ETC1S para albedos suaves. Texturas de mostradores técnicos nítidos (com micro-textos) permanecem como `CanvasTexture` ou PNG/WebP nítido sem perda cromática.

### 3.5. Licenciamento e Validação Dimensional
- **Licenciamento de CAD**: Nunca utilizar modelos CAD de portais de terceiros (GrabCAD, bibliotecas proprietárias de fabricantes concorrentes) sem licença comercial explícita. Para produtos reais do cliente, usar **STEP oficial fornecido pelo próprio cliente/engenharia** ou modelagem própria sob medida a partir de ficha técnica e fotos medidas.
- **Validação Dimensional**: Após exportação `.glb`, o `Geometry Lab` calcula o `Box3` em milímetros e compara `largura × altura × profundidade` com as cotas oficiais do datasheet com tolerância `<= 0,5%`.

---

## 4. Automação Futura via Scripts Python (FreeCAD + Blender)

Com os executáveis explícitos validados no workspace (`"D:\REA SITES\FreeCAD 26.3\bin\freecadcmd.exe"` e `"D:\REA SITES\blender.exe"`):
1. **`cad_to_mesh.py` (executado via `freecadcmd`)**: Lê `.step`/`.iges`, aplica `MeshPart.meshFromShape` com deflexão linear (`0.05 mm`) e angular (`10°`), preserva hierarquia de sub-shapes e exporta `.gltf` ou `.obj` em escala métrica (`0.001`).
2. **`blender_optimize_glb.py` (executado via `blender --background --python`)**: Limpa vértices duplicados, aplica *Weighted Normals*, valida escala e pivôs de um arquivo manifesto JSON, gera AO map opcional em UV2, exporta `model-lod0.glb` e `model-lod1.glb` e imprime relatório JSON de contagem de vértices/triângulos/materiais para consumo automático da suíte de testes.
