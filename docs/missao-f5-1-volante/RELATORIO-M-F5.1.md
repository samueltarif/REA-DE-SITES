# M-F5.1: volante HEROSE e correções da 01321.2533.002 no Site 02

Pedido: PRM-0028 (Samuel Tarif, 2026-12-22). Executor: Claude Code. Sem commit, push ou deploy. Sem aprovação registrada.
URL local: http://127.0.0.1:3150/industrial

## Mudanças

| Peça | Antes (v3) | Depois | Foto da ficha |
|---|---|---|---|
| Volante | trilobado autoral | malha fornecida, 100% dos vértices preservados, giro Ø 100,0 mm | não se aplica |
| Cubo sob o volante | cilindro Ø 28 | cone Ø 24,4 → 17,5 | 24,5 → 17,5 |
| Haste exposta (fechada) | 19 mm | 11,0 mm | 11,0 mm |
| Porca da gaxeta | sextavado de 18 mm com ressalto e aba | sextavado liso de 16,5 mm, entre faces 30 | 16,5 mm / 30,0 |
| Tubo e colar | Ø 29 com boca alargada | Ø 21,2, rebaixo Ø 17,2 × 3,8 mm | 21,2 / 17,2 / 3,8 |
| Anel de bronze | dois degraus, Ø 38,4 e 24 mm de altura | um degrau, Ø 28,1 e 14,7 mm | 28,1 / 14,8 |
| Placa de bronze / inox | 11,8 / 10,0 mm | 12,8 / 14,1 mm | 12,8 / 14,1 |
| Pescoço | reto, filete seco | curto, concordância de 4,5 mm | visual |

- O cubo da malha fornecida acaba 10,6 mm abaixo da face superior e quase não afunila. O cone foi somado à montagem, sem deformar a malha nem a haste.
- A haste não mudou. Quadrado de 7,0 mm da haste no furo nominal de 7,0 mm. Porca e arruela seguem como peça separada. Pivôs, curso (12,5 mm), sentido e ordem da desmontagem são os mesmos.
- O castelo ganhou um rebaixo interno: na v3 o obturador aberto entrava 3,8 mm nele.
- Site 02 usa GLBs próprios (`public/models/s-tarif-industrial`). Os do laboratório têm o mesmo hash de antes.
- Código: `IndustrialValve.tsx`, `heatTrail.ts` (raio do tubo), `valveShading.ts` (sem volume de gelo na espiga interna do castelo). As 20 imagens estáticas foram refeitas, porque a válvula aparece em todas.

## Documentado e estimado

- Documentado (CR_01321): H 370, FF 115, RA 33,7 × 2,0, B 100, S1 7, S2 30.
- Medido na foto da ficha: câmera ajustada só por RA e FF, erro de até 1,3 px. S2 não entrou no ajuste e saiu 30,0 mm. Leitura estimada em ±0,4 mm. A foto é da versão H 270; as alturas do topo receberam +100 mm.
- Estimado: furos internos, mola, gaxeta, ressalto entre placas, raios, fixador do volante, perfil do volante fornecido.

## Medições

| Item | Antes | Depois |
|---|---|---|
| GLB computador / celular | 3308 / 2420 KB | 3702 / 3027 KB |
| Triângulos computador / celular | 110.627 / 74.534 | 117.614 / 90.220 |
| Abertura da cortina, 3 rodadas alternadas (1440×900) | 5,4 / 4,3 / 3,9 s | 5,2 / 4,3 / 3,9 s |
| FPS mediano (1440×900) | 59,9; uma cena a 30 em uma rodada | 59,9 em todas |
| p95 máximo (1440×900) | 50,1 ms | 33,4 ms |
| Medidas de p95 acima de 33 ms (1440×900) | 4 de 33 | 6 de 33 |
| Pior quadro isolado (1440×900) | 50 ms | 317 ms, uma vez, na cena 9 |
| Memória JS em 10 percursos | 21,7 → 21,8 MB | 22,9 → 23,0 MB |

- Alternância: mesmo código, trocando só o GLB (`scripts/perf-ab.mjs`). O computador oscila entre rodadas, então diferenças pequenas não são conclusivas.
- As malhas finais ganharam cerca de 400 triângulos no tubo (1.200 no celular) depois dessa medição.
- 390×844 (emulado, DPR 2): 59,9 fps e p95 até 16,8 ms em 3 rodadas, com uma versão do GLB um pouco mais pesada que a final. A memória também foi medida nessa versão.
- Interferência no CAD com curso 0, 6,25 e 12,5 mm (haste, obturador e cubo contra castelo, tubo, porca e junta): nenhuma.
- Validador de GLB: aprovado com ressalvas, 0 falhas. Avisos P2: 1 no computador, 5 no celular (UV do volante, que não usa textura, e bordas abertas por decimação, já presentes na v3).
- Tipos, build, 42 testes, limite de linhas (173 arquivos), pt-BR e assinatura: passaram.
- Reversibilidade: diferença máxima 0,014. Site 01: 14 capturas sem diferença visível. Laboratório: sem erros e com o modelo original.

- Blender, FreeCAD e Playwright foram usados por linha de comando, sem MCP. shadcn/ui e Supabase não se aplicavam. Nada foi instalado.

## Pendências

- Revisão estética de Samuel.
- Diferenças medidas e não alteradas, por não estarem no pedido: placas com 64 mm de lado (foto: cerca de 54,6), bojo mais fundo que o da foto, sem o degrau junto às bocas e sem a pequena nervura sob a placa.
- Celular físico não testado.
- Correspondência exata do volante com a peça de alumínio não confirmada (ver LEIA-ME do pacote).
- Na memória, a missão consta como planejada: o início exige registro de aprovação, e o pedido foi não registrar.

Refazer: `experimentos-3d/f5-1-volante-herose/{medir_foto,gerar_cad,montar_glbs}.py`. Reverter: `backups-codigo/M-F5.1-20261222`.

## Encerramento (2026-12-22)

O texto acima é o da entrega. Depois dela, Samuel aprovou visualmente a M-F5 e a M-F5.1 com ressalvas técnicas (PRM-0029, APR-0050 e APR-0051). Commit local `5bef055`, sem push ou deploy. Missão regularizada na memória. Pendências: ERR-0093 (desempenho) e ERR-0094 (celular físico).
