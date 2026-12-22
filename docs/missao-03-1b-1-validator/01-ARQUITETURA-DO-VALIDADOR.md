# 01 — Arquitetura do validador

## Princípios

1. **Somente leitura.** O asset é lido em memória; nenhum arquivo de origem é escrito. Saídas só vão para o
   destino informado (`--out-dir`, `--json`…).
2. **Responsabilidade única por módulo** e todos os arquivos de lógica ≤ 200 linhas (maior: 158).
3. **Evidência antes de veredito.** Toda verificação registra estado, severidade, natureza, alvo e evidência.
   O que não pôde ser verificado vira `NOT_VERIFIED`/`SKIPPED` — nunca `PASS`.
4. **Sem inferência por nome.** Composição física só vem de manifesto; textura é julgada pelos pixels.
5. **Zero dependências novas.** Node 24 puro; `sharp` e `gltf-validator` são carregados, se existirem, da
   instalação já presente (`C:/nodejs/node_modules/@gltf-transform/cli/node_modules/`). Nada foi instalado.

## Fluxo

```
arquivo/pasta/conjunto ─► cli/validateCmd ─► core/validate.validateAsset
   core/asset (GLB/.gltf, recursos locais, sem rede)
   ├─ estrutura: glbReader · references · bounds · extensions · values · khronos
   │     └─ falha P0 estrutural ou INDEX_RANGE ⇒ demais etapas = NOT_VERIFIED (DEPENDS_ON_STRUCTURE)
   ├─ texturas: textureUsage → imageDecode → textureStats → textureRules / crossImageRules
   ├─ materiais: materialValues (fator × média da textura) → perfis + manifesto
   ├─ geometria: inspectors/geometry (solda, ilhas, bordas, normais, tangentes, UV, divisões de shading)
   ├─ animação / estrutura de nodes / montagem (manifesto opcional)
   ├─ performance: composição, VRAM, draw calls, orçamento do perfil, metas do manifesto
   └─ licença: catálogo (sha256, caminho, ids do manifesto) — sempre executada
 ─► core/classify (categorias, severidades, veredito, código de saída)
 ─► reports/ (JSON consolidado, CSV resumo, matriz CSV, HTML autossuficiente)
```

Cada etapa roda dentro de `guard()`: um erro interno vira `NOT_VERIFIED INTERNAL_<ETAPA>` e não derruba o lote.

## Módulos

| Módulo | Função |
|---|---|
| `core/glbReader.mjs` | magic, versão, comprimento, chunks, alinhamento, JSON, BIN |
| `core/asset.mjs` | GLB ou .gltf; data URIs; URIs relativas só dentro da pasta do asset; http(s) não acessado |
| `core/accessors.mjs` | decodificação com stride, normalized, sparse; meshopt ⇒ erro explícito |
| `core/color.mjs` | sRGB↔linear, CIELAB, ΔE76, luminância |
| `core/manifest.mjs` | validação de forma, seleção por sha256/caminho/nome, fusão |
| `core/classify.mjs` | vereditos e códigos de saída |
| `core/files.mjs` | sha256, descoberta, instantâneo e comparação de integridade |
| `inspectors/pngCodec.mjs` | PNG 8/16 bits (sem entrelaçamento) com `zlib` do Node; paridade com sharp testada |
| `inspectors/textureStats.mjs` | média/desvio/mín/máx por canal, % preto/branco, entropia, alfa, média linear, hash de pixels, validade de vetor normal, miniatura 64 px |
| `inspectors/geometry.mjs` | métricas por primitiva |
| `validators/*.mjs` | regras por categoria |
| `reports/*.mjs` | consolidado, CSV (BOM, `;`), comparação, HTML |

## Configuração

| Arquivo | Conteúdo |
|---|---|
| `config/validator.config.json` | raiz do workspace, módulos opcionais, catálogo, conjuntos (`comercial`, `auditoria`, `biblioteca`), suporte do runtime (Three r186: meshopt sim, draco/basisu não carregados), caminhos protegidos |
| `rules/texture-rules.json`, `rules/geometry-rules.json`, `rules/extensions.json` | limiares |
| `profiles/budgets.json` | DEVELOPMENT, DESKTOP_PREMIUM, MOBILE_BALANCED, MOBILE_LOW, COMMERCIAL_WEB |
| `profiles/materials.json` | 11 perfis físicos + tolerâncias de cor (ΔE76 alerta 8, falha 15) |
| `manifests/*.json` | intenção por asset (esquema `schemas/manifest.schema.json`) |

`REA_VALIDATOR_CONFIG` e `REA_WORKSPACE_ROOT` permitem reutilizar a ferramenta em outro workspace.

## Modelo de resultado

```json
{ "id": "NORMAL_MAP_INVALID", "category": "texturas", "status": "FAIL", "severity": "P0",
  "nature": "ERRO_COMPROVADO", "target": "imagem[2] … → Mat_X.normalTexture",
  "message": "…", "evidence": { … }, "recommendation": "…" }
```

- Estados: `PASS`, `WARN`, `FAIL`, `SKIPPED` (não aplicável), `NOT_VERIFIED` (não foi possível verificar).
- Severidades: P0 crítico · P1 alto · P2 médio · P3 baixo.
- Natureza: `ERRO_COMPROVADO`, `ANOMALIA_PROVAVEL`, `ESCOLHA_VALIDA`, `INFORMATIVO`.
- Categorias: estrutura, geometria, materiais, texturas, animacoes, performance, licenciamento, metadados, compatibilidade.
