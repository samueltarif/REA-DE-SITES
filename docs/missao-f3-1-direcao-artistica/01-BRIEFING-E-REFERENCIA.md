# 01 — Briefing Artístico e Análise da Referência (M-F3.1)

> **Projeto:** S. Tarif — Vitaminas em Gomas (Site 01 demonstrativo fictício · Fase F3.1)  
> **Responsável e aprovador final:** Samuel Tarif (`APR-0014`)  
> **Orçamento adicional:** R$ 0,00  
> **Referência preservada:** [`referencias/produto-conceito-f-prata-lavanda.jpg`](referencias/produto-conceito-f-prata-lavanda.jpg)

## 1. Análise visual do produto de referência (Conceito F — Prata e Lavanda)

| Elemento | Características observadas na imagem anexada | Diretriz para as próximas etapas (F3.2–F3.6) |
|---|---|---|
| **Frasco** | Corpo transparente com silhueta de ampulheta acinturada, curvaturas suaves e base espessa arredondada | Modelagem Blender precisa na F3.3; vidro com transmissão/IOR realista sem escurecimento em ângulos rasos |
| **Tampa** | Tampa arredondada em domo, acabamento cromo metálico altamente espelhado | Metalness 1.0, roughness 0.06–0.10, rosca helicoidal interna visível na Cena 03 (abertura) |
| **Rótulo** | Faixa envolvente na cintura do frasco em lavanda metálico escovado (`anisotropy`) | Tipografia em violeta profundo com marca única **S. Tarif** e categoria separada **Vitaminas em Gomas** |
| **Gomas** | Gomas arredondadas vermelho-rubi translúcidas com microtextura brilhante (estilo cristalino/açucarado) | Variações sutis para evitar repetição mecânica; shader translúcido com dispersão interna de luz |
| **Cena de estúdio** | Água cristalina rasa na base refletindo o frasco + arco de respingo e gotas suspensas à direita e esquerda | Splash e gotas em instancing/malha leve na WebGL; iluminação limpa em estúdio lavanda-prata |

## 2. Regras inegociáveis de marca, conteúdo e idioma

- **Marca única:** exclusivamente **`S. Tarif`** (proibidos quaisquer sufixos como Beauty, Health ou Vitamins — `ADR-0030`).
- **Categoria separada:** **`Vitaminas em Gomas`** exibida em linha própria, abaixo ou ao lado da marca.
- **Produto fictício demonstrativo:** proibida qualquer alegação médica, eficácia clínica, composição nutricional certificada, dosagem, registro sanitário ou depoimento fictício de consumidores (`ERR-0059`).
- **Idioma e assinatura:** 100% português brasileiro (`<html lang="pt-BR">`, rótulos/texturas em pt-BR, cobertura futura para SVG e 3D conforme `ERR-0057`) e assinatura **`Design e desenvolvimento por S. Tarif`** visível no rodapé em desktop e mobile (`ADR-0025`).
- **Uso provisório da imagem:** `produto-conceito-f-prata-lavanda.jpg` é apenas referência conceitual da F3.1 e não substituirá a geometria 3D definitiva modelada na F3.3.

## 3. Arquivo Figma e Limitação Real do Plano Starter

- **Arquivo criado no Figma:** [`https://www.figma.com/design/4iWekFTPd975IFQIJSBRrj`](https://www.figma.com/design/4iWekFTPd975IFQIJSBRrj) (`S. Tarif — Vitaminas em Gomas — Direção Artística`, versão salva `2433972373041465146`).
- **Recursos editáveis nativos criados no Figma:** 3 coleções de variáveis (`Tokens / A · Pureza`, `Tokens / B · Prisma`, `Tokens / C · Fluidez`), 5 estilos tipográficos, 2 estilos de efeito, 6 componentes (`Produto / Frasco Conceito F`, `Marca / S. Tarif`, `CTA / A · Pureza`, `CTA / B · Prisma`, `CTA / C · Fluidez`, `Rodapé / Assinatura S. Tarif`), 18 telas (`A1..A6`, `B1..B6`, `C1..C6`), prancha comparativa e storyboard visual de 10 cenas.
- **Limitações exatas encontradas no plano gratuito (Starter):**
  1. `Error: in createPage: The Starter plan only comes with 3 pages. Upgrade to Professional for unlimited pages: https://www.figma.com/pricing` → Contornado organizando tudo em 3 páginas bem delimitadas dentro do arquivo.
  2. `Free = 1 mode` por coleção de variáveis → Contornado criando 3 coleções distintas de 1 modo cada (`Tokens / A`, `B`, `C`).
  3. Ao inspecionar as capturas desktop iniciais do Figma, containers AutoLayout exibiam preenchimento branco padrão e altura fixa em `A1`, `B1` e `C1`. Antes de corrigir esses nós, atingiu-se o limite de chamadas do plano Starter:  
     `You've reached the Figma MCP tool call limit on the Starter plan. Upgrade your plan for more tool calls: https://www.figma.com/files/team/1277047986420441801/all-projects?upgrade=mcp_rate_limit_paywall`
- **Alternativa local gratuita aplicada (orçamento R$ 0,00):** seguindo a diretriz da missão para limitações do plano gratuito, todas as telas (`1440×900`, `390×844`, `360×800`), prancha comparativa e storyboard foram construídas também em HTML/CSS/SVG modulares editáveis em [`propostas-visuais/`](propostas-visuais/) e capturadas/validadas localmente via Playwright.
