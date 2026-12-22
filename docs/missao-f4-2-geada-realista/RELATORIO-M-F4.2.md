# Relatório M-F4.2 — Realismo fotorrealista da geada criogênica

Data: 2026-12-21 · Executor: Claude Code · Status: concluída, aguardando revisão estética de Samuel Tarif
(nenhuma aprovação estética registrada).

## URL local

- http://127.0.0.1:3150/lab/criogenico (build de produção, `next start -p 3150 -H 127.0.0.1`)
- Câmera "Macro Geada Realista" + iluminação "Estúdio Grafite (referência fotográfica)" para comparar com a foto.
- `?resolucao=fixa` desliga a resolução adaptativa (DPR fixo) para medir desempenho sem redução automática.

## O que mudou

1. **Gravação removida** (pedido de Samuel): o corpo não tem mais "S. Tarif" nem "DN25 PN50 CF8".
   Novo build Blender `experimentos-3d/f4-criogenico/blender/build_cryo_glbs_v3.py` (a v2 foi preservada), com
   verificação automática de que não sobra objeto de gravação. GLB v3: computador 3,39 MB, celular 2,48 MB, 15 malhas.
2. **Correção HEROSE**: 01321.X.001* = H270 e .002* = H370. Projeto DN25 H370 → família **01321.2533.002** (solda de
   topo ISO 1127), globo convencional sem mola de retenção. Corrigido em cad_manifest, scripts FreeCAD,
   cryoValveSpec, subtítulo da página e manifesto do validador. Fonte: `referencias/m-f4-2-geada/HEROSE_CR_01321_en.pdf`.
   Os registros antigos da M-F4.1 (que citavam .001) não foram reescritos; esta é a correção oficial.
3. **Geada em 4 camadas** (sem usar a foto como textura):
   - superfície: véu fosco no próprio material, rugosidade 0,9, metal apagado sob a geada;
   - geada: casca opaca contínua deslocada por normais suavizadas (sem trincas nas arestas), espessura
     corpo 3,6 mm, castelo 3,0, tubo 2,6, porca 1,6, parafusos 1,5 (furos preservados → "rosquinhas");
   - volumétrica: franja só na silhueta (espessura real no contorno), desligada no celular;
   - microdetalhe: grão Voronoi + aglomerados de cristais 1–2 mm, bump em espaço de tela com fade por distância.
   Removidos: cristais geométricos (dendritos), brilho cintilante, partículas soltas, aspecto de tinta branca,
   z-fighting (polygon offset + renderOrder −1).
4. **Estágios térmicos**: os 10 estágios mantidos; curva de congelamento retrabalhada (crescimento monotônico
   25/50/75/100 % sem salto), topo e volante mais quentes (alcance < 0,9), degelo com gotas e escorrimento.
   Novo controle "Degelo e escoamento". Determinístico e compatível com ScrollTrigger (testes unitários).
5. **Névoa** neutra, rente ao corpo, em fiapos alongados. **Fluxo interno**: 14 linhas finas aditivas com
   velocidade, turbulência e aceleração na sede (sai o aspecto de "mangueiras azuis").

## Desempenho (GPU Intel UHD integrada, ANGLE D3D11, 1440×900)

| Cena | F4.1 | F4.2 adaptativo (DPR final) | F4.2 resolução fixa DPR 1 |
|---|---|---|---|
| Repouso | ~60 | 59,8 (0,94) | 60,1 |
| Congelada | ~60 | 60,1 (1,0) | 59,3 |
| Close congelado escuro | 51,4 (DPR caía a 0,7) | 56,6 (0,98) | 54,7 |
| Macro Geada Realista | — | 58,2 (1,0) | 51,3 |
| Fluxo | ~60 | 60,1 (0,88) | 55,7 |
| Celular 390×844 | ~60 | 60,1 / 60,3 (DPR 1,5) | — |

Ressalva honesta: nesta GPU a variação entre execuções é grande (close fixo mediu 44,5 a 60,1 em quatro rodadas;
ver `metricas-f42*.json`). A mediana de quadros ficou em 60 em todas as cenas; o pior p95 foi 33,4 ms (macro fixo).
A resolução adaptativa existe e está declarada; o DPR final de cada cena está na tabela.
Custos: 19 draw calls no close (17 em repouso), 248 mil triângulos com a geada no celular (29 calls).

## Validações

- typecheck OK · test:unit 42/42 (inclui `cryo-geada-f42.test.mjs`, 4 testes) · check:lines PASS · build OK
  (/lab/criogenico 20,6 kB).
- Validador de assets COMMERCIAL_WEB: computador e celular "Aprovado com ressalvas", 0 P0, 0 P1 (`validador/`).
- Requisitos pt-BR + assinatura: estático PASS, execução PASS em computador e celular, contraste 7,18:1 (`requisitos/`).
- Sem erros de console nas capturas finais. /vitaminas, /lab/vitaminas e /lab/criogenico respondem 200.
- Regressão completa do Site 01 não executada: nenhum arquivo do Site 01 importa os módulos alterados.

## Evidências

- `comparativos/00-foto-x-f41-x-f42.jpg` (principal), 01-castelo, 02-corpo-escuro, 03-valvula-completa,
  04-progressao (25/50/75/100 %), 05-fluxo, 06-corpo-sem-gravacao, 07-celular.
- `capturas/final/` (17 PNG + celular) e `capturas/ciclo0..9` (histórico dos ciclos de refinamento).
- `videos/congelamento-degelo.mp4`, `videos/congelamento-valvula-completa.mp4`, `videos/fluxo-interno.mp4`.
- `metricas-f42-final.json` (+ execuções 2 e 3 para a variância), `scripts/` (reprodução das capturas e métricas).
- Backup pré-missão verificado: `backups-codigo/pre-M-F4.2-20261221/` (SHA256SUMS, 0 falhas).

## Limitações e pendências

- A foto ainda tem aglomerados de cristais maiores e tom mais cinza com luz lateral; a nossa geada é mais regular.
- A válvula não tem tubo soldado como na foto, então o enquadramento só se aproxima. O lado F4.1 do comparativo
  usa capturas antigas da F4.1 nos ângulos dela.
- Ficaram sem uso, preservados: `frostCrystals.ts`, `public/textures/cryo` e as texturas antigas de gravação.
- Sem push, sem deploy, site comercial não iniciado. A aprovação estética é de Samuel.
