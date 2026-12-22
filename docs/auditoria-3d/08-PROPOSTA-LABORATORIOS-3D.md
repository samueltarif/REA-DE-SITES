# 08 — Proposta de Arquitetura dos 8 Laboratórios Gráficos Independentes

| Metadado | Valor |
|---|---|
| **Data da Proposta** | 2026-12-15 |
| **Objetivo** | Permitir validação visual, dimensional, física e de performance de cada componente 3D antes da integração na experiência comercial Nuxt |
| **Inspirações Validadas** | `harness.html` (`Copper & Main`), `bench.html` (`Nadir`), modo *blueprint* / `window.__calibre` (`Calibre`) |
| **Estado** | Planejamento arquitetural puro (nenhum arquivo de laboratório implementado) |

---

## 1. Princípio Fundamental: Por que Laboratórios Isolados?

Na engenharia reversa da Lumette, constatou-se que os kits de maior acabamento possuem arquivos dedicados de bancada (`harness.html`, `bench.html`) e hooks de automação (`window.__calibre`, `window.__cm`, `window.__slHero`) para validar peças, shaders e enquadramentos em isolamento antes da página final.

Construir um produto industrial diretamente na página comercial com scroll provoca três falhas crônicas:
1. Acoplamento entre bugs de câmera/scroll e defeitos de geometria/material.
2. Dificuldade de diagnosticar por que um metal parece "plástico" (iluminação vs rugosidade vs shader).
3. Modelos 3D com proporções erradas, peças flutuantes ou simplificações artificiais passando despercebidos até o final.

A arquitetura proposta cria um **ecossistema isolado em rota de desenvolvimento** (`/lab/*`, desabilitada ou protegida em produção), compartilhando os mesmos módulos de motor (`app/three/`) usados pelo site final.

---

## 2. Arquitetura dos 8 Laboratórios Independentes

Cada laboratório é uma view Nuxt `.client.vue` isolada sobre um **Shell Comum (`LabShell`)** com: seletor de produto/cenário, câmera orbital livre + vistas ortogonais (Frente, Topo, Lado, Isométrica), grid métrico em milímetros, HUD de telemetria em tempo real e hook determinístico de automação (`window.__lab`) para capturas via Playwright e REA.

| # | Laboratório | Rota Proposta | Responsabilidade Específica | Controles & Modos de Inspeção | Critério Objetivo de Aprovação |
|---|---|---|---|---|---|
| **1** | **Geometry Lab** | `/lab/geometry` | Validar silhueta, proporções em mm, normais, escala real e malha (CAD/GLB + procedural) | Wireframe, **Modo Blueprint** (arestas reais), Normais, Bounding Box em mm, Vistas Ortogonais + overlay de desenho técnico 2D | Zero furos/normais invertidas; dimensões batem com ficha técnica (ex.: DN, rosca, altura); silhueta confere com overlay 2D |
| **2** | **Material Lab** | `/lab/material` | Calibrar PBR (`metalness`, `roughness`, `anisotropy`, `clearcoat`, `iridescence`, `transmission`) e `CanvasTexture`s | Turntable sob luz neutra + esferas de referência (cromo, latão usinado, ferro fundido, vidro) + inspetor de mapas (Albedo/Roughness/Normal) | Metais usinados exibem micro-ranhuras/anisotropia realistas; vidro tem reflexo nítido sem ofuscar o mostrador interno |
| **3** | **Lighting Lab** | `/lab/lighting` | Construir e validar estúdio IBL/PMREM procedural, múltiplos `envMap`s (quente/frio vs neutro) e sombras | Visualizador da cúpula de softboxes gerada em código, intensidade por painel, exposição (`NeutralToneMapping`), shadow frustum helper | Contraste de 3 pontos (key, rim, bounce) legível em chanfros; zero *shadow acne* ou *peter-panning*; `<= 2` luzes dinâmicas |
| **4** | **Shader Lab** | `/lab/shader` | Desenvolver e testar shaders GLSL (`ShaderMaterial` e `onBeforeCompile`) isoladamente | Sliders de uniforms (`uTime`, `uFlowRate`, `uPressure`, `uCutPlane`), contador de `programs` compilados, toggle de fallback linear | Zero erros/warnings GLSL ES 3.00 no Windows ANGLE; sem *specular aliasing*; `customDepthMaterial` sincronizado quando houver sombra |
| **5** | **Assembly Lab** | `/lab/assembly` | Validar hierarquia de peças, pivôs de rotação, eixos de vista explodida e detecção visual de colisões | Slider global `explode [0..1]`, árvore de nós clicável, eixos locais RGB por subpeça, âncoras de callouts numerados | Ao explodir e montar (`0 -> 1 -> 0`), nenhuma peça atravessa outra nem perde o pivô (ex.: volante gira exatamente no eixo da haste) |
| **6** | **Motion Lab** | `/lab/motion` | Testar cinemática mecânica e física em tempo real (ponteiro de manômetro, fluxo interno, abertura de válvula, molas) | Simulação de pressão (`0..100%`), pulso/vibração, resposta a `prefers-reduced-motion`, curva de easing independente de FPS | Movimento suave e contínuo sem saltos dependentes de frame rate; retorno determinístico ao estado inicial |
| **7** | **Camera Lab** | `/lab/camera` | Autorar e validar o roteiro cinematográfico de *cues* (distância focal em mm, alvo, pose, ângulo) desktop vs mobile | Editor de keyframes/cues em JSON, preview instantâneo de cada capítulo (`390×844` e `1440×900`), simulação de scroll manual | Todos os callouts e textos HTML nunca colidem com a área nobre do produto em desktop e celular |
| **8** | **Performance Lab** | `/lab/performance` | Estressar FPS, draw calls, memória GPU, compilação de shaders e escada de qualidade adaptativa | Medidor de frame time (avg/p95/max), contagem de draw calls/FBOs/programas, simulador de GPU lenta, teste de `visibilitychange` e `webglcontextlost` | Atingir orçamento alvo (`<= 80` draw calls, `<= 18` shaders, `60 FPS` desktop / `>= 30 FPS` perfil limitado) e recovery limpo de contexto |

---

## 3. Protocolo Anti-Modelo-Genérico e Anti-Deformação (Obrigatório)

Para impedir que modelos industriais pareçam objetos genéricos de IA, "derretidos" ou simplificados demais (risco crítico em válvulas, manômetros e reguladores de pressão), todo componente 3D deve passar por um **Gate de Fidelidade de 5 Etapas** dentro dos laboratórios antes de ir para a página comercial:

1. **Referência Metrológica Obrigatória (Antes de Modelar)**:
   - Nenhum produto entra em desenvolvimento sem um **Pacote de Referência** contendo: (a) dimensões reais em milímetros (altura total, face-a-face, diâmetro de flange/visor, bitola da rosca), (b) ao menos 3 fotos reais de catálogo ou desenho técnico 2D/STEP, e (c) lista exata de peças visíveis externas e internas (para vista explodida).
2. **Separação Estrita CAD/Blender vs Procedural**:
   - **Proibido** aproximar corpos fundidos complexos, sextavados chanfrados, flanges com furos normatizados ou volantes anatômicos usando apenas primitivas soltas em Three.js. Esses elementos vêm de **FreeCAD/Blender (GLB)** com chanfros reais (`bevel` mínimo de 0,3–0,8 mm para capturar luz especular).
   - O **procedural** atua onde é superior: roscas paramétricas/anéis repetidos, tubos, molas, mostradores graduados em alta resolução (`CanvasTexture` 1024–2048 px com fonte técnica nítida), ponteiros animados e fluidos GLSL.
3. **Sobreposição Ortogonal no Geometry Lab**:
   - O `Geometry Lab` deve permitir carregar a imagem do desenho técnico/foto ortogonal como *backdrop* semitransparente atrás da câmera ortográfica do modelo 3D. Desvios de silhueta ou proporção ficam visíveis em segundos.
4. **Inspeção em Modo Blueprint (Arestas Reais)**:
   - Inspirado diretamente no `Calibre`, o modo *blueprint* desenha apenas arestas vivas (`EdgesGeometry` / shader de contorno) sobre fundo técnico. Isso revela instantaneamente faces degeneradas, *z-fighting*, peças desconectadas ou engrenagens/roscas fora de passo.
5. **Validação Automatizada por Câmera Fixa (Playwright + REA `compare_web_screenshots`)**:
   - Cada laboratório expõe `window.__lab.setState({ part, mode, angle, explode })`.
   - Um script Playwright captura ângulos determinísticos em relógio congelado (`desktop 1440×900` e `mobile 390×844`), e o REA (`compare_web_screenshots`) compara novas builds contra as capturas aprovadas (*golden baselines*) para bloquear regressões visuais antes do merge.

---

## 4. Contrato Modular entre Laboratórios e Site Comercial

- Nenhum laboratório importa UI da página comercial, e a página comercial **não importa** código dos laboratórios (`/lab/*`).
- Ambos consomem exatamente os mesmos módulos puros em `app/three/` (ex.: `app/three/products/valve/`, `app/three/materials/`, `app/three/lighting/`, `app/three/shaders/`), respeitando o teto de **200 linhas por arquivo de lógica** e **500 linhas nos demais arquivos**.
- Cada laboratório exporta um **arquivo de contrato JSON** (ex.: `camera-cues.json`, `lighting-preset.json`, `assembly-map.json`) que o diretor cinematográfico da página comercial consome diretamente — replicando a filosofia `CONTRACT.md` observada em `Copper & Main`.
