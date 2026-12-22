# 02 — Regras de validação

Limiares ficam em `rules/*.json` e `profiles/*.json`; mudar um limiar não exige alterar código.
Nenhum limiar foi afrouxado para fazer um asset real passar: todo ajuste está justificado em
`05-LIMITACOES-E-FALSOS-POSITIVOS.md` e coberto por teste de falso positivo **e** de falso negativo.

## Estados, severidade e veredito

| Veredito | Condição | Saída |
|---|---|---|
| Reprovado | qualquer FAIL técnico (fora de licenciamento) | 1 |
| Bloqueado para utilização comercial | só falhas de licença com `bloqueioComercial` | 1 |
| Validação incompleta | `NOT_VERIFIED` (não informativo) numa categoria obrigatória do perfil; no `--strict`, em qualquer categoria | 3 |
| Aprovado com ressalvas | apenas WARN (no `--strict` WARN ⇒ saída 1) | 0 |
| Aprovado tecnicamente | sem FAIL/WARN | 0 |
| (erro de execução) | arquivo inexistente, argumento inválido, exceção da CLI | 2 |

Todo veredito traz `aprovacaoVisual: PENDENTE — aprovação artística é humana`.

## Estrutura (P0 bloqueia o restante)

`GLB_MAGIC`, `GLB_VERSION`, `GLB_LENGTH`, `GLB_CHUNK_BOUNDS`, `GLB_JSON_PARSE`, `GLB_BIN_MISSING`,
`GLB_BIN_TRUNCATED` (P0) · `GLB_ALIGNMENT` (P1) · `GLB_TRAILING`, `GLB_BIN_PADDING/UNUSED` (P2–P3) ·
`ASSET_VERSION`, `REFERENCES`, `NODE_HIERARCHY` (ciclos), `SCENE_ROOTS`, `BUFFERS`, `BUFFER_VIEWS`, `ACCESSORS`
(limites) (P0) · `ACCESSOR_ALIGNMENT` (P1) · `NAN_INF`, `INDEX_RANGE` (P0) · `POSITION_MINMAX` (P2) ·
`EXT_REQUIRED_UNSUPPORTED` (P0), `EXT_DECLARATION` (P1), `EXT_USED_UNSUPPORTED` (P2), `EXT_RUNTIME_DECODER`.
Khronos glTF Validator é complementar: erros ⇒ `KHRONOS_<código>` FAIL P1 (P0 para códigos estruturais),
avisos ⇒ WARN P3; mensagens repetidas são agrupadas por código. Se o validador Khronos não existir ⇒ `NOT_VERIFIED`.

Com P0 estrutural ou `INDEX_RANGE`, texturas/materiais/geometria/animação/performance ficam
`NOT_VERIFIED DEPENDS_ON_STRUCTURE` (nunca PASS).

## Texturas (prioridade crítica — decididas pelos pixels, nunca pelo nome)

| Regra | Critério | Resultado |
|---|---|---|
| `NORMAL_MAP_INVALID` | % de pixels com z ≤ 0 ou |n| fora de [0,5; 1,5] ≥ 50% | FAIL P0 (≥ 5% ⇒ WARN P1) |
| `NORMAL_MAP_VALID` | plano (128,128,255 ± 6) ou relevo com vetores válidos | PASS |
| `NORMAL_MAP_LOSSY` | normal map em JPEG/WebP com perdas | WARN P3 |
| `NORMAL_MAP_CONVENTION` | OpenGL × DirectX | NOT_VERIFIED informativo |
| `MR_ROUGHNESS_ZERO` | canal G efetivo ≤ 0,02 | WARN P1 (vira FAIL via manifesto) |
| `MR_METALLIC_UNIFORM` | metal 0 ou 1 uniforme | PASS (escolha válida) |
| `MR_CHANNELS` | canais fora do padrão glTF | FAIL P1 |
| `AO_BLACK` | ≥ 95% pixels pretos | WARN P1 |
| `BASECOLOR_BLACK` / `_WHITE` | ≥ 99% preto / branco | WARN P1 / P3; uniforme colorido ⇒ PASS |
| `ALPHA_UNNEEDED` | canal alfa todo ≥ 250 | WARN P2 (nunca FAIL) |
| `TEXTURE_ROLE_CONFLICT` | mesma imagem (ou pixels idênticos) usada como normal e como cor/dados | FAIL P0 (uniformes isentas) |
| `TEXTURE_DUPLICATE` | pixels idênticos em imagens diferentes | WARN P2 |
| `TEXTURE_CORRUPT` / `_EMPTY` / `_MISSING` / `_NO_SOURCE` | decodificação/arquivo | FAIL P0–P1 |
| `TEXTURE_DECODE`, `TEXTURE_REMOTE` | KTX2, formato sem decodificador, URL remota | NOT_VERIFIED |
| `TEXTURE_UNIFORM_OVERSIZED` | imagem uniforme > 16 px | WARN P3 |
| `TEXTURE_RESOLUTION`, `TEXTURE_NPOT`, `TEXTURE_MIME`, `IMAGE_UNUSED` | — | WARN P2–P3 |

## Materiais PBR

Valor **efetivo** = fator × média da textura (linear). Sem manifesto: só coerência interna
(`MATERIAL_FACTOR_RANGE`, `NORMAL_SCALE`, `OCCLUSION_STRENGTH`, `ALPHA_CUTOFF`, `ALPHA_UNNEEDED`,
`TRANSMISSION_METAL`, `IOR_RANGE`, `ANISOTROPY_RANGE`, `MATERIAL_UNUSED`) e `MATERIAL_INTENT` = NOT_VERIFIED.
Com manifesto: `MATERIAL_ROUGHNESS`, `MATERIAL_METALLIC`, `MATERIAL_TRANSMISSION`, `MATERIAL_LUMINANCE`
(faixas do perfil ou do manifesto; ação do perfil), `MATERIAL_COLOR` (ΔE76 ≥ 8 WARN, ≥ 15 FAIL por padrão),
`MATERIAL_MISSING`, `MATERIAL_PROFILE_UNKNOWN`.

Perfis (`profiles/materials.json`): aço inox escovado, aço inox polido, latão, bronze, alumínio, borracha,
PTFE, plástico, vidro, pintura industrial, artístico genérico.

## Geometria

Solda posicional (ε relativo 1e-6 da diagonal) antes de contar ilhas, bordas e não-manifold, para não confundir
costura UV/aresta dura com abertura.

| Regra | Critério |
|---|---|
| `NORMALS_MISSING/NULL/LENGTH`, `TANGENTS_INVALID/LENGTH` | nulas > 0,1% ⇒ FAIL P1; poucas ⇒ WARN P2 |
| `UV_MISSING` | material com textura e sem TEXCOORD ⇒ FAIL P1; sem textura ⇒ não exigido |
| `UV_DEGENERATE` | > 5% triângulos com área UV nula ⇒ WARN P2 |
| `DEGENERATE_TRIANGLES` | > 5% e ≥ 500 triângulos ⇒ FAIL P1; senão WARN P2 |
| `VERTEX_DUPLICATION` | > 10% vértices idênticos em posição+normal+UV ⇒ WARN P2 |
| `GEOMETRY_FRAGMENTATION` | ≥ 50 ilhas minúsculas e ≥ 20% delas, ou bordas abertas > 20% ⇒ FAIL P1 |
| `GEOMETRY_OPEN` | bordas abertas > 5% ⇒ WARN P2 (ou permitido no manifesto) |
| `SHADING_FRAGMENTATION` | posições com normais divididas em ângulo raso (< 20°) > 20% ⇒ FAIL P1; > 5% ⇒ WARN |
| `HARD_EDGES` | divisões ≥ 20° ⇒ PASS (arestas duras legítimas) |
| `NON_MANIFOLD` | arestas com > 2 faces ⇒ WARN P3 |
| `SCENE_SCALE` | maior dimensão fora de [1 mm; 100 m] ⇒ WARN P2 |

WARNs repetidos (> 5 do mesmo id) são agregados para não poluir o relatório.

## Animação e montagem

`ANIMATION_INTEGRITY` (sampler, path, node alvo, tempos crescentes, contagem de chaves, quaternions unitários);
modelo estático ⇒ `ANIMATIONS` SKIPPED (não é falha). `NODE_NAMES_DUPLICATE`, `NEGATIVE_SCALE`, pivôs registrados.
Manifesto de montagem opcional: `ASSEMBLY_MANIFEST_INCOMPLETE`, `ASSEMBLY_COMPONENT_MISSING/EMPTY`, `ASSEMBLY_AXIS`,
`ASSEMBLY_REST`, `ASSEMBLY_MATERIAL`, `ASSEMBLY_CAMERA`, `ASSEMBLY_FLUID_PATH`; colisões ⇒ `ASSEMBLY_DYNAMICS` NOT_VERIFIED.

## Performance (tudo marcado CALCULADO; nada de FPS estimado)

Composição do arquivo, VRAM de texturas (com mipmaps), memória de geometria, draw calls mínimas, triângulos.
`BUDGET_<métrica>` por perfil (ação WARN ou FAIL), `BUDGET_TARGET` (meta do manifesto, sempre WARN),
`TEXTURE_COMPRESSION_OPPORTUNITY` (texturas ≥ 70% e > 2 MB sem compressão), `DUPLICATE_TEXTURE_BYTES`,
`GEOMETRY_UNCOMPRESSED`, compatibilidade Meshopt/Draco/WebP/KTX2 com o runtime; `RUNTIME_METRICS` NOT_VERIFIED.

| Perfil | Arquivo | VRAM tex. | Triângulos | Draw calls | Textura máx. | Ação | Comercial |
|---|---|---|---|---|---|---|---|
| DEVELOPMENT | 150 MB | 1024 MiB | 5 M | 2000 | 8192 | WARN | não |
| DESKTOP_PREMIUM | 20 MB | 256 MiB | 1,5 M | 300 | 4096 | WARN | não |
| MOBILE_BALANCED | 10 MB | 128 MiB | 500 k | 120 | 2048 | WARN | não |
| MOBILE_LOW | 5 MB | 64 MiB | 200 k | 60 | 1024 | FAIL | não |
| COMMERCIAL_WEB | 10 MB | 256 MiB | 1 M | 200 | 4096 | FAIL | sim |

Metas por asset (Camera_01 5–8 MB, Generant 4–7 MB, Válvula 6–10 MB) ficam nos manifestos e geram apenas WARN.

## Licenças e metadados

Correspondência no catálogo por sha256, caminho ou `license.catalogIds` do manifesto. Classes bloqueadas no perfil
comercial: SOMENTE_ESTUDO, LICENCA_PENDENTE, UTILIZACAO_RESTRITA ⇒ `LICENSE_COMMERCIAL` FAIL P1 com
`bloqueioComercial`; nos demais perfis WARN P3 informativo. Sem correspondência: comercial ⇒ `LICENSE_UNKNOWN` FAIL
(bloqueio); demais ⇒ NOT_VERIFIED. `METADATA_FIELDS`, `METADATA_HASH`, `LICENSE_ATTRIBUTION`. Divergências do
catálogo inteiro: comando `catalog-audit`. **Não constitui parecer jurídico.**
