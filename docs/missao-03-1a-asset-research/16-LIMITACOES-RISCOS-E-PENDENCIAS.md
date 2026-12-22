# 16 — Limitações Reais, Riscos e Pendências

Registro objetivo de todas as restrições técnicas, jurídicas e operacionais encontradas durante a execução real da Missão 03.1A — sem omissões e sem contornos indevidos.

## 1. Limitações de fontes e licenciamento

1. **Bloqueios HTTP / login em bibliotecas populares**: `TraceParts` (`403`), `3Dfindit` (`403`), `GrabCAD` (`403`), `TurboSquid` (`403`), `Parker Hannifin` (`403`) e `3DTextures.me` (`403`) exigem sessão autenticada, cookies ou bloqueiam automação anônima. Nenhum cadastro automático ou bypass foi realizado.
2. **CADs de fabricante têm escopo jurídico `SOMENTE_ESTUDO`**: todos os `420` modelos indexados (e os `6` pares baixados) da Generant carecem de licença explícita autorizando redistribuição pública em WebGL comercial sem consulta prévia ao fabricante.
3. **CADs públicos vêm sem mecanismos internos**: os `6` arquivos `.STEP` inspecionados via `FreeCAD 26.3.0` contêm `solids = 1` (bloco externo fechado). O `4GDR-500B.glb` pré-gerado pelo fornecedor também chegou sem UVs e com `22.015` arestas não-manifóldicas.
4. **Marca registrada em ativo CC0 (`Camera_01`)**: apesar de publicado sob CC0 na Poly Haven, as texturas contêm inscrições **`LEICA`** e **`SUMMILUX-M`**, exigindo remoção/edição de marca antes de uso em site comercial público.

## 2. Limitações de pipeline gráfico e ferramentas

5. **Exportação glTF de nós Blender (`ShaderNodeMix`)**: comprovado visualmente no Experimento 3 (`comp-exp3-blender-vs-webgl.png`): nós `ShaderNodeMix` aplicados sobre `Plastic013A` aparecem corretamente no Cycles, mas não são bakeados pelo exportador glTF 2.0, resultando na alavanca branca/cinza no Three.js.
6. **Peso elevado de GLBs com PNG 2K embutido**: `exp1-camera-01.glb` (`35,62 MB`) e `exp3-valve-upgraded.glb` (`69,48 MB`) excedem orçamentos típicos de carregamento inicial WebGL (`< 5–8 MB`), exigindo etapa dedicada de compactação (JPG/WebP/KTX2 + Draco/Meshopt).
7. **Renderização headless via SwiftShader**: o ambiente de validação automatizado Chromium roda sobre `ANGLE Vulkan SwiftShader` (emulação CPU), explicando tempos de carga de `11–14 s` nos cenários HDRI; testes finais de frame time precisam ocorrer também com aceleração de hardware real ou navegador interativo do usuário.
8. **MCPs externos com indisponibilidade parcial**: `context7` retornou `TypeError: fetch failed` na chamada `query-docs` (mitigado por leitura direta dos arquivos do `three@0.186.0` instalados localmente); `TestSprite` permaneceu não utilizado por indisponibilidade/não aplicabilidade.
