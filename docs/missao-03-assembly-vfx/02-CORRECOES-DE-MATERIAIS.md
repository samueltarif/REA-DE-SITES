# 02 — Correções de Materiais e Iluminação (Fase A)

## 1. Normalização da `roughnessMap` Procedural (`Three.js`)
No modelo PBR padrão do `MeshStandardMaterial` e `MeshPhysicalMaterial`, o fator final de rugosidade é o produto `roughness * roughnessMap.g`. Quando o canal verde oscilava ao redor de `0,50` (`128/255`), um preset configurado com `roughness = 0,32` passava a renderizar efetivamente próximo de `0,16` (efeito cromado/espelho artificial).

Em `premium-web-lab/app/three/materials/proceduralMaps.ts`:
- **`bumpMap`** mantém centro neutro em `128/255` (`0,5`) para micro-relevo positivo e negativo.
- **`roughnessMap`** foi normalizada para a faixa **`216..255` (`0,85..1,00`)** — validada automaticamente pelo teste unitário `tests/unit/materialCalibration.test.ts` (média `>= 0,80` e `<= 1,00` nos modos `brushed`, `lathe`, `cast` e `rubber`).

---

## 2. Presets Calibrados (`materialPresets.ts` e `materialFactory.ts`)

| Preset | Metalness | Roughness | Anisotropy | Parâmetros Adicionais |
| :--- | :---: | :---: | :---: | :--- |
| `polished-stainless` (Aço Inox Polido) | `1,00` | `0,16` | `0,12` | `#d5dbe2`, `envMapIntensity: 0,92`, `useNeutralEnv: true` |
| `brushed-stainless` (Aço Inox Escovado) | `1,00` | `0,32` | `0,72` | Micro-ranhuras lineares (`mapKind: 'brushed'`) |
| `machined-brass` (Latão Usinado) | `1,00` | `0,30` | `0,42` | `#d4ae66`, ranhuras concêntricas (`lathe`) |
| `rubber` (Borracha Técnica EPDM) | `0,00` | `0,88` | `0,00` | `#1a1d23`, `envMapIntensity: 0,42`, granulação fosca |
| `clear-glass` (Vidro Transparente) | `0,00` | `0,03` | `0,00` | `#ffffff`, `transmission: 0,92`, `ior: 1,52`, `clearcoat: 1,00`, `envMapIntensity: 0,65` |

---

## 3. Estúdios PMREM e Paridade com Blender
1. **Three.js (`pmremBuilder.ts` e `studioPresets.ts`)**: redução de picos especulares nas softboxes procedurais para evitar saturação branca em chanfros e suavização da opacidade da sombra no piso (`0,26` escuro / `0,16` claro).
2. **Blender (`valve_materials.py`)**: geração procedural `1024×1024` empacotada no GLB com `Roughness` e `NormalMap` (`Non-Color`) para os 7 materiais da válvula (`Mat_Inox_Usinado`, `Mat_Inox_Escovado`, `Mat_Inox_Polido`, `Mat_Valve_CastBronze`, `Mat_Valve_MachinedBrass`, `Mat_Valve_Elastomer`, `Mat_Valve_GripRubber`), ajustando `Specular IOR Level = 0,24` nos elastômeros (`metallic < 0,2`) para eliminar aparência plástica.
3. **Inspeção Técnica de Telemetria**: antes e depois em Wireframe sobre o corpo G-01 registraram `24 draws / 48 tris` (`antes-metrics.json`) vs `20 draws / 48 tris / 138.384 linhas` (`depois-metrics.json`), comprovando contagem real das arestas em `TelemetrySnapshot.lines`.
