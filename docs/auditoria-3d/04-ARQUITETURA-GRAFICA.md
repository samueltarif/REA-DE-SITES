# 04 — Arquitetura Gráfica das Experiências 3D Premium

| Metadado | Valor |
|---|---|
| **Data da Auditoria** | 2026-12-15 |
| **Fontes Analisadas** | Runtime WebGL2 ao vivo e bundles de `calibre.lumette.ai`, `copper.lumette.ai`, `aevion.lumette.ai`, `sola.lumette.ai`, `stamen-377574d8.base44.app`, `shoyu-c9048102.base44.app` |
| **Ferramentas Utilizadas** | `playwright` (`browser_evaluate` + spy `WebGL2RenderingContext.prototype`), `context7` (`/mrdoob/three.js`, `/darkroomengineering/lenis`) |

---

## 1. Pipeline de Renderização e Gerenciamento de Contexto

### 1.1. WebGL2 vs WebGPU e TSL (`Confirmado`)
- Embora o Chromium utilizado na auditoria exponha `navigator.gpu === true` (WebGPU habilitado), **todas as 6 demonstrações Lumette utilizam `THREE.WebGLRenderer` sobre WebGL 2.0 + GLSL ES 3.00**.
- **Ausência de WebGPU/TSL em produção**: A ocorrência isolada de `Fn(` detectada na busca textual do bundle de Calibre não corresponde a `three/tsl` nem a `WebGPURenderer` (ambos ausentes nos chunks analisados).
- **Razão técnica evidente**: WebGL2 garante comportamento previsível em `ANGLE / Direct3D11` no Windows, Safari 15.4+/16.2+ e dispositivos móveis intermediários, além de compatibilidade plena com `onBeforeCompile`, `EffectComposer` e `WebGLRenderTarget` customizados.

### 1.2. Topologias de Canvas Observadas (`Confirmado`)
Foram identificados três padrões arquiteturais distintos para integrar 3D ao layout comercial HTML:

1. **Stage Único em Tela Cheia (`Calibre`, `Stamen`, `Shoyu`, `Copper & Main`)**:
   - Um `<canvas>` único (`fixed inset-0` ou `#stage`) sincronizado com a rolagem do documento.
   - Evita múltiplos contextos WebGL (cujo limite nos navegadores gira em torno de 8 a 16 contextos simultâneos) e simplifica o compartilhamento de sombras e pós-processamento.
2. **Renderer Único Compartilhado + Múltiplos Canvases 2D/Copy (`Sola`)**:
   - `Sola` exibe **8 elementos `<canvas>`** no DOM (hero, bandeja de suco, 3 naturezas-mortas, turntable, builder 3D, quiz), mas instancia **apenas 1 `WebGLRenderer`**.
   - Cada view visível renderiza no renderer mestre e copia/transpõe o frame para seu próprio canvas de destino, pausando views fora da viewport.
3. **Dual Canvas Desacoplado (`Nadir`)**:
   - `stage-canvas` renderiza os cenários de ponte/vale LiDAR nas janelas correspondentes do scroll; `companion-canvas` (transparente, sobreposto ao conteúdo e abaixo da navbar) renderiza exclusivamente o drone dentro de seu bounding box para economizar fillrate.

---

## 2. Render Targets, Framebuffers (FBOs) e Pós-Processamento

A instrumentação direta de `WebGL2RenderingContext.prototype.bindFramebuffer` e `window.__cm.engine` comprovou o uso intenso de múltiplos passes por frame:

| Demo | FBOs Únicos por Frame | Backbuffer Draws | Estratégia de Pós-Processamento e Passes | Confiança |
|---|---:|---:|---|---|
| **Copper & Main** | 8 | 1 | Renderer base em `srgb-linear` + `toneMapping = 0` (`NoToneMapping`); pass dedicado `post` aplica tone mapping, grading e bloom/reflexo planar | Confirmado |
| **Calibre** | 16 | 1 | `EffectComposer` + `WebGLRenderTarget` + `UnrealBloomPass` (2 a 8 programas conforme tier mobile/desktop) + `NeutralToneMapping`/`ACESFilmicToneMapping` | Confirmado |
| **Nadir** | 25 | 2 | Multi-view + reflexão no rio + MSAA/FXAA fallback em dispositivos lentos | Confirmado |
| **Sola** | 13 | 1 | PBR Neutral tone mapping + grading + bloom sutil + renderização para múltiplos alvos | Confirmado |
| **Stamen** | 1 | 18 | Shadow map em FBO dedicado (`1` FBO por dia) + desenho direto no backbuffer para maximizar FPS com 1,35M tris | Confirmado |
| **Shoyu** | 14 | 1 | Saída linear (`srgb-linear`) para evitar recompilação dupla no Windows, bloom reduzido e reflexo analítico no caldo sem FBO extra de reflexão | Confirmado |

**Descoberta Arquitetural Crítica (Confirmada em `Copper & Main` e `Shoyu`)**:
- Configurar o `WebGLRenderer` base com saída linear (`outputColorSpace = "srgb-linear"`, `toneMapping = NoToneMapping`) e concentrar conversão sRGB, tone mapping (`NeutralToneMapping` / `ACESFilmicToneMapping`) e bloom em um único pass final de pós-processamento evita que o Three.js recompile shaders quando propriedades de tone mapping mudam e reduz custo no compilador HLSL/D3D11 do ANGLE no Windows.

---

## 3. Arquitetura de Iluminação e Ambientes (IBL / PMREM)

Em vez de carregar arquivos `.hdr` ou `.exr` pesados (frequentemente 2 MB a 15 MB), todas as referências Lumette adotam **Estúdio Sintético em Código**:

1. **Environment Maps Procedurais via `PMREMGenerator` / `CanvasTexture` / `DataTexture`**:
   - Em `Copper & Main`, a inspeção de `window.__cm.engine` confirmou `scene.environment = true`, presença do objeto `envs` (múltiplos ambientes pré-filtrados: quente/frio para realçar o cobre e neutro para aço/cromo) e **41 materiais com override explícito de `envMap`** (`neutralMats`).
   - Em `Calibre`, a safira reflete um estúdio baked em código com **7 painéis de luz** (softboxes), garantindo reflexos limpos de fotografia de joalheria sem ruído de HDRI externo.
   - Em `Sola`, um estúdio quente desenhado em código (softbox key à esquerda superior, rim light e floor bounce) ilumina todas as vistas.
2. **Orçamento Mínimo de Luzes Dinâmicas (`Confirmado`)**:
   - Em `Copper & Main`, a cena inteira utiliza apenas **`1 DirectionalLight` + `1 PointLight`**, confiando toda a riqueza especular metálica ao IBL (`envMap`) e aos mapas de rugosidade.
   - Em `Stamen`, o sol é um `SpotLight` projetando sombras de vitral na parede; o shadow map só é redesenhado quando a hora do dia avança (não em todos os frames ociosos), e as luzes nunca são adicionadas/removidas da cena durante o scroll para evitar *shader stalls* (recompilação de shaders no meio da rolagem).
3. **Sombras e Oclusão**:
   - `PCFShadowMap` (`shadowMap.type = 1` confirmado em `Copper & Main`), com uma única luz principal projetando sombra real para manter orçamento enxuto.
   - Oclusão de ambiente obtida por gradiente/shader ou escurecimento em cavidades (`ShaderMaterial` / `onBeforeCompile`) em vez de SSAO pesado em tela cheia.

---

## 4. Direção Cinematográfica, Scroll e Movimento

### 4.1. Lenis + Diretor Matemático vs GSAP (`Confirmado`)
- **Nenhuma das 6 demos usa GSAP ou `ScrollTrigger`** (`gsap` e `ScrollTrigger` não foram encontrados nos bundles inspecionados).
- **Lenis (`1.3.26` / `1.3.27`)** é utilizado em `Sola`, `Copper & Main`, `Nadir` e `Stamen` apenas para suavização física do scroll e leitura direta da coordenada de rolagem fora do loop de layout DOM (nenhuma leitura de `getBoundingClientRect()` dentro do `requestAnimationFrame`).
- **Diretor de Cena Orientado a Dados (`story` / `rig` / `cues`)**:
  - Cada capítulo da página define um **"shot"** declarativo: posição em tela, escala, ângulo/distância da câmera em milímetros (ex.: 19 cues em `Calibre`), pose do produto (nível de vista explodida, rotação, iluminação) e estado de UI/labels.
  - O motor interpola matematicamente (funções de *easing* suaves e *damping* exponencial independente de FPS) entre os *cues* conforme o progresso normalizado `[0..1]` do scroll.
  - **Reversibilidade absoluta**: Como toda a narrativa é função pura do progresso de scroll (`Nadir`, `Stamen`, `Shoyu`, `Copper & Main`), rolar para cima executa o filme perfeitamente ao contrário, sem dessincronização de timelines imperativas.

### 4.2. Interatividade Dinâmica Além do Scroll
- `Sola`: arrastar a tigela, arremessar frutas com física simples e clicar para estourar gotículas de suco; customizador em tempo real no 3D.
- `Calibre`: segurar botão para dar corda na mola principal, arrastar órbita livre, iluminar com o cursor, alternar modo *blueprint* (X-ray) e áudio de tique-taque sintetizado em Web Audio.
- `Nadir`: cursor aponta o gimbal e feixe laser em tempo real sobre a ponte LiDAR + troca de modo de visualização (Intensidade / Elevação / Desvio).

---

## 5. Implicações para Nossa Arquitetura Industrial

1. **Adotar o padrão de Estúdio IBL em Código + Múltiplos `envMap`s**: Para válvulas de latão/bronze/aço inox e manômetros com vidro e mostrador branco, separar um `envMap` de alto contraste metálico (para inox/latão) de um `envMap` suave/neutro (para vidro e mostradores) elimina reflexos coloridos indesejados — exatamente como validado em `Copper & Main`.
2. **Centralizar o pós-processamento em saída linear (`srgb-linear`)**: Essencial para evitar quedas de frame no Windows (`ANGLE D3D11`).
3. **Adotar Diretor de Câmera Orientado a Cues (em mm) com Lenis**: Superior a timelines fragmentadas para vistas explodidas técnicas e reversibilidade exata no scroll, deixando GSAP restrito a micro-transições de HUD/DOM quando necessário.
