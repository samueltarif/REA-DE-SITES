# Missão 03.1B.1 — Resumo executivo

**Data:** 2026-12-16 · **Ferramenta:** `D:\REA SITES\3d-toolchain\asset-validator` (rea-asset-validator 0.1.0)

## O que foi entregue

Um validador técnico permanente, modular e sem dependências novas para GLB/glTF 2.0, com CLI, perfis
configuráveis, manifestos de intenção por asset, relatórios JSON/CSV/HTML e 58 testes automatizados.
Nenhum asset, script de exportação, código do premium-web-lab ou catálogo foi alterado (prova por hash:
`hashes-antes-depois.json`, 359/359 arquivos protegidos preservados; git do premium-web-lab sem alterações,
HEAD `78d47071`).

## Resultado nos modelos reais (perfil DEVELOPMENT)

16 arquivos, 13 conteúdos únicos (3 cópias idênticas em `premium-web-lab/public/models`).

| Veredito (únicos) | Qtde | Assets |
|---|---|---|
| Reprovado | 5 | valve-demo, flange-demo, valve-demo-blender-ref, exp2-generant-4gdr500b, exp3-valve-upgraded |
| Aprovado com ressalvas | 7 | exp1-camera-01 e os 6 GLBs de fabricante Generant (4GDR-1000B, 4GDR-500B, CRV-4, CRV-500B, CV-375, PMV-2F) |
| Aprovado tecnicamente | 1 | mcp-validation-test.glb (cubo de teste) |

Falhas (únicos): **9 P0** (todas `NORMAL_MAP_INVALID`: mapas pretos) e **25 P1**.
No perfil **COMMERCIAL_WEB**, nenhum asset passa: 14 reprovados e 2 bloqueados por licença; todos os
derivados de Generant carregam `bloqueioComercial` (SOMENTE_ESTUDO).

## Os 9 itens de investigação

| # | Esperado | Resultado | Evidência |
|---|---|---|---|
| 1 | Mapas pretos em valve-demo | **Confirmado** — 6 normal maps 100% inválidos (P0) + 6 MR com roughness 0 | `NORMAL_MAP_INVALID`, `MR_ROUGHNESS_ZERO`, `MATERIAL_ROUGHNESS` |
| 2 | Mapas pretos em flange-demo | **Confirmado** — 2 normal maps (P0) + 2 MR | idem |
| 3 | Tangentes no Generant | **Confirmado, mas pequeno** — 1 tangente nula (Khronos `ACCESSOR_VECTOR3_NON_UNIT`, P1). Problema extenso de tangente está na valve-demo-blender-ref (113 nulas, 5,8%) | `TANGENTS_LENGTH`, `TANGENTS_INVALID` |
| 4 | Fragmentação do Generant | **Confirmado com divergência de natureza** — no GLB a malha é topologicamente contínua (1 ilha, 0 bordas abertas após solda); a fragmentação é de *shading*: 48,42% das posições com normais divididas em ângulo raso | `SHADING_FRAGMENTATION` (P1) |
| 5 | Otimização da câmera | **Confirmado** — 35,62 MB, texturas PNG = 96,65% do arquivo; meta 5–8 MB | `TEXTURE_COMPRESSION_OPPORTUNITY`, `BUDGET_TARGET` |
| 6 | Roughness da válvula | **Confirmado** — exp3: 5 materiais fora da faixa (ex.: InoxBrushed 0,034 vs 0,22–0,38; EPDM 0,59 vs 0,80–0,94) | `MATERIAL_ROUGHNESS` |
| 7 | Alavanca branca | **Confirmado com manifesto** — CC0_RedGrip exportado #eeeae9 vs esperado #8d3b3b (ΔE76 67,97) | `MATERIAL_COLOR` |
| 8 | Uniformes válidos passam | **Confirmado** — 26 mapas MR uniformes e 11 normal maps planos/válidos passaram; cores de valve-demo/flange batem com a intenção (ΔE < 3) | `MR_METALLIC_UNIFORM`, `NORMAL_MAP_VALID`, `MATERIAL_COLOR` PASS |
| 9 | Restrição comercial do Generant | **Confirmado** — SOMENTE_ESTUDO; bloqueio em COMMERCIAL_WEB | `LICENSE_COMMERCIAL` |

## Achados novos (não citados na auditoria 03.1B.0)

- exp2 e exp3: `Mat_CAD_BrassBody` ΔE 21,67 da intenção; inox com luminância 0,96 (fora de 0,35–0,80).
- valve-demo-blender-ref: 80,7% de triângulos degenerados no `Valve_ActuatorWheel` e 113 normais/tangentes nulas.
- GLBs de fabricante Generant: 177–1168 draw calls (o perfil comercial aceita 200) — 5 de 6 reprovam em COMMERCIAL_WEB só por isso, além da licença.
- 19 entradas do catálogo têm `caminho_local` apontando para pasta (hash não verificável); 45/45 com `estado_validacao = BAIXADO`.
- Inventário maior que o da auditoria: 16 arquivos/13 hashes vs 8/7.

## Limites honestos

Aprovação **visual** continua pendente (humana). FPS, tempo de carga e VRAM real não foram medidos
(`RUNTIME_METRICS` = NOT_VERIFIED). Convenção OpenGL/DirectX do normal map não é determinável por pixels.
Colisões mecânicas nunca são declaradas ausentes. Detalhes em `05-LIMITACOES-E-FALSOS-POSITIVOS.md`.

## Próximo passo recomendado

Antigravity corrige a geração de texturas PBR (mapas pretos) e reexporta; o validador compara antes × depois
com `compare`. Ver `07-PROXIMAS-ETAPAS.md`.
