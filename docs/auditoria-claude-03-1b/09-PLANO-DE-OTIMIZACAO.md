# 09 — Plano de otimização (Fase I)

Base: composição real dos GLBs (`analise-glb.json`) e teste exploratório (`dados/teste-compressao.json`).

## 1. Ferramentas: o que funciona de fato

| Técnica | Ferramenta disponível | Operacional? | Decodificação no cliente |
|---|---|---|---|
| WebP | gltf-transform 4.4.0 + sharp | **Sim** (testado) | Nativa do navegador |
| Meshopt | gltf-transform + meshoptimizer | **Sim** (testado) | `MeshoptDecoder` já no `glbImporter` |
| Quantização | gltf-transform `quantize` | Sim (incluso no meshopt) | Nativa via `KHR_mesh_quantization` |
| Draco | gltf-transform + draco3dgltf | Sim (encoder) | **Quebrado**: falta `/draco/` em `public/` |
| KTX2 / Basis (ETC1S, UASTC) | — | **Não**: `toktx`/`basisu` ausentes | `KTX2Loader` não configurado |
| Resize | gltf-transform `resize` | Sim | — |
| Bake Cycles | Blender 5.3.1 | Sim (headless) | — |
| ORM packing | Blender (bake) ou script sharp | Sim | — |
| gltfpack | — | Não | — |

## 2. Comparação para este projeto

| Técnica | Vantagem | Limitação aqui | Recomendação |
|---|---|---|---|
| WebP | −85 a −90 % nas texturas; zero infraestrutura | Não reduz VRAM; perdas em normal maps | Usar para cor/ORM; normal em WebP lossless ou q≥90 |
| KTX2 ETC1S | Menor VRAM (~1/6) | Qualidade baixa para normais; exige toktx | Cor de fundo/secundários |
| KTX2 UASTC | Qualidade alta, VRAM ~1/4 | Arquivo maior que WebP; exige toktx | Normal maps e heróis em mobile |
| Meshopt | Compacta geometria e quantiza; decode rápido | Exige decodificador (já existe) | **Padrão** para geometria |
| Draco | Maior compressão de geometria | Decode mais lento, WASM; decoder ausente | Não necessário; Meshopt basta |
| Bake Cycles | Resolve material procedural e paridade | UV de CAD precisa de unwrap | **Obrigatório** nos industriais |
| ORM packing | 3 canais em 1 imagem | Requer bake/compose | Padrão |
| Atlas | Menos draw calls | Perde resolução por peça; dificulta explosão por peça | Só para parafusos/peças pequenas |
| LOD | Menos tris de longe | Produto quase sempre em close | Baixa prioridade; útil no mobile |
| Instancing | Parafusos e porcas repetidos | Precisa de peças idênticas nomeadas | Útil no 4GDR e flanges |
| Lazy / progressivo | Primeiro quadro rápido | Complexidade | Carregar 512 px primeiro, trocar por 2K |
| Cache | Texturas CC0 compartilhadas entre produtos | Exige texturas externas (glTF + bin) | Avaliar em catálogo multi-produto |
| Descarte | Evita vazamento | Bugs F2/E1 | Corrigir antes de qualquer otimização |
| Resolução adaptativa | Estabilidade em GPU fraca | Controlador `Auto` com limiar errado | Corrigir F8 |

## 3. Viabilidade das metas

| Modelo | Meta | Medição | Veredito |
|---|---|---|---|
| Camera_01 | 35,62 → 5–8 MB | WebP 4,24 MB; +Meshopt 3,29 MB | **Viável**. 2K mantida. |
| Generant | 25,69 → 4–7 MB | WebP+Meshopt 2,21 MB | **Viável**; o ganho real virá do weld (geometria ×3). |
| Válvula exp3 | 69,48 → 6–10 MB | WebP+Meshopt 8,29 MB (2K/4K), 1,76 MB (1K) | **Viável**. Após bake para 2K ORM, estimativa 3–6 MB (HIPÓTESE). |

Ressalva: nenhuma saída otimizada foi inspecionada visualmente. A meta só conta como atingida com captura aprovada.

## 4. Sequência recomendada

1. Corrigir assets (bake, weld, normais) — otimizar lixo só deixa o lixo menor.
2. Texturas: cor/ORM WebP q85 2K (heróis) ou 1K (secundárias); normais WebP q95 ou PNG 8 bits.
3. Geometria: `weld` → `simplify` só se necessário → `meshopt` (quantize).
4. `prune` + `dedup`; validar com `gltf-validator` + checagem de textura uniforme.
5. Quando houver toktx: UASTC para normais, ETC1S para cor em mobile; adicionar `KTX2Loader` e copiar transcoders.
6. Orçamento por produto: ≤ 8 MB transferidos, ≤ 128 MiB de VRAM em desktop, ≤ 64 MiB em mobile.
