# M-F3.6 — Primeiro site completo S. Tarif · Vitaminas em Gomas

> Executor: Claude Code · 18/12/2026 · autorização PRM-0023 / APR-0030 (início) · **aprovação da F3.6 reservada a Samuel Tarif**.
> F3.5 aprovada com ressalvas (APR-0029) e com commit local `03afc1f` (sem push). F3.7 **não** iniciada.

## 1. Como avaliar

1. `cd "D:\REA SITES\premium-react-engine"` → `npx next build` → `npx next start -H 127.0.0.1 -p 3143`
2. Abrir **http://127.0.0.1:3143/vitaminas** (computador e celular na mesma rede não acessam 127.0.0.1; para o celular use as capturas e o vídeo).
3. Laboratório preservado em http://127.0.0.1:3143/lab/vitaminas.

Evidências: [galeria.html](galeria.html) · `capturas/` (12 posições × computador 1440×900 e celular 390×844) · `video/` (navegação contínua ida e volta: `navegacao-desktop.mp4` 1440×900 1 min 38 s, `navegacao-mobile.mp4` 390×844 1 min 24 s) · `logs/` · `scripts/`.

## 2. O que foi entregue

Landing page completa em pt-BR, com **um único Canvas persistente** atrás de toda a página. O frasco 3D (o mesmo GLB,
materiais e VFX da F3.3–F3.5) participa de toda a narrativa; câmera, abertura, dispersão, frutas, água e giro são
funções puras da rolagem (GSAP ScrollTrigger → posição de história → ProgressDriver.setProgress), portanto
reversíveis ao voltar a página.

| # | Seção | Momento 3D |
|---|---|---|
| 0 | Início — “Um pequeno ritual cor de rubi.” | Abertura cinematográfica (câmera aproxima e gira ao sair a cortina), marca gigante “S. Tarif” atrás do frasco (refratada pelo vidro), balanço ocioso |
| 1 | 01 O frasco | Órbita para a direita, inclinação de câmera, produto à esquerda |
| 2 | 02 O ritual (seção longa fixa) | Tampa desenrosca, frasco inclina, gomas saem pelo gargalo e ficam suspensas; legendas e traço rubi sincronizados com a animação |
| 3 | 03 Composição demonstrativa | Gomas suspensas em primeiro plano |
| 4 | 04 Sensorial | Câmera baixa junto à água: frutas elevadas, ondas, gotas e partículas |
| 5 | 05 As gomas | Aproximação macro das gomas |
| 6 | 06 Adquirir (demonstrativo) | Recomposição completa com um giro de 360° |
| 7 | 07 Dúvidas | Produto recolhido à direita |
| 8 | Encerramento | Frasco centralizado diante da marca gigante em degradê lavanda→rubi, segundo giro |

Fundo claro integrado de ponta a ponta (lavanda, branco perolado, toque rubi), desenhado **dentro da cena** e
sincronizado com a névoa: sem retângulo, moldura ou canvas com borda (REQ-AMB). Tipografia Fraunces (display,
itálico expressivo) + Plus Jakarta Sans (texto). Microinterações: botões magnéticos com preenchimento, títulos
revelados palavra a palavra (reversíveis), sublinhados de navegação, trilho de progresso lateral, FAQ animado,
seletor de oferta e quantidade com total em BRL, aviso “nenhuma compra foi realizada”.

Textos originais; sem benefícios médicos, certificações, depoimentos ou comprovações. Produto declarado fictício
na composição, na seção comercial, no FAQ e no rodapé. Assinatura “Design e desenvolvimento por S. Tarif” no rodapé.

## 3. Arquitetura (reutilizável × específico)

- **Genérico, para os próximos sites** — `src/engine/site/`: `scrollStory.ts` (chaves de câmera/produto, interpolação
  pura e reversível, paleta por seção), `useStoryScroll.ts` (ScrollTrigger → posição de história, seção ativa,
  cabeçalho), `ScrollStoryRig.tsx` (câmera cinematográfica, setViewOffset assimétrico, paralaxe do ponteiro,
  abertura), `SiteStage.tsx` (Canvas persistente, HDRI, sombra de contato, qualidade adaptativa), `StageBackdrop.tsx`
  (fundo na cena e tipografia 3D refratável), `Reveal.tsx`, `MagneticButton.tsx`, `SiteLoader.tsx`.
- **Específico das vitaminas** — `src/components/site-vitaminas/`: textos (`siteContent.ts`), roteiro
  (`siteStory.ts`), cena (`VitaminasSiteScene.tsx`, reaproveita `VitaminasModel` + `VitaminasVfx`), seções e página.
- Rota `src/app/vitaminas/` (metadados pt-BR, fontes, CSS). `FizziShell` isola a rota (sem cabeçalho/rodapé Fizzi).
- Alterações mínimas em arquivos existentes: `export` de `StageEnvironment` (ProductStage), cores/fontes no
  `tailwind.config.js`, `FizziShell`, script `test:unit`.

## 4. Testes (resumo)

Todos medidos no build de produção (`next start`, porta 3143), Chromium headless com GPU Intel (ANGLE D3D11).

| Verificação | Resultado | Evidência |
|---|---|---|
| `typecheck` / `eslint` (pastas novas) | PASS / 0 avisos | — |
| `check:lines` (119 arquivos de lógica ≤ 200 linhas) | PASS | — |
| `test:unit` (30 testes, 7 novos do roteiro de rolagem) | 30/30 PASS | `tests/unit/site.test.mjs` |
| `next build` | OK — `/vitaminas` 18,8 kB (431 kB no primeiro carregamento) | — |
| Testes em execução do site (`scripts/qualidade.mjs`) | **20/20 PASS** | `logs/qualidade.log` |
| Requisitos universais pt-BR + assinatura (execução e estático) | PASS (contraste 15,38:1, computador e celular) | `logs/requisitos-*.log`, `capturas/requisitos/` |
| Regressão do laboratório `/lab/vitaminas` (7 etapas) | **7/7 PASS** | `logs/regressao-lab.log`, `logs/regressao-enquadramento-isolado.log`, `regressao-lab/` |

Destaques dos 20 testes em execução: carregador sai em 5,9 s e a abertura termina; `lang="pt-BR"`; nenhum controle de
laboratório; **programas WebGL 34 → 34** numa segunda passada completa (sem recompilação durante a rolagem); FPS
mediano 46,7 (mínimo 30,4) em headless; no ritual `t = 0,530` e de volta ao topo `t = 0` e `s = 0` (reversível);
link da navegação leva a Dúvidas; total R$ 159,80 com aviso; FAQ abre/fecha; sem rolagem horizontal em computador e
celular; 0 erros de console; movimento reduzido sem abertura nem inércia; celular renderiza a cena e o menu navega e
fecha; sem WebGL aparece aviso pt-BR, sem canvas, rodapé com assinatura e 0 erros.

Regressão do laboratório: a 1ª rodada falhou por falta da pasta de saída `medicoes`; a 2ª rodada coincidiu com a
anterior e disputou a GPU, falhando só no enquadramento (1366×768, tampa 43 px sobre o título). Reexecutado isolado:
**PASS**. Gaveta mobile, ciclos (1440×900 e 390×844), VFX (programas 33→33 e 32→32) e requisitos: PASS.

## 5. Pendências objetivas

1. **Aprovação visual de Samuel** (direção de arte, enquadramentos, ritmo da rolagem) — nada da F3.6 foi registrado como aprovado.
2. Código da F3.6 **sem commit** (aguarda pedido explícito). Nenhum push ou deploy.
3. Cromo da tampa reflete escuro em alguns ângulos (HDRI atual); revisar na F3.7 ou numa missão de materiais.
4. Alguns closes cortam o frasco de propósito (composição, gomas, sensorial); confirmar se a estética agrada.
5. No celular, as seções de texto longo (adquirir, dúvidas) ficam sobre um véu claro com o frasco ao fundo; validar a leitura num aparelho real.
6. FPS medido só em headless (Intel). Medição em aparelhos reais e otimização avançada ficam para a F3.7.
7. Acesso pelo celular na rede local não configurado (servidor em 127.0.0.1).
8. “60 gomas por frasco” e os preços são ilustrativos (declarado na página).
9. Fontes Google (Fraunces, Plus Jakarta Sans) baixadas no build pelo `next/font`; sem conexão o build usa a alternativa.
10. Pendências anteriores continuam abertas: ERR-0074, ERR-0001, ERR-0039 (vulnerabilidades npm), ERR-0054, ERR-0058; parciais ERR-0072/0073/0075.
