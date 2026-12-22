# 06 — Integração com o Antigravity

O validador **não** foi ligado ao processo de exportação nesta missão (decisão da missão: integração só após
revisão independente). Abaixo, como o Antigravity deve usá-lo manualmente a partir de agora.

## Comando único antes de promover um GLB para produção

```powershell
node "D:\REA SITES\3d-toolchain\asset-validator\cli\index.mjs" validate "<caminho do GLB>" --profile COMMERCIAL_WEB --strict --out-dir "D:\REA SITES\docs\validacoes\<nome-do-asset>"
```

| Código | Significado | Ação do Antigravity |
|---|---|---|
| 0 | aprovado tecnicamente | pode seguir para **aprovação visual humana** (obrigatória) |
| 1 | falha, bloqueio comercial ou (estrito) qualquer WARN | não promover; corrigir e revalidar |
| 2 | erro de execução | corrigir o comando/caminho; não interpretar como aprovação |
| 3 | validação obrigatória não executada | não promover; providenciar manifesto/catálogo/ferramenta e revalidar |

Ler o `relatorio-qualidade.html` gerado; os itens P0/P1 vêm primeiro e cada um traz o identificador da regra.

## Fluxo recomendado para cada correção

```powershell
cd "D:\REA SITES\3d-toolchain\asset-validator"
# 1. antes de corrigir (guardar a referência)
node cli/index.mjs validate "<glb>" --json "D:\REA SITES\docs\validacoes\<nome>\antes.json"
# 2. corrigir no Blender/scripts e reexportar (trabalho do Antigravity)
# 3. depois
node cli/index.mjs validate "<glb>" --json "D:\REA SITES\docs\validacoes\<nome>\depois.json"
# 4. comparar: lista problemas resolvidos e novos
node cli/index.mjs compare "D:\REA SITES\docs\validacoes\<nome>\antes.json" "D:\REA SITES\docs\validacoes\<nome>\depois.json"
```

## Outros comandos

```powershell
node cli/index.mjs validate --set comercial                         # todos os GLBs de premium-web-lab/public/models
node cli/index.mjs validate --set biblioteca --out-dir <pasta>      # biblioteca inteira
node cli/index.mjs validate <pasta> --profile MOBILE_BALANCED       # pasta com outro perfil
node cli/index.mjs validate <glb> --manifest manifests\valve-demo.json   # manifesto explícito
node cli/index.mjs validate <glb> --csv resumo.csv --matrix matriz.csv --html relatorio.html
node cli/index.mjs profiles                                         # perfis disponíveis
node cli/index.mjs catalog-audit --out divergencias.json           # pendências do catálogo
node cli/index.mjs integrity snapshot --out antes.json             # hashes dos caminhos protegidos
node cli/index.mjs integrity verify --against antes.json --out comparacao.json
```

## Manifestos

Para um asset novo, criar `manifests/<nome>.json` conforme `schemas/manifest.schema.json`:
- `match.paths` com o caminho relativo ao workspace (ou `match.sha256`);
- `materials.<NomeDoMaterial>`: `profile`, `expectedBaseColor`, `roughnessRange` (e opcionais);
- `budget.targetBytes` (meta do asset), `license.catalogIds` (recursos do catálogo usados);
- `assembly.components` quando houver explosão/montagem.

Um rascunho pode ser gerado a partir de um dump de inspeção do Blender:
`node cli/index.mjs manifest-from-blender <dump.json> --out manifests\<nome>.json` — revisar antes de usar.

## O que o Antigravity não deve fazer com o validador

- Não afrouxar limiares para "passar" um asset; ajuste de regra exige teste de falso positivo e negativo.
- Não tratar código 0 como aprovação visual.
- Não apontar `--out-dir` para pastas de assets originais.
