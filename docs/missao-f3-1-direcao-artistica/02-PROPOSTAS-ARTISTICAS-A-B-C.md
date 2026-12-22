# 02 — Propostas Artísticas (A, B e C), Estratégia Mobile e Recomendação

> Todas as propostas preservam integralmente o produto Conceito F, a marca **S. Tarif / Vitaminas em Gomas**, português brasileiro e a assinatura **Design e desenvolvimento por S. Tarif**, com composições, tipografia, enquadramento e narrativa distintos.

## 1. Comparativo das Três Direções Artísticas

| Dimensão | Proposta A — Pureza | Proposta B — Prisma (**Recomendada**) | Proposta C — Fluidez |
|---|---|---|---|
| **Conceito** | Luxo silencioso, leveza etérea e transparência serena | Contraste cinematográfico de prata cromada e violeta profundo | Imersão sensorial com formas orgânicas, frutas e líquidos |
| **Paleta cromática** | `#FAF9FC` (Perolado), `#ECE6F8` (Lavanda), `#220E3F` (Violeta), `#BE183C` (Rubi), `#D4D9E3` (Prata) | `#0E0919` (Obsidiana), `#27114A` (Violeta), `#D6DCE8` (Prata), `#E01B4C` (Rubi), `#A78BFA` (Lavanda) | `#FDFBFE` (Porcelana), `#E6D5F7` (Orquídea), `#2E1254` (Violeta), `#C8143C` (Rubi), `#2E6F5E` (Sálvia) |
| **Tipografia** | `Cormorant Garamond` (Light/Italic) + `Plus Jakarta Sans` | `Syne` (Bold/ExtraBold) + `Space Grotesk` + `Inter` | `Fraunces` (Bold Italic) + `DM Sans` |
| **Enquadramento Desktop** | Assimetria editorial ampla à esquerda; frasco em pedestal circular de anéis concêntricos à direita | Centralização monumental com marca d'água `S. TARIF` ao fundo, feixes prismáticos diagonais e faixa inferior editorial | Onda orgânica em SVG à base, frasco inclinado (`-5°`) em eixo dinâmico cercado por gomas e gotas |
| **Materiais & Iluminação** | Softbox zenital difuso, vidro limpo, reflexo suave em lâmina d'água | Rim light lateral intenso, metal escovado anisotrópico, dispersão prismática | Luz diurna clara com forte transmissão e subsurface scattering nas gomas |
| **Ritmo de movimento** | Inércia longa, amortecimento calmo (`cubic-bezier(0.22,1,0.36,1)`) | Cortes precisos e órbitas cinematográficas 35mm | Flutuação orgânica contínua acoplada ao progresso do scroll |
| **Código-fonte editável** | [`proposta-a-pureza.html`](propostas-visuais/proposta-a-pureza.html) | [`proposta-b-prisma.html`](propostas-visuais/proposta-b-prisma.html) | [`proposta-c-fluidez.html`](propostas-visuais/proposta-c-fluidez.html) |

## 2. Estratégia Visual Mobile (`390×844` e `360×800`) — Correção Preventiva de `ERR-0055` e `ERR-0056`

1. **Produto visível sem rolar:** Em todas as três propostas (confirmado tanto nas capturas Figma `A5/B5/C5/A6` quanto nas capturas locais `final-*`), o frasco ocupa ~43–45% da altura útil inicial (`276–294 px` de largura por `340–362 px` de altura) imediatamente visível em `390×844` e `360×800`, com CTA principal inteiro acima da linha de corte inferior.
2. **Orçamento visual e leveza mobile:**
   - Em `360×800` e `390×844`, reduz-se o número de gomas soltas simultâneas e partículas decorativas, mantendo o frasco + tampa + 2 a 4 gotas principais sem poluição nem perda de contraste da marca `S. Tarif`.
   - Alternativas estáticas / placeholders em F3 deverão usar AVIF/WebP até 250 KB (`ERR-0056`) e jamais PNGs pesados de 2 MB.

## 3. Evidências Visuais Capturadas

- Prancha comparativa: [`capturas/final-comparativo-a-b-c.png`](capturas/final-comparativo-a-b-c.png)
- Storyboard visual: [`capturas/final-storyboard-10-cenas.png`](capturas/final-storyboard-10-cenas.png)
- Telas Desktop `1440×900` e Mobile `390×844` / `360×800` em [`capturas/`](capturas/) (`final-a1..a6`, `final-b1..b6`, `final-c1..c6`).

## 4. Recomendação Artística Fundamentada

Recomenda-se a **Proposta B — Prisma**, opcionalmente combinando a paleta clara perolada de **Pureza** na seção de ingredientes/frutas caso Samuel prefira alternância claro/escuro entre capítulos:

1. **Valorização máxima do Conceito F:** O contraste entre o palco escuro obsidiana-violeta (`#0E0919` / `#27114A`), a **tampa cromada espelhada**, a **faixa lavanda escovada** e as **gomas vermelhas rubi iluminadas por trás** produz leitura publicitária imediata comparável a Nadir e Calibre.
2. **Identidade editorial inconfundível:** A combinação `Syne` + `Space Grotesk` + marca d'água monumental `S. TARIF` atrás do frasco evita qualquer aparência de template ou landing page comum.
3. **Eficiência 3D realista:** Palcos com iluminação controlada sobre fundo profundo reduzem a dependência de geometria pesada no cenário inteiro, concentrando o orçamento de GPU (`< 16,6 ms`, prevenção de `ERR-0054`) na refração do frasco, rotação da tampa e brilho das gomas tanto em desktop quanto em celular.
