# 00 — Resumo executivo · Auditoria independente 03.1B.0

Auditoria somente-leitura do pipeline CAD → FreeCAD → Blender → GLB → Three.js do workspace `D:\REA SITES`. Nenhum arquivo original foi alterado; toda escrita ficou em `docs/auditoria-claude-03-1b/` (e testes de compressão no scratchpad temporário da sessão).

## Conclusão em uma frase

A perda de qualidade entre Blender e navegador **não é limitação do Three.js**: vem de dados que saem errados do Blender (materiais procedurais que o glTF não representa, um bug que gera texturas pretas, geometria CAD rasgada antes de suavizar) e de uma comparação feita em cenas diferentes (três tone mappers, luzes e câmeras distintas).

## Descobertas principais

1. **P0 — texturas pretas em produção.** `pbr_metals._save_array_png` define o colorspace depois de escrever os pixels; no Blender 5.3 isso zera a imagem. `valve-demo.glb`, carregado pela página `/experience/valvula-pro`, tem normal e metallic-roughness pretos (borracha e aço viram espelho, normais inválidas). Reproduzido em memória. Não identificado antes.
2. **Materiais procedurais não exportados.** `ShaderNodeMix` (tint), `ShaderNodeMapRange` (roughness) e projeção BOX ficam só no Blender. Explica a alavanca branca, o Generant rosado, os flanges pretos (roughness 0,034 em vez de 0,22–0,38) e o bronze manchado. O Antigravity achou só o Mix.
3. **Geometria CAD destruída pela ordem das operações.** Decimate antes do weld + EdgeSplit 40°: Shell_01 do Generant com 21 163 ilhas e 118 152 arestas de borda; vértices ×3,12; tangentes nulas (erro de validador). Explica facetas e fragmentação — já presentes no render do Blender.
4. **Comparador não compara o que diz.** Os três modos usam o mesmo GLB; o modo "otimizado" altera materiais (anisotropia forçada); câmera 12 % mais longe por vetor não normalizado; sem chão; texturas não liberadas na troca.
5. **Tamanhos**: texturas são 72–97 % dos GLBs. Teste real com gltf-transform: Camera_01 35,6 → 3,3 MB, Generant 25,7 → 2,2 MB, Válvula 69,5 → 8,3 MB (WebP + Meshopt). As três metas são viáveis em tamanho; a qualidade visual das saídas ainda não foi validada.
6. **Engine sólida na arquitetura** (desacoplamento, registro de recursos, Meshopt), com defeitos pontuais: `disposeSubtree` não libera texturas, Draco sem decoder, sem KTX2, controlador `Auto` que nunca sobe acima de "alto" em monitor 60 Hz, MSAA que nunca é usado.
7. **Catálogo zerado** porque as inspeções gravam em `validacao/` e nada funde de volta no catálogo.

## Avaliação de potencial

Com bake de materiais, pipeline CAD corrigido e cena de referência única, o nível da Camera_01 (o melhor resultado atual) é alcançável nos modelos industriais. Não declaro fidelidade de 100 % nem equivalência às referências Lumette: não há captura comparável nem aprovação humana.

## Próximo passo recomendado

Etapa 0 do `14-PLANO-MISSAO-03-1B.md`: corrigir o bug de colorspace, regenerar o GLB de produção e criar o portão automático que impede texturas uniformes e erros de validador de chegarem ao site.

## Índice

| Doc | Conteúdo |
|---|---|
| 01 | Arquitetura real e ferramentas |
| 02 | CAD / FreeCAD / Blender |
| 03 | Análise binária dos GLBs |
| 04 | Materiais PBR |
| 05 | Comparador WebGL |
| 06 | Engine |
| 07 | Auditoria visual |
| 08 | **Causas raiz dos 14 problemas + achado P0** |
| 09 | Otimização e metas |
| 10 | VFX, montagem, câmera |
| 11 | Automação de assets |
| 12 | Estratégia multiagente |
| 13 | MCPs |
| 14 | Plano ordenado |
| 15 | Limitações e pendências |
| Anexos | `inventario.json`, `analise-glb.json`, `matriz-problemas.csv`, `matriz-prioridades.csv`, `dados/`, `scripts/` |
