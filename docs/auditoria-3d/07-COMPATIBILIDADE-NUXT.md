# 07 — Viabilidade e Matriz de Compatibilidade com Nuxt 4

| Metadado | Valor |
|---|---|
| **Data da Auditoria** | 2026-12-15 |
| **Alvo Local** | `D:\REA SITES` (`nuxt ^4.2.2`, `vue ^3.5.26`, `vue-router ^4.6.4`, `@nuxtjs/tailwindcss ^6.14.0`) |
| **Fontes Oficiais Consultadas (Context7)** | `/mrdoob/three.js`, `/tresjs/tres`, `/nuxt/nuxt`, `/websites/gsap`, `/darkroomengineering/lenis` |

---

## 1. Comparativo Tecnológico Fundamentado no Context7

### 1.1. Three.js Puro Integrado ao Nuxt vs TresJS (`@tresjs/nuxt`)

| Critério | Three.js Puro (Motor TS Desacoplado) | TresJS (`@tresjs/nuxt` + `@tresjs/cientos`) |
|---|---|---|
| **Compatibilidade Nuxt 4** | Nativa via `<ClientOnly>` / `.client.vue` e `onMounted` | Oficial via `@tresjs/nuxt` (`modules: ['@tresjs/nuxt']`, prop `tres: { renderer, glsl, devtools }`) |
| **Controle de Render Loop e FBOs** | **Total**: renderizador único, passes customizados, fila de compilação de shaders, copy para múltiplos canvases, `requestIdleCallback` | Abstraído pelo renderer customizado do Vue (`TresCanvas`); exige escape hatch `<primitive :object="..." />` para lógica imperativa pesada |
| **Overhead de Reatividade Vue** | **Zero** no loop 60 FPS (Vue recebe apenas um objeto leve de estado/HUD via `shallowRef` ou callbacks throttled) | Maior risco de proxies reativos ou diffs do VDOM caso centenas de peças mecânicas sejam declaradas como componentes Vue |
| **Manipulação de `onBeforeCompile` e `customDepthMaterial`** | Direta e idiomática | Possível, mas perde a vantagem declarativa do TresJS |
| **Portabilidade dos Laboratórios e Exportação** | Motor 100% reutilizável fora do Vue (CLI headless, testes unitários Vitest, workers) | Acoplado ao ciclo de componentes Vue |

**Decisão Recomendada**: **Three.js puro em TypeScript (`three`)** encapsulado em uma camada `engine/` desacoplada da UI Vue, exposto ao Nuxt por composables e componentes `.client.vue`. O padrão Lumette (`Copper & Main`, `Calibre`, `Nadir`) confirma que cenas cinematográficas com mais de 100 peças móveis, FBOs customizados e controle fino de memória exigem controle imperativo direto do renderer. TresJS pode permanecer apenas como opção secundária para protótipos rápidos, não para o motor principal.

### 1.2. WebGL2 + GLSL vs WebGPU + TSL

Consulta ao repositório oficial `/mrdoob/three.js` via Context7 confirma:
- `THREE.WebGPURenderer` já suporta fallback automático (`WebGLBackend` sobre WebGL2 quando `navigator.gpu` não está disponível, ou via `forceWebGL: true`).
- **TSL (Three.js Shading Language)** permite escrever shaders em JavaScript/TypeScript com transpilação automática para WGSL (WebGPU) ou GLSL (WebGL2), além de suportar compute shaders e pós-processamento via node materials com MRT automático.
- **Limitação prática atual**: `WebGPURenderer` exige inicialização assíncrona (`await renderer.init()`), altera o ecossistema de materiais para `MeshStandardNodeMaterial`/`MeshPhysicalNodeMaterial`, e **nenhuma** das 6 referências Lumette de out–nov/2026 adotou WebGPU em produção devido à consistência superior do WebGL2 em Safari/iOS, dispositivos móveis Android antigos e drivers Windows ANGLE.

**Decisão Recomendada**: **WebGL2 + GLSL como padrão imediato de produção**, encapsulado atrás de uma interface de fábrica de materiais/pós-processamento para permitir adoção gradual de `WebGPURenderer` + TSL em versões futuras sem reescrever a lógica de negócio nem os laboratórios.

### 1.3. Lenis vs GSAP + ScrollTrigger

Consulta às documentações oficiais `/darkroomengineering/lenis` e `/websites/gsap` via Context7 confirma:
- **Lenis (`lenis` / `lenis/vue`)**: Leve, focado em suavização de scroll e integração WebGL. Quando usado com GSAP, deve receber `autoRaf: false`, emitir `lenis.on('scroll', ScrollTrigger.update)` e avançar via `gsap.ticker.add(time => lenis.raf(time * 1000))` com `gsap.ticker.lagSmoothing(0)`.
- **GSAP + ScrollTrigger**: Excelente para orquestrar textos HTML, pins, contadores e transições DOM sincronizadas; em Vue/Nuxt exige uso obrigatório de `gsap.context(() => { ... }, rootEl)` com `ctx.revert()` no `onBeforeUnmount` para não vazar triggers entre navegações SPA.
- **Padrão Lumette**: Usa **apenas Lenis + diretor matemático de câmera** (sem GSAP), mantendo o scroll como função pura determinística sem estado mutável de timeline.

**Decisão Recomendada**: Usar **Lenis** integrado ao loop único do motor 3D para o controle contínuo de câmera/explosão, e adotar **GSAP (núcleo + ScrollTrigger)** somente se houver necessidade de sequências complexas de tipografia/HUD DOM — sempre encapsulado em `gsap.context()` com cleanup garantido.

### 1.4. Pipeline de Geometria: Importação CAD, FreeCAD, Blender, Paramétrico e Híbrido

| Abordagem | Pontos Fortes | Riscos no Produto Industrial Real | Veredito |
|---|---|---|---|
| **CAD direto no browser (STEP/IGES via WASM/OpenCascade)** | Zero conversão offline | Arquivos de 10–100 MB, tessellation pesada, compilação WASM lenta no cliente | **Inviável para site comercial** (usar apenas em ferramentas de engenharia) |
| **FreeCAD (Automação Python headless)** | Converte STEP/IGES oficiais de engenharia em malhas STL/OBJ/glTF controlando deflexão angular/linear | Malhas cruas sem UVs limpas ou bevels artísticos | **Excelente etapa 1 (pré-processamento offline)** |
| **Blender (Asset Pipeline)** | Retopologia, chanfros, UVs, bake de AO/normais, hierarquia nomeada para vista explodida, export GLB + Draco/Meshopt + KTX2 | Exige disciplina de escala (mm/m), pivôs e nomes de nós padronizados | **Obrigatório para corpos e peças reais** |
| **Modelagem Paramétrica em Código (Three.js)** | Bundle minúsculo, variação infinita de dimensões, animação de vértices/fluidos | Inadequado para corpos fundidos ou geometrias orgânicas de catálogo | **Obrigatório para peças padrão, escalas, fluidos e efeitos** |
| **Arquitetura Híbrida (CAD -> FreeCAD/Blender -> GLB + Procedural Three.js)** | Fidelidade 100% real do produto + dinamismo procedural + baixo peso | Requer contrato rígido de nomenclatura entre Blender e código | **ARQUITETURA RECOMENDADA** |

---

## 2. Regras Obrigatórias de Integração no Nuxt 4.2.2

Com base na documentação oficial do Nuxt 4 (`/nuxt/nuxt` via Context7) e no estado de `D:\REA SITES`:

1. **Isolamento total de SSR (Server-Side Rendering)**:
   - Conforme Context7 (`/nuxt/nuxt`), `onBeforeMount`, `onMounted` e hooks de unmount **não executam no servidor**, e efeitos colaterais no `<script setup>` raiz vazariam no SSR.
   - Todo componente que instancia `THREE.WebGLRenderer`, `Lenis`, `ResizeObserver` ou acessa `window`/`document` deve ficar envolto em `<ClientOnly>` (com `#fallback` exibindo pôster AVIF/WebP estático de carregamento instantâneo!) ou usar sufixo `.client.vue` (recordando que em `.client.vue` o acesso a template refs em `onMounted` exige `await nextTick()`).
2. **Proibição de Reatividade Vue dentro da Cena 3D**:
   - Nunca armazenar `Scene`, `WebGLRenderer`, `Mesh`, `BufferGeometry` ou `Material` dentro de `ref()` ou `reactive()` (o Proxy do Vue interceptaria matrizes e buffers a 60 FPS causando quedas severas de performance e erros com campos privados).
   - Usar `shallowRef` ou variáveis de módulo encapsuladas dentro de um composable/controller (`markRaw` se precisar expor referência), comunicando apenas métricas/estados leves à UI.
3. **Ciclo de Vida e Limpeza Determinística (`onBeforeUnmount`)**:
   - Na navegação entre páginas Nuxt (SPA), o componente desmonta sem recarregar a página. É obrigatório: cancelar `requestAnimationFrame`, desconectar `ResizeObserver` e `IntersectionObserver`, remover listener `visibilitychange` e `webglcontextlost`, chamar `lenis.destroy()`, `ctx.revert()` (se usar GSAP), percorrer a cena executando `.dispose()` em todas as geometrias, materiais, texturas e `WebGLRenderTarget`s e chamar `renderer.dispose()`.
4. **Build e Code-Splitting (`nuxt.config.ts` / Vite)**:
   - Configurar `manualChunks` no Vite para separar `three` e os módulos dos laboratórios (`/lab/*`) da página comercial principal, reproduzindo o *First Paint* imediato observado em `Copper & Main`.
   - Ativos `.glb` e `.ktx2` estáticos e versionados devem ser servidos de `public/models/` (ou CDN com `Cache-Control: immutable` + headers CORS e suporte a Range Requests), evitando importação direta no bundle JS.
   - Verificar `vite` plugin para GLSL (ou import `?raw` nativo do Vite para arquivos `.glsl` modularizados abaixo de 200 linhas).
5. **Segurança e Higienização Prévia de `D:\REA SITES`**:
   - Como o Nuxt 4 atual tem `server/api/auth/*` e `nuxt.config.ts` configurados para ERP MySQL com falhas críticas (doc `01`), recomenda-se definir claramente se a nova experiência 3D coexistirá em rota pública separada do ERP ou em estrutura limpa após saneamento do backend e remoção das credenciais padrão.
