# M-F3.5 — Líquidos, partículas e VFX · Relatório executivo

Executor: Claude Code · 2026-12-18 · Autorização: PRM-0022 / APR-0028 (Samuel Tarif).
Estado: **concluída tecnicamente, aguardando revisão de Samuel**. F3.6 não iniciada. Aprovação da F3.5 não registrada.

## 1. Registros e checkpoint Git
- APR-0026 (F3.4) e APR-0027 (F3.4A): APROVADO_COM_RESSALVAS, conforme PRM-0022. Pendências preservadas: ERR-0072/0073/0075 parciais, ERR-0074, ERR-0054, ERR-0042, ERR-0039.
- Commit local **36c2d31** no premium-react-engine (estado F3.3–F3.4A), sem push/deploy. Verificado antes: 48 arquivos, sem `.env`, segredos, `node_modules`, `.next` ou logs (todos ignorados).
- O código da F3.5 **não** foi commitado (sem pedido).

## 2. O que foi implementado (/lab/vitaminas)
| Efeito | Técnica | Sincronização |
|---|---|---|
| Ondulações dinâmicas na água | Malha polar procedural (anéis densos junto ao frasco) + campo de ondas no shader; normal analítica por fragmento | 7 impactos ligados às etapas (inclinação, saída das gomas, frutas, retorno, prumo) |
| Água reagindo ao produto | Emissão radial contínua ("agitação") a partir da base do frasco | Inclinação na demo; giro, abrir/dispersar e separar nos controles manuais |
| Reflexo e refração | A normal das ondas distorce o reflexo do HDRI e a refração da transmissão; cáusticas nas cristas | Acompanha as ondas |
| Respingos existentes animados | Shader nos arcos do GLB: fluxo ao longo do arco, impulso de escala e cintilação refrativa | Abertura, dispersão e retorno |
| Gotas suspensas | Gotas do GLB com deriva orgânica + até 64 gotas instanciadas (1 draw call, trajetória toda no vértice, borda de Fresnel) | Surgem com a abertura, afastam-se e sobem na dispersão, voltam na recomposição |
| Partículas com profundidade | Pontos de luz em volume cilíndrico; tamanho, desfoque e opacidade pela profundidade (paralaxe real ao girar) | Giro suave na dispersão |
| Microbolhas | Pontos em anel com reflexo subindo junto à água | Contínuas |

Arquitetura: motor genérico em `src/engine/vfx/` (rippleField, liquidShaders, waterSurface, Droplets, AmbientParticles, vfxQuality) e sincronização específica em `vitaminasVfxSpec.ts` + `VitaminasVfx.tsx`. Os efeitos são **função pura do progresso 0–1 do ProgressDriver** e dos pesos manuais: prontos para `driver.setProgress()` do GSAP ScrollTrigger. ProductStage, StageCamera, ProductPose, ProgressDriver e as correções da F3.4A não foram alterados (VitaminasModel só monta o componente de efeitos). Visualização ilustrativa, não simulação física (REQ-VFX-20). Sem vídeo nem sequência de imagens.

## 3. Qualidade adaptável
Econômico / Alto / Ultra (Auto escolhe entre eles): gotas 18/40/64, partículas 80/200/320, bolhas 24/60/96; celular usa 60%. Buffers alocados uma vez com o máximo: trocar de nível só muda quantos itens são desenhados (sem recompilar). Movimento reduzido: efeitos estáticos, sem agitação.

## 4. Testes (todos executados nesta máquina, Intel UHD, Chromium headless com GPU)
- `next build` PASS · `tsc --noEmit` PASS · `check:lines` PASS (97 arquivos ≤ 200 linhas).
- `npm run test:unit`: **23/23 PASS** (9 novos: repouso em t=0 e 1, ida = volta em 401 pontos, continuidade em 2000 passos, sincronização, controles manuais, limites, níveis, malha, amortecimento).
- `npm run test:regressao`: **7/7 etapas PASS** — enquadramento (6 resoluções), gaveta mobile, ciclos 1440×900 e 390×844, **novo** `vfx.mjs` 1440×900 e 390×844, pt-BR e assinatura. Log: `logs/regressao-final.log`.
- `vfx.mjs` verifica: 0 programas novos durante a animação (33→33 desktop, 32→32 celular), repouso exato após ida e volta, níveis crescentes, controles manuais, sem vazamento de geometrias/texturas em 3 ciclos, movimento reduzido, 0 erros de console.

## 5. Desempenho (mesmo script da F3.4A, `medicoes/comparativo-desempenho.json`)
| | Antes (F3.4A) | Depois (F3.5) |
|---|---|---|
| 1440×900 demonstração | 49,1 fps · p95 33,5 ms · máx 100,3 ms | 48,3 fps · p95 36,2 ms · máx 37,6 ms |
| 1440×900 ocioso | 51,9 fps · p95 33,4 ms | 51,8 fps · p95 35,7 ms |
| 390×844 demonstração | 58,4 fps · p95 16,8 ms · máx 134,3 ms | 56,6 fps · p95 18,3 ms · máx 18,9 ms |
| Draw calls / triângulos (1440) | 193 / 152.924 | 196 / 189.188 |
| Programas (1440) | 28 | 33 (todos compilados na carga) |

Custo dos efeitos: +3 draw calls, cerca de −2% a −3% de fps médio, nenhuma travada nova. Rede: os efeitos não adicionam arquivos (a diferença de 14,48→8,12 MB no desktop vem do momento do aquecimento de HDRI na medição, não de economia real).

## 6. Pendências e ressalvas (honestas)
- Mobile = emulação de viewport sobre a GPU do notebook, não aparelho físico (ERR-0042 continua aberto).
- Troca para "Porcelana" no celular ainda tem um quadro de 179 ms (era 167 ms; ERR-0072 parcial, preexistente).
- Primeiros 4 s a frio no desktop mantêm um quadro de ~267 ms (ERR-0054, preexistente).
- Aprovação estética dos efeitos é exclusiva de Samuel.

## 7. Entregas
- Laboratório: `http://127.0.0.1:3141/lab/vitaminas` (build de produção desta missão).
- Vídeos: `video/demonstracao-vfx-1440x900.webm`, `video/demonstracao-vfx-390x844.webm`.
- Antes e depois: `galeria.html` e `capturas/comparativo/` (16 pares, 8 pontos × 2 resoluções).
- Métricas: `medicoes/`. ZIP verificado: `M-F3.5-evidencias.zip` (+ `.sha256`).
