# 17 — Recomendações Objetivas para a Próxima Missão

Com a infraestrutura autônoma de pesquisa (`skills/3d-asset-research`), o catálogo inicial (`45` ativos verificados em `480,37 MB`), os materiais CC0 e a prova comparativa Cycles vs WebGL concluídos, recomenda-se focar a próxima missão em **otimização de entrega WebGL e construção de ativo industrial hero próprio**:

## 1. Frente Técnica 1 — Pipeline de Baking & Compressão WebGL (< 5 MB por ativo)

1. **Baking automatizado Cycles -> Principled Puro**: implementar script em `3d-toolchain/` que faça *bake* de qualquer nó `Mix`, curvatura ou sujeira para mapas `BaseColor` + `ORM` (Occlusion/Roughness/Metallic) conectados diretamente ao `Principled BSDF`, garantindo fidelidade 1:1 no `glTF 2.0` (eliminando casos como a alavanca branca do Exp 3).
2. **Compressão WebP / KTX2 + Draco/Meshopt**: usar as bibliotecas já presentes em `D:\REA SITES\blender.shared\` (`bf_intern_draco_bridge.dll`, `bf_intern_meshopt_bridge.dll`) e redimensionamento para `1K/2K` WebP/KTX2 visando reduzir `exp3-valve-upgraded.glb` de `69,5 MB` para `< 6 MB`.

## 2. Frente Técnica 2 — Modelo Industrial Multi-Componente Próprio ou Licenciado

3. **Desenho paramétrico + detalhamento hard-surface**: usar o FreeCAD + Blender não como "envelope único", mas para modelar um regulador ou válvula original multi-peça com câmara interna, mola helicoidal real, diafragma elastomérico, anéis e roscas nítidas — aproveitando os dados dimensionais estudados nos CADs `Generant` (sem copiar arquivos proprietários) e aplicando nossos `16` materiais CC0 do `ambientCG`.
4. **Limpeza de marca em modelos de referência**: caso deseje usar `Camera_01` ou `brass_blowtorch` em vitrines demonstrativas públicas do portfólio, remover inscrições de marca registrada nas texturas de `Camera_01` e ocultar *bone widgets* (`wdg_*`) na exportação de `bench_vice_01` e `alarm_clock_01`.

## 3. Frente Técnica 3 — Integração Controlada no `premium-web-lab`

5. Após aprovação humana das capturas da `galeria-visual.html`, conectar os presets CC0 aprovados (`Metal008`, `Metal049A`, `Metal032`, `Metal048A`, `Rubber001`, `Ice003`) e o carregador `HDRLoader` (`studio_small_09`, `photo_studio_01`) aos laboratórios e à experiência comercial preservada no commit `78d4707`.
