# HEROSE 01331.2533.000: estudo 3D local (item 02 do catálogo)

Situação: aprovado visualmente por Samuel Tarif com ressalvas técnicas em 2026-12-22 (PRM-0031). Geometria preservada como
entregue. Nada foi integrado aos sites, commitado ou publicado.

## Altura H

**H = 140 mm é a dimensão nominal documentada.** Na foto e no desenho, em escala, o topo do volante fica a cerca de 128 mm do
eixo das bocas. Por isso o modelo tem 127,9 mm na posição fechada e 140,0 mm na aberta. A altura fechada de 127,9 mm e o curso
de 12,1 mm são **hipóteses visuais do modelo** e não devem ser atribuídos ao fabricante.

## Medidas

| Medida | Origem | Tabela | GLB reimportado |
|---|---|---|---|
| FF | tabela | 115 | 115,0 |
| B, diâmetro de giro do volante | tabela | 100 | 100,0 |
| H, a partir do eixo das bocas | tabela, dimensão nominal | 140 | 140,0 na posição aberta |
| Altura fechada | hipótese visual | não informada | 127,9 |
| Curso | hipótese visual | não informado | 12,1 |
| S2, porca | tabela | 30 | 30,0 |
| Boca, conexão ISO | hipótese para a prévia | 33,7 × 2,0 | 33,68 (facetas da malha) |
| Massa | tabela, cerca de 2,0 kg | 2,0 | cerca de 1,74 kg estimados pelo volume |

Estimados pela foto: bojo, pescoço, ressaltos das bocas, nervuras, placas, colar, cone do cubo e parafusos.
Estimados pelo corte: peças internas (ilustrativas). Estimados sem referência: passo da rosca (3 mm) e curso.
Os valores estão em `pecas_01331.py`, separados em DOC (documentado), FOTO, CORTE e EST (estimado).

## Reaproveitado da 01321 (M-F5.1)

Somente em cópia: malha do volante com as gravações HEROSE e materiais PBR. Na cópia, o cubo foi rebaixado e recebeu saia
cônica, o aro ficou 7% mais alto e os três lados curtos ficaram mais côncavos, como na foto. Corpo, placas, colar, porca,
haste e parafusos foram modelados de novo, porque diferem da 01321. Não havia CAD local da variante exata.

## Testes

- FreeCAD: peças válidas, corpo em um único sólido; sem interferência com a haste fechada, a meio curso e aberta.
- GLBs reimportados no Blender: escala, pivôs no eixo e normais corretos; plaqueta independente.
- Giro: 25 posições entre fechada e aberta (4,03 voltas), sem contato do volante, da porca e da arruela com as peças fixas.
- Validador existente (COMMERCIAL_WEB, `--strict`), nos dois GLBs: 0 falhas e 17 avisos, "aprovado com ressalvas".
  **O modo estrito trata aviso como falha e encerra com código 1.** Os tipos de aviso também aparecem na 01321 aprovada.
- Silhueta contra a foto: 96% de coincidência abaixo do volante e 78% na faixa do volante. O volante branco sobre fundo
  branco reduz essa medida, mas parte da diferença é real.
- Originais: os GLBs do site estão sem alteração no Git.

## Ressalvas

- O contorno do volante é próximo, não idêntico: o aro da foto é mais ondulado.
- O bronze do modelo é menos rosado que o da foto; foi mantido o material da 01321. A luz do comparativo é aproximada.
- Avisos principais: UV do volante (veio da malha fornecida), geometria sem compressão e texturas uniformes grandes.
- O corpo tem 40 arestas não fechadas no GLB de computador e 25 no de celular, sem defeito visível nas vistas renderizadas.
- Não testado em celular físico.

## Pendências para a otimização conjunta do catálogo

Etapa futura, só com pedido de Samuel, sem mudar a geometria aprovada nem relaxar critérios:

- Malha: arestas não fechadas no corpo e UV do volante.
- Escala: 1 mm = 0,0045 unidade; o padrão glTF seria 0,001 (metros).
- Compressão: geometria sem Meshopt e texturas uniformes grandes.
- Validação estrita: encerra com código 1 por causa dos 17 avisos.

## Arquivos

- Fontes: `herose-01331-2533-000.blend`, `cad/herose-01331-2533-000.FCStd` e `.step`
- Computador: `glb/herose-01331-2533-000-desktop.glb` (3,50 MB, 112.426 triângulos)
- Celular: `glb/herose-01331-2533-000-mobile.glb` (2,75 MB, 84.871 triângulos)
- Plaqueta: nó `Plaqueta_Codigo`, que pode ser ocultado ou removido
- Imagens: `comparacao/01` a `04`; relatórios: `validador/` e `comparacao/conferencia_glb.json`

Ferramentas: FreeCAD, Blender e Playwright locais, por linha de comando. Os MCPs de Blender, FreeCAD, Fetch e Context7
não foram usados; shadcn/ui e Supabase não se aplicam.
