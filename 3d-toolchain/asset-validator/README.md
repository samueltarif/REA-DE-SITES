# REA Asset Validator

Validador técnico de GLB/glTF 2.0 para a Central de Desenvolvimento 3D Web. Detecta problemas de estrutura,
texturas, materiais PBR, geometria, animação/montagem, orçamento de performance e licenciamento **antes** de um
asset ser promovido para uso comercial.

> Aprovação técnica ≠ aprovação visual. Todo relatório marca `aprovacaoVisual: PENDENTE`. A aprovação estética
> continua exigindo inspeção de capturas e decisão humana (AGENTS.md §3).

## Requisitos

- Node.js ≥ 22 (testado em 24.20). Sem dependências instaladas: `npm install` não é necessário.
- Opcionais, carregados de instalação já existente (caminhos em `config/validator.config.json`):
  - `sharp` — decodificação de JPEG/WebP. Sem ele, só PNG é analisado (decodificador interno) e o resto fica `NOT_VERIFIED`.
  - `gltf-validator` (Khronos) — validação complementar. Sem ele, `KHRONOS` fica `NOT_VERIFIED`.
  - Variáveis: `REA_SHARP_PATH`, `REA_GLTF_VALIDATOR_PATH`, `REA_DISABLE_OPTIONAL=sharp|gltfValidator|1`.

## Uso (PowerShell)

```powershell
cd "3d-toolchain\asset-validator"
node cli/index.mjs validate "biblioteca-3d\modelos\valve-demo\web\valve-demo.glb"
node cli/index.mjs validate "biblioteca-3d\modelos" --out-dir "docs\relatorio-x"
node cli/index.mjs validate --set comercial --profile COMMERCIAL_WEB --strict
node cli/index.mjs validate arquivo.glb --manifest manifests\valve-demo.json --json r.json --csv r.csv --html r.html
node cli/index.mjs compare antes.json depois.json --out comparacao.json
node cli/index.mjs catalog-audit --out divergencias-catalogo.json
node cli/index.mjs integrity snapshot --out antes.json ; node cli/index.mjs integrity verify --against antes.json
node cli/index.mjs profiles
npm test
```

Códigos de saída: `0` aprovado · `1` falha de validação (inclui bloqueio comercial e, no modo estrito, WARN) ·
`2` erro de execução · `3` validação obrigatória incompleta.

### Comando único antes de promover um GLB

```powershell
node "3d-toolchain\asset-validator\cli\index.mjs" validate "<caminho.glb>" --profile COMMERCIAL_WEB --strict --out-dir "docs\validacoes\<nome>"
```

Promover somente com código `0`. Qualquer outro código bloqueia a promoção até revisão.

## Estrutura

| Pasta | Responsabilidade |
|---|---|
| `core/` | leitura GLB/glTF, acessores, cores, transformações, resultado, classificação, manifestos |
| `inspectors/` | estrutura (referências, limites, valores, extensões, Khronos), decodificação e estatística de imagens, métricas de malha |
| `validators/` | regras: texturas, materiais, geometria, animação, montagem, performance, licença |
| `reports/` | JSON consolidado, CSV, matriz, HTML autossuficiente |
| `cli/` | interface de linha de comando |
| `rules/`, `profiles/` | limiares e perfis (orçamento e materiais) editáveis, sem mexer no código |
| `manifests/` | intenção de cada asset (materiais, montagem, metas, procedência); esquema em `schemas/` |
| `tests/` | 58 testes `node --test` com fixtures geradas em memória |

Documentação completa: `docs\missao-03-1b-1-validator\`.

## Regras de segurança

- Somente leitura sobre os assets; nada é reescrito. `integrity verify` prova isso por hash.
- Sem rede: URIs `http(s)` em glTF ficam `NOT_VERIFIED`; recursos externos só dentro da pasta do asset.
- Nenhum código embutido em assets é executado. Nenhum `.env` é lido.
- Licenças: verificação documental do catálogo; não é parecer jurídico.
