# M-F3.7 — Refinamento comercial, artístico e otimização de /vitaminas

Data: 2026-12-18 · Executor: Claude Code · Prompt: PRM-0024 · Situação: **entregue para revisão de Samuel**
(sem aprovação registrada, sem commit da F3.7, sem push, sem deploy).

Site local: `http://127.0.0.1:3143/vitaminas` (build de produção, `next start`).

## 1. Autorizações e memória

- F3.6 aprovada com ressalvas (APR-0031) e commit local `09063c3` em premium-react-engine, sem push.
- Início da F3.7 (APR-0032). Diretriz universal de conteúdo e direção artística virou **ADR-0036** (aceita, APR-0033) e regra permanente em `project.json`.
- Texto original da missão: `PROJECT-MEMORY/prompts/PRM-0024/texto-original.md`.

## 2. Conteúdo comercial (ADR-0036)

Produto: **S. Tarif Vitaminas em Gomas**. Todo o texto foi reescrito em pt-BR, voltado a quem compra.

| Antes (F3.6) | Depois (F3.7) |
|---|---|
| "Vidro, cromo e lavanda." (descrição de embalagem) | "O sabor das frutas vermelhas." (sabor, textura, praticidade) |
| "Gire. Abra. Deixe acontecer." | "Seu novo ritual diário." |
| "Fruta, água e luz." / "Rubi, brilho e maciez." | "Uma experiência a cada mordida." / "Macias por dentro. Brilhantes por fora." |
| "Leve o ritual para casa." · "Assinatura mensal" | "Escolha seu kit." · Frasco, Kit Trio, Clube S. Tarif |
| FAQ: "O frasco é mesmo em 3D?", "Funciona no celular?" | FAQ só sobre o produto: sabor, textura, quantidade, kit, conservação, compra |
| "Feito para ser visto. Pensado para ser lembrado." | "Torne seu dia mais saboroso." |

Composição fictícia declarada como ilustrativa; sem dosagem, benefício médico, certificação ou avaliação inventada.
Aviso demonstrativo discreto junto à compra simulada e no rodapé. Metadados da página reescritos.
Teste automático confirma ausência de termos técnicos (3D, WebGL, modelagem, renderização etc.) no texto visível.

## 3. Direção artística e cena (tempo real, sem vídeo ou sequência de imagens)

- **Câmera:** curvas de aceleração por trecho (`StoryKey.ease`), passagens assimétricas entre seções, vista de dentro do frasco no ritual, macro das gomas, órbitas e mudanças de distância/FOV; tudo reversível com a rolagem.
- **Iluminação e materiais:** HDRI CC0 `studio_small_09` reduzido para 1k (6,2 MB → 1,6 MB), tenda de luz com painéis e réguas (tampa cromada agora prateada, não preta), luzes que mudam por seção (`StoryLights`), vidro com espessura/atenuação, gomas com clearcoat/sheen, sombra de contato suavizada.
- **Movimento:** frutas com órbitas independentes em vários eixos, gomas com balanço gelatinoso que preserva volume e variação de tamanho, VFX da água com ganho de normal e cáustica mais visíveis no fundo claro.
- **Interatividade:** escolher kit/quantidade ou tocar no produto gera giro, salto e balanço temporários (`productImpulse`), que assentam sozinhos e não quebram a reversibilidade.

## 4. Responsividade e sobreposições

Novo auditor por pixels (`scripts/transicoes.mjs` + `scripts/colisao.py`): 90 posições por resolução (descendo, subindo e em movimento), cada captura comparada com a mesma tela sem o produto.

| Resolução | Posições de repouso com colisão > 12% |
|---|---|
| 390×844, 360×800, 768×1024 | 0 |
| 1366×768, 1440×900, 1920×1080 | só ingredientes→experiência (0,15 a 0,24): gomas suspensas tocam o aviso de composição em letra miúda |

Rodada final pós-ajustes: `final/z1440x900`, `final/z390x844` (desktop 1366/1920 em `final/u*`; 768 e 360 em `final/t*`).

Corrigidos os três pontos do vídeo da F3.6 (00:16, 00:52, 00:58): no celular o produto fica numa faixa própria acima do texto, com véus em degradê de tela inteira (sem fundo retangular). Quadros "em movimento" ainda acusam valores por deslocamento do próprio texto (falso positivo conhecido) e cruzamentos transitórios do produto atrás dos botões do final enquanto a câmera amortece (botões opacos, legíveis). No repouso do final o produto agora é menor e os botões ficam livres.

## 5. Desempenho (`desempenho/comparacao.md`)

Headless com GPU Intel integrada; o celular é **emulado**, não é aparelho físico.
Transferência 8,3 MB → 3,7 MB; heap JS 59 → 32,5 MB; texturas 36 → 23 MB; quadros > 33 ms na rolagem do computador 212 → 137 e do celular emulado 47 → 1.
Geometria, triângulos e draw calls **não** foram reduzidos (sem perda de qualidade). Renderização sob demanda com modo ocioso a 30 fps após 2,6 s e DPR adaptativo.

## 6. Testes

- Tipos, ESLint, limite de 200 linhas: PASS. Unitários 35/35 (5 novos da F3.7).
- Funcionais `testes/qualidade.txt`: 26/26 (reversibilidade, menu, compra simulada R$ 159,80, avisos, FAQ, microinterações, modo ocioso, movimento reduzido, celular, sem WebGL, sem console com erro).
- Requisitos universais (pt-BR e assinatura): PASS estático e em execução.
- Regressão do laboratório `/lab/vitaminas`: PASS em todas as etapas.

## 7. Evidências

`videos-finais/navegacao-desktop.mp4`, `videos-finais/navegacao-mobile.mp4` · `comparacao/` (antes × depois, 14 posições em 390 e 1440) · `final/` (auditorias) · `desempenho/` · `testes/`.

## 8. Pendências reais

1. Toque residual das gomas suspensas no aviso de composição durante a passagem ingredientes→experiência (computador).
2. FPS em aparelho físico não medido (só emulação headless).
3. Abertura no computador ainda ~7 s em headless (GLB de 2,5 MB; compressão de texturas KTX2 não feita).
4. Mantidas: ERR-0039 (vulnerabilidades npm, etapa de segurança não iniciada), ERR-0054, ERR-0058, ERR-0074 e parciais.
5. Mudanças da F3.7 sem commit, aguardando pedido de Samuel.
