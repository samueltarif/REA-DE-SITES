# 03 — Engenharia Reversa de Iluminação Cinematográfica e Especificação de 3 Estúdios Virtuais

| Metadado | Valor |
|---|---|
| **Data** | 2026-12-15 |
| **Evidências Analisadas** | `Copper & Main` (`eng.lights`, `eng.envs`, `eng.post`), `Nadir` (`__world.lights`), `Calibre`, `Stamen`, `Shoyu` |
| **Ferramentas Utilizadas** | `playwright` (`browser_evaluate`, screenshots), `context7` (`/mrdoob/three.js` — `PMREMGenerator`, `RoomEnvironment`) |

---

## 1. Como a Lumette Ilumina Sem HDRIs Externos (`Confirmado`)

Nenhuma das 6 experiências carrega arquivos `.hdr` ou `.exr` pela rede. Em vez disso, empregam uma arquitetura leve de estúdio sintético gerado em memória:

### 1.1. IBL via `PMREMGenerator` Procedural + Separação de Ambientes
- **Evidência direta em `Copper & Main` (`window.__cm.engine`)**:
  - `envs.main` e `envs.neutral` são texturas PMREM pré-filtradas (`768×1024`, `CubeUVReflectionMapping` = `306`, `HalfFloatType` = `1016`).
  - Uma cena auxiliar de estúdio (painéis retangulares emissivos tipo *softbox*, piso de rebote e cúpula gradiente) é passada ao `PMREMGenerator.fromScene(...)` uma única vez na inicialização (`initMs.env = 1021 ms`, incluindo compilação).
  - **Separação de ambientes por material (`Confirmado`)**: `scene.environment` aplica `envs.main` (contraste quente/frio ideal para cobre e latão), enquanto `chrome` e `steel` (41 meshes no scene graph) recebem `material.envMap = envs.neutral` para manterem reflexo prateado puro sem contaminação cromática.
- **Evidência em `Calibre` (`Provável` / documentação oficial)**:
  - A caixa e a safira refletem um estúdio baked de **7 painéis de luz**, criando faixas de reflexo controladas que valorizam escovados e chanfros.

### 1.2. Orçamento Enxuto de Luzes Dinâmicas + Sombras + Pós-Processamento
- **`Copper & Main` (`Confirmado`)**:
  - **Apenas 2 luzes**: `DirectionalLight` quente (`#ffe2c4`, `intensity: 1.1`, `pos: [-1.41, 12.94, 3.31]`, `castShadow: true`, `shadowMapSize: 2048×2048`, `bias: -0.0004`, `normalBias: 0.012`, `radius: 3`) + `PointLight` azulada de preenchimento (`#5b8cff`, `intensity: 0.06`, `pos: [0.25, 10.78, 0.45]`, `decay: 2`, `castShadow: false`).
  - **Pós-processamento (`eng.post`)**: `sceneRT` (MSAA `4x`) -> pirâmide de bloom de `5` níveis -> shader de saída único (`uExposure: 1.0`, `uBloom: 0.55`, `uVignette: 0.32`, `uGrain: 0.028`, `uCA: 0.0035`) + reflexo planar em FBO na cena de água do porão.
- **`Nadir` (`Confirmado`, `__world.lights`)**:
  - **Rig clássico de 3 pontos direcionais**: `key` (`#ffffff`, `intensity: 1.0`, `[-1, 2.2, 1.6]`), `rim` (`#a8f2dc`, **`intensity: 1.5`**, `[1.4, 0.8, -2.2]`) e `under` bounce (`#6fbfb0`, `intensity: 0.35`, `[0, -2, 0.5]`). Note que a luz de recorte (`rim`) possui **150% da intensidade da luz principal** para destacar as bordas do drone contra o fundo escuro.
- **Como os chanfros capturam reflexos em qualquer ângulo**:
  - Um chanfro de 45° atua como um espelho convexo estreito: se o estúdio PMREM possuir **bandas de alto brilho (softboxes) intercaladas por zonas escuras** (nunca luz ambiente uniforme!), qualquer rotação da câmera fará pelo menos um painel luminoso cruzar a normal do chanfro, desenhando uma linha especular nítida na borda sem estourar as faces planas.

---

## 2. Especificação de Três Estúdios Virtuais Independentes (Para o Lighting Lab)

Todos os três estúdios abaixo são projetados para serem gerados em código via `THREE.PMREMGenerator` sobre uma cena de painéis emissivos (zero arquivos `.hdr` externos obrigatórios) com `NeutralToneMapping` (`1.0`).

### Estúdio 1 — Estúdio Industrial Claro (Editorial / Catálogo / Vista Explodida Diurna)
*Inspirado na legibilidade limpa do capítulo diurno de `Nadir` (`nadir-desktop-teardown.png`) e fotografia técnica de catálogo.*
- **Fundo e Piso**: Fundo `#f4f6f8` (ou gradiente radial `#ffffff` -> `#e6ebf0`) com *Shadow Catcher* (`ShadowMaterial`, `opacity: 0.18–0.24`) no plano base.
- **Cúpula PMREM (`envMain`)**:
  - Base esférica suave `#dfe5ec` (`intensity: 0.55`) para preencher sombras sem lavá-las.
  - Softbox principal superior-esquerda (painel grande, `#fffcf7`, emissive `3.2`).
  - Faixa vertical escura de contraste à direita (`#1a2028`) — **essencial** para criar reflexo escuro em metais claros sobre fundo branco!
  - Painel de recorte traseiro direito (`#eef4ff`, emissive `2.6`).
- **Luzes Dinâmicas (`2` luzes)**:
  - `DirectionalLight` Key: `#fffaf2`, `intensity: 1.35`, `pos: [-2.5, 4.5, 3.0]`, `castShadow: true`, `2048×2048`, `PCFSoftShadowMap` / `PCFShadowMap`, `bias: -0.0003`, `normalBias: 0.015`.
  - `DirectionalLight` Rim: `#e6f0ff`, `intensity: 0.70`, `pos: [2.5, 2.0, -3.5]`, `castShadow: false`.
- **Pós-processamento**: `NeutralToneMapping`, `exposure: 1.0`, bloom desligado ou mínimo (`threshold: 1.1`, `strength: 0.15`), sem vinheta forte (`<= 0.08`).

### Estúdio 2 — Estúdio Industrial Escuro Cinematográfico (Hero / Close-up Metálico)
*Inspirado na dramaticidade de `Calibre` (`calibre-desktop-hero.png`), `Copper & Main` (`copper-desktop-hero.png`) e `Nadir` Hero.*
- **Fundo**: Escuro profundo com vinheta sutil (`#070a0f` a `#0e1726` — nunca preto absoluto em toda a cena se houver metais escuros).
- **Cúpula PMREM Dupla**:
  - **`envWarmCool` (cobre/latão/bronze)**: Painel Key superior-esquerdo quente (`#ffe6cc`, emissive `4.0`), painel Rim frio ciano-azulado (`#8ec5ff`, emissive `2.8`), zonas intermediárias muito escuras (`#05070a`) para alto contraste especular.
  - **`envNeutral` (aço inox/cromo/vidro)**: Painéis puramente neutros (`#ffffff`, emissive `4.2` e `#dce3ea`, emissive `2.2`) aplicados via override `material.envMap`.
- **Luzes Dinâmicas (`3` luzes)**:
  - `DirectionalLight` Key: `#fff1e0`, `intensity: 1.15`, `pos: [-1.8, 3.6, 2.8]`, `castShadow: true`, `2048×2048`.
  - `DirectionalLight` Rim (recorte): `#c4e0ff`, `intensity: 1.50`, `pos: [2.2, 1.4, -2.6]`, `castShadow: false`.
  - `PointLight` / `DirectionalLight` Under-Bounce (preenchimento inferior sutil): `#3d5a7a`, `intensity: 0.30`, `pos: [0, -2.5, 1.0]`.
- **Pós-processamento**: Saída linear no renderer base (`srgb-linear` + `NoToneMapping`), pass único final com `NeutralToneMapping` (`exposure: 1.05`), bloom seletivo suave (`0.35–0.50`, afetando apenas highlights > `1.0`), vinheta `0.25`, grão de filme `0.02` e AO sutil nas cavidades (via `aoMap` pré-assado no Blender ou shader).

### Estúdio 3 — Estúdio Técnico Neutro para Validação Dimensional (Geometry & Material Lab)
*Projetado para auditoria rigorosa sem truques cinematográficos que mascarem defeitos.*
- **Fundo**: Cinza médio neutro calibrado (`#80858c` ou `#2b3038` com grid métrico em mm/cm).
- **Cúpula PMREM (`envCalibrated`)**: Distribuição neutra D65 (`6500K`), sem saturação de cor, com 4 softboxes simétricas de média intensidade (`emissive: 2.0`) e um anel zenital suave — garante leitura fiel de *albedo* e *roughness* sem viés quente/frio.
- **Luzes Dinâmicas**: `DirectionalLight` neutra (`#ffffff`, `intensity: 1.2`, `castShadow: true`) + `HemisphereLight` suave (`#ffffff` / `#555b66`, `intensity: 0.35`) para revelar normais e cavidades sem esconder erros na sombra.
- **Pós-processamento**: **Desligado** (sem bloom, sem vinheta, sem aberração cromática, sem grão), `NeutralToneMapping` (`exposure: 1.0`), alternável com modo *MatCap / Normal / Wireframe / Blueprint* no Geometry Lab.
