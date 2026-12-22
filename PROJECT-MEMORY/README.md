# PROJECT-MEMORY — memória permanente do REA SITES

Infraestrutura local, offline e versionável de gestão do conhecimento do projeto (Missão 00.1).
Comece por [00-LEIA-PRIMEIRO.md](00-LEIA-PRIMEIRO.md). Manual em linguagem simples:
`D:\REA SITES\docs\missao-00-1-project-memory\12-MANUAL-DO-SAMUEL.md`.

## Estrutura

| Pasta/arquivo | Conteúdo |
|---|---|
| `data/` | **Fonte da verdade**: um JSON por registro (missões, requisitos, erros, decisões, aprovações, validações de IA, prevenção, testes, prompts, consumo, agentes, trabalho ativo, referências), `project.json`, `requisitos-baseline.json`, `meta.json`, `history.jsonl`, `.versions/` |
| `00`–`15` | Documentos numerados (editáveis ou gerados; ver tabela no 00) |
| `erros-e-solucoes/` | Índice e ficha de cada erro (gerado) |
| `prevencao-de-regressoes/` | Regras preventivas e testes de regressão (gerado) |
| `requisitos/` | Um arquivo por grupo de requisitos (gerado) |
| `missoes/` | Ficha de cada missão (gerado) |
| `decisoes/` | ADRs simplificados (gerado) |
| `aprovacoes/` | Aprovações humanas registradas (gerado) e `solicitacoes/` (pedidos de revisão) |
| `prompts/` | Biblioteca de prompts; `PRM-0001/` guarda o texto original da Missão 00.1 |
| `planos-futuros/` | Planos editáveis (inclui o 05.2 obrigatório) |
| `checkpoints/`, `evidencias/`, `auditorias/`, `historico/` | Índices gerados |
| `templates/`, `schemas/` | Modelos de relatório e esquemas JSON documentais |
| `scripts/` | CLI Python (somente biblioteca padrão), pacote `memcli/` |
| `tests/` | Testes automatizados (dados fictícios, em pasta temporária) |
| `dashboard/` | Painel HTML estático (somente leitura) |
| `exports/` | Pacotes portáteis `REA-SITES-CONTEXTO-*.zip` (+ `.sha256`) |
| `memoria.cmd`, `memoria.ps1` | Atalhos para a CLI |

## Comandos principais

```powershell
cd "D:\REA SITES\PROJECT-MEMORY"
.\memoria.cmd status
.\memoria.cmd validate
.\memoria.cmd preflight --mission M-03.1B.3
.\memoria.cmd search --query "normal map"
.\memoria.cmd errors --open
.\memoria.cmd build
.\memoria.cmd backup
# Missão 00.1A — checkpoints, retomada e registro
.\memoria.cmd checkpoint save --mission <ID> --agent "<agente>" --step "..." --resume "próxima ação exata"
.\memoria.cmd checkpoint list [--mission <ID>]
.\memoria.cmd checkpoint resume [--mission <ID>]
.\memoria.cmd simulate-interruption [--report <arquivo.md>]   # usa cópia temporária, nunca a memória real
.\memoria.cmd mission register <ID> --title "..." --order <n> --objective "..." --historical      # missão feita fora do roadmap
.\memoria.cmd decision add ...                                  # ACEITA só com owner "Samuel Tarif" e evidência
```

Arquivos universais (qualquer IA): `CONTEXTO-UNIVERSAL-IA.md`, `PROMPT-NOVA-SESSAO-UNIVERSAL.md`,
`PROTOCOLO-CONTINUIDADE-IA.md`, `CHECKPOINT-ATUAL.md`; roadmap proposto em `16-DIRECAO-ESTRATEGICA-E-ROADMAP-PROPOSTO.md`.

Lista completa: `.\memoria.cmd --help` e `docs\missao-00-1-project-memory\08-DASHBOARD-E-CLI.md`.

## Requisitos

Python 3.10+ (usa `C:\Python314\python.exe` por padrão; troque com a variável `REA_PYTHON`).
Nenhuma dependência externa, nenhum serviço de internet. Raiz alternativa: variável `REA_MEMORY_ROOT`.
