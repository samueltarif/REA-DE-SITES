# 05 — Modelagem, Materiais PBR e Shaders (Evidências e Estratégia Híbrida)

| Metadado | Valor |
|---|---|
| **Data da Auditoria** | 2026-12-15 |
| **Fontes Analisadas** | Scene graph vivo de `Copper & Main` (`window.__cm.engine`), chunks JS de `Calibre`, `Sola`, `Nadir`, `Stamen`, `Shoyu` e especificações oficiais |
| **Critério de Rigor** | Distinção estrita entre classes apenas presentes no bundle Three.js e classes efetivamente instanciadas na cena (`Confirmado` vs `Provável`) |

---

## 1. Evidências Concretas de Geometria e Modelagem

A inspeção direta do grafo de cena vivo de `Copper & Main` (`meshCount: 183`, `geometries: 59` em memória) e da análise dos demais kits comprova o uso efetivo das seguintes primitivas e técnicas:

| Técnica / Classe | Evidência Concreta Observada | Onde Confirmado | Confiança |
|---|---|---|---|
| **`BufferGeometry` customizada** | 161 meshes em `Copper & Main` usam `BufferGeometry` gerada em código (tubos varridos em curvas, cortes da casa, peças loftadas); drone lofted por seções/aerofólios em `Nadir` | `Copper & Main`, `Nadir`, `Calibre` | Confirmado |
| **`LatheGeometry`** | 2 instâncias ativas na cena de `Copper & Main` (bicos/conexões/ferramentas); tigela cerâmica com espessura em `Sola` e donburi em `Shoyu`; peças cilíndricas/eixos em `Calibre`; vaso em `Stamen` | `Copper & Main`, `Sola`, `Calibre`, `Stamen`, `Shoyu` | Confirmado |
| **`ExtrudeGeometry`** | 6 instâncias ativas na cena de `Copper & Main`; placas, pontes e gaiolas chanfradas/extrudadas em `Calibre` | `Copper & Main`, `Calibre` | Confirmado |
| **`CatmullRomCurve3` / Tubos varridos** | `CatmullRomCurve3` e `TubeGeometry` confirmados no chunk `geo-DmBwdrAy.js` para tubulações de cobre e cabos | `Copper & Main` | Confirmado |
| **SDF 2D + Marching Squares** | Placas, pontes e caixa do relógio construídas por combinação de círculos/cápsulas via Signed Distance Fields 2D, rastreadas com Marching Squares a `0,03 mm` (`0,06 mm` mobile) e extrudadas com chanfro | `Calibre` (especificação + `sdf` no bundle) | Confirmado |
| **Engrenagens Paramétricas** | Dentes ogivais e *Swiss club* gerados matematicamente a partir da contagem de dentes (96, 80, 75, 84, 15, 44 dentes) | `Calibre` | Confirmado |
| **`InstancedMesh` / `InstancedBufferGeometry`** | 1 `InstancedBufferGeometry` (spray de partículas GPU) em `Copper & Main`; **49 draw calls instanciados** em `Sola` (frutas/sementes/granola); **26 draw calls instanciados** em `Stamen` (1,35M tris de pétalas/folhas); **7** em `Shoyu` | `Copper & Main`, `Sola`, `Stamen`, `Shoyu` | Confirmado |
| **Deformação em Vertex Shader** | Pétalas em `Stamen` (`16×24` quads dobradas por 4 parâmetros no vertex shader + `customDepthMaterial`); espiral `2.400` segmentos respirando na GPU em `Calibre`; caules balançando na GPU | `Stamen`, `Calibre` | Confirmado |
| **Web Worker para Nuvem de Pontos** | `cloud.worker-D-A-VPg1.js` gera ~1M de pontos em background thread (`2.106.834` pontos desenhados/frame com reflexo no rio) | `Nadir` | Confirmado |
| **Importação de `.glb` / `.gltf` em runtime** | **Zero** requisições `.glb`/`.gltf` em todas as 6 demos ao vivo (`GLTFLoader` não carregado na rede) | Todas as 6 demos | Confirmado |

---

## 2. Materiais PBR, Acabamentos e Texturas Procedurais

A inspeção do scene graph de `Copper & Main` contabilizou **183 objetos** distribuídos em:
- `MeshStandardMaterial`: **164** instâncias
- `MeshBasicMaterial`: **16** instâncias
- `ShaderMaterial`: **3** instâncias
- Materiais com `onBeforeCompile` ativo (função não-vazia > 35 chars): **41** instâncias
- Materiais com `envMap` explícito override (neutro): **41** instâncias

### Técnicas de Materiais Confirmadas
1. **PBR Híbrido (`MeshStandardMaterial` + `onBeforeCompile`)**:
   - Em vez de multiplicar `MeshPhysicalMaterial` pesados por toda a cena, `Copper & Main` prioriza `MeshStandardMaterial` (mais leve) injetando efeitos específicos via `onBeforeCompile`, reservando `MeshPhysicalMaterial` e seus atributos (`clearcoat`, `anisotropy`, `iridescence`, `transmission`, `sheen`) para peças hero que realmente precisam.
2. **Acabamentos Mecânicos e Relojoaria (`Calibre`)**:
   - **Anisotropia e Rugosidade Procedural**: Geração em código (no load) de mapas para *Côtes de Genève* (listras acetinadas), *perlage* (círculos sobrepostos), grão circular e *sunburst* radial.
   - **Thin-Film / Iridescence**: Parafusos de aço azulados termicamente reproduzidos com interferência óptica (`iridescence`).
   - **Transmissão / Vidro Safira**: Vidro com reflexo de estúdio de 7 painéis mantendo leitura limpa do tourbillon interno.
3. **Texturas Pintadas em Código (`CanvasTexture` / `DataTexture`)**:
   - `Copper & Main`: Impressão azul `TYPE L` ao longo do tubo de cobre, escala do manômetro, madeira, juntas e texturas procedurais (18 texturas totais em memória, zero JPG/PNG de textura externa).
   - `Nadir`: Grão metálico, sinos de motor, placa de circuito (PCB) e rótulo da bateria desenhados em `<canvas>` 2D no carregamento.
   - `Sola`: Sementes, textura congelada do purê, glints nas frutas e esmalte cerâmico salpicado com marca em baixo-relevo.
4. **Anti-aliasing de Micro-detalhes em Shader (`Stamen`)**:
   - Veios das pétalas em relevo são atenuados automaticamente quando ficam menores que 1 pixel em tela (derivadas/filtragem procedural), evitando cintilação (*specular aliasing / shimmering*).

---

## 3. Shaders GLSL Customizados

| Kit | Aplicação Real de GLSL (`ShaderMaterial` / `onBeforeCompile`) | Benefício Técnico |
|---|---|---|
| **Copper & Main** | 3 `ShaderMaterial` + 41 `onBeforeCompile`: spray de partículas GPU por tempo do motor, campo de umidade no piso com ondulações + reflexo planar do cobre, distorção de lente olho de peixe (*barrel lens*) na câmera de esgoto, chama azul trêmula no maçarico | Efeitos físicos dinâmicos sem vídeos nem sequências de textura |
| **Stamen** | Deformação paramétrica de pétalas e caules no vertex shader + replicação idêntica no `customDepthMaterial` para que a sombra projetada na parede acompanhe a abertura da flor em tempo real; translucidez de bordas (*subsurface backlight*) | 1,35M triângulos a 53,4 FPS com apenas 33 draw calls |
| **Shoyu** | *Uber-shader* único de alimentos (macarrão, chashu, ovo, naruto, nori, cebolinha, gergelim diferenciados por atributo/ID); padrão raimon no interior da tigela; shader de superfície do caldo com gotas de óleo e reflexo analítico de neon/pendente sem segundo render de cena | Apenas 20 shader programs totais e ~1s de boot |
| **Nadir** | Shader único de nuvem de pontos que alterna instantaneamente entre 3 modos (intensidade, elevação, desvio entre levantamentos), anima a frente de varredura do laser, ilumina o alvo sob o gimbal e espelha o vale na água do rio | 2,1M pontos interativos com 1 único shader de pontos |
| **Calibre** | Vertex shader da espiral (`2.400` segmentos) sincronizado com a oscilação de `3 Hz` do balanço; modo *blueprint* desenhando arestas reais para validação visual de defeitos | Movimento contínuo de alta precisão sem skinning/bones pesados |

---

## 4. Análise Crítica: Procedural Puro vs Pipeline Híbrido para Produtos Industriais

Os kits da Lumette provam que geometria procedural em código funciona extraordinariamente bem quando o produto é **conceitual ou composto de primitivas geométricas regulares** (tubos, tigelas, relógio autoral, drone estilizado, flores). Entretanto, **para equipamentos industriais reais (válvulas, manômetros, reguladores de pressão, bombas e instrumentação comercial)**, tentar modelar tudo 100% em código apresenta limitações severas:

1. **Risco de Aparência Genérica ou Deformada**: Corpos fundidos com nervuras complexas, flanges com transições orgânicas, sextavados com chanfros reais de usinagem, logotipos em alto-relevo e internos normatizados ficam facilmente "artificiais" ou fora de proporção quando aproximados apenas por primitivas simples.
2. **Tempo de Engenharia vs Fidelidade de Catálogo**: Quando o cliente já possui desenhos técnicos ou arquivos CAD (`.STEP` / `.IGES` / `.SLDPRT`), recriar uma carcaça complexa por código desperdiça horas e ainda diverge do produto físico vendido.

### Metodologia Híbrida Recomendada (O Melhor dos Dois Mundos)
| Camada do Produto Industrial | Origem Recomendada | Justificativa |
|---|---|---|
| **Corpo principal, carcaças fundidas, flanges, volantes, diafragmas complexos** | **CAD Real -> FreeCAD (Python) -> Blender -> GLB (Draco/Meshopt + KTX2)** | Garante 100% de fidelidade dimensional, silhueta autêntica do catálogo real e chanfros corretos para capturar specular highlights |
| **Tubulações de processo, conexões padronizadas, anéis O-ring, vedações** | **Procedural Three.js (`LatheGeometry`, `TubeGeometry`, `CatmullRomCurve3`)** | Permite adaptar comprimentos, diâmetros nominais (DN) e rotas dinamicamente por código |
| **Parafusos, porcas, arruelas, rebites, esferas de rolamento** | **Asset base simples + `InstancedMesh`** | Reduz dezenas de draw calls para 1 única chamada GPU |
| **Mostrador de manômetro, ponteiro, escala bar/psi, gravação a laser** | **`CanvasTexture` dinâmica + rotação/shader procedural** | Permite atualizar escalas, faixas de pressão e telemetria em tempo real sem reexportar modelos |
| **Escoamento de fluido, cavitação, pressão interna, corte térmico/X-ray** | **GLSL (`ShaderMaterial` / `onBeforeCompile`)** | Entrega o fator "uau" interativo e explicativo equivalente aos melhores kits Lumette |

---

## 5. Limitações

- As contagens exatas de triângulos por peça individual nos kits sem hook público exposto (`Sola`, `Stamen`, `Shoyu`, `Nadir`) foram obtidas via instrumentação dos draw calls WebGL2 em runtime e cruzadas com a ficha técnica oficial de cada kit; a decomposição interna por arquivo-fonte requereria acesso aos repositórios/ZIPs comerciais (não disponíveis localmente).
