# Relatório Final — Missão M-F4 (Site 02 · S. Tarif Engenharia Criogênica)

- **Missão:** M-F4 — Modelagem industrial, sistema criogênico em tempo real e direção artística do Site 02
- **Agente executor:** Antigravity
- **Autorização registrada:** APR-0041 (Samuel Tarif, 2026-12-21, escopo: INÍCIO da F4)
- **Diretriz permanente registrada:** ADR-0037 (design clean, minimalista, sem molduras/cards ao redor do 3D, rodapé leve, pt-BR integral, marca `S. Tarif`, assinatura `"Design e desenvolvimento por S. Tarif"`, Site 01 preservado intacto)
- **Orçamento utilizado:** R$ 0,00 (FreeCAD 26.3, Blender 5.3.1, texturas CC0 locais e Playwright locais)

---

## 1. Documentação Técnica e Separação de Especificações (HEROSE 01321)

Fontes oficiais consultadas e arquivadas em `docs/missao-f4-site-02-criogenico/referencias/`:
- `CR_01321_en.pdf` (1.031.652 B), `37000-0001-0100.pdf` (3.634.498 B), `CR_01321_3_13.jpg` (202.536 B), `CR_01321_foto.jpg` (14.421 B).

| Item | Valor | Classificação |
|---|---|---|
| Diâmetro / Pressão nominal | DN25 · PN50 (`Type 01321.2533`) | Confirmado (`CR_01321_en.pdf`) |
| Face a face (`FF`) | 115,0 mm · conexões solda de topo ISO (`RA` 33,7 mm, `a` 2,0 mm, `b` 13,0 mm) | Confirmado (`CR_01321_en.pdf`) |
| Altura (`H`) | 370,0 mm (eixo horizontal ao topo do volante) | Confirmado (`CR_01321_en.pdf`) |
| Volante (`B`) e sextavados | Ø 100,0 mm em alumínio · `S1` 7,0 mm · `S2` 30,0 mm | Confirmado (`CR_01321_en.pdf`) |
| Operação térmica / Fluxo | `-196 °C` a `+120 °C` · `Kvs` 11,5 m³/h · massa 2,4 kg | Confirmado (`CR_01321_en.pdf`) |
| Materiais de referência | Corpo CF8 (`1.4308`), castelo bronze `CC493K`, extensão TP321, parafusos A2-70, vedações PTFE/grafite | Confirmado (`CR_01321_en.pdf`) |
| Passagens internas e folgas | Câmara S-flow, espessuras de parede, molas helicoidais e encaixes internos | Estimado parametricamente (FreeCAD) |
| Placa frontal/traseira e efeitos criogênicos | Placa curva `"S. Tarif · CRIOGENIA · DN25 · PN50 · -196 °C"`, gelo, cristais e névoa | Artístico demonstrativo autoral |

---

## 2. Pipeline CAD, Blender 5.3.1 e Validação `asset-validator`

1. **FreeCAD (`experimentos-3d/f4-criogenico/freecad/build_cryo_valve.py`):** 16 peças paramétricas válidas (`valid=True`), `faceToFaceXMm: 115.0`, `axisToTopZMm: 370.0`, exportadas em `.FCStd`, `.step` e `.obj` individuais com pivôs independentes.
2. **Blender + Texturas (`build_cryo_textures.py`, `build_cryo_glbs.py`):**
   - Texturas PBR CC0 (`Metal007`, `cast_bronze`, `Ice002`, `Snow014`) + placa curva autoral `S. Tarif`.
   - **`s-tarif-criogenico-desktop.glb`:** **3.416.672 bytes** (~3,26 MB) — `asset-validator` perfil `COMMERCIAL_WEB`: **`APROVADO_COM_RESSALVAS` (`P0:0F/0W P1:0F/0W P2:0F/0W P3:0F/18W`, saída 0)**.
   - **`s-tarif-criogenico-mobile.glb`:** **2.937.660 bytes** (~2,80 MB) — `asset-validator` perfil `COMMERCIAL_WEB`: **`APROVADO_COM_RESSALVAS` (`P0:0F/0W P1:0F/0W P2:0F/2W P3:0F/18W`, saída 0)**.
3. **Renders Cycles de Referência (`docs/missao-f4-site-02-criogenico/renders/`):** `blender-hero-01.png`, `blender-macro-castelo.png`, `blender-corte-longitudinal.png`.

---

## 3. Sistema Criogênico Reutilizável (`src/engine/vfx/`) e Laboratório `/lab/criogenico`

- **Módulos reutilizáveis criados:** `src/engine/vfx/cryogenicShader.ts`, `src/engine/vfx/cryogenicFrost.ts` e `src/engine/vfx/CryoVfx.tsx`.
  - Cobre todos os estágios solicitados: ambiente `+20 °C`, início de resfriamento, condensação úmida, nucleação de 240 cristais 3D instanciados, congelamento progressivo do corpo à extensão preservando porca de gaxeta e volante mais quentes, geada espessa a `-196 °C`, névoa descendente (140 partículas) e degelo com gotas escorrendo (24 instâncias).
  - Fluxo criogênico interno em S (`36` elementos) coerente com a abertura do volante e corte longitudinal (inativo quando fechado, conforme ERR-0029).
- **Laboratório interativo `/lab/criogenico`:** reusa `ProductStage`, `ProgressDriver`, `StageCamera`, `useQualityStore` e `SceneTelemetryBridge`. Todos os arquivos lógicos respeitam `<= 200` linhas.

---

## 4. Direção Artística (Figma MCP + Alternativa Local)

- Arquivo Figma criado via MCP: **`S. Tarif — Engenharia Criogênica — Direção Artística (Site 02)`** (`https://www.figma.com/design/pkAasQedVE2mz1luNdEf8D`), contendo coleção de variáveis ADR-0037, paleta, tipografia, Hero Desktop (`1440×900`), Hero Mobile (`390×844`), estudo de corte longitudinal e storyboard completo de **10 cenas comerciais** com renders Cycles reais enviados via `upload_assets` nos slots `1:54`, `1:61` e `1:68`.
- **Limitação real de plano gratuito Figma:** Ao chamar `get_screenshot`, o plano Starter atingiu a cota de chamadas MCP (`"You've reached the Figma MCP tool call limit on the Starter plan"`). Sem compra de plano (`R$ 0,00`), a direção completa também foi materializada e inspecionada em `docs/missao-f4-site-02-criogenico/figma/direcao-artistica-site02.html` e `direcao-artistica-site02.png`.

---

## 5. Resultados de Testes, Métricas em GPU Física e Não Regressão

Executado após a edição final contra `http://127.0.0.1:3147/lab/criogenico`:

| Verificação | Comando / Ambiente | Resultado |
|---|---|---|
| Limite de linhas (`<= 200`) | `npm run check:lines` | **PASS** (142 arquivos lógicos) |
| TypeScript | `npm run typecheck` | **PASS** (0 erros) |
| Testes unitários | `npm run test:unit` | **PASS** (38/38 testes, 0 falhas, 0 pulados) |
| Build produção | `npm run build` | **PASS** (`/lab/criogenico` 13,1 kB) |
| Requisitos estáticos | `verificar_estatico.py src/app` | **PASS** (`pt-BR`, assinatura, sem textos EN) |
| Requisitos em execução | `verificar_execucao.mjs http://127.0.0.1:3147/lab/criogenico` | **PASS** (Desktop e Mobile, contraste `7.18:1`) |
| GPU física Desktop (`1440×900`) | `ANGLE (Intel, Intel(R) UHD Graphics D3D11)` | **60 FPS** mediano (`16,7 ms`, `>33ms: 0`, `>50ms: 0`, 1ª carga `4,07 s`, transferência GLB `1,58 MB` em `225 ms`; congelamento máximo ativo `30 FPS` / `33,3 ms`) |
| Mobile emulado (`390×844` touch) | Mesma GPU em viewport 390×844 | **60 FPS** mediano (`16,7 ms`, `>33ms: 0`, `>50ms: 0`, `2,20 s` até 1º FPS) |
| Site 01 (`/vitaminas`) | Playwright não regressão | **OK** (`ok: true`, `hasBrand: 10`, `hasSig: 1`, `errors: []`) |
| Console / Runtime errors | Desktop + Mobile + Site 01 | **0 erros** |

---

## 6. Problemas Encontrados e Corrigidos Durante a F4

1. **`EXT_RUNTIME_DECODER` no `asset-validator`:** exportação inicial com Draco falhou P0; substituída por malha otimizada sem Draco (3,26 MB Desktop / 2,80 MB Mobile WebP), passando com 0 falhas P0/P1/P2.
2. **`SHADING_FRAGMENTATION` e costura UV diagonal na esfera CF8:** corrigida aplicando `transform_apply` antes de `remove_doubles(1e-5)`, removendo `sharp_edge`/`sharp_face`, aplicando `EDGE_SPLIT(38°)` após decimação e gerando normais isotrópicas sem viés direcional para `cf8_normal.png` e `bronze_castelo_normal.png`.
3. **Recorte do volante e canvas de 150 px no celular (`390×844`):** `stageRef` sem altura explícita colapsava para 150 px e `Controles 3D` sobrepunha o rodapé; corrigido com `h-[530px]` mobile, banner de título acima do palco no celular, `ZERO_INSETS` mobile e câmera `geral` enquadrada para exibir 100% da válvula (bulbo ao volante) em Desktop e Mobile.

---

## 7. Preparação para F5/F6 (Site 02 Comercial)

- **Pronto para reuso imediato:** `src/engine/vfx/cryogenicShader.ts`, `cryogenicFrost.ts`, `CryoVfx.tsx`, `src/components/lab-criogenico/cryoValveSpec.ts`, `cryoDemoTimeline.ts`, `cryoMaterials.ts`, `cryoConfig.ts`, ambos os GLBs em `public/models/s-tarif-criogenico/` e texturas `/textures/cryo/`.
- **Etapas dispensáveis no Site 02 comercial:** re-modelagem CAD e recriação dos shaders/PBR. Bastará estruturar as seções editoriais limpas (ADR-0037) guiadas por scroll usando o mesmo `evaluateCryoPose` e as cenas 01–10 documentadas no storyboard.

---

## 8. Evidências Principais

- **Vídeos:** `docs/missao-f4-site-02-criogenico/videos/criogenico-desktop-1440x900.webm` (8,1 MB) e `criogenico-mobile-390x844.webm` (954 kB)
- **Comparativos:** `docs/missao-f4-site-02-criogenico/comparativos/comparativo-oficial-vs-3d.png`, `comparativo-estagios-criogenicos.png`, `comparativo-corte-mecanica-explodida.png`
- **Capturas:** `docs/missao-f4-site-02-criogenico/capturas/` (heros, macros CF8/bronze/cristais, estágios térmicos, corte+fluxo, explodida, wireframe, Site 01)
- **Figma & Alternativa Visual:** `https://www.figma.com/design/pkAasQedVE2mz1luNdEf8D` · `docs/missao-f4-site-02-criogenico/figma/direcao-artistica-site02.png`
- **URL Local ativa para inspeção:** `http://127.0.0.1:3147/lab/criogenico`

## Estado final: `CONCLUIDA_TECNICAMENTE` -> `AGUARDANDO_REVISAO_HUMANA`
