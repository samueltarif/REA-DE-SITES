# M-00.1C — Oficialização do roadmap, autorização da F1, Figma e transferência ao Antigravity

> Executor: Claude Code · 2026-12-17 · Fase F0 · Autorização: APR-0010 (Samuel Tarif, PRM-0013).
> Estado ao final: CONCLUIDA_TECNICAMENTE → AGUARDANDO_REVISAO_HUMANA. Nada aqui é aprovação de Samuel.

## O que foi feito (itens 1 a 10 do PRM-0013)

| # | Item | Resultado | Evidência |
|---|---|---|---|
| 1 | Roadmap oficial | Ordem F0 → F1 → F3 → F4 → F2 → F5 → F6 → F7 → F8 → F9 oficializada (`roadmapProposal.status = APROVADO_OFICIAL`); ADR-0028 ACEITA confirma a ADR-0024. Nenhuma missão removida ou renumerada; M-03.1B.3 continua na F2 (matriz). | `data/project.json`, `data/decisoes/ADR-0028.json`, `16-DIRECAO-ESTRATEGICA-E-ROADMAP-PROPOSTO.md` |
| 2 | Autorização da F1 | Missão nova **M-F1** (F1, executor Antigravity, dependência M-03.1C) com **APR-0011** INICIO APROVADO e estado AUTORIZADA. Claude Code não iniciou a execução. | `data/missoes/M-F1.json`, `data/aprovacoes/APR-0011.json` |
| 3 | Contextos universais | `build` regenerou contextos, prompts e documentos com a fase autorizada, a próxima fase (F3, NÃO autorizada) e o Figma. | `CONTEXTO-*.md`, `CONTEXTO-RAPIDO.md` |
| 4–5 | pt-BR e assinatura | Preservados; `site-reqs` PASS (17 contextos/regras/instruções, 2 grupos); repetidos no prompt de transferência. | saída de `memoria site-reqs` |
| 6 | Figma | ADR-0029 ACEITA: ferramenta de direção artística e planejamento visual, MCP **em validação**. Conexão autenticada do MCP oficial confirmada (`whoami`, plano starter); nenhum arquivo lido ou criado. | `05-FERRAMENTAS-E-MCPS.md`, `data/decisoes/ADR-0029.json` |
| 7 | Dashboard | Painel "Agora" passou a mostrar a ordem de fases, a fase autorizada e a fase da próxima missão. | `evidencias/dashboard-topo.png`, `evidencias/dashboard-completo.png` |
| 8 | Validação | `memoria validate` 0 FAIL (16 WARN históricos já conhecidos); testes da memória 61/61. | `evidencias/validate.txt`, `evidencias/testes-memoria.txt` |
| 9 | Backup | `memoria backup` executado ao final. | `evidencias/backup.txt` |
| 10 | Transferência | Prompt pronto para nova sessão do Antigravity. | `PROMPT-TRANSFERENCIA-F1-ANTIGRAVITY.md` |

## Alterações de código (somente na CLI da memória)

Renderização por fase, sem mudar nenhuma regra de autorização: `missions.py` (`phase_of`, `phase_line`),
`context.py`, `universal.py`, `reports.py`, `render_plan.py`, `build.py` (exporta `nextPhase`) e
`dashboard/app.js`. Todos abaixo de 200 linhas. Antes, o texto dizia "Próxima fase: F1 (NÃO autorizada)"
fixo no código; agora lê a autorização registrada na fase.

## O que NÃO foi feito (por ordem de Samuel)

Implementação da F1, alteração do motor gráfico, promoção de GLBs, atualização de dependências, deploy,
push, commits e autorização da F3.

## Observações

- "Próxima planejada por numeração" continua sendo M-03.1B.3 (fase F2), porque o cálculo segue a
  numeração histórica; a ordem de execução real é a das fases, mostrada na linha "Fases".
- ERR-0047 (memória com nova sessão do Antigravity não testada) continua ABERTO: a primeira sessão da F1
  é o teste; o prompt de transferência pede o registro dessa evidência.
- Backup anterior do `project.json`: `data/.versions/project/project.antes-M-00.1C.json`.
