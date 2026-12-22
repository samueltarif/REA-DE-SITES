# 13 — Comparativo Técnico: Blender Cycles (AgX) vs Three.js WebGL2 (Navegador)

Comparação executada em ambiente isolado (`D:\REA SITES\docs\missao-03-1a-asset-research\comparador-webgl\`, Three.js `0.186.0` + `PMREMGenerator` + `ACESFilmicToneMapping`) e capturada via Playwright Chromium em `1440x900` com `0` erros de console (`evidencias/metricas/webgl-compare-metrics.json`).

## 1. Telemetria real medida no navegador vs inspeção Blender GLB

| Experimento | Meshes | Triângulos | Tamanho GLB (bytes) | Draws (`raw` -> `opt`) | Load (`raw` -> `lit` -> `opt`) | Driver WebGL Medido |
| :--- | :---: | ---: | ---: | :---: | :---: | :--- |
| **Exp 1 (`Camera_01`)** | `2` | `26.987` | `35.621.200` | `10` -> `15` | `1.299 ms` -> `14.839 ms` -> `11.570 ms` | ANGLE SwiftShader (software) |
| **Exp 2 (`Generant 4GDR-500B`)** | `7` | `81.996` | `25.693.008` | `7` -> `14` | `625 ms` -> `966 ms` -> `831 ms` | ANGLE SwiftShader (software) |
| **Exp 3 (`Válvula V-08 Upgrade`)** | `9` | `80.068` | `69.478.040` | `9` -> `18` | `2.622 ms` -> `13.851 ms` -> `14.349 ms` | ANGLE SwiftShader (software) |

*Nota rigorosa*: O renderer detectado pelo Playwright headless foi **`ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)`** (`isSwiftShader: true`). Os tempos de carregamento (`11,5 s` a `14,3 s` nos modos HDRI/otimizado com `18` texturas PNG) refletem decodificação CPU + upload de PMREM em SwiftShader e não representam GPU dedicada (`Intel UHD` local ou placas discretas de usuários finais).

## 2. Achados visuais críticos entre Blender Cycles e Three.js (`comparativos/*.png`)

1. **Exp 1 (`comp-exp1-blender-vs-webgl.png`) — Alta fidelidade 1:1**: como as texturas da `Camera_01` foram pintadas e *baked* em mapas diretos pelo autor original (`Camera_01_body`, `lens`, `strap`), o Three.js WebGL2 reproduziu couro, desgastes de latão nas quinas e reflexos da objetiva com excelente proximidade ao Cycles.
2. **Exp 2 (`comp-exp2-blender-vs-webgl.png`) — Latão mais brilhante e frio no WebGL**: o mapa de cor direto + `envMapIntensity` amplificou reflexos nos chanfros fresados sob `ACESFilmic`, mantendo ótima leitura das roscas FNPT, porém com menor suavidade de queda de sombra (*shadow penumbra*) do que o piso infinito Cycles.
3. **Exp 3 (`comp-exp3-blender-vs-webgl.png`) — Divergência comprovada de grafo de shader (`ShaderNodeMix`)**:
   - **No Blender Cycles**, a alavanca (`Valve_ActuatorWheel`) ficou vermelho-carmesim porque o grafo combinou `Plastic013A` + `ShaderNodeMix (RGBA)` antes do `Principled BSDF`.
   - **No Three.js WebGL2**, a mesma alavanca renderizou **branca/cinza clara** (cor original do `Plastic013A_2K-JPG_Color.jpg`), comprovando na prática que o exportador **glTF 2.0 do Blender não avalia/bakes nós intermediários `ShaderNodeMix`** na textura de saída.
   - **Corpo e flanges do Exp 3**: bronze (`Metal008`), castelo em latão (`Metal048A`) e flanges em inox (`Metal049A`) mantiveram resposta PBR metálica muito mais rica que na Missão 03 original, mas os flanges escureceram em ângulos rasantes sem área lateral de preenchimento equivalente ao rig de 3 softboxes do Cycles.

## 3. Recomendações de paridade para produção web

- **Regra de ouro Blender -> WebGL**: evitar qualquer nó `Mix` ou `ColorRamp` não suportado pelo padrão `glTF-Blender-IO` sem antes **executar `Cycles Bake` para mapas `Albedo`/`ORM`** ou usar `BaseColorFactor` direto no `Principled BSDF` / ajuste em runtime no Three.js.
- **Orçamento de payload**: reduzir mapas 2K PNG embutidos (`35,6 MB` no Exp 1 e `69,5 MB` no Exp 3) para `1K/2K` WebP ou KTX2 (Basis Universal) antes de publicar em produção comercial.
