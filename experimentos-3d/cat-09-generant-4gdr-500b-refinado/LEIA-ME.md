# Generant 4GDR-500B-V-C, versão visual refinada

**Aprovado visualmente por Samuel Tarif em 22/12/2026 (APR-0058) e congelado.** Hashes em `docs/catalogo-3d/generant-4gdr-500b-refinado-congelado.sha256`.
A licença do CAD continua só de estudo: geometria e imagens não vão para o GitHub.

Parte da versão aprovada (`../cat-09-generant-4gdr-500b`, congelada) e muda só três áreas, pedidas por Samuel Tarif em 22/12/2026 com base na foto do fabricante. O CAD oficial e a versão aprovada continuam intactos.

Ordem: `gerar_cad.py` (freecadcmd), `montar_glbs.py` (Blender), `conferir_glb.py` (Blender). As texturas e a plaqueta vêm da versão aprovada.

## Diferenças em relação ao CAD oficial

| Área | Medida | CAD oficial | Refinado |
| --- | --- | --- | --- |
| I. Saliência lateral | Altura sobre a flange, na face | 30,7 mm | 18,1 mm |
| | Largura na face | 18,3 mm | 12,4 mm |
| | Distância do eixo à face | 30,5 mm | 25,8 mm |
| | Topo e arestas | arredondamento largo | cantos de 4,2 mm, aresta de 0,7 mm e encontro de 1,2 mm |
| II. Ressalto sob a porca | Diâmetro | 22,2 mm, um degrau | tambor de 19,3 mm e anel de 20,9 mm, com sulco |
| | Encontro com o ombro | ombro usinado | ombro forjado, como na foto |
| III. Porta auxiliar da frente | Fechamento | sem tampão no CAD; a versão aprovada tinha um tampão estimado | aberta |
| | Rosca | sulcos do CAD | oito fios, 18 por polegada, conicidade 1:16 |
| | Fundo | fundo do CAD | furo de broca de 4 mm de diâmetro e 5 mm de profundidade |
| | Chanfro da boca | largo | estreito, 13,5 mm de diâmetro |

Correção de textura, sem mudar forma: a mancha clara na lateral das portas auxiliares e a faixa borrada no topo da flange saíram.

## Estimativas e limites

- Todas as medidas da coluna "Refinado" são leituras visuais da foto. Não servem para fabricação, instalação ou segurança.
- A foto é de uma unidade da família com outras proporções (mais parafusos na flange, sem manopla em T). A comparação vale para as formas, não para as medidas.
- A profundidade do furo de broca não aparece na foto: foi estimada. O furo não atravessa até a câmara interna.
- A rosca é feita de sulcos em anel, como a do próprio CAD, e não de uma hélice contínua.
- A altura do ressalto ficou limitada a 3,3 mm porque a porca não podia sair do lugar.
- A porta de trás continua com o tampão: só a circulada na imagem foi aberta.

## Conferência

- `validador/conferencia_glb.json`: fora das três áreas o desvio em relação ao CAD é o mesmo da versão aprovada (mediana de 0,002 mm; 99% abaixo de 0,18 mm).
- Só `Corpo` e `Camara_Superior` mudaram; as outras peças têm malha idêntica à aprovada. O tampão da frente saiu.
- `testes/`: roteiros das imagens de `comparacao/`.
- Licença: SOMENTE_ESTUDO. Publicar a geometria exige autorização da Generant.
