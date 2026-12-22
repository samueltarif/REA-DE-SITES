# 04 — Materiais Metálicos, Iluminação e Compatibilidade glTF

## 1. Estudo de Materiais (`pbr_metals.py` + `biblioteca-3d/materiais/metais/`)

Foram produzidos dois acabamentos metálicos físicos distintos com mapas `1024×1024` determinísticos gerados via `numpy` (`inox_usinado_roughness.png`, `inox_usinado_normal.png`, `inox_escovado_roughness.png`, `inox_escovado_normal.png`), aplicados com `Smart UV Project` (escala de mapeamento `12×`) sobre o flange:

| Material | Alvo no Flange | Base Color (Linear Blender) | Metalness | Faixa de Roughness | Anisotropia (Blender) | Normal Strength |
|---|---|---|---:|---|---|---:|
| `Mat_Inox_Usinado` (`inox-usinado.json`) | `Flange_RaisedFace`, `Flange_MachinedRing` | `(0.72, 0.74, 0.78)` | `1.0` | `0.14 – 0.30` (sulcos concêntricos de torneamento) | `0.30` | `0.20` |
| `Mat_Inox_Escovado` (`inox-escovado.json`) | `Flange_MainPlate`, `Flange_CollarHub` | `(0.62, 0.65, 0.69)` | `1.0` | `0.20 – 0.42` (riscos lineares direcionais) | `0.55` | `0.26` |

### Prevenção de Aparência Plástica ou Facetada

1. **Remoção de normais planas importadas**: o OBJ exportado pelo FreeCAD trazia normais de face que forçavam sombreamento facetado no Blender 5.3.1. A limpeza via `customdata_custom_splitnormals_clear()`, remoção de atributos `sharp_edge`/`sharp_face`, `shade_smooth()` e `EDGE_SPLIT` a `38°` preservou a suavidade contínua em cilindros e furos mantendo nítida a quebra de `45°` dos chanfros.
2. **Microvariação real**: os mapas de rugosidade modulam a resposta especular sem depender de albedo escuro artificial, evitando o aspecto uniforme típico de metais sem textura.

## 2. Exportação Nativa glTF 2.0 vs Motor Web Three.js

| Propriedade / Recurso | Blender (Cycles / EEVEE) | Exportado Direto no `.glb` (glTF 2.0 Core) | Reproduzido / Complementado no Three.js |
|---|---|---|---|
| `Base Color`, `Metallic` | Principled BSDF | Sim (`pbrMetallicRoughness.baseColorFactor`, `metallicFactor`) | Lido nativamente pelo `MeshStandardMaterial` do `GLTFLoader` |
| Mapa de rugosidade | `ShaderNodeTexImage` -> `Roughness` | Sim (`metallicRoughnessTexture`, PNG embutido) | Aplicado diretamente por pixel no PBR web |
| Mapa de normais tangenciais | `ShaderNodeNormalMap` -> `Normal` | Sim (`normalTexture` + tangentes exportadas com `export_tangents=True`) | Aplicado nativamente no shader PBR web |
| Anisotropia direcional (`Anisotropic`) | Nativa no Principled BSDF | Parcial (não garantida no core glTF sem extensão dedicada; `export_scene.gltf` usa core PBR por padrão) | Reproduzida nativamente nos presets do `MaterialFactory` (`MeshPhysicalMaterial.anisotropy`) em `/lab/cad-showcase` |
| Iluminação de estúdio & reflexos IBL | `World` procedural + `ShaderNodeLightPath` + 3 `AREA` lights + `AgX` | Não (cena de estúdio isolada via `use_selection=True`) | Reproduzida pelo `LightingRig` (`PMREMGenerator` procedural nos 3 estúdios + `NeutralToneMapping`) |
| Tone Mapping & Pós-processamento | `AgX - Medium High Contrast`, exposição `0.15` | Não faz parte do arquivo `.glb` | Aplicado pelo `PostPipeline` (`RenderPass` + `UnrealBloomPass` opcional + `OutputPass` sRGB) |

## 3. Estúdio Cinematográfico Blender (`studio_render.py`)

Configuração registrada em `biblioteca-3d/iluminacao/estudios/estudio-flange-cinematografico.json`:
- Motor: `BLENDER_EEVEE` (`1280×720`), vista `AgX`, exposição `0.15`.
- Mundo procedural com separação via `ShaderNodeLightPath (Is Camera Ray)`: fundo escuro limpo para a câmera enquanto raios reflexivos enxergam faixas luminosas suaves (`Ramp` com interpolação `EASE` entre `0.09` e `1.65`) para iluminar superfícies horizontais e chanfros metálicos.
- Três luzes `AREA` (`Key_Softbox` `6.5 W`, `Rim_Cool` `5.5 W` azulado para recorte nos chanfros e `Fill_Left` `2.8 W`) sobre plano fosco escuro em `Z = -0.0004 m`.
