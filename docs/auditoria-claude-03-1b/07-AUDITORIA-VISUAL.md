# 07 — Auditoria visual das evidências (Fase G)

Imagens abertas e inspecionadas diretamente por mim (leitura de PNG), em `docs/missao-03-1a-asset-research/evidencias/{renders-finais,navegador,comparativos}/`. As avaliações abaixo são observações de quem viu as imagens; **não substituem a aprovação humana** exigida no AGENTS.md. Não houve captura nova (nenhum servidor iniciado).

## 1. Exp3 — Válvula (Blender × WebGL)

Arquivos: `renders-finais/exp3-final-hero.png`, `renders-finais/exp3-final-explodida.png`, `comparativos/comp-exp3-blender-vs-webgl.png`.

| Critério | Blender Cycles | WebGL (Lit e Otimizado) |
|---|---|---|
| Cor da alavanca | Vermelha nas laterais; face superior clara (reflexo) | **Branca** inteira |
| Flanges | Aço claro com reflexo suave | **Pretos, espelhados**, parafusos brancos estourados |
| Bronze | Cobre/bronze com manchas leves | Marrom-avermelhado escuro, manchado, aparência oxidada |
| Porca de latão | Latão legível | Latão legível (material mais fiel do conjunto) |
| Sombra de contato | Presente (chão + luz de área) | Ausente (fundo sem chão) |
| Enquadramento | Fechado, lente 70 mm, produto ocupa a maior parte do quadro | Produto em ~30 % da largura |
| Continuidade de superfície | Boa nas superfícies da válvula | Sem facetas evidentes nesta escala |

Explodida (Blender): a base do corpo e o flange esquerdo saem pela borda inferior do quadro — **problema 13 confirmado visualmente**. O corte de seção (cutaway) funciona e é legível.

## 2. Exp2 — Generant 4GDR-500B

Arquivos: `renders-finais/exp2-final-macro.png`, `exp2-final-cinematografico.png`, `navegador/exp2-webgl-*.png`, `comparativos/comp-exp2-blender-vs-webgl.png`.

* Macro do Blender: facetas trianguladas perto dos cantos do hexágono e faixas nas superfícies curvas — o problema geométrico já existe **no Blender**; não é causado pelo Three.js.
* WebGL: tom rosado/cobre no lugar do dourado; sombreamento fragmentado nas roscas e conexões.
* Leitura comercial: insuficiente para close; aceitável apenas em plano aberto.

## 3. Exp1 — Camera_01

Arquivos: `navegador/exp1-webgl-optimized.png`, `renders-finais/exp1-final-*.png`, `comparativos/comp-exp1-blender-vs-webgl.png`.

* WebGL: materiais (couro, latão gasto, vidro da lente) coerentes com o Blender; é o resultado mais próximo.
* Problemas: produto pequeno (câmera + alça em ~35 % da largura), sem chão nem sombra, fundo chapado.
* Marcas Leica / Summilux legíveis na lente → **risco de marca** para uso comercial (limitação de modelo externo).
* Classificação do Antigravity "alta fidelidade 1:1": **não sustentada** — não há métrica de diferença, as câmeras e o tone mapping diferem.

## 4. Síntese por critério (todos os modelos)

| Critério | Situação |
|---|---|
| Fidelidade visual Blender → web | Boa só no asset bakeado (exp1); ruim nos materiais procedurais (exp2, exp3). |
| Acabamento metálico | Latão ok; aço e bronze errados na web (roughness crua). |
| Reflexos | Espelhados demais (roughness ≈ 0) e escuros (HDRI escuro, sem refletores). |
| Microdetalhe | Normal maps em JPEG; facetas CAD em exp2. |
| Iluminação | Divergente (3 tone mappers). |
| Sombras de contato | Ausentes na web. |
| Escala de textura | Divergente (BOX × UV). |
| Enquadramento | Pequeno na web; corte no Blender explodido. |
| Potencial comercial | Alto **depois** de bake + paridade de cena; hoje, apenas exp1 é apresentável, com ressalva de marca. |

Não é possível afirmar qualidade equivalente às referências Lumette (Sola, Calibre, Copper, Nadir): não existe captura comparável no mesmo protocolo.
