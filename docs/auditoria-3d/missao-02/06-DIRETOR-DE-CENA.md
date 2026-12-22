# 06 — Engenharia Reversa da Direção Cinematográfica e Especificação do Diretor de Cena

| Metadado | Valor |
|---|---|
| **Data** | 2026-12-15 |
| **Evidências Analisadas** | `window.__cm.engine` (`rig`, `story`), `window.__world` (`drone`, `anchors`, `curve`), `window.__calibre` (`anchors`), `Stamen`, `Shoyu`, `Sola` |
| **Objetivo** | Especificar uma arquitetura independente de **Diretor de Cena Orientado a Dados** para `premium-web-lab` |

---

## 1. Como as Referências Lumette Coordenam Câmera, Scroll e Interação (`Confirmado`)

| Mecanismo | Evidência Empírica Observada | Padrão Técnico Extraído |
|---|---|---|
| **Campo de Visão (FOV) Teleobjetiva** | `Calibre: 24°–26°`, `Nadir: 22°–30°`, `Stamen: 30°`, `Shoyu: 30°`, `Copper & Main: 34°–42°` | Lentes fechadas (`24°–35°`) reduzem distorção angular, isolam o produto como fotografia de estúdio e valorizam macros mecânicos. |
| **Âncoras Medidoras de Scroll (`story` / `tops`)** | `Copper & Main` armazena `story.tops` (`Array(14)`), `maxScroll: 21.871`, `ResizeObserver (ro)` | As posições dos capítulos DOM são medidas **fora do loop de renderização** (apenas no resize/init), nunca via `getBoundingClientRect()` dentro do `requestAnimationFrame`. |
| **Lenis + Loop Único** | `lenis 1.3.26/1.3.27` em `Copper & Main`, `Nadir`, `Sola`, `Stamen` | O scroll suave entrega um progresso normalizado `p ∈ [0, 1]` contínuo e reversível; rolar para cima executa qualquer desmontagem ou trajetória exatamente ao contrário. |
| **Interpolação de Estado e Pose** | `Nadir` expõe `drone.setExplode`, `setSpin`, `aimAngles`, `setGimbal`; `Copper & Main` expõe `rig.shift`, `rig.look`, `rig.par` (parallax do ponteiro) | O diretor mantém um alvo desejado (*target*) calculado pelo scroll e aplica *damping* exponencial independente de FPS (`1 - Math.exp(-lambda * dt)`), garantindo movimento idêntico a 60 Hz ou 120 Hz. |
| **Projeção de Callouts (`anchors`)** | `Calibre` (`anchors: 7` + `registerCallout`), `Nadir` (`drone.anchors: 9`, visíveis como badges `01..06` em `nadir-desktop-teardown.png`) | Pontos 3D vazios (`Object3D`) anexados a subpeças projetam sua posição para coordenadas 2D via `vector.project(camera)` e atualizam elementos HTML apenas com `transform: translate3d(...)` e `opacity`. |
| **Adaptação Desktop vs Mobile** | `rig.phone: boolean` em `Copper & Main`; `Calibre` e `Shoyu` declaram enquadramentos e cues separados para mobile | Cues aceitam *overrides* por breakpoint (`390×844` vs `1440×900`), ajustando distância da câmera, `fov` e deslocamento lateral (`viewOffset` ou `rig.shift`) para não sobrepor texto ao produto. |

---

## 2. Especificação Independente: Diretor de Cena Orientado a Dados

Para o projeto futuro `D:\REA SITES\premium-web-lab\`, o **Scene Director** será um módulo TypeScript puro desacoplado do Vue, alimentado exclusivamente por contratos declarativos (JSON/TS):

### 2.1. Contratos de Entrada (Propostos)

```ts
export interface CameraCue {
  id: string
  scrollStart: number          // [0..1] progresso normalizado do capítulo
  scrollEnd: number
  fovMmOrDeg: number           // ex.: 28° para macro, 35° para hero
  position: [number, number, number]
  target: [number, number, number]
  screenShift?: [number, number] // deslocamento de composição (ex.: produto à direita, texto à esquerda)
  mobileOverride?: Partial<Omit<CameraCue, 'id' | 'mobileOverride'>>
}

export interface LightingContract {
  studioPreset: 'industrial-light' | 'industrial-dark' | 'technical-neutral'
  exposure: number
  keyIntensity: number
  rimIntensity: number
  bloomStrength: number
}

export interface MechanicalStateContract {
  explodeFactor: number        // [0..1] vista explodida (somente se houver referências internas!)
  pointerValueNormalized?: number // [0..1] ex.: pressão 0..10 bar no manômetro
  cutPlaneFactor?: number      // [0..1] plano de corte opcional
  activeCallouts: string[]     // IDs das âncoras visíveis neste capítulo
}

export interface ProductContract {
  id: string
  dimensionsMm: { width: number; height: number; depth: number }
  assetUrl?: string
  anchors: Record<string, { nodeName: string; label: string; detail: string }>
}

export interface SceneChapterContract {
  id: string
  camera: CameraCue
  lighting: LightingContract
  mechanical: MechanicalStateContract
  uiEvents: { enterEvent?: string; leaveEvent?: string }
}
```

### 2.2. Regras de Execução do Diretor
1. **Função Pura + Damping Desacoplado**: Dado `scrollProgress` e `pointerOffset`, o diretor calcula o estado alvo interpolado por *smoothstep* entre capítulos adjacentes e aplica amortecimento exponencial frame a frame (`dt` limitado a `0.05 s` para evitar saltos ao voltar de abas inativas).
2. **Controle de Órbita Livre vs Roteiro**: Quando o usuário interage manualmente (arrastar para girar / dar zoom), o diretor cede controle suavemente ao `OrbitControls` amortecido e permite retorno suave ao capítulo via botão *"Resetar Vista"* ou ao retomar o scroll.
3. **Sem Side Effects no DOM Durante o Scroll**: `measureLayout()` só roda no `onMounted` e no `ResizeObserver`; o loop WebGL nunca lê propriedades de layout (`offsetTop`, `clientHeight`).
4. **Acessibilidade (`prefers-reduced-motion`)**: Quando ativo, `damping` torna-se instantâneo/discreto entre capítulos, oscilações contínuas (vibração, partículas) são pausadas e os controles manuais de inspeção permanecem totalmente operacionais.
