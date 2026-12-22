# Inspeção do Arquivo Mestre Blender e Conversão de Materiais — M-F3.3

**Arquivo mestre inspecionado (preservado intacto):** `D:\REA SITES\experimentos-3d\f3-1a-realismo\blend\f3_2_identidade_A_mestre.blend`  
**Diagnóstico bruto gerado:** `D:\REA SITES\experimentos-3d\f3-3-webgl\inspecao_mestre.json`

---

## 1. Inventário Técnico do Mestre (`115` objetos · `173.882` tris brutos · `216.342` tris avaliados)

| Componente | Objetos / Pai | Tris Avaliados | Modificadores | UVs | Status Exportação Web |
| :--- | :--- | ---: | :--- | :--- | :--- |
| `Frasco_Vidro` + `Frasco_Rosca` | `Pivot_Frasco_Vidro` | `22.176` + `1.520` | `SUBSURF`, `WEIGHTED_NORMAL` | Nenhuma (Dielétrico liso) | Exportação direta com redução controlada por variante |
| `Tampa_Frasco` + `Tampa_Rosca_Interna` | `Pivot_Tampa_Rosca` (`Z=1.044`) | `9.504` + `804` | `SUBSURF`, `WEIGHTED_NORMAL` | Nenhuma | Exportação direta PBR metálico cromo (`Roughness=0.032`) |
| `Rotulo_S_Tarif` | `Pivot_Rotulo` (`Z=0.545`) | `11.248` | `SOLIDIFY` | `UVMap` (`2725×540`) | Requer **baking PBR** para substituir nós procedurais (`ShaderNodeMix`/`MapRange`) |
| `Goma_000..075` (`76` instâncias) | `Grupo_Gomas_Internas` (`4` malhas compartilhadas) | `~118.000` (média `~1.552`/goma) | Nenhum | Nenhuma | Redução de malha (`~260–420` tris) + `MeshPhysicalMaterial` rubi no R3F |
| `Morango_Hero_*` (`3` un.) + `Sementes` + `Calice` | `Grupo_Frutas_Organicas` | `26.868` | `SOLIDIFY` nos cálices | Nenhuma | `ShaderNodeSeparateXYZ` perdido no glTF → gravar **Vertex Color (`Col`)** + decimação |
| `Framboesa_Hero_*` (`2` un.) + `Folha_Hero_*` (`2` un.) | `Grupo_Frutas_Organicas` | `7.360` + `3.856` | `SOLIDIFY` nas folhas | Nenhuma | Gravado `Col` + redução controlada |
| `Agua_Superficie_Ondas`, `Arco_*`, `Gotas_*` | `Grupo_Agua_3D` / `Pivot_Frasco_Vidro` | `25.960` | `SUBSURF` nos arcos | Nenhuma | Exportação direta com material físico transmissivo otimizado |
| Luzes, painéis negativos e `Ciclorama_Estudio` | Cena | `2.182` | — | — | **Removidos** na exportação GLB; recriados no estúdio WebGL R3F |

---

## 2. Matriz de Conversão e Prevenção de Erros Históricos (`ERR-0001` a `ERR-0011`)

| Material Blender (Cycles) | Risco na Exportação glTF | Estratégia WebGL Aplicada (`M-F3.3`) |
| :--- | :--- | :--- |
| `Rotulo_Lavanda_Metalico_A/B` | `ShaderNodeMix` e `MapRange` perdidos (`ERR-0007`); brilho metálico errado | Sintetizar/gravar texturas UV glTF diretas (`BaseColor` sRGB, `MetallicRoughness` Non-Color com `R=1, G=Rough, B=Metal`, `Normal` Non-Color derivado do `Metal032_NormalGL`) aplicando a combinação **Identidade A + Pílula de Categoria B** (`rotulo_AB_*`). |
| `Vidro_Frasco_Crystal` | `Coat` / `Noise` procedural ignorado; reflexo excessivo | `Principled BSDF` puro (`Transmission=1.0`, `IOR=1.48`, `Roughness=0.015`, `BaseColor=(0.985, 0.985, 0.996)`), preservado com `MeshPhysicalMaterial` no R3F (`thickness`, `attenuationColor`). |
| `Tampa_Cromo_Espelhado` | Metal escuro sem IBL ou luminância fora de faixa (`ERR-0011`) | `Metallic=1.0`, `Roughness=0.032`, `BaseColor=(0.76, 0.77, 0.80)` (evita clipping > 0.80 no perfil `aco_inox_polido`) + `<Environment>` HDRI CC0 no R3F. |
| `Goma_Mat1/2/3` | `Volume Absorption` e `Subsurface` não existem nativamente no glTF básico | Exportação limpa (`BaseColor=(0.86, 0.018, 0.045)`, `Roughness=0.10`, `Transmission=0.84`) + reconstrução em `MeshPhysicalMaterial` no R3F com `attenuationColor`, `attenuationDistance`, `thickness` e `clearcoat`. |
| `Morango_Pele/Polpa` | `TexCoord.Object` + `ColorRamp` não exportam para glTF | Conversão explícita do gradiente Z e núcleo fibroso para atributo de vértice **`Col`** (`COLOR_0`), preservando maturação e miolo sem inflar VRAM de textura. |
| Malhas com modificadores | `EdgeSplit` / tangentes quebradas (`ERR-0008..0010`) | `WeightedNormal` + `Subsurf` aplicados antes da decimação controlada (`Welded/Recalc Normals`) e otimização via `@gltf-transform`. |
