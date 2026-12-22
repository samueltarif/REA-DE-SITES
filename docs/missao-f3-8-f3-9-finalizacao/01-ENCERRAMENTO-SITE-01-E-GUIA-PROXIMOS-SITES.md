# Encerramento Oficial — Site 01 (S. Tarif — Vitaminas em Gomas) e Guia para Próximos Sites

**Status:** Concluído com ressalvas (`M-F3.8`: `APROVADA` / `APR-0039`; `M-F3.9`: `APROVADA` / `APR-0040`, Samuel Tarif em 2026-12-21)  
**URL local ativa (build de produção):** `http://127.0.0.1:3147/vitaminas` (laboratório `/lab/vitaminas`)  
**Commit Git local (`premium-react-engine`):** `1996313` (`19963131b7000e07652e30dbece83688f7a4ae84`) — sem push, sem remoto configurado.

---

## 1. Correção Final e Validação

- **Defeito corrigido (`ERR-0080`):** antecipada a transição de câmera `3 -> 4` em `src/components/site-vitaminas/siteStory.ts` (`3.40..4.30` com `shiftX: -0.28`, `az: 10..14`), ajustada a saída `4 -> 5` em `4.68` (`ty: 1.66`, `dist: 3.1`, `shiftX: +0.27`) para evitar o morango fatiado sobre *"Macias por dentro"*, e adicionado `xl:pr-20` às colunas à direita em `SectionsIntro.tsx`, `SectionsDetail.tsx` e `SectionCommerce.tsx` para afastar o `ProgressRail`.
- **Evidência visual:** `docs/missao-f3-8-f3-9-finalizacao/comparativos/comp-10-correcao-sobreposicao.png` (Antes × Depois em descida e subida).
- **Checagens após última edição:**
  - `npm run check:lines`: PASS (`129` arquivos `<= 200` linhas).
  - `npm run typecheck`: PASS (`0` erros).
  - `npm run test:unit`: PASS (`35/35`).
  - `npm run build`: PASS (`13/13` rotas).
  - `verificar_estatico.py`: PASS (`136` arquivos).
  - `verify_fix_overlap.mjs` + `verificar_execucao.mjs`: PASS (`railHits: []`, `mobProbe.ov: false`, `errs: []`, `lang="pt-BR"`, assinatura `"Design e desenvolvimento por S. Tarif"`, `14 px`, contraste `15.38:1`).
- **Pendências técnicas preservadas:** `ERR-0039` (vulnerabilidades `npm audit` — F8), `ERR-0042` (FPS em smartphone físico real), `ERR-0054`–`ERR-0060` e `ERR-0078` (`PARCIALMENTE_CORRIGIDO`, desktop Intel UHD `~30 FPS` por `transmission`).

---

## 2. Backups Verificados

- **Backup completo Site 01 (código + modelos + texturas + HDRIs + fontes `.blend` em `experimentos-3d/` + catálogos/licenças de `biblioteca-3d/`):**
  - `D:\REA SITES\backups-codigo\site01-s-tarif-encerramento-20261221.zip` (`365` arquivos · `75.517.350` bytes · `TESTZIP=OK` · SHA-256 `30c70aa71ac2b25be8c8d7c253987171fcfaf23b00799d2addcb8edcda0851ba`).
- **Pré-F3.8 preservado:** `D:\REA SITES\backups-codigo\premium-react-engine-pre-F3.8-20261221.zip`.

---

## 3. Preparação para os Próximos Sites

### 3.1 Componentes Reutilizáveis do Motor (`D:\REA SITES\premium-react-engine\src\engine\`)

- **Palco, ambiente e desempenho (`src/engine/site/`):** `SiteStage.tsx`, `SiteEnvironment.tsx`, `FrameGovernor.tsx`, `SiteLoader.tsx`, `StoryLights.tsx`, `StageBackdrop.tsx` (`TypePlane`).
- **Câmera, rolagem e microinterações (`src/engine/site/`):** `ScrollStoryRig.tsx`, `scrollStory.ts`, `useStoryScroll.ts`, `productImpulse.ts`, `productRect.ts`, `Reveal.tsx` (`RevealWords`, `FadeUp`), `MagneticButton.tsx`.
- **Pipeline de produto e qualidade (`src/engine/`, `src/engine/product/`):** `qualityController.ts`, `WebGLErrorBoundary.tsx`, `SceneTelemetryBridge.tsx`, `materialRegistry.ts`, `productPose.ts`, `progressDriver.ts`, `framing.ts`, `useSafeInsets.ts`.
- **VFX opcionais (`src/engine/vfx/`):** `AmbientParticles.tsx`, `Droplets.tsx`, `liquidShaders.ts`, `rippleField.ts`, `vfxQuality.ts`, `waterSurface.ts`.

### 3.2 Recursos Artísticos Disponíveis (`D:\REA SITES\biblioteca-3d\` e `public/`)

- **HDRIs CC0:** `studio_small_09` (`512px`, `1k`, `2k`), `studio_small_03_2k`, `studio_small_08_2k`, `photo_studio_01_2k`, `brown_photostudio_02_2k`, `cayley_interior_2k` (`biblioteca-3d/iluminacao/hdri/` e `premium-react-engine/public/hdr/`).
- **Materiais PBR e licenças CC0:** `Metal007..055A`, `Plastic010/013A`, `Rubber001/004`, `Ice002/003`, `Snow014`, presets de estúdio/metais em `biblioteca-3d/materiais/`, licenças individuais em `biblioteca-3d/licencas/`, catálogos SHA-256 em `biblioteca-3d/catalogos/`.
- **Modelos de referência/estudo existentes:** `Camera_01`, `alarm_clock_01`, `bench_vice_01`, `brass_blowtorch`, `exp1..3` (`biblioteca-3d/modelos/experimentais/`).

### 3.3 Etapas que Podem Ser Dispensadas nos Próximos Sites

Podem ser eliminadas (já consolidadas em `src/engine/` e `02-REUTILIZACAO-DO-MOTOR.md`):
1. Recriação do controlador de qualidade `Auto/Econômico/Alto/Ultra` e telemetria WebGL.
2. Prototipagem 2D/vetorial exploratória para provar ausência de blocos retangulares.
3. Construção do zero da engine de palco, `ScrollStoryRig`, `SiteLoader`, `StageBackdrop`, `Reveal` e véus CSS (`.site-veil`, `.site-footer-bridge`, `.site-rail`).
4. Redefinição do protocolo sRGB/linear, scripts de exportação Blender→GLB e infraestrutura do `asset-validator`.

### 3.4 Procedimento Simplificado para Criar Novos Sites

1. Confirmar briefing e autorização humana da nova missão via `memoria.cmd`; criar rota `src/app/<segmento>/` (`layout.tsx` com `<html lang="pt-BR">`, `page.tsx`, `site.css`).
2. Modelar/preparar o ativo 3D no Blender (`pt-BR` em rótulos), exportar GLBs `desktop` + `mobile` e validar com `3d-toolchain/asset-validator --profile COMMERCIAL_WEB`.
3. Clonar e adaptar apenas a camada de domínio em `src/components/site-<segmento>/`:
   - `siteContent.ts` (textos comerciais em `pt-BR`, marca `S. Tarif`, valores ilustrativos, zero jargão técnico).
   - `siteLook.ts` (`LOOK`, `LIGHT_STOPS`, `tuneSiteMaterials`).
   - `siteStory.ts` (`DESKTOP_KEYS`, `MOBILE_KEYS`, `BG_STOPS`, `GLOW_STOPS`, evitando cruzamentos tardios sobre colunas de texto e respeitando `xl:pr-20` no `ProgressRail`).
   - `siteMotion.ts`, `<Produto>Model.tsx` e `<Produto>SiteScene.tsx`.
4. Rodar `check:lines`, `typecheck`, `test:unit`, `build`, `verificar_estatico.py`, `verificar_execucao.mjs`, auditoria Playwright de sobreposição em descida/subida e `memoria backup`.

### 3.5 Localização dos Arquivos Necessários

- Engine R3F reutilizável: `D:\REA SITES\premium-react-engine\src\engine\`
- Template de site (referência Site 01): `D:\REA SITES\premium-react-engine\src\components\site-vitaminas\` e `src\app\vitaminas\`
- Biblioteca 3D e licenças: `D:\REA SITES\biblioteca-3d\`
- Validador 3D e manifestos: `D:\REA SITES\3d-toolchain\asset-validator\`
- Fontes Blender Site 01: `D:\REA SITES\experimentos-3d\`
- Verificadores universais (`pt-BR` + assinatura): `D:\REA SITES\ferramentas\verificar-requisitos-site\`
- Auditoria detalhada de reuso: `D:\REA SITES\docs\missao-f3-7a-transicoes-auditoria\02-REUTILIZACAO-DO-MOTOR.md`
- Memória permanente e regras: `D:\REA SITES\PROJECT-MEMORY\` e `D:\REA SITES\AGENTS.md`
