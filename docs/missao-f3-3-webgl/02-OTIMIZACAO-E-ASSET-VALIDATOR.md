# M-F3.3 — Otimização e Validação Automática (`asset-validator`)

**Produto:** S. Tarif — Vitaminas em Gomas (Identidade A + contraste B)  
**Validador:** `D:\REA SITES\3d-toolchain\asset-validator\cli\index.mjs` (Khronos `gltf-validator` `2.0.0-dev.3.10`)  
**Manifesto:** `experimentos-3d/f3-3-webgl/s-tarif.manifest.json`  
**Regras alteradas no validador:** Nenhuma (0 alterações).

---

## 1. Comparativo das Três Variantes Exportadas

| Variante | Arquivo GLB | Tamanho (bytes / MB) | Meta | Triângulos | Vértices (Khronos) | Draw Calls (Khronos / est. mín.) | Texturas | Status `asset-validator` |
|---|---|---|---|---:|---:|---:|---|---|
| **Master Web** | `s-tarif-master-web.glb` | 3.182.640 B (**3,18 MB**) | Referência Web | 109.813 | 56.630 | 31 / 99 mín. | PNG (`2048×406` no rótulo) | `APROVADO_COM_RESSALVAS` (`exitCode 0`, P0:0, P1:0, P2:4, P3:5) |
| **Desktop** | `s-tarif-desktop.glb` | 1.503.468 B (**1,50 MB**) | <= 8 MB | 71.355 | 37.311 | 31 / 99 mín. | WebP (`2048×406`) | `APROVADO_COM_RESSALVAS` (`exitCode 0`, P0:0, P1:0, P2:5, P3:6) |
| **Mobile** | `s-tarif-mobile.glb` | 1.125.460 B (**1,13 MB**) | <= 4 MB | 54.377 | 28.796 | 31 / 66 mín. | WebP (`1024×203`) | `APROVADO_COM_RESSALVAS` (`exitCode 0`, P0:0, P1:0, P2:6, P3:6) |

*Nota de integridade:* Todos os 4 relatórios individuais em `docs/missao-f3-3-webgl/relatorios-validator/` (`master-web-dev`, `desktop-commercial`, `mobile-commercial`, `mobile-balanced`) encerraram com **0 erros Khronos (`erros: 0, avisos: 0`)** e **0 falhas P0/P1/P2/P3**.

---

## 2. Estratégia Aplicada vs. Armadilhas Evitadas

1. **Preservação obrigatória dos pivôs para animações:** `gltf-transform optimize` com padrão `flatten + join + meshopt` destrói a separação independente de `Pivot_Tampa_Rosca`, `Pivot_Rotulo`, `Grupo_Gomas_Internas`, `Grupo_Frutas_Organicas` e `Grupo_Agua_3D` e causou falha `P0 BUFFERS/EMPTY_GEOMETRY` quando testado com `EXT_meshopt_compression`.
2. **Solução adotada:** Decimação controlada por categoria no Blender (`Decimate` em malhas de alta densidade preservando rosca e pivôs, instancing por shared mesh nas gomas e amostragem estratificada por altura mantendo 46 gomas distribuídas no perfil Mobile) + `gltf-transform copy` + `gltf-transform webp` (e `resize` para `1024` no Mobile).
3. **Economia obtida sem perda de hierarquia:** Desktop ficou em **1,50 MB** (81% abaixo da meta de 8 MB) e Mobile em **1,13 MB** (72% abaixo da meta de 4 MB), mantendo todas as 20 definições de materiais e nós animados intactos.

---

## 3. Ressalvas Conhecidas (Warnings P2/P3 Reportados Honestamente)

- `NORMAL_MAP_LOSSY` (Desktop/Mobile): WebP aplica compressão com perdas no `rotulo_AB_normal`. Em fase comercial final (`F3.7`), pode-se avaliar PNG separado ou KTX2 UASTC com dimensões múltiplas de 4.
- `TEXTURE_NPOT` (`2048×406` / `1024×203`): proporção panorâmica 360° do rótulo não é potência de dois (`IMAGE_NPOT_DIMENSIONS` info no Khronos). Em `WebGL2`, NPOT é suportado nativamente; para compatibilidade máxima com mipmaps e `KTX2`, recomenda-se padding vertical para `2048×512` em etapa futura.
- `TEXTURE_UNIFORM_OVERSIZED`, `GEOMETRY_OPEN` (superfície/folhas abertas propositalmente no Mobile), `DEGENERATE_TRIANGLES` residuais pós-decimação em frutas/ondas e `GEOMETRY_UNCOMPRESSED` (mantido sem Meshopt para evitar quebra do validador e preservar hierarquia animável).
- `RUNTIME_METRICS NOT_VERIFIED` e `ANIMATIONS SKIPPED`: métricas de tempo real e testes dos pivôs são medidas no navegador em `/lab/vitaminas` (relatório `03-COMPARATIVO-BLENDER-VS-WEBGL-E-DESEMPENHO.md`).

---

## 4. Arquivos Gerados

- JSONs & HTMLs do validador:
  - `docs/missao-f3-3-webgl/relatorios-validator/master-web-dev.{json,html}`
  - `docs/missao-f3-3-webgl/relatorios-validator/desktop-commercial.{json,html}`
  - `docs/missao-f3-3-webgl/relatorios-validator/mobile-commercial.{json,html}`
  - `docs/missao-f3-3-webgl/relatorios-validator/mobile-balanced.{json,html}`
- Cópia servida pelo laboratório R3F: `premium-react-engine/public/models/s-tarif/s-tarif-{master-web,desktop,mobile}.glb`.
