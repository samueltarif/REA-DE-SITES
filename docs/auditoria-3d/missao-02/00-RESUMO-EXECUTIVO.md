# 00 — Resumo Executivo (Missão 02): Engenharia Reversa Gráfica Profunda e Metodologia 3D

| Metadado | Valor |
|---|---|
| **Data** | 2026-12-15 |
| **Escopo** | Engenharia reversa gráfica avançada das 6 experiências Lumette, verificação de código/ferramentas locais, especificação de materiais, iluminação, modelagem híbrida, diretor de cena e especificação da PoC (Manômetro Industrial de Aço Inox) |
| **MCPs Utilizados** | `playwright` (runtime ao vivo, hooks internos, telemetria multi-estado, 16 screenshots), `context7` (`three.js`, `shadcn-vue`), `rea` (validação de contrato `compare_web_screenshots`) |
| **Ambiente Preservado** | ERP legado em `D:\REA SITES` intocado; `D:\REA SITES\premium-web-lab\` não iniciado |

---

## 1. O Que Explica o Acabamento Premium da Lumette (Descobertas Novas)

A investigação profunda em runtime (`window.__cm.engine`, `window.__calibre`, `window.__world`, `window.__slHero`) demonstrou que o salto visual das experiências Lumette frente a demos WebGL comuns **não vem de efeitos pesados ou texturas fotorrealistas 4K**, mas de cinco decisões precisas de engenharia visual:

1. **Lentes Teleobjetivas (FOV `22°–42°`) — `Confirmado`**:
   - Diferente do padrão amador (`fov: 50°–75°`), os kits usam distância focal de fotografia de produto/macro (`Calibre: 24°–26°`, `Nadir: 22°–30°`, `Stamen/Shoyu: 30°`, `Copper & Main: 34°–42°`), eliminando distorção de perspectiva e dando peso escultural imediato aos objetos.
2. **Estúdios IBL/PMREM Duplos em Código + `MeshStandardMaterial` + `onBeforeCompile` — `Confirmado`**:
   - Em `Copper & Main`, **não há nenhum `MeshPhysicalMaterial`**. Toda a sofisticação metálica vem de **31 materiais `MeshStandardMaterial`** bem calibrados (`metalness: 1`, `roughness: 0.20–0.45`), **dois PMREMs procedurais (`768×1024 HalfFloatType CubeUV`)** — sendo um estúdio quente/frio geral (`envs.main`) e outro estúdio neutro exclusivo para aço e cromo (`envs.neutral`) para que não fiquem alaranjados — somados a apenas **2 luzes dinâmicas** e `onBeforeCompile` injetando micro-variação procedural.
   - Já `Calibre` emprega recursos físicos pontuais (`ior: 1.77` para safira, `anisotropy: 0.8–0.85` para escovado circular/Côtes de Genève, `iridescence: 1.0` para parafusos azulados e `clearcoat: 1.0`), com rugosidade estritamente estratificada (`0.025–0.09` polido, `0.14–0.22` acetinado, `0.30–0.44` jateado).
3. **Pós-Processamento Linear Unificado — `Confirmado`**:
   - Em `Copper & Main`, `sceneRT` roda com `samples: 4` (MSAA), pirâmide de bloom de `5` níveis e um pass final único (`uExposure: 1`, `uBloom: 0.55`, `uVignette: 0.32`, `uGrain: 0.028`, `uCA: 0.0035`), evitando recompilações duplas no Windows ANGLE.
4. **Iluminação de Recorte Intencional (`Rim > Key`) — `Confirmado`**:
   - Em `Nadir`, a luz de recorte (`rim: #a8f2dc, intensity: 1.5`) é **mais forte** que a luz principal (`key: #ffffff, intensity: 1.0`), garantindo leitura imediata da silhueta contra fundos escuros.
5. **Telemetria Multi-Estado Sem Spy — `Confirmado`**:
   - A medição sem interceptador WebGL2 corrigiu leituras da Missão 01: `Copper & Main` sustenta `55,5–59,9 FPS` do início ao fim com `15` shader programs fixos; `Nadir` sobe de `46,2 FPS` no hero LiDAR para `59,9 FPS` na vista explodida; `Stamen` roda a `59,9 FPS` na maioria dos capítulos (`46,2 FPS` na abertura do dia 2); enquanto `Sola` cai para `21,6–34,4 FPS` em GPU integrada por copiar frames para 8 canvases.

---

## 2. Verificação Local: Stamen ZIP, FreeCAD e Blender

- **`D:\REA SITES\referencias\` e ZIP do Stamen**: **Não localizados** (`Test-Path` retornou `False`, nenhum `.zip` no workspace). Toda análise do Stamen foi conduzida via runtime público (`https://stamen-377574d8.base44.app/`), marcando os arquivos internos ausentes (`ADAPT.md`, `RESKIN.md`, etc.) como `Não determinado`.
- **Blender e FreeCAD locais (atualizado na Missão 03)**: Presentes dentro do workspace sem depender do `PATH` global: **Blender 5.3.1** ([`blender.exe`](file:///d:/REA%20SITES/blender.exe), build `2026-12-08`) e **FreeCAD 26.3.0** (`D:\REA SITES\FreeCAD 26.3\bin\freecad.exe` e `freecadcmd.exe`, Revision `20261203`, Python `3.13.18`), além de `C:\Python314\python.exe` no host.

---

## 3. O Que a IA Automatiza vs O Que Exige Modelagem Externa

- **Automatizável pela IA (Código TS + Three.js + GLSL + Python)**:
  - Motor WebGL2 desacoplado do Vue, PMREM/estúdios virtuais em código, materiais PBR base + `onBeforeCompile`, shaders GLSL de fluidos/pressão/corte, `CanvasTexture` de mostradores técnicos graduados, animação de ponteiro, diretor de cena orientado a dados, UI comercial Nuxt 4 + Tailwind + `shadcn-vue`, scripts Python de conversão/exportação e suíte de QA Playwright.
- **Exige Modelagem Externa ou Insumos Metrológicos Reais (CAD -> Blender -> GLB)**:
  - Corpos fundidos, conexões sextavadas com chanfros reais, flanges, volantes e internos mecânicos fiéis a produtos de catálogo (como o **Manômetro Industrial de Aço Inox** da PoC). É expressamente proibido gerar corpos industriais complexos "no chute" apenas com primitivas procedurais sem dimensões/referências reais.

---

## 4. Documentos Produzidos na Missão 02

1. [`00-RESUMO-EXECUTIVO.md`](file:///d:/REA%20SITES/docs/auditoria-3d/missao-02/00-RESUMO-EXECUTIVO.md)
2. [`01-ANALISE-CODIGO-STAMEN.md`](file:///d:/REA%20SITES/docs/auditoria-3d/missao-02/01-ANALISE-CODIGO-STAMEN.md)
3. [`02-MATERIAIS-METALICOS.md`](file:///d:/REA%20SITES/docs/auditoria-3d/missao-02/02-MATERIAIS-METALICOS.md)
4. [`03-ILUMINACAO-CINEMATOGRAFICA.md`](file:///d:/REA%20SITES/docs/auditoria-3d/missao-02/03-ILUMINACAO-CINEMATOGRAFICA.md)
5. [`04-MODELAGEM-PARAMETRICA.md`](file:///d:/REA%20SITES/docs/auditoria-3d/missao-02/04-MODELAGEM-PARAMETRICA.md)
6. [`05-PIPELINE-CAD-BLENDER.md`](file:///d:/REA%20SITES/docs/auditoria-3d/missao-02/05-PIPELINE-CAD-BLENDER.md)
7. [`06-DIRETOR-DE-CENA.md`](file:///d:/REA%20SITES/docs/auditoria-3d/missao-02/06-DIRETOR-DE-CENA.md)
8. [`07-REFERENCIAS-VISUAIS.md`](file:///d:/REA%20SITES/docs/auditoria-3d/missao-02/07-REFERENCIAS-VISUAIS.md)
9. [`08-REVISAO-CRITICA-MISSAO-01.md`](file:///d:/REA%20SITES/docs/auditoria-3d/missao-02/08-REVISAO-CRITICA-MISSAO-01.md)
10. [`09-ESPECIFICACAO-PROVA-DE-CONCEITO.md`](file:///d:/REA%20SITES/docs/auditoria-3d/missao-02/09-ESPECIFICACAO-PROVA-DE-CONCEITO.md)
11. [`10-CRITERIOS-DE-ACEITACAO.md`](file:///d:/REA%20SITES/docs/auditoria-3d/missao-02/10-CRITERIOS-DE-ACEITACAO.md)
12. [`11-PLANO-DA-MISSAO-03.md`](file:///d:/REA%20SITES/docs/auditoria-3d/missao-02/11-PLANO-DA-MISSAO-03.md)
- Pasta de evidências: [`evidencias/telemetria-runtime.json`](file:///d:/REA%20SITES/docs/auditoria-3d/missao-02/evidencias/telemetria-runtime.json) + 16 capturas `.png`.
