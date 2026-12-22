# 08 — Causas raiz dos 14 problemas observados (Fase H)

Legenda de evidência: **CONFIRMADA** (reproduzida ou medida), **PROVÁVEL** (mecanismo identificado no código, sem reprodução isolada), **HIPÓTESE**, **NÃO VERIFICÁVEL**.
Prioridade: P0 integridade · P1 visual significativo · P2 desempenho/escala · P3 refinamento.
Caminhos relativos a `D:\REA SITES\`. "Comparador" = `docs/missao-03-1a-asset-research/comparador-webgl/viewer.mjs`.

Diagnóstico feito primeiro de forma independente (código, binários GLB, `.blend` via Blender em background, imagens); confronto com os relatórios do Antigravity está ao fim de cada item.

---

## Achado extra P0 (não listado nos 14) — texturas procedurais pretas no GLB de produção

| Campo | Conteúdo |
|---|---|
| Sintoma | `valve-demo.glb` (usado em produção por `/experience/valvula-pro`) e `flange-demo.glb` carregam normal maps e metallicRoughness totalmente pretos. |
| Evidência | `dados/estatisticas-imagens.json`: todas as PNG 1024² de `biblioteca-3d/texturas/valve-demo/` e `flange-demo/` têm 20 726 B, RGB = 0, A = 255. Dentro do GLB público (3,64 MB) há 12 imagens e só 2 hashes únicos. Reprodução: `scripts/blender_test_pixels_colorspace.py` → média 0,0 com a ordem atual, 0,502 definindo o colorspace antes. |
| Arquivo | `3d-toolchain/scripts/blender/pbr_metals.py` |
| Função | `_save_array_png` |
| Linhas | 13–18 (`pixels.foreach_set` na l.17, `colorspace_settings.name` na l.18) |
| Causa raiz | CONFIRMADA. Trocar o colorspace de uma imagem gerada no Blender 5.3 depois de escrever os pixels regenera o buffer e descarta os dados; a imagem salva fica preta. |
| Confiança | Alta (reproduzido em memória, sem salvar). |
| Impacto | Normal (0,0,0) é um vetor inválido (normal map "aponta" para −X −Y −Z): o sombreamento fica corrompido. Roughness 0 em todo o material (canal G = 0) → borracha e metal viram espelho. Afeta a página comercial atual. |
| Correção | Definir `colorspace_settings.name` antes de `foreach_set` (ou `img.pack()`/`save()` com `alpha_mode` explícito) e validar após salvar (média e desvio de cada canal ≠ 0). Regenerar as texturas e os dois GLBs. |
| Risco de regressão | Baixo. Mudança de ordem; validar a aparência porque o material "correto" vai parecer diferente do que a equipe se acostumou a ver. |
| Teste de aceitação | Script de pós-exportação falha se algum canal de normal map tiver média fora de [0,35; 0,65] em R/G ou B < 0,7, ou se a imagem tiver só 1 cor. Captura WebGL da válvula sem espelho na borracha. |
| Prioridade | **P0** |
| Antigravity | Não identificado. |

---

## 1. Alavanca vermelha no Blender aparece branca no navegador

| Campo | Conteúdo |
|---|---|
| Sintoma | Em `exp3` a alavanca (RedGrip) é vermelha no Cycles e branca (#eeeae9) no Three.js. |
| Evidência | `dados/blender-exp3-valve-upgraded.json` (grafo do material: Image → `ShaderNodeMix` (tint) → Base Color). `analise-glb.json` exp3: material RedGrip com `baseColorTexture` = Plastic013A_Color sem fator de cor. Captura `docs/missao-03-1a-asset-research/evidencias/navegador/exp3-*`. |
| Arquivo | `3d-toolchain/scripts/experiments/pbr_library_loader.py` |
| Função | `build_cc0_pbr_material` |
| Linhas | 72–87 (nó `ShaderNodeMix` l.74–80) |
| Causa raiz | CONFIRMADA. O exportador glTF do Blender não converte `ShaderNodeMix` entre textura e cor; ele segue até a imagem e exporta a textura crua (Plastic013A é branca). O tint vermelho fica só no Blender. |
| Confiança | Alta. |
| Impacto | Cor de produto errada (identidade visual). |
| Correção | Para tints de cor: aplicar o tint no bake (gerar textura de cor já tingida) ou usar `baseColorFactor` multiplicativo (o glTF suporta Texture × Factor; o exportador reconhece `ShaderNodeMix` em modo MULTIPLY com cor constante, ou um nó RGB ligado a um Mix Multiply — validar com o exportador 5.3). Alternativa robusta: bake de Base Color com Cycles. |
| Risco de regressão | Médio: o multiplicativo escurece; precisa ajustar a cor alvo. |
| Teste de aceitação | Diferença ΔE2000 < 5 entre a cor média da alavanca no render Blender e na captura WebGL com a mesma iluminação neutra. |
| Prioridade | P1 |
| Antigravity | Identificou corretamente o Mix como causa (doc 16). |

## 2. Generant dourado no Blender, rosado no Three.js

| Campo | Conteúdo |
|---|---|
| Sintoma | Corpo do regulador puxa para cobre rosado na web. |
| Evidência | `analise-glb.json` exp2: material do corpo usa Metal008 Color crua (média #ab8366). No Blender o script mistura tint (0,76; 0,54; 0,22) a 0,72. |
| Arquivo / Função / Linhas | `pbr_library_loader.py` · `build_cc0_pbr_material` · 72–87 ; chamada em `exp2_industrial_cad.py` (atribuição dos materiais). |
| Causa raiz | CONFIRMADA. Mesmo mecanismo do item 1: o tint dourado não é exportado. Contribuem (PROVÁVEL) o tone mapping diferente (AgX exposição 1,08 na web vs AgX Medium High Contrast −0,10 EV no Blender) e a ausência do `MapRange` de roughness (reflexos mais nítidos amplificam a cor do HDRI). |
| Confiança | Alta para a cor; média para a contribuição do tone mapping. |
| Impacto | Material percebido errado (latão/bronze vira cobre). |
| Correção | Bake da cor final; alinhar tone mapping/exposição (ver item 11). |
| Risco | Baixo. |
| Teste | ΔE2000 < 5 na região de corpo, mesmo HDRI e exposição. |
| Prioridade | P1 |
| Antigravity | Parcial (citou o tint, não o tone mapping). |

## 3. Superfícies cilíndricas com reflexos facetados e faixas

| Campo | Conteúdo |
|---|---|
| Sintoma | Bandas e facetas nas partes cilíndricas do Generant (visíveis também no render macro do Blender perto dos cantos do hexágono). |
| Evidência | `dados/qualidade-geometrica.json` exp2: 126 968 vértices para 39 891 posições únicas (×3,12); 89,6 % das posições com normais divididas; ângulos de divisão p10/p50/p90 = 2,4°/9,7°/87,9°. `dados/blender-exp2-generant-4gdr500b.json`: Shell_01 com 119 963 vértices, 118 152 arestas de borda, 21 163 ilhas, 108 395 arestas "sharp". OBJ de origem do FreeCAD: só normais por faceta (`vn` = `f`). |
| Arquivo | `3d-toolchain/scripts/experiments/exp2_industrial_cad.py` |
| Função | `_prepare_cad_mesh` |
| Linhas | 48–60 (Decimate antes do weld), 63–89 (EdgeSplit 40° l.88–89) |
| Causa raiz | CONFIRMADA. (a) O OBJ do FreeCAD tem vértices duplicados por faceta; (b) o Decimate (ratio ≈ 0,24) é aplicado **antes** do `remove_doubles`, então colapsa uma malha desconectada, gerando triângulos finos e topologia rasgada; (c) o weld de 1e-5 depois não recupera; (d) o EdgeSplit a 40° com malha decimada marca quase tudo como aresta viva, criando divisão de normais em curvas suaves. Resultado: normais faceadas e faixas de reflexo. |
| Confiança | Alta. |
| Impacto | Perda de leitura de peça usinada; aspecto low-poly em close. |
| Correção | Weld (merge by distance ~1e-6 m em escala real) **antes** de qualquer decimação; normais ponderadas (Weighted Normal modifier ou "Smooth by Angle" ~30° com `sharp` apenas em arestas CAD reais); decimação planar/colapso só após weld, ou melhor re-tesselar no FreeCAD com `LinearDeflection`/`AngularDeflection` adequados e exportar com normais suaves. |
| Risco | Médio: weld agressivo pode fundir peças coincidentes; testar por shell. |
| Teste | Razão vértices/posições únicas < 1,4; < 5 % arestas de borda (exceto furos reais); captura macro sem bandas (aprovação humana). |
| Prioridade | P1 |
| Antigravity | Atribuiu a "tessellação" de forma genérica; não identificou a ordem Decimate→weld nem o EdgeSplit. |

## 4. Fragmentação visual nas conexões e roscas

| Campo | Conteúdo |
|---|---|
| Sintoma | Roscas e conexões com aparência picotada. |
| Evidência | Mesmas métricas do item 3; 17 triângulos degenerados; 6 "shells" minúsculos de 5,8 mm exportados; validador glTF: ERROR `ACCESSOR_VECTOR3_NON_UNIT` (tangentes de comprimento zero). |
| Arquivo / Função / Linhas | `exp2_industrial_cad.py` · `_prepare_cad_mesh` · 48–89 |
| Causa raiz | CONFIRMADA (mesmo mecanismo do item 3) + tangentes inválidas geradas em triângulos degenerados (MikkTSpace sem área) que corrompem o normal map local. |
| Confiança | Alta para a topologia; média para a contribuição visual das tangentes nulas. |
| Impacto | Detalhe mecânico ilegível. |
| Correção | Igual ao item 3 + remover degenerados (`dissolve_degenerate`) e shells < 1 mm antes de exportar; rodar `gltf-validator` como portão. |
| Risco | Baixo. |
| Teste | Validador sem erros; 0 degenerados; inspeção macro. |
| Prioridade | P1 |
| Antigravity | Não identificado. |

## 5. Reflexos excessivamente escuros nos flanges

| Campo | Conteúdo |
|---|---|
| Sintoma | Flanges de aço quase pretos na web. |
| Evidência | `analise-glb.json` exp3: flanges com Metal049A e roughness exportada média 0,034 (textura crua). No Blender o `ShaderNodeMapRange` remapeia para 0,22–0,38. |
| Arquivo / Função / Linhas | `pbr_library_loader.py` · `build_cc0_pbr_material` · 97+ (`ShaderNodeMapRange`) |
| Causa raiz | CONFIRMADA. O exportador não leva o `MapRange`; a roughness crua (quase 0) vira espelho perfeito. Num espelho, a cor vista é a do ambiente; com um HDRI escuro e sem chão, o espelho reflete preto. Contribui (PROVÁVEL) a ausência de chão/refletores de estúdio na web. |
| Confiança | Alta. |
| Impacto | Peça parece pintada de preto. |
| Correção | Bake do canal de roughness remapeado em textura ORM; ou fixar `roughnessFactor` e remover a textura quando o remap for apenas escala. |
| Risco | Baixo. |
| Teste | Roughness média do canal G no GLB dentro de ±0,05 do valor efetivo no Blender (amostrar o nó após o remap); captura com flange cinza-metálico legível. |
| Prioridade | P1 |
| Antigravity | Não identificado (atribuído à iluminação). |

## 6. Textura do bronze com manchas e desgaste exagerados

| Campo | Conteúdo |
|---|---|
| Sintoma | Bronze manchado/escuro na web. |
| Evidência | Blender usa `projection = "BOX"` em coordenadas Object (l.62–63); o glTF usa UV de `smart_project` × escala via `KHR_texture_transform` (`extensionsRequired`). Escalas diferentes → as manchas da textura Metal008 aparecem maiores e em outras posições. |
| Arquivo / Função / Linhas | `pbr_library_loader.py` · `_load_tex` dentro de `build_cc0_pbr_material` · 56–63 |
| Causa raiz | CONFIRMADA quanto à divergência de mapeamento; PROVÁVEL quanto ao peso visual (somada ao tint perdido e ao MapRange perdido, que tornam o bronze mais escuro e mais espelhado). |
| Confiança | Média-alta. |
| Impacto | Material parece sujo/oxidado, fora da intenção. |
| Correção | Unificar: bake com Cycles para UV própria (uma única fonte da verdade) ou usar a mesma projeção nos dois (UV em ambos, sem BOX). |
| Risco | Médio (UVs de CAD precisam de unwrap decente). |
| Teste | Sobreposição visual render × captura com a mesma câmera; manchas no mesmo lugar e escala. |
| Prioridade | P1 |
| Antigravity | Não identificado. |

## 7. Diferença de qualidade entre Camera_01 e os modelos industriais

| Campo | Conteúdo |
|---|---|
| Sintoma | Camera_01 parece "profissional"; válvula e Generant não. |
| Evidência | Camera_01 é um asset artístico (Poly Haven) com UV, texturas autorais bakeadas e normais limpas; validador só com aviso informativo. Os industriais vêm de CAD (sem UV, normais por faceta) e de materiais procedurais/remapeados que não sobrevivem à exportação. |
| Arquivo | Não é um bug único: pipeline CAD (`import_cad_meshes.py`, `exp2_industrial_cad.py`) + `pbr_library_loader.py`. |
| Causa raiz | CONFIRMADA. A diferença é de origem do asset, não do renderizador: o Three.js mostra bem o que recebe bakeado. |
| Confiança | Alta. |
| Impacto | Mostra que o caminho certo é "bake tudo o que for procedural". |
| Correção | Pipeline CAD → retopologia leve/weld → UV → bake Cycles → GLB. |
| Risco | — |
| Teste | Mesmo protocolo de captura para os três modelos; aprovação humana. |
| Prioridade | P1 (estratégico) |
| Antigravity | Reconheceu a diferença, mas classificou exp1 como "alta fidelidade 1:1", o que é superestimado (sem chão, produto pequeno, tone mapping diferente). |
| Limitação | Asset externo com marcas Leica/Summilux visíveis: risco de marca para uso comercial. |

## 8. Ausência de sombras de contato equivalentes

| Campo | Conteúdo |
|---|---|
| Sintoma | Produto "flutua" na web. |
| Evidência | Comparador: não há plano de chão; `shadowMap` habilitado (l.27–28) e luz com sombra (l.99–102) sem receptor. Câmera de sombra padrão ±5 m com mapa 2048 → texel ~5 mm, grosseiro para uma peça de ~14 cm. Engine: câmera de sombra fixa ±0,35 m (`lighting/lightingRig.ts` l.39–42) — adequada à válvula montada, mas pode cortar estados explodidos. |
| Arquivo / Função / Linhas | `viewer.mjs` `loadState` 76–110; `premium-web-lab/app/three/lighting/lightingRig.ts` 39–42 |
| Causa raiz | CONFIRMADA (ausência de receptor no comparador). Blender usa chão com material e luz de área (sombras suaves reais); WebGL usa luz direcional (sombra dura). |
| Confiança | Alta. |
| Impacto | Perda de escala e de realismo. |
| Correção | Chão com `ShadowMaterial` ou sombra de contato bakeada (textura AO no chão gerada no Blender — mais barato e mais fiel); ajustar câmera de sombra ao bounding box atual (incluindo explosão). |
| Risco | Baixo. |
| Teste | Captura lado a lado com sombra visível sob a peça; nenhuma sombra cortada em explode=1. |
| Prioridade | P1 |

## 9. GLBs com tamanhos excessivos

| Campo | Conteúdo |
|---|---|
| Sintoma | 35,6 / 25,7 / 69,5 MB. |
| Evidência | `analise-glb.json`: texturas = 96,65 % (exp1), 72,47 % (exp2), 94,83 % (exp3). Exp1: 9 PNG 2048² RGB; exp3: 18 imagens, 62,83 MiB, normais JPEG de 8–8,8 MB. Exp2: geometria 6,74 MiB por vértices triplicados e tangentes (2,03 MB). |
| Arquivo | Scripts de exportação (`exp1_artistic_model.py`, `exp2_industrial_cad.py`, `exp3_valve_upgrade.py`) — exportação sem compressão e com PNG em vez das versões JPG disponíveis. |
| Causa raiz | CONFIRMADA. Ausência de etapa de compressão; texturas 2K/4K PNG embutidas; geometria não soldada. |
| Impacto | Carregamento lento, VRAM 144–288 MiB (192–384 com mipmaps). |
| Correção | Ver `09-PLANO-DE-OTIMIZACAO.md`. |
| Teste | Metas de tamanho com inspeção visual aprovada. |
| Prioridade | P2 (P1 em mobile) |

## 10. Produto ocupando área pequena da tela

| Campo | Conteúdo |
|---|---|
| Evidência | Comparador l.137–139: distância por esfera envolvente (`size.length()*0.5`) × 1,15 e vetor de posição (0,65; 0,34; 0,85) com norma 1,123 → câmera 12 % mais longe do que o cálculo pretende. A esfera envolvente superestima objetos alongados (Camera_01 com alça). Capturas: produto em ~25–35 % da largura. |
| Arquivo / Função / Linhas | `viewer.mjs` · `loadState` · 132–139 |
| Causa raiz | CONFIRMADA (aritmética). |
| Impacto | Leitura de detalhe pobre; comparação injusta com o render Blender (lente 70 mm, enquadramento fechado). |
| Correção | Normalizar o vetor de direção; enquadrar pela caixa projetada no frustum (fit por bounding box no espaço da câmera) e igualar FOV/posição à câmera do Blender quando se compara. |
| Risco | Baixo. |
| Teste | Produto ocupa 60–75 % da maior dimensão do quadro. |
| Prioridade | P1 (metodologia de comparação) |

## 11. Divergências de iluminação e exposição

| Campo | Conteúdo |
|---|---|
| Evidência | Blender: AgX "Medium High Contrast", exposição −0,10/−0,12 EV, luzes de área + HDRI. Comparador: LIT usa ACES (l.90), OPTIMIZED usa AgX sem o look de contraste, exposição 1,08 (l.91), luzes direcionais (l.99–104); `environmentRotation.y = rotRad` (l.97) com rotação Z do Blender — convenção de eixo não verificada. Engine de produção: `NeutralToneMapping` (`core/rendererSetup.ts` l.26) + PMREM procedural, não HDRI. **Três tone mappers diferentes no projeto.** |
| Causa raiz | CONFIRMADA (configuração divergente). |
| Impacto | Toda comparação de cor/contraste fica inválida. |
| Correção | Definir uma "cena de referência" única: mesmo HDRI, mesma rotação (validar com um HDRI de teste assimétrico), mesmo tone mapping (AgX nas duas pontas, sem look, ou Neutral/Khronos PBR Neutral nas duas) e mesma exposição em EV. |
| Risco | Baixo. |
| Teste | Esfera cromada + esfera cinza 18 % renderizadas nos dois lados com diferença de luminância média < 5 %. |
| Prioridade | P1 |
| Antigravity | Doc 13 declara ACESFilmic e "alta fidelidade 1:1" — inconsistente com o código. |

## 12. Perda de propriedades de materiais procedurais

| Campo | Conteúdo |
|---|---|
| Evidência | Perdidos na exportação: `ShaderNodeMix` (tint), `ShaderNodeMapRange` (roughness: Metal049A 0,034 vs 0,22–0,38; Metal048A 0,09 vs 0,18–0,32; Metal032 0,408 vs 0,12–0,22; Rubber001 0,59 vs 0,80–0,94), projeção BOX. Anisotropia: direção radial padrão no Blender vs tangentes MikkTSpace por ilha UV no glTF (PROVÁVEL causa de estrias). Comparador força `anisotropy ≥ 0,35` em metais (l.120) — altera o material só na web. |
| Arquivo / Função / Linhas | `pbr_library_loader.py` 56–100; `viewer.mjs` 116–123 |
| Causa raiz | CONFIRMADA (limitação de formato + do exportador, agravada por implementação). |
| Correção | Regra: todo nó que o exportador não suporta → bake. Validador automático que compara parâmetros efetivos Blender × GLB. Não alterar materiais no viewer. |
| Prioridade | P1 |
| Antigravity | Identificou só o Mix. |

## 13. Componentes cortados em vistas desmontadas

| Campo | Conteúdo |
|---|---|
| Evidência | Blender: câmera explodida fixa `setup_camera((0.88, -1.08, 0.56), (0,0,0.14), lens 70)` em `exp3_valve_upgrade.py` l.132 → corpo cortado no render final (CONFIRMADA visualmente). Web: `core/commercialCameraDirector.ts` l.146–149 usa `radius` e `distanceScale` estático por capítulo, com `aspectPad` só para retrato; se `radius` vier do estado montado, offsets de até 0,165 m (`valveAssemblyManifest.ts` l.21) saem do quadro (PROVÁVEL). Offsets de explosão duplicados em `configs/valve-demo.json`, `valveAssemblyManifest.ts` e no script exp3 (com remapeamento de eixos). |
| Causa raiz | CONFIRMADA no Blender; PROVÁVEL na web. |
| Correção | Enquadrar a partir da caixa do estado-alvo (calculada com os offsets aplicados); fonte única de offsets (JSON gerado pelo Blender e consumido pela web). |
| Teste | Para explode ∈ {0; 0,5; 1} e aspectos 16:9, 4:3, 9:19,5: todos os vértices dentro do frustum com margem ≥ 5 %. |
| Prioridade | P1 |

## 14. Recursos gráficos não liberados nas trocas de modelo

| Campo | Conteúdo |
|---|---|
| Evidência | Comparador `clearSceneObjects` l.49–68: libera geometrias e materiais, **não** texturas (`material.dispose()` não libera texturas no Three.js). `loadState` assíncrono sem token de cancelamento (l.76) → duas trocas rápidas podem adicionar dois modelos e vazar o primeiro. Engine: `disposeSubtree` (`core/resourceRegistry.ts` l.106–123) diz liberar texturas, mas só chama `geometry.dispose()` e `material.dispose()`. A captura do Antigravity recarrega a página a cada modo, então nunca exercitou a troca. |
| Causa raiz | CONFIRMADA por leitura de código; vazamento em execução NÃO medido (sem servidor nesta auditoria). |
| Impacto | Com exp3 (288–384 MiB de VRAM por carga), 2–3 trocas podem esgotar GPU de notebook/mobile. |
| Correção | Percorrer as propriedades de textura de cada material e liberar; token de geração em `loadState`; teste que troca 20 vezes e confere `renderer.info.memory.textures` estável. |
| Risco | Baixo (cuidar de texturas compartilhadas). |
| Prioridade | P2 (P1 no comparador por invalidar medições) |
