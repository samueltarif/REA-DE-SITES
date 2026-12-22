# 14 — Estrutura da Biblioteca 3D Reutilizável

A árvore `D:\REA SITES\biblioteca-3d\` foi expandida e organizada para separar rigorosamente ativos brutos baixados, texturas otimizadas para web, iluminação, recursos VFX, relatórios de validação técnica, registros de licença e protótipos experimentais.

## 1. Mapa de diretórios e responsabilidades (`41` subdiretórios criados/ativos)

| Diretório (`D:\REA SITES\biblioteca-3d\`) | Responsabilidade Principal | Estado Atual |
| :--- | :--- | :--- |
| `modelos\fabricantes\` | Modelos CAD oficiais `.STEP`/`.GLB` baixados de fabricantes (`SOMENTE_ESTUDO`) | `6` subpastas Generant (`4GDR-500B`, `4GDR-1000B`, `CRV-500B`, `CRV-4`, `PMV-2F`, `CV-375`) |
| `modelos\artisticos\` | Modelos CC0 completos (`.blend`, `.gltf`, texturas 2K) | `4` modelos Poly Haven (`camera_01`, `brass_blowtorch`, `bench_vice_01`, `alarm_clock_01`) |
| `modelos\industriais\` | Reservado para ativos industriais multi-componentes autorizados p/ clientes | Criado e pronto para ingestão |
| `modelos\experimentais\` | Cópias isoladas de validação (`exp1-camera-01`, `exp2-generant-4gdr500b`, `exp3-valve-upgraded`, `cad-4gdr-500b`) | Populado com `.blend`, `.glb` e `.obj` experimentais |
| `modelos\aprovados\` | Reservado exclusivamente para ativos que passarem por aprovação visual e jurídica humana | Separado dos experimentais (nenhum experimental promovido automaticamente) |
| `modelos\{flange-demo,valve-demo,valve-demo-blender-ref}\` | Ativos originais produzidos nas Missões 02.5 e 03 | **Preservados intactos** sem sobrescrita |
| `texturas\originais\` | Packs 2K-JPG extraídos sem modificação do ambientCG (CC0 1.0) | `16` subpastas (`metal049a`, `metal008`, `rubber001`, `plastic013a`, etc.) |
| `texturas\{otimizadas,microdetalhes}\` | Destino para mapas compactados (KTX2/WebP) e mapas de micro-usinagem | Estruturado e pronto para próximas etapas |
| `materiais\{metais,borrachas,vidros,plasticos,pinturas,procedurais}\` | Organização lógica por família de material e presets | Criado e alinhado ao `pbr_library_loader.py` |
| `iluminacao\{hdri,studios,presets}\` | `6` HDRIs 2K Poly Haven CC0 equiretangulares + presets de estúdio | `studio_small_09`, `studio_small_08`, `brown_photostudio_02`, `photo_studio_01`, `cayley_interior`, `studio_small_03` |
| `vfx\{agua,gas,vapor,gelo,particulas,noise,flowmaps}\` | `3` packs CC0 de gelo/geada/condensação (`ice003`, `ice002`, `snow014`) + reserva para shaders | Populado para criogenia e névoa |
| `catalogos\` | Índice mestre `catalogo-consolidado.json` e `catalogo-consolidado.csv` (`45` registros, SHA-256) | Ativo e sincronizado |
| `validacao\` | Relatórios JSON gerados pelo FreeCAD e pelo Blender seguro (`--disable-autoexec`) | Populado para CADs, artísticos e GLBs experimentais |
| `licencas\`, `previews\`, `quarentena\` | Governança jurídica, miniaturas e isolamento de arquivos suspeitos/não verificados | `quarentena` vazia após zero detecções bloqueantes nos ZIPs CC0 |

## 2. Política de governança

- **Separação entre `experimentais\` e `aprovados\`**: evita poluir bibliotecas de produção antes da revisão humana e da remoção de eventual marca registrada (ex.: inscrições de lente no `Camera_01`).
- **Imutabilidade dos originais**: qualquer ajuste de textura, empacotamento `.blend` ou conversão `.glb` atua somente em cópias dentro de `experimentais\`.
