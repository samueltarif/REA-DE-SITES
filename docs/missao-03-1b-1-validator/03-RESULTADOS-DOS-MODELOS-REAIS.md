# 03 — Resultados nos modelos reais

**Comandos executados** (somente leitura dos assets):

```powershell
cd "D:\REA SITES\3d-toolchain\asset-validator"
node cli/index.mjs validate --set biblioteca --set comercial --out-dir "D:\REA SITES\docs\missao-03-1b-1-validator"
node cli/index.mjs validate --set biblioteca --set comercial --profile COMMERCIAL_WEB --out-dir "D:\REA SITES\docs\missao-03-1b-1-validator\comparativos\commercial-web"
node cli/index.mjs compare <dev.json> <commercial.json> --out comparativos\development-vs-commercial-web.json
node cli/index.mjs catalog-audit --out evidencias\divergencias-catalogo.json
```

Tempo do lote de 16 arquivos (~150 MB): cerca de 11 s. Saídas: `resultados-consolidados.json`, `resumo-assets.csv`,
`matriz-qualidade.csv`, `relatorio-qualidade.html`, `evidencias/saida-validate-*.txt`.

## Inventário

16 arquivos GLB, 13 conteúdos únicos (`inventario-assets.json`). A auditoria 03.1B.0 analisou 8 arquivos (7 únicos).
Além deles, esta varredura incluiu os 5 GLBs adicionais de fabricante Generant (4GDR-1000B, CRV-4, CRV-500B, CV-375,
PMV-2F), `mcp-validation-test.glb` e as cópias públicas. Cópias em `.output/` (build) foram excluídas.
As cópias em `premium-web-lab/public/models` são **idênticas byte a byte** às da biblioteca.

## Tabela geral

| Arquivo | MB | Triâng. | Draw calls | DEVELOPMENT | P0/P1/P2/P3 (FAIL+WARN) | COMMERCIAL_WEB |
|---|---|---|---|---|---|---|
| biblioteca-3d/modelos/experimentais/exp1-camera-01.glb | 35.62 | 26987 | 5 | Aprovado com ressalvas | 0/0/2/1 | Reprovado |
| biblioteca-3d/modelos/experimentais/exp2-generant-4gdr500b.glb | 25.69 | 81996 | 7 | Reprovado | 0/5/3/5 | Reprovado |
| biblioteca-3d/modelos/experimentais/exp3-valve-upgraded.glb | 69.48 | 80068 | 9 | Reprovado | 0/8/2/10 | Reprovado |
| biblioteca-3d/modelos/fabricantes/generant-4gdr-1000b/4GDR-1000B.glb | 1.39 | 28317 | 1168 | Aprovado com ressalvas | 0/0/1/2 | Reprovado |
| biblioteca-3d/modelos/fabricantes/generant-4gdr-500b/4GDR-500B.glb | 1.22 | 24025 | 1060 | Aprovado com ressalvas | 0/0/1/2 | Reprovado |
| biblioteca-3d/modelos/fabricantes/generant-crv-4/CRV-4.glb | 0.34 | 5778 | 335 | Aprovado com ressalvas | 0/0/5/5 | Reprovado |
| biblioteca-3d/modelos/fabricantes/generant-crv-500b/CRV-500B.glb | 0.34 | 6154 | 325 | Aprovado com ressalvas | 0/0/1/1 | Reprovado |
| biblioteca-3d/modelos/fabricantes/generant-cv-375/CV-375.glb | 0.25 | 5508 | 177 | Aprovado com ressalvas | 0/0/4/5 | Bloqueado para utilização comercial |
| biblioteca-3d/modelos/fabricantes/generant-pmv-2f/PMV-2F.glb | 0.56 | 10186 | 543 | Aprovado com ressalvas | 0/0/1/2 | Reprovado |
| biblioteca-3d/modelos/flange-demo/source/mcp-validation-test.glb | 0.01 | 188 | 1 | Aprovado tecnicamente | 0/0/0/0 | Bloqueado para utilização comercial |
| biblioteca-3d/modelos/flange-demo/web/flange-demo.glb | 2.68 | 49522 | 4 | Reprovado | 2/4/3/5 | Reprovado |
| biblioteca-3d/modelos/valve-demo-blender-ref/web/valve-demo.glb | 0.96 | 21566 | 9 | Reprovado | 1/5/4/6 | Reprovado |
| biblioteca-3d/modelos/valve-demo/web/valve-demo.glb | 3.81 | 80068 | 9 | Reprovado | 6/12/3/13 | Reprovado |
| premium-web-lab/public/models/flange-demo.glb (cópia idêntica) | 2.68 | 49522 | 4 | Reprovado | 2/4/3/5 | Reprovado |
| premium-web-lab/public/models/valve-demo-blender-ref.glb (cópia idêntica) | 0.96 | 21566 | 9 | Reprovado | 1/5/4/6 | Reprovado |
| premium-web-lab/public/models/valve-demo.glb (cópia idêntica) | 3.81 | 80068 | 9 | Reprovado | 6/12/3/13 | Reprovado |

Totais (perfil DEVELOPMENT, 16 arquivos): 8 reprovados, 7 com ressalvas, 1 aprovado tecnicamente; achados
P0 18 · P1 55 · P2 40 · P3 81 (incluindo cópias). Por conteúdo único: 9 FAIL P0, 25 FAIL P1.

## Investigação esperada (itens 1–9)

### 1 e 2 — Mapas pretos (valve-demo, flange-demo)
- valve-demo: 6 normal maps com média RGB (0,0,0), 100% dos vetores inválidos ⇒ `NORMAL_MAP_INVALID` FAIL P0 ×6.
  Os 6 mapas metallicRoughness têm canal G = 0 ⇒ `MR_ROUGHNESS_ZERO` WARN P1 ×6 e, contra o manifesto
  (especificações de `biblioteca-3d/materiais/metais/*.json`), `MATERIAL_ROUGHNESS` FAIL P1 ×6 (efetivo 0).
- flange-demo: 2 normal maps pretos (P0) e 2 MR com roughness 0 (P1).
- valve-demo-blender-ref: 1 normal map preto (P0).
- A detecção é pelo conteúdo: os normal maps e os MR pretos têm hashes de pixel diferentes, e o teste 05b prova
  que um arquivo preto chamado "normal_ok_final.png" também é reprovado.

### 3 — Tangentes no Generant
- exp2-generant-4gdr500b: **1** tangente nula (`TANGENTS_LENGTH` WARN P2) — o Khronos confirma
  (`ACCESSOR_VECTOR3_NON_UNIT` ×1, accessor 497604–497606). Divergência de grandeza: o problema existe, mas é pontual.
- O problema extenso de tangentes está na **valve-demo-blender-ref**: 113 tangentes nulas (5,82%) no
  `Valve_ActuatorWheel` (`TANGENTS_INVALID` FAIL P1; Khronos ×113).

### 4 — Fragmentação do Generant
- **Divergência documentada.** No GLB exportado, após solda posicional, `4gdr-500b_solid_01` é 1 ilha com 0 bordas
  abertas: não há fragmentação topológica. Os números da auditoria anterior (21 163 ilhas, 118 152 bordas abertas)
  vinham da malha no Blender, antes da exportação/solda.
- O sintoma visível é real e foi detectado por outra métrica: 48,42% das posições têm normais divididas em ângulos
  rasos (< 20°) ⇒ `SHADING_FRAGMENTATION` FAIL P1 (superfície lisa renderizada facetada). Arestas duras legítimas
  (≥ 20°) são contadas à parte (`HARD_EDGES` PASS).

### 5 — Otimização da câmera (exp1-camera-01)
35,62 MB, 26 987 triângulos, 5 draw calls. Texturas = 96,65% (34,43 MB em PNG); VRAM calculada 144 MiB
(192 MiB com mipmaps). `TEXTURE_COMPRESSION_OPPORTUNITY`, `BUDGET_TARGET` (meta 5–8 MB), `GEOMETRY_UNCOMPRESSED`.
Nenhuma falha técnica. No perfil COMMERCIAL_WEB reprova só por tamanho (> 10 MB).

### 6 — Roughness da válvula (exp3-valve-upgraded)
`MATERIAL_ROUGHNESS` FAIL P1: CastBronze 0,236 (esperado 0,30–0,46), MachinedBrass 0,090 (0,18–0,32),
InoxPolished 0,408 (0,12–0,22), InoxBrushed 0,034 (0,22–0,38), EPDMSeal 0,590 (0,80–0,94).
`MATERIAL_LUMINANCE` FAIL: InoxPolished 0,243 e InoxBrushed 0,962 (faixa do aço 0,35–0,80).

### 7 — Alavanca branca
Com o manifesto de intenção extraído do .blend (`evidencias/intencao-blender-exp3-valve-upgraded.json`):
`CC0_RedGrip` exportado #eeeae9, esperado #8d3b3b, ΔE76 = 67,97 ⇒ `MATERIAL_COLOR` FAIL P1.
Sem manifesto o validador **não** acusaria nada: o nome "RedGrip" não é usado para inferir cor.

### 8 — Uniformes válidos passam
26 mapas MR uniformes (metal 0/1) com `MR_METALLIC_UNIFORM` PASS, 11 normal maps válidos (`NORMAL_MAP_VALID`),
65 primitivas com `HARD_EDGES` PASS e 31 materiais com `MATERIAL_COLOR` PASS — inclusive todos os de
valve-demo e flange-demo (ΔE < 3), mostrando que o problema desses modelos é a textura, não a cor.
Imagens uniformes grandes geram só `TEXTURE_UNIFORM_OVERSIZED` (P3, desperdício), nunca falha.

### 9 — Restrição comercial do Generant
exp2 e os 6 GLBs de fabricante estão ligados a recursos SOMENTE_ESTUDO do catálogo. DEVELOPMENT: WARN P3 informativo.
COMMERCIAL_WEB: `LICENSE_COMMERCIAL` FAIL P1 com `bloqueioComercial` em todos; CV-375 fica "Bloqueado para
utilização comercial" e os demais "Reprovado" porque também excedem 200 draw calls (325–1168).

## Achados novos
- exp2: `Mat_CAD_BrassBody` #ab8367 vs intenção #d4b37a (ΔE 21,67) e inox com luminância 0,962.
- valve-demo-blender-ref: 1146 triângulos degenerados (80,7%) no `Valve_ActuatorWheel`; 11% de vértices duplicados;
  UVs degeneradas.
- GLBs de fabricante: triângulos degenerados e arestas não-manifold (WARN), CRV-4/CRV-500B com tiras abertas.
- `mcp-validation-test.glb` sem catalogação ⇒ bloqueado no perfil comercial (`LICENSE_UNKNOWN`).
- Catálogo: 19 entradas com `caminho_local` apontando para pasta; 45/45 com `estado_validacao = BAIXADO`;
  10 GLB sem polígonos preenchidos. Nenhum hash divergente nos arquivos verificáveis
  (`evidencias/divergencias-catalogo.json`).

## Verificações não executadas com segurança
| Item | Motivo |
|---|---|
| `NORMAL_MAP_CONVENTION` (20) | OpenGL × DirectX não é determinável só pelos pixels |
| `RUNTIME_METRICS` (13) | FPS, carga, VRAM real e custo de shader exigem medição no navegador |
| `MATERIAL_INTENT` (7) | GLBs de fabricante e teste sem manifesto de materiais |
| `LICENSE_UNKNOWN` (1) | mcp-validation-test.glb fora do catálogo |
| Colisões/folgas | não verificáveis estruturalmente (nenhum manifesto de montagem real ainda) |

## Integridade
`hashes-antes-depois.json`: 359/359 arquivos protegidos preservados, 0 alterados, 0 novos.
`evidencias/git-estado-depois.txt`: premium-web-lab sem alterações, HEAD 78d47071.
