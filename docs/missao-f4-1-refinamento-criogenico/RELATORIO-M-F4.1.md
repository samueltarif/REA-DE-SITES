# M-F4.1 — Refinamento artístico e realismo industrial (válvula criogênica S. Tarif)

Data: 2026-12-21 · Executor: Claude Code · Autorização: APR-0042 (INÍCIO APROVADO).
Situação: **implementado, aguardando revisão estética de Samuel Tarif** (nenhuma aprovação registrada).

URL local: `http://127.0.0.1:3150/lab/criogenico` (`next start -p 3150` do build atual).

## 1. Evidências (tudo nesta pasta)

| Item | Onde |
|---|---|
| 14 comparativos pedidos + 3 extras (fundo claro macro, celular repouso/congelado) | `comparativos/01..17-*.jpg` (antes à esquerda, depois à direita) |
| Foto oficial × modelo F4 × modelo v2 (mesmo ângulo, Cycles 48 amostras) | `comparativos/00-referencia-vs-modelo.jpg`, `renders/` |
| Capturas brutas | `capturas/antes/`, `capturas/depois/` |
| Vídeo desktop / celular (demonstração completa) | `videos/demo-desktop.mp4`, `videos/demo-celular.mp4` (+ `.webm` originais) |
| Métricas comparáveis (mesmo script, mesma GPU) | `metricas-antes.json`, `metricas-depois.json`, `perf-isolamento-depois.txt` |
| Validador de assets | `validador/` (relatório HTML, CSV, JSON) |
| Requisitos pt-BR + assinatura | `requisitos/` |
| Não regressão do Site 01 | `regressao-site01/` |
| Scripts reproduzíveis | `scripts/` (capturar, perf-isolar, gravar-videos, comparativos, prancha_referencia) |

## 2. O que mudou

**Geometria (FreeCAD v2 → Blender v2)** — `experimentos-3d/f4-criogenico/freecad/v2/`, `cad-v2/` (FCStd, STEP, OBJ, manifesto).
- Variante definida: **globo convencional 01321 .001 (solda topo)**. A mola de retenção (item 12, exclusiva da versão globo/retenção) foi **removida**; antes estava misturada.
- Corpo fundido: casca ovóide por loft de 6 seções que se funde aos tocos de solda (antes: esfera + cilindros); pescoço com concordância R4, almofada quadrada com R1,2, chanfro de solda.
- Castelo: flange quadrada de bronze com quatro parafusos Allen M10 (cabeça cilíndrica com sextavado interno, como na foto), junta, colar, tubo de extensão com alargamento, câmara de gaxeta, rosca do prensa-gaxeta, mola de carga viva, porca sextavada chanfrada.
- Manobra: obturador em latão CW614N com pino, vedação PTFE, haste com rosca trapezoidal (passo 5: 2,5 voltas = curso 12,5 mm), quadrado S1 = 7 igual ao furo do cubo, **volante trilobado de alumínio com 3 janelas** (antes: roda redonda com aro), porca M6 e arruela.
- Cotas confirmadas × estimadas em `cad_manifest.json` (FF 115, H 370, RA 33,7, S1 7 confirmadas; bojo, flange, PCD, sede, tubo, volante estimados por proporção da foto).
- Gravação S. Tarif: letras rebaixadas e escurecidas conformadas por projeção de raios sobre o corpo, sem borda nem placa (antes: adesivo flutuante). Nenhuma certificação reproduzida.
- GLB desktop 3,42 → 3,59 MB; celular 2,94 → 2,68 MB; 17 draw calls; 111 587 / 75 494 triângulos.

**Materiais por processo** (`src/engine/vfx/glsl/finishGlsl.ts`): CF8 fundido (variação de fundição, micro-relevo), inox usinado (marcas de torno com antisserrilhado), latão/bronze (variação tonal e oxidação discreta), alumínio fundido (granulado). Antes: texturas de ~1 KB de cor chapada.

**Congelamento** (`frostGlsl.ts`, `cryogenicShader.ts`, `frostShell.ts`, `frostCrystals.ts`, `frostNoise.ts`, `cryogenicFrost.ts`):
- 10 estágios térmicos (ambiente → resfriamento → condensação → gotas → cristais → crescimento → acúmulo → avanço pelo tubo → −196 °C → degelo/escoamento); topo mais quente.
- Transição metal → filme úmido → gotas (Voronoi) → véu translúcido → geada densa; cobertura irregular em aglomerados, frente de avanço orgânica, mais acúmulo em faces voltadas para cima; o metal continua aparecendo entre as placas.
- Volume real: casca deslocada pela normal com recorte orgânico e transparência estocástica (silhueta ramificada nos closes); cristais dendríticos hexagonais instanciados sobre a superfície (substituem os octaedros soltos); brilhos dependentes do ângulo.
- Faces de corte e cavidade interna ficam sem geada.

**Névoa** (`cryoMist.ts`): sopros em GPU com turbulência tipo curl, queda junto ao corpo frio, espalhamento no piso e dissipação; somem perto da câmera; não são mais cortados pelo piso.

**Fluxo interno** (`cryoFlow.ts`): três linhas de corrente em tubo com traços animados, seguindo entrada → sob o obturador → sede → saída; a passagem sob o obturador se comprime com a abertura e o fluxo para quando fechado; fica dentro das passagens (antes: esferas azuis).

**Mecânica** (`cryoDemoTimeline.ts`, `cryoValveSpec.ts`, `CryoModel.tsx`): desmontagem em sequência real (porca do volante → volante → porca da gaxeta → … → sede), cada peça sai acima da anterior sem atravessar outra, com aceleração e desaceleração; abertura e explodida manuais com inércia; retorno exato à posição de repouso; haste e volante giram juntos (2,5 voltas), obturador só translada.

**Enquadramento**: "Vista geral" e "Ângulo da referência" usam ajuste automático à caixa da montagem; a vista explodida inteira cabe no desktop e no celular (antes: cortada no topo).

**Iluminação** (`cryoConfig.ts`, `engine/product/stageRig.ts`): Estúdio Branco Gelo, Estúdio Cinza Titânio e Ambiente Criogênico Escuro (HDRIs CC0 Poly Haven reduzidas a 1k), luz de contorno e sombras neutras. O rig é opcional no `ProductStage`: sem ele o Site 01 usa exatamente as luzes anteriores.

## 3. Desempenho (Intel UHD, ANGLE D3D11, mesmo script `capturar.mjs`)

| Cenário | Antes (média FPS) | Depois (média FPS) |
|---|---|---|
| Desktop repouso | 60,1 | 57,9 (mediana 60) |
| Desktop congelada (vista geral) | 60,0 | 60,4 |
| Desktop close congelado, fundo escuro (pior caso) | 40,7 (p95 33 ms) | **51,4** (p95 33 ms) |
| Corte com fluxo | 60,2 | 60,4 |
| Demonstração automática | 60,2 | 60,2 |
| Celular repouso / congelada | 60,1 / 60,4 | 60,4 / 60,2 |

Como: pré-compilação dos shaders do gelo (sem travadas ao surgir), troca de ambiente sem recriar materiais, descarte antecipado nas cascas e na névoa, e **resolução dinâmica** (`AdaptiveResolution.tsx`): no close pesado o DPR desce até 0,7 no desktop (1,0 no celular). **Ressalva declarada**: nesse close a imagem é amostrada com menos pixels; nenhum efeito é desligado. Em regime estável no close o isolamento mediu ~45 FPS com DPR 0,7 (cascas são a camada mais cara: ver `perf-isolamento-depois.txt`). A referência "30 FPS congelado" da F4 não se reproduziu na vista geral (60 antes e depois).

## 4. Validação

- `npm run typecheck` (tsc) OK · `npm run test:unit` 38/38 · `npm run check:lines` PASS (150 arquivos ≤ 200 linhas) · `npm run build` OK.
- Validador de assets, perfil COMMERCIAL_WEB: desktop e celular **aprovados com ressalvas** (0 P0, 0 P1). O manifesto foi atualizado para os materiais v2 (`Mat_Latao_Usinado`, `Mat_Gravacao_STarif`; cópia anterior em `backups-codigo/pre-M-F4.1-20261221/`).
- Requisitos universais: estático PASS (`lang="pt-BR"`, assinatura); execução PASS em `/lab/criogenico` e `/vitaminas` (desktop e celular).
- Site 01 (`npm run test:regressao` em `/lab/vitaminas`, `regressao-site01/`): enquadramento 6 resoluções, ciclos 1440×900 e 390×844, VFX desktop e celular e requisitos **PASS**; **gaveta celular FALHA só em 844×390 paisagem** (produto 401 px sob a gaveta), determinística em 3 execuções. Não vem da M-F4.1: a única mudança desta missão no motor compartilhado são as luzes do `ProductStage`, com valores padrão idênticos (diff conferido com o backup); arquivos do Site 01 (`LabNavHeader`, `VitaminasModel`, `vitaminasConfig`, GLBs `s-tarif`) foram alterados hoje entre 08:18 e 11:32, antes do início desta missão. Registrado como ERR (pré-existente) para a missão do Site 01.

## 5. Pendências objetivas

1. Revisão estética e aprovação de Samuel (não registrada).
2. `build_cryo_valve.py` (418 linhas) e `build_cryo_glbs.py` (388) da F4 continuam acima de 200 linhas (pré-existente; os scripts v2 importam funções deles).
3. Cotas estimadas (bojo, flange, PCD, sede, tubo, volante) dependem de desenho dimensional que o PDF público não traz em texto; confirmar se houver desenho oficial.
4. Close congelado ainda abaixo de 60 FPS na GPU integrada; próximo passo seria LOD das cascas por distância.
5. A primeira carga sob gravação de vídeo leva ~15 s (shaders); o desktop do vídeo foi aparado.
6. Pasta vazia `D:\REA%20SITES\` criada por engano pelo script de vídeo (já corrigido): apagar manualmente; a remoção automática foi bloqueada por segurança.
7. Site 01: gaveta em 844×390 paisagem falha (pré-existente à M-F4.1, ver §4); não corrigido por estar fora do escopo.
8. `public/textures/cryo/*` deixou de ser usado pelo laboratório (mantido, não apagado).
