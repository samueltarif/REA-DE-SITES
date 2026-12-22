# M-F2 consolidada: válvula v3 (2026-12-22)

**Resultado: critérios cumpridos, com o método e as ressalvas abaixo. v3 promovida para o Site 02.**
Aprovação técnica não é aprovação estética; os modelos antigos continuam sem promoção.

| Critério (plano, seção 2) | Medido | Situação |
|---|---|---|
| Cena única, três quadros, esferas cromada e cinza 18 % | `cena/cena.json` lido pelos dois lados; saída linear, exposição 1 | Cumprido |
| Luminância nas esferas < 5 % | cinza até 3,8 %; cromada até 1,7 % | Cumprido (*) |
| ΔE < 5 nos materiais principais | esferas com os 10 materiais: média até 3,2; mediana até 2,5 | Cumprido (*) |
| Rugosidade ± 0,05 | diferença máxima 0,002 | Cumprido |
| Tubo e normais em macro | sem furo, rasgo ou normal invertida visível; nada a corrigir | Cumprido |
| 20 montagens e desmontagens | 27 geometrias, 28 texturas, 34 programas nos ciclos 4 a 20; 1 contexto ativo | Cumprido |
| Validador nos dois GLBs | 0 falhas; 1 aviso P2 (desktop) e 4 (celular); modo estrito devolve código 1 por causa dos avisos | Aprovado com ressalvas |

(*) **Método.** Medido com o mesmo modelo de luz nos dois lados: só o ambiente, sem uma peça escurecer ou refletir a outra.
O navegador não calcula esse efeito. No render completo do Blender a diferença é maior, e isso não é defeito do GLB:

- esfera cinza ao lado do corte: 23 %; cromada: 38 % (reflete a válvula);
- cavidade do corte: ΔE 12,9 no inox fundido e 47 na junta de PTFE, que no navegador ficam claros demais;
- tubo e peças finas de inox polido no quadro de conjunto: ΔE 5,6 e 8,1 mesmo com luz igual (reflexos em cilindros estreitos).

O Site 02 precisa escurecer a cavidade por conta própria na cena do corte.

**Correção feita.** Na primeira medição a esfera cinza falhou (até 8,2 %). A causa era o pré-filtro de ambiente do three.js,
não o material. `src/engine/site/ggxPmrem.ts` integra o ambiente corretamente (cerca de 0,4 s, uma vez). É opcional: Site 01
e laboratórios não o usam.

**Limitação.** Trocar de rota no laboratório retém cerca de 0,6 MB de memória JS por montagem. O Site 02 usa um Canvas só.

Evidências: `prancha-comparativa.jpg`, `evidencias/*.json`, `validador/`. Refazer: `scripts/webgl.mjs`, `cycles.py`, `paridade.py`, `montagem.mjs`.
