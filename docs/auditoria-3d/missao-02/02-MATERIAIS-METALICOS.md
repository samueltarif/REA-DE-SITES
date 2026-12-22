# 02 — Engenharia Reversa de Materiais Metálicos e Especificação PBR Industrial

| Metadado | Valor |
|---|---|
| **Data** | 2026-12-15 |
| **Referências Prioritárias** | `Copper & Main` (`window.__cm.engine.M`), `Calibre` (constantes de runtime), `Nadir` (`window.__world.droneScene`) |
| **Documentação Oficial (Context7)** | `/mrdoob/three.js` (`MeshStandardMaterial`, `MeshPhysicalMaterial`, `envmap_physical_pars_fragment.glsl.js`) |

---

## 1. Evidências Reais Coletadas nos Runtimes Lumette

Diferenciando estritamente classes presentes no bundle vs instâncias reais na cena (`Confirmado`):

### 1.1. `Copper & Main` (`window.__cm.engine.M` — 100% `MeshStandardMaterial`!)
Surpreendentemente, `Copper & Main` **não instancia nenhum `MeshPhysicalMaterial`** na cena, embora a classe exista no chunk `engine`. A sofisticação visual vem da calibração precisa de `MeshStandardMaterial` + `onBeforeCompile` + separação de `envMap`:

| Material (`eng.M`) | Cor Hex | `metalness` | `roughness` | `onBeforeCompile` | `envMap` Override | Outros Parâmetros Observados |
|---|---|---:|---:|---|---|---|
| `copper` | `#e8a07e` | `1.0` | `0.30` | Sim | `main` | Albedo claro para cobre limpo (PBR real exige albedos metálicos altos!) |
| `copperFitting` | `#e39a76` | `1.0` | `0.36` | Sim | `main` | Ligeiramente mais fosco/escuro que o tubo |
| `brass` | `#d9b470` | `1.0` | `0.34` | Não | `main` | Latão usinado (válvula esfera e conexão do manômetro) |
| `brassDark` | `#b08a48` | `1.0` | `0.42` | Não | `main` | Latão envelhecido/fundido |
| `chrome` | `#e6eaee` | `1.0` | `0.20` | Não | **`envs.neutral`** | Isolado do estúdio quente para não amarelar |
| `steel` | `#b4b9bf` | `1.0` | `0.30` | Não | **`envs.neutral`** | Aço ferramenta/inox sob estúdio neutro |
| `forged` | `#5a5e64` | `1.0` | `0.40` | Não | `main` | Aço forjado escuro |
| `galv` | `#c9ced3` | `1.0` | `0.40` | Sim | `main` | Aço galvanizado com variação de micro-rugosidade |
| `solder` | `#b9bcbd` | `1.0` | `0.32` | Não | `main` | Anéis de solda prata/estanho |
| `blackOxide` | `#26282b` | `0.85` | `0.45` | Não | `main` | Aço oxidado preto |
| `rubber` | `#121314` | `0.0` | `0.75` | Não | `main` | Borracha fosca escura (nunca `#000000` puro!) |
| `glass` | `#ffffff` | `0.0` | `0.04` | Não | `main` | `transparent: true`, `opacity: 0.14` (sem custo de `transmission`!) |
| `dial` | `#ffffff` | `0.0` | `0.50` | Não | `main` | `map: tex.dial` (`512×512 sRGB`, `anisotropy: 8`) |

### 1.2. `Calibre` e `Nadir` — Quando `MeshPhysicalMaterial` É Efetivamente Usado
- **`Calibre` (`Confirmado`)**: Usa `MeshPhysicalMaterial` para componentes que exigem propriedades físicas avançadas:
  - **Safira / Rubis**: `ior: 1.77` (índice real do óxido de alumínio/coríndon!).
  - **Escovado circular / *Côtes de Genève***: `anisotropy: 0.80` e `0.85` com mapas `DataTexture` direcionais.
  - **Parafusos azulados termicamente**: `iridescence: 1.0`.
  - **Verniz/camada clara**: `clearcoat: 1.0`, `envMapIntensity: 1.0–1.4`.
  - **Estratificação rigorosa de `roughness`**: Polido (`0.025–0.09`), escovado/acetinado (`0.14–0.22`), titânio jateado (`0.30–0.44`).
- **`Nadir` (`Confirmado`, `droneScene`)**:
  - Alumínio jateado: `#c9cdd0`, `metalness: 1`, `roughness: 0.50` + `roughnessMap`.
  - Metal LiDAR polido: `#e6e9eb`, `metalness: 1`, `roughness: 0.13`.
  - Metal usinado: `#d8dcdf`, `metalness: 1`, `roughness: 0.20`.
  - Lente óptica escura: `#030405`, `metalness: 0`, `roughness: 0.04`, `clearcoat: 1.0`, `clearcoatRoughness: 0.02`.

---

## 2. Por Que Metais Ficam Realistas (ou "Plásticos") na WebGL

A análise conjunta de `Copper & Main` e `Calibre` revela **quatro leis físicas do realismo metálico**:
1. **Regra do Albedo Alto em Metais (`metalness = 1`)**: Na PBR real, um metal reflete colorido pelo seu próprio `color`. Metais escurecidos no albedo (ex.: aço `#444` ou cobre `#842`) perdem energia e parecem plástico pintado ou borracha. Metais reais usam albedos claros (`#b4b9bf` a `#e8eaee` para aços; `#d9b470` para latão; `#e8a07e` para cobre).
2. **Contraste de IBL + Chanfros Reais**: Um metal com `metalness = 1` tem **zero componente difusa** — 100% da sua leitura visual vem do `envMap` refletido pelas normais. Sem **chanfros (`bevel`) nos cantos**, a normal salta abruptamente 90° e o metal não captura a linha brilhante de borda que o olho humano associa a metal usinado.
3. **Quebra de Uniformidade (Micro-rugosidade)**: Um `roughness` constante em toda a peça denuncia CGI instantaneamente. Mesmo uma variação sutil de `±0.04` via `roughnessMap` / `DataTexture` / `onBeforeCompile` ou `anisotropy` muda radicalmente a percepção tátil.
4. **Isolamento de Temperatura do `envMap`**: Misturar cobre quente e aço inox sob o mesmo `envMap` amarelado suja o inox; separar um `envMap` neutro para aços/cromos (`Copper & Main`) mantém cada liga fiel.

---

## 3. Especificação Técnica Independente dos 8 Materiais Industriais

*(Diferenciando: **`[O]`** Observado nas referências, **`[I]`** Inferido, **`[P]`** Proposto para o nosso `Material Lab`)*

### 3.1. Aço Inox Polido (ex.: Aro/Bezel de Manômetro, Haste de Válvula)
- **Classe / Parâmetros iniciais `[P]`** (baseados em `chrome`/`steel` `[O]` de Copper & Main e faixa polida `Calibre` `[O]`):
  - `MeshStandardMaterial` (ou `MeshPhysicalMaterial` com `clearcoat: 0` se sem verniz): `color: #dfe4e8` `[P]`, `metalness: 1.0` `[O]`, `roughness: 0.14–0.20` `[O/P]`, `envMapIntensity: 1.15` `[P]`.
- **Mapas necessários**: `roughnessMap` procedural sutil (`±0.02`, resolução 256–512 px) para micro-variação de polimento `[P]`.
- **Iluminação**: Obrigatório `envMap` neutro de estúdio com softboxes bem definidas (bordas nítidas + gradiente escuro entre painéis para gerar contraste especular) `[O/I]`.
- **Erros frequentes**: `roughness < 0.05` sem `envMap` rico vira espelho preto/cinza chapado; `envMap` quente deixa o inox com cara de níquel/champanhe.
- **Calibração no Material Lab**: Girar peça em turntable 360°; validar que reflexos acompanham os chanfros sem serrilhado (*specular aliasing*).

### 3.2. Aço Inox Escovado (ex.: Caixa Estampada de Manômetro AISI 304/316)
- **Classe / Parâmetros iniciais `[P]`** (baseados em `Calibre` `[O]`):
  - `MeshPhysicalMaterial`: `color: #c8cdd2` `[P]`, `metalness: 1.0` `[O]`, `roughness: 0.24–0.32` `[O/P]`, **`anisotropy: 0.70–0.85`** `[O]`, `anisotropyRotation: 0` (alinhada ao eixo de escovação radial ou linear via UV/tangente) `[P]`, `envMapIntensity: 1.1` `[P]`.
- **Mapas necessários**: `roughnessMap` + `bumpMap`/`normalMap` direcional de estrias finas (256–1024 px, `RepeatWrapping`, `anisotropy: 8` no sampler) `[P]`; `anisotropyMap` opcional se houver mudança de direção entre tampa e corpo `[I]`.
- **Iluminação**: `envMap` neutro + `RimLight` acentuando o alongamento anisotrópico do highlight `[P]`.
- **Erros frequentes**: UVs não alinhadas (estrias mudam de direção abruptamente nas costuras); `bumpScale` exagerado (`> 0.01`) faz o inox parecer lixa grossa.
- **Calibração no Material Lab**: Verificar se o brilho se alonga perpendicularmente às estrias escovadas ao orbitar.

### 3.3. Latão Usinado (ex.: Conexão Inferior, Sextavado de Manômetro, Corpo de Válvula Esfera)
- **Classe / Parâmetros iniciais `[P]`** (baseados em `brass` `#d9b470` `[O]` de Copper & Main):
  - `MeshStandardMaterial` (ou `MeshPhysicalMaterial` com `anisotropy: 0.45` se torneado `[P]`): `color: #d9b470` `[O]` (ou `#dbb668` para latão C36000 claro `[P]`), `metalness: 1.0` `[O]`, `roughness: 0.26–0.34` `[O/P]`.
- **Mapas necessários**: `roughnessMap` com micro-linhas de torno (`Lathe` UV) + leve `bumpMap` (`bumpScale: 0.002`) `[P]`.
- **Iluminação**: Funciona bem no `envMap` principal equilibrado; evitar luz azulada excessiva que esverdeia o latão `[P]`.
- **Erros frequentes**: Cor saturada demais (`#ffcc00`) transforma latão industrial em "ouro de videogame"; `metalness < 0.9` deixa aspecto de plástico amarelo.
- **Calibração no Material Lab**: Comparar lado a lado com foto real de latão C36000 sob luz branca 5000K.

### 3.4. Bronze Fundido (ex.: Corpos de Válvulas Gaveta/Globo, Conexões Pesadas)
- **Classe / Parâmetros iniciais `[P]`** (derivados de `brassDark` `#b08a48` `[O]`):
  - `MeshStandardMaterial`: `color: #a67f4a` `[P]`, `metalness: 0.92–1.0` `[I/P]`, `roughness: 0.44–0.58` `[P]`.
- **Mapas necessários**: **`normalMap` ou `bumpMap` celular/granulado de areia de fundição** (`bumpScale: 0.006–0.012`) `[P]` + `roughnessMap` (`0.42–0.65`) + `aoMap` (ou escurecimento de cavidade via `onBeforeCompile`) para simular pátina nos cantos internos `[P]`.
- **Iluminação**: Luz direcional inclinada (`45°–60°`) para revelar o relevo da fundição; chanfros usinados da borda podem ter material distinto (`Latão Usinado`) `[P]`.
- **Erros frequentes**: Superfície lisa sem granulação (fica igual a latão sujo) ou `metalness` muito baixo (`0.4`) causando aspecto de chocolate/barro.
- **Calibração no Material Lab**: Alternar entre vista macro da textura fundida e vista geral para assegurar que o grão não gere ruído a distância.

### 3.5. Cobre (ex.: Tubo de Bourdon Interno, Tubulação, Serpentinas)
- **Classe / Parâmetros iniciais `[P]`** (baseados em `copper` `#e8a07e` e `copperFitting` `#e39a76` `[O]`):
  - `MeshStandardMaterial`: `color: #e69b78` `[O/P]`, `metalness: 1.0` `[O]`, `roughness: 0.24–0.32` (novo) / `0.36–0.45` (conexão/oxidado leve) `[O]`.
- **Mapas necessários**: `roughnessMap` longitudinal + variação sutil de tom/oxidação via `onBeforeCompile` ou `aoMap` nas juntas `[O/P]`.
- **Iluminação**: `envMap` com painéis quentes e frios contrastados (exatamente como `Copper & Main` `[O]`) para gerar gradientes ricos do salmão ao bronze escuro.
- **Erros frequentes**: Usar laranja escuro saturado no albedo (`#b84a1b`) — em PBR o cobre real tem reflectância alta e cor pastel-salmão clara (`#e8a07e`) que ganha saturação ao refletir o ambiente `[O/I]`.

### 3.6. Ferro Fundido Pintado (ex.: Corpos de Bombas, Válvulas Industriais Esmaltadas Azul/Cinza/Vermelho)
- **Classe / Parâmetros iniciais `[P]`** (derivado de `bluePaint` `#2f5f98` `[O]` e `orangePaint` `#e8722e` `[O]` + `clearcoat` para esmalte industrial `[P]`):
  - `MeshPhysicalMaterial`: `color: #1e4b7a` (ou cor RAL do produto) `[P]`, `metalness: 0.0` `[O]` (tinta é dielétrico!), `roughness: 0.34–0.48` `[O/P]`, `clearcoat: 0.35–0.60` `[P]`, `clearcoatRoughness: 0.20–0.35` `[P]`.
- **Mapas necessários**: `bumpMap`/`normalMap` de casca de ferro fundido **sob** o verniz (`normalScale: 0.35`, enquanto `clearcoatNormalMap` permanece liso!) `[P]` + `roughnessMap` leve `[P]`.
- **Iluminação**: Luz de recorte realça o brilho do esmalte epóxi nas curvas enquanto a textura subjacente denuncia o metal fundido por baixo da tinta `[P]`.
- **Erros frequentes**: Colocar `metalness > 0.2` em tinta (tinta industrial é polímero dielétrico; `metalness` só entra se houver lascas metálicas expostas em máscara).

### 3.7. Borracha (ex.: Anéis O-ring, Capas Protetoras, Gaxetas, Diafragmas)
- **Classe / Parâmetros iniciais `[P]`** (baseado em `rubber` `#121314` `[O]` de `Copper & Main` e `#101214` `[O]` de `Nadir`):
  - `MeshStandardMaterial`: `color: #141619` `[O/P]` (nunca `#000000` puro), `metalness: 0.0` `[O]`, `roughness: 0.72–0.82` `[O]`, `envMapIntensity: 0.65` `[P]`.
- **Mapas necessários**: `roughnessMap` sutil (`0.68–0.88`) + micro-grão `bumpMap` opcional em macro `[P]`.
- **Iluminação**: Exige `RimLight` ou `Fill` suave para não virar um buraco preto sem volume contra fundos escuros `[P]`.
- **Erros frequentes**: `#000000` absoluto (mata todas as sombras e relevo) ou `roughness < 0.45` (fica parecendo plástico ABS brilhante).

### 3.8. Vidro Transparente (ex.: Visor de Manômetro / Instrumentação)
- **Decisão Crítica Confirmada em `Copper & Main` vs `Calibre` (`[O]`/`[P]`)**:
  - **Opção A — Alta Performance (`Copper & Main` `[O]`)**: `MeshPhysicalMaterial` ou `MeshStandardMaterial` com `transparent: true`, `opacity: 0.12–0.18` `[O]`, `roughness: 0.03–0.06` `[O]`, `metalness: 0.0` `[O]`, `ior: 1.50` `[P]`, **`clearcoat: 1.0`** `[P]`, `depthWrite: false` `[P]`, **`envMap` de estúdio com painéis nítidos** `[O]`. **Zero pass de `transmission`** — preserva o mostrador 100% nítido, sem blur de refração em GPUs integradas, mantendo 60 FPS!
  - **Opção B — Refração Real para Close-up Hero (`[P]`)**: `MeshPhysicalMaterial` com `transmission: 0.92`, `ior: 1.52` (vidro mineral/temperado; `1.77` se safira `[O]`), `thickness: 0.003` (3 mm), `roughness: 0.03` — ativado apenas quando a distância da câmera e o orçamento de GPU (`tier === 'high'`) permitirem o custo extra de framebuffer de transmissão.
- **Erros frequentes**: `opacity` alta (`> 0.35`) deixa o mostrador leitoso; `depthWrite: true` oculta o ponteiro atrás do visor dependendo da ordem de renderização; falta de reflexo especular diagonal faz parecer que "não tem vidro".
- **Calibração no Material Lab**: Posicionar 1 faixa de softbox diagonal cruzando o visor a ~20% de intensidade para provar a presença do vidro sem prejudicar a leitura dos números do mostrador.
