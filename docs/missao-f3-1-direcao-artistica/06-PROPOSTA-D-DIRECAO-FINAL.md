# 06 — Proposta D: Fusão Fluida Integrada (Rodada 02 — M-F3.1)

> **Status:** `PROPOSTA` aguardando decisão visual de Samuel Tarif (`ADR-0033`). Propostas anteriores A, B e C preservadas em `propostas-visuais/` e no Figma `4iWekFTPd975IFQIJSBRrj`, mantidas **sem aprovação visual** (`APR-0015`).  
> **Galeria interativa navegável:** [`galeria-comparativa.html`](galeria-comparativa.html) (abre diretamente no navegador via arquivo local).

## 1. Formulação Artística (60% Fluidez · 30% Pureza · 10% Prisma)

| Peso | Origem | O que foi incorporado na Proposta D |
|---|---|---|
| **60%** | **Fluidez** | Composição orgânica contínua, frutas inteiras e em corte, folhas verde sálvia (`#276454`), gomas rubi em órbita multi-plano, água cristalina e gotas refrativas. |
| **30%** | **Pureza** | Fundo claro perolado → lavanda suave (`#FCFBFD → #E1D4F6`), espaços negativos amplos, tipografia editorial `Fraunces` + `Cormorant Garamond` itálico + `Plus Jakarta Sans`. |
| **10%** | **Prisma** | Momento dramático controlado na Cena 03 (`#0E0620 → #3B1876`) e reflexo metálico anisotrópico na tampa cromada espelhada e faixa lavanda. |

## 2. Eliminação Total do Fundo Retangular (`ERR-0061` / `REQ-AMB`)

Separação explícita em **9 camadas conceituais independentes** ([`conceito-f-camadas.js`](propostas-visuais/conceito-f-camadas.js)) diretamente integradas ao palco de ponta a ponta:
1. `Ambiente` (gradiente edge-to-edge sem blocos);
2. `Água e Reflexos` (lâmina aquática contínua na base com espelhamento suave);
3. `Sombra de contato` (oclusão direcional sob a base);
4. `Frasco` (silhueta ampulheta transparente real que deixa o fundo e a marca d'água passarem por trás);
5. `Gomas` (`24` gomas rubi individuais dentro do vidro e gomas soltas em 1º/2º/3º planos);
6. `Rótulo` (faixa metálica lavanda curva `S. Tarif` / `Vitaminas em Gomas`);
7. `Tampa` (domo cromo espelhado com deslocamento helicoidal na abertura);
8. `Frutas e Folhas` (frutas vermelhas inteiras/cortadas + folhas sálvia);
9. `Respingos e Gotas` (arco aquático envolvente + esferas cristalinas).

- **Conceitual vs. Produção 3D real:** nesta F3.1 o conjunto foi validado em camadas vetoriais/SVG/CSS editáveis e verificadas em Playwright; a modelagem 3D definitiva (Blender → GLB → R3F + shaders) permanece reservada às etapas F3.3–F3.6 mediante autorização explícita de Samuel.
