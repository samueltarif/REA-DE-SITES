# M-F5 — Site 02: S. Tarif Industrial

Data: 2026-12-22 · Executor: Claude Code · Situação: entregue, **aguardando revisão estética de Samuel Tarif** (nenhuma aprovação registrada).

- URL local: http://127.0.0.1:3150/industrial (produção). Para religar: `scripts/servir.ps1`.
- Vídeos: `videos/site02-computador.mp4` e `videos/site02-celular.mp4` (navegador real, sem edição, ida e volta).
- Comparativo das 10 cenas em três telas: `comparativo-10-cenas.jpg`.

## O que o site faz

A rolagem controla a temperatura: +20 °C, orvalho, congelamento, −196 °C, corte, passagem da câmera pelo interior, anatomia, degelo e volta ao metal seco. Fundo, luz, largura e peso da letra seguem a mesma temperatura. A abertura começa em −196 °C e descongela em 4 s. O ponteiro ou o toque derrete a geada, que volta em segundos. Celular e tablet têm câmera e composição próprias.

## Medições (Intel UHD, Chromium sem janela, produção local)

| Tela | Rodadas | Mediana por cena | Pior p95 por cena | Pior quadro isolado |
|---|---|---|---|---|
| 1440×900 | 3 | 59,9 qps | 33,4 ms (cena 5, rodada 1) | 50 ms |
| 390×844, densidade 2 | 3 | 59,9 qps | 33,4 ms (cena 5, rodada 1) | 67 ms |
| 820×1180 | 3 | 59,9 qps | 33,4 ms (cena 9, rodada 3) | 117 ms |

- A meta de p95 é 33 ms. Nas demais medições o p95 ficou perto de 16,8 ms; os 5 casos de 33,3–33,4 ms (de 105) equivalem a um quadro perdido e **ultrapassam a meta por fração de milissegundo**. Uma medição preliminar, antes dos últimos ajustes, teve quadro isolado de 167 ms.
- Carga até a cena aparecer: 3,8 a 5,4 s, medida em servidor local. Depois vem a abertura de 4 s.
- No computador a resolução adaptativa não atuou (densidade 1 do início ao fim); por isso não houve rodada separada de resolução fixa.
- Memória: 10 percursos, 21,7 → 21,8 MB, um só canvas. Nenhum erro de console em produção.

## Verificações

- Reversibilidade: 10 posições na ida e na volta; cores, temperatura e textos iguais (maior diferença 0,014 de opacidade).
- Contraste medido contra os pixels reais: mínimo 4,49:1, no título grande da cena 5 em computador (texto grande exige 3:1); textos pequenos a partir de 5,4:1.
- Teclado, formulário demonstrativo sem envio, movimento reduzido e versão sem 3D: conferidos.
- pt-BR e assinatura: verificadores estático e em execução com PASS.
- Site 01: 14 capturas antes e depois; nenhum pixel com diferença visível (média máxima 0,013 de 255).
- Limite de linhas: PASS. Testes unitários existentes: 42 de 42. Não foram criados testes unitários próprios do Site 02.

## Pendências e limitações

1. Celular físico não testado (ERR-0042): os números de celular são emulação neste computador.
2. O auditor de colisão por pixels da M-F3.7 não foi usado; a sobreposição foi conferida por inspeção das capturas e por medição de bordas atrás dos textos. Em telas em pé, partes da válvula se dissolvem atrás de alguns títulos, de propósito.
3. A cavidade interna usa sombreamento aproximado (limite registrado na M-F2); o fluxo é ilustrativo, não simulação.
4. O formulário não envia mensagens. A página está com `noindex`.
5. Dados técnicos aparecem como referência, com aviso demonstrativo.

## Arquivos

Código em `src/components/site-industrial/`, `src/app/industrial/`, `src/engine/site/storySpline.ts` e imagens em `public/images/industrial/`. Único arquivo existente editado: `FizziShell.tsx` (rota isolada). Seis texturas de gravação e placa sem uso saíram de `public`, com cópia conferida em `backups-codigo/M-F5-20261222/texturas-retiradas`.
