# 08 — Dashboard e CLI

## Dashboard

`D:\REA SITES\PROJECT-MEMORY\dashboard\index.html` abre com duplo clique, sem servidor e sem internet. Os dados vêm de `dados.js`, regenerado por `memoria build`.

É **somente leitura**, com as abas Roadmap, Linha do tempo, Erros, Aprovações, Riscos, Decisões, Agentes, Consumo e Recursos. Os indicadores sempre mostram o denominador (por exemplo, "28/38 erros abertos"), e há filtros por categoria e status.

O dashboard é atualizado só depois de `memoria build`. O validador acusa quando o build está desatualizado.

## CLI

Use `memoria.cmd` (cmd ou PowerShell) ou `memoria.ps1`. Agente padrão: `--agent "Claude Code"`.

| Comando | Uso |
| :--- | :--- |
| `status` | Resumo do projeto |
| `validate [--verbose] [--json]` | Integridade da memória (PASS/WARN/FAIL/NOT_VERIFIED/NOT_APPLICABLE) |
| `summary`, `roadmap`, `risks`, `history`, `agents` | Relatórios |
| `preflight --mission ID` | Cuidados antes de alterar código |
| `search --query TEXTO` | Busca sem acento e sem distinção de maiúsculas |
| `errors [--open --category --tag --severity --mission]` | Lista de erros |
| `error show/add/occurrence/solve/propose/reopen/link-test` | Banco de erros |
| `mission show/start/finish/set-state` | Estados das missões |
| `approval request/record/reject/list` | Aprovação humana |
| `validation` | Validação técnica de IA (não é aprovação) |
| `decision list` | ADRs |
| `work start/finish` | Escopo de trabalho concorrente |
| `consumption [--add …]` | Consumo de IA |
| `build` | Regenera documentos, contextos e dashboard |
| `export`, `backup`, `verify`, `restore-test`, `simulate-loss` | Pacote e recuperação |
| `doctor [--fix]` | Diagnóstico (temporários, trava, JSON corrompido, limite de linhas) |

## Limitação encontrada

Ao chamar `memoria.cmd` pelo **Git Bash** com argumentos entre aspas, o `cmd.exe` quebra o caminho com espaço (`'D:\REA' não é reconhecido`). No PowerShell e no cmd funciona normalmente. No Git Bash, use `python -X utf8 scripts/memoria.py …` ou o `memoria.ps1`.
