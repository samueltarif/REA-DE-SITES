# 15 — Limitações e pendências

## 1. Limitações desta auditoria (metodologia)

| Limitação | Efeito |
|---|---|
| Nenhum servidor iniciado (restrição da missão) | Vazamento de texturas (#14) e corrida do comparador confirmados por código, não medidos em execução. Enquadramento explodido da web (#13) é PROVÁVEL. |
| Sem GPU dedicada verificada; evidências existentes capturadas com SwiftShader | Nenhuma conclusão de desempenho (FPS, tempo de carga) é válida. |
| Saídas WebP/Meshopt não inspecionadas visualmente | Viabilidade das metas é de tamanho, não de qualidade. |
| KTX2 não testado (sem `toktx`) | Ganho de VRAM estimado, não medido. |
| Convenção de rotação do HDRI (Blender Z → Three.js Y) não validada | Item E7 permanece HIPÓTESE. |
| Causa das estrias anisotrópicas | PROVÁVEL (tangentes por ilha UV), sem reprodução isolada. |
| Avaliação visual feita por IA sobre PNGs existentes | Não substitui aprovação humana. |
| Bloco `<script>` dos `.vue` não medido isoladamente | Conformidade com limite de 200 linhas não confirmada para páginas. |

## 2. Classificação por tipo de limitação

| Tipo | Itens |
|---|---|
| Erros de implementação | Bug de colorspace (P0); Decimate antes do weld; EdgeSplit; câmera explodida fixa; vetor de câmera não normalizado; texturas não liberadas; corrida assíncrona; overrides de material no viewer; Draco sem decoder; controlador Auto; MSAA enganoso; catálogo sem sync; download inseguro; caminhos absolutos; offsets duplicados; água visível com peças explodidas. |
| Limitações de formato (glTF) | Não representa grafos procedurais (Mix, MapRange, BOX); exige UV; escala de UV via extensão obrigatória. |
| Limitações do Blender | Exportador não converte nós arbitrários; troca de colorspace em imagem gerada descarta pixels; tangentes MikkTSpace diferentes da direção de anisotropia padrão. |
| Limitações do Three.js | Sem iluminação por área com sombra suave equivalente ao Cycles; GI ausente (compensar com bake/AO); sombras por shadow map. |
| Limitações de hardware | VRAM de mobile (exp3 = 288–384 MiB não cabe com folga); WebP não alivia VRAM. |
| Limitações artísticas | Escolha de HDRI escuro; tints e remaps definidos "a olho" sem referência física; ausência de direção de cena única. |
| Limitações de modelos externos | GLB do fabricante com 22 015 arestas não-manifold e sem UV; Generant `SOMENTE_ESTUDO`; Camera_01 com marcas registradas. |
| Limitações da metodologia de teste | SwiftShader, DPR 1, recarga por modo, modos que não comparam otimização, sem métrica objetiva, câmeras diferentes. |

## 3. Pendências que dependem do usuário

1. Autorizar instalação de `toktx` (KTX-Software) e, se desejado, Playwright MCP / Context7.
2. Escolher a cena de referência (tone mapping e HDRI) — decisão de direção de arte.
3. Decidir sobre uso comercial de Camera_01 (marcas) e dos modelos Generant (licença de estudo).
4. Aprovação visual humana em cada etapa do plano.
