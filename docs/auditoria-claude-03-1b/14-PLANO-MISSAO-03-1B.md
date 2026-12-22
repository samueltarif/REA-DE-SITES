# 14 — Plano ordenado para a Missão 03.1B

Nada aqui foi implementado. Ordem pensada para que cada etapa produza evidência verificável antes da próxima.

## Etapa 0 — Contenção (P0), imediata

| # | Ação | Dono sugerido | Aceite |
|---|---|---|---|
| 0.1 | Corrigir `_save_array_png` (colorspace antes dos pixels) e regenerar texturas valve/flange | Antigravity | Nenhuma textura uniforme; médias de normal R,G ≈ 0,5 |
| 0.2 | Regenerar `valve-demo.glb` / `flange-demo.glb` e substituir em `public/models` | Antigravity | Captura da página `/experience/valvula-pro` sem espelho na borracha; aprovação humana |
| 0.3 | Portão: script que falha a exportação com textura uniforme ou erro no validador | Claude Code | Roda nos 8 GLBs atuais e acusa os 2 quebrados |

## Etapa 1 — Cena de referência e metodologia (P1)

1. Definir cena única: HDRI de estúdio, rotação validada com HDRI assimétrico, tone mapping único (AgX sem look, ou Khronos PBR Neutral) e exposição em EV iguais nos dois lados.
2. Exportar câmera do Blender (posição, alvo, FOV) em JSON; comparador e lab usam o mesmo JSON.
3. Chão com sombra de contato (ShadowMaterial ou AO bakeado).
4. Comparador refeito: Original × Otimizado × Render Blender, métricas SSIM/ΔE, estresse de troca (20×), decodificadores Meshopt/KTX2.

Aceite: esfera cromada + cinza 18 % com diferença de luminância < 5 %.

## Etapa 2 — Geometria CAD (P1)

1. FreeCAD: tesselação alvo web, `optimalBoundingBox`, um objeto por sólido.
2. Blender: weld → remover degenerados/shells → normais por ângulo + Weighted Normal (sem EdgeSplit) → decimação só depois.
3. Reprocessar Generant e válvula.

Aceite: vértices/posições < 1,4; validador sem erros; macro sem bandas (humano).

## Etapa 3 — Materiais (P1)

1. Lista branca de nós exportáveis; qualquer outro → bake Cycles (Base Color, ORM, Normal) em UV de bake.
2. Script de paridade Blender × GLB (cor ΔE < 5, roughness ± 0,05).
3. Remover overrides de material do viewer.

Aceite: alavanca vermelha, Generant dourado, flanges de aço legíveis na web, lado a lado aprovado.

## Etapa 4 — Otimização (P2)

WebP (cor/ORM) + normais em alta qualidade + Meshopt; orçamento ≤ 8 MB e ≤ 128 MiB VRAM; KTX2 quando `toktx` for autorizado.

Aceite: metas do doc 09 com captura aprovada.

## Etapa 5 — Engine (P2/P3)

Descarte de texturas em `disposeSubtree`; Draco decoder ou remover Draco; `KTX2Loader`; controlador `Auto` medindo tempo de GPU/CPU em vez de intervalo de RAF; renderização sob demanda; MSAA coerente; câmera de sombra e enquadramento pela caixa do estado atual.

## Etapa 6 — Montagem, VFX e câmera (P2)

Estado mecânico único; offsets e caminhos de fluido exportados do Blender; VFX com includes de tone mapping e DPR; câmera Blender explodida calculada pela caixa.

## Etapa 7 — Automação de assets (P2)

Sync de métricas no catálogo; download seguro (limite, magic bytes, escrita atômica, lista branca, `is_relative_to`); caminhos via `workspace.config.json`; política de marca/licença no catálogo.

## Etapa 8 — Aprovação

Lado a lado com as referências Lumette no mesmo enquadramento e resolução, avaliado por humano. Só então declarar qualidade comercial.
