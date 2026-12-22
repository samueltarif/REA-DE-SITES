# 04 — Engenharia Reversa da Modelagem Paramétrica e Matriz de Decisão Industrial

| Metadado | Valor |
|---|---|
| **Data** | 2026-12-15 |
| **Escopo** | Avaliação técnica das primitives/algoritmos procedurais vs CAD/modelagem profissional para equipamentos industriais |
| **Referências Analisadas** | `Calibre`, `Copper & Main`, `Nadir`, `Stamen`, `Shoyu`, `Sola` |

---

## 1. Mapeamento das Técnicas Observadas nas Referências

| Técnica | Onde foi Observada (`Confirmado`) | Como Funciona e Onde Brilha | Limite no Uso Industrial |
|---|---|---|---|
| **`LatheGeometry`** | `Copper & Main` (bicos/conexões), `Sola` (tigela c/ parede dupla), `Shoyu` (donburi), `Calibre` (coroa/caixa/eixos) | Revoluciona um perfil 2D (`Vector2[]`) em torno de Y com espessura real e chanfros controlados em mm. | Perfeito para **peças axissimétricas** (caixas cilíndricas, aros/bezels, conexões torneadas, hastes, sedes). Inadequado para corpos assimétricos/sextavados/fundidos. |
| **`TubeGeometry` / `BufferGeometry` Varrida em `CatmullRomCurve3`** | `Copper & Main` (tubulações, mangueiras, cabos), `Nadir` (trajetória) | Extruda seção circular ou perfil ao longo de curva 3D suave. | Ideal para **tubos de processo, serpentinas, tubos de Bourdon lisos, cabos e mangueiras**. Exige atenção à torção (*Frenet frames*) em curvas 3D fechadas. |
| **`ExtrudeGeometry` (c/ `bevelEnabled`)** | `Copper & Main` (`6` instâncias: ferramentas planas, suportes), `Calibre` (pontes, placas) | Extruda `THREE.Shape` 2D com furos internos e chanfro automático nas faces frontal/traseira. | Excelente para **ponteiros de manômetro, chapas estampadas, flanges planos simples, braçadeiras**. Não resolve transições orgânicas 3D entre eixos ortogonais. |
| **SDF 2D + Marching Squares + Extrusão Chanfrada** | `Calibre` (`0,03 mm` desktop / `0,06 mm` mobile) | Combina primitivas 2D (círculos, cápsulas) com *smooth fillet* booleano via campo de distância assinado, extrai contorno isotérmico por Marching Squares e extruda. | Brilha em **placas mecânicas internas complexas com concordâncias (fillets) precisas** quando há desenho 2D paramétrico. Pesado no load se a grade for muito fina; requer cuidado com UVs. |
| **Lofting de Seções / Perfis** | `Nadir` (fuselagem e braços do drone com aerofólios) | Interpola múltiplos anéis/seções transversais ao longo de um eixo gerando pele contínua com bordas chanfradas. | Útil para perfis aerodinâmicos e transições limpas quando as seções são conhecidas matematicamente. |
| **Engrenagens e Roscas Paramétricas** | `Calibre` (`96, 80, 75, 84, 15, 44` dentes) | Gera contorno dentado ou hélice (`theta`, `pitch`, `lead`) por equações trigonométricas e involutas/ogivas. | Excelente para **engrenagens de relógio/instrumento** e **molas helicoidais** (via curva helicoidal + tubo). Roscas externas curtas de catálogo também podem ser geradas ou importadas via CAD; atenção à contagem de triângulos em macro. |
| **`InstancedMesh` / `InstancedBufferGeometry`** | `Stamen` (`26` calls / 1,35M tris), `Sola` (`49` calls), `Shoyu` (`7` calls), `Copper & Main` (`1` spray GPU) | Renderiza centenas/milhares de cópias com matrizes e atributos por instância em 1 draw call. | Obrigatório para **parafusos, porcas, arruelas, esferas, rebites, marcas de escala 3D e partículas de escoamento**. |
| **Deformação em Vertex Shader** | `Stamen` (abertura de pétalas + `customDepthMaterial`), `Calibre` (mola espiral `2.400` segs) | Move vértices na GPU via uniforms (`uTime`, `uOpen`, `uOscillation`) sem reconstruir `BufferGeometry` na CPU. | Excelente para **vibração de ponteiro/mola, pulsação de diafragma/membrana, flexão de mangueira e planos de corte**. |
| **Hierarquia de Peças e Pivôs Mecânicos** | `Nadir` (`__world.drone.parts` = 23, `setExplode`, `gimbal`), `Calibre` (`102` peças) | Agrupa subpeças em `THREE.Group` cujo ponto `(0,0,0)` local coincide exatamente com o eixo físico de rotação ou vetor de desmontagem. | Crítico em equipamentos industriais: um ponteiro de manômetro ou volante de válvula **precisa** ter a origem exatamente no eixo do pino/haste, nunca no centro do bounding box. |

---

## 2. Regra de Ouro e Matriz de Decisão para Componentes Industriais

> **PROIBIÇÃO EXPRESSA**: É proibido adotar modelagem procedural em código indiscriminadamente para corpos industriais complexos (carcaças fundidas, blocos manifold, corpos de válvulas globo/gaveta/agulha, reguladores com câmaras irregulares) sem referências dimensionais exatas. Aproximar peças reais por "cilindros e caixas no código" produz o aspecto genérico e amador que invalida o padrão comercial.

| Tipo de Componente Industrial | Complexidade | Fidelidade Exigida | Técnica Recomendada | Referências Necessárias | Risco de Aparência Artificial | Método de Validação |
|---|---|---|---|---|---|---|
| **Corpo fundido de válvula / regulador / bomba** | Alta | **Crítica** (silhueta e nervuras de catálogo) | **CAD / Blender -> GLB (Meshopt/Draco)** | STEP/IGES ou desenho 3 view + fotos | **Alto** se feito em código; **Baixo** via CAD/Blender com chanfros | Sobreposição ortogonal + Blueprint no `Geometry Lab` |
| **Sextavado usinado c/ chanfro cônico** (conexão BSP/NPT) | Média | **Alta** (proporção exata chave/rosca) | **Blender/CAD GLB** (ou `BufferGeometry` exata se bitola paramétrica validada) | Medidas chave (SW), altura e passo | Médio se chanfro cônico superior faltar | Vista lateral/topo + checagem de chanfro especular |
| **Caixa cilíndrica e aro/bezel de manômetro** | Baixa–Média | **Alta** (diâmetro nominal 63/100/150 mm, aba e encaixe) | **Híbrida**: `LatheGeometry` paramétrica a partir de perfil medido **ou** GLB do CAD | Desenho técnico c/ cota de caixa, espessura e raio de borda | Baixo (revolução exata se perfil fiel) | Calibre métrico em mm no `Geometry Lab` |
| **Mostrador graduado (escala bar/psi/kgf)** | Média | **Crítica** (tipografia, divisões, marcas) | **Procedural `CanvasTexture` (`1024–2048 px` sRGB, `anisotropy: 8`)** sobre disco plano | Foto frontal nítida / arte vetorial da escala real | Baixo se fonte/traços forem nítidos; alto se textura < 512 px | Leitura macro em `1440×900` e `390×844` |
| **Ponteiro e pino central do manômetro** | Baixa | **Alta** (silhueta afunilada + contrapeso) | **`ExtrudeGeometry` fina** (perfil exato) + pivô no centro do eixo + rotação no `Motion Lab` | Foto frontal ou cota de comprimento/largura | Baixo | Verificar alinhamento exato com o zero e fundo de escala |
| **Visor de vidro** | Baixa | **Alta** (borda chanfrada + reflexo real) | **`LatheGeometry` / disco** + material vidro dual-tier | Diâmetro interno útil e espessura | Médio se `opacity` excessiva ofuscar mostrador | Teste de legibilidade do mostrador sob estúdio escuro e claro |
| **Tubo de Bourdon / mecanismo interno** | Alta | **Crítica** (só incluir se houver referência!) | **CAD/Blender GLB** + deformação sutil ou cinemática por pivô | Desenho interno / vista explodida real do fabricante | **Altíssimo** se inventado sem referência | Se não houver referência real, **omitir vista explodida** |
| **Parafusos, porcas, arruelas, rebites** | Baixa | Média (cabeça normatizada DIN/ISO) | **1 malha base GLB/procedural + `InstancedMesh`** | Norma DIN/ISO + posição exata | Baixo | Contagem de draw calls (`1` draw call por tipo) |
| **Tubulações, mangueiras, escoamento/pressão** | Média | Funcional / Dinâmica | **`TubeGeometry` (`CatmullRomCurve3`) + GLSL (`ShaderMaterial`)** | Diâmetro nominal e pontos de conexão | Baixo | Inspeção no `Shader Lab` e `Motion Lab` |

---

## 3. Conclusão Estratégica

A metodologia vencedora separa o que precisa de **fidelidade de catálogo físico** (resolvido por CAD/FreeCAD/Blender com exportação GLB otimizada) do que precisa de **dinamismo, parametrização e baixo custo de rede** (resolvido por código Three.js + `CanvasTexture` + GLSL + `InstancedMesh`).
