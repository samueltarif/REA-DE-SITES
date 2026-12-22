# 08 — Revisão Crítica das Conclusões da Missão 01

| Metadado | Valor |
|---|---|
| **Data** | 2026-12-15 |
| **Base Revisada** | Documentos `00` a `11` da Missão 01 (`D:\REA SITES\docs\auditoria-3d\`) |
| **Objetivo** | Corrigir simplificações metodológicas, separar rigorosamente fatos de inferências e atualizar medições com os novos dados multi-estado sem spy WebGL2 |

---

## 1. Correções Metodológicas Obrigatórias (Seção 12)

| Ponto Revisado | Risco / Imprecisão na Missão 01 | Correção Rigorosa na Missão 02 |
|---|---|---|
| **1. Ausência de GLB na rede** | Poderia sugerir isoladamente que *nenhum* recurso externo existe ou que toda geometria será sempre procedural. | **Corrigido**: A ausência de `.glb`/`.gltf` na rede confirma apenas que as demos não baixam arquivos glTF em runtime; a afirmação de construção em código baseia-se na soma de **inspeção de rede + inspeção do scene graph vivo (`eng.M`, `geoTypes`) + declarações explícitas de proveniência**. |
| **2. Classes Three.js no bundle** | Buscar `"MeshPhysicalMaterial"` ou `"Fn("` no bundle completo captura classes internas do próprio Three.js minificado (como ocorreu com `Fn(` em `Calibre`, que não era TSL!). | **Corrigido**: Na Missão 02, `Copper & Main` foi auditado **diretamente na instância viva `window.__cm.engine`**, provando **0 usos reais de `MeshPhysicalMaterial`** na cena apesar da classe existir no chunk `engine`, e separando a fatia da aplicação nos demais bundles. |
| **3. FPS pontual em 1 estado** | Na Missão 01, cada demo foi medida apenas no topo da página (`scroll = 0`) por 1.500 ms. `Nadir` marcou `36,6 FPS` e `Sola` `29,6 FPS`, passando impressão incompleta de toda a página. | **Corrigido**: A medição multi-estado sem spy revelou que `Nadir` vai de `46,2 FPS` (hero LiDAR) a **`59,9 FPS`** (teardown e rodapé), `Stamen` roda a **`59,9 FPS`** em 4 dos 5 capítulos (`46,2 FPS` no dia 2), `Shoyu` varia de `42,1` a `60,0 FPS`, e `Sola` cai para **`21,6 FPS`** no bowl builder. |
| **4. Impacto do spy WebGL2** | O wrapper em `WebGL2RenderingContext.prototype` reduziu o FPS observado durante a captura (ex.: `Calibre`: `46,7 FPS` pré-spy vs `40,2 FPS` com spy; `Nadir`: `46,2 FPS` sem spy vs `36,6 FPS` com spy). | **Corrigido**: Todas as novas medições de FPS na Missão 02 (`telemetria-runtime.json`) foram coletadas **sem spy ativo**, isolando a contagem de draw calls da medição de frame time. |
| **5. Heap JS ≠ Memória GPU (VRAM)** | `performance.memory.usedJSHeapSize` mede apenas objetos JavaScript na V8 heap, não texturas `HalfFloatType`, buffers de vértices, shadow maps `2048×2048` ou FBOs MSAA na VRAM. | **Corrigido**: Explicitado em toda documentação que `JS Heap` não representa VRAM; `Calibre` usa `120–146 MB` de JS heap por construir estruturas matemáticas em memória JS, enquanto `Copper & Main` usa `54 MB` JS heap com `59` geometrias e `18` texturas em GPU (cujo peso exato em VRAM é `Não determinado` pelo browser). |
| **6. Draw calls e triângulos não são tudo** | Análise focada apenas em draw calls/triângulos subestima **fillrate, overdraw, MSAA `4x` + bloom de 5 níveis e complexidade de fragment shader**. | **Corrigido**: `Sola` tem menos triângulos (`1,01M`) que `Stamen` (`1,35M`), porém roda a metade do FPS (`21,6–34,4` vs `46,2–59,9`) devido a múltiplos passes/FBOs, 31 shaders e cópia para múltiplos canvases. |
| **7. Screenshots ≠ Fidelidade dimensional** | Capturas bonitas não provam cotas reais em milímetros. | **Corrigido**: Validação dimensional futura exigirá cálculo de `Box3` em escala métrica + sobreposição ortogonal com desenho técnico oficial no `Geometry Lab`. |
| **8. Atribuição de uso de IA** | Atribuir uso de IA a terceiros sem fonte documental seria especulação. | **Corrigido**: Só citamos desenvolvimento assistido por IA onde a própria Lumette AI o declara explicitamente nas notas públicas de proveniência (`Sola`, `Nadir`, `Copper & Main`, `Stamen`, `Shoyu`). |
| **9. Classificação rigorosa de confiança** | Alguns itens de arquitetura estavam implícitos entre fato e recomendação. | **Corrigido**: Todos os achados da Missão 02 seguem taxonomia explícita: `Confirmado`, `Provável`, `Proposto` ou `Não determinado`. |

---

## 2. Tabela Revisada de Fatos vs Lacunas Pós-Missão 02

| Afirmação | Classificação Atual | Justificativa |
|---|---|---|
| `Copper & Main` usa 100% `MeshStandardMaterial` + `onBeforeCompile` + 2 PMREMs | **Confirmado** | Verificado diretamente em `window.__cm.engine.M` e `eng.envs` |
| `Nadir` usa rig `key`/`rim`/`under` + Web Worker de pontos + 23 subpeças | **Confirmado** | Verificado diretamente em `window.__world` |
| `Calibre` usa `ior: 1.77`, `anisotropy: 0.8–0.85`, `iridescence: 1`, `fov: 24°–26°` | **Confirmado** | Extraído de constantes no bundle da app + telemetria live |
| `Stamen` usa `customDepthMaterial` + `InstancedMesh` + `shadowMap.autoUpdate` manual | **Confirmado** | Observado no bundle da app e sombra sincronizada no screenshot |
| Conteúdo interno de `ADAPT.md` / `RESKIN.md` / `tools/` do ZIP Stamen | **Não determinado** | ZIP ausente em `D:\REA SITES\referencias\` |
| Consumo exato de VRAM (MB) em GPU por cena Lumette | **Não determinado** | APIs padrão do Chromium não expõem VRAM alocada pelo WebGL2 |
| Parâmetros recomendados para os 8 materiais industriais e 3 estúdios | **Proposto** | Especificação técnica derivada dos dados observados para validação no `Material Lab` |
