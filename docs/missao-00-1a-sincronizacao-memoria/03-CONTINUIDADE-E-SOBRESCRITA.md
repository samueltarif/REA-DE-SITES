# 03 — Continuidade entre agentes e proteção contra sobrescrita

> Autor: Claude Code · 2026-12-17 · Avaliação do que existe de fato, com o código como evidência.

## 1. Acesso de cada agente

| Agente | Como chega à memória | Instruções que lê automaticamente | Pode rodar a CLI? |
|---|---|---|---|
| Claude Code | disco local `D:\REA SITES` | `CLAUDE.md` (aponta para `AGENTS.md` e para a skill) | sim |
| Antigravity | disco local `D:\REA SITES` | `AGENTS.md` (regras do workspace); skills via `.agents/skills.json` → `skills/` | sim (mesma CLI, mesmo Python) |
| ChatGPT | **sem disco**: recebe o ZIP `exports/REA-SITES-CONTEXTO-*.zip` ou o texto colado | `CONTEXTO-CHATGPT.md` / `CONTEXTO-UNIVERSAL-IA.md` | não; devolve texto para Samuel ou outro agente registrar |
| IA desconhecida | disco ou ZIP | `PROMPT-NOVA-SESSAO-UNIVERSAL.md` | se tiver disco e Python 3.10+ |

Claude Code e Antigravity têm **acesso igual**: mesma pasta, mesma CLI, mesmas regras (`AGENTS.md` §5 e §5.1).
O ChatGPT tem acesso **somente de leitura**, por pacote; isso é limitação real, não falha.

## 2. Mecanismos contra sobrescrita (verificados no código)

| Mecanismo | Onde | O que impede |
|---|---|---|
| Trava de escrita `.memory.lock` | `scripts/memcli/store.py` (`lock`) | duas gravações simultâneas; espera até `LOCK_WAIT_SECONDS = 10`; trava com mais de `LOCK_STALE_SECONDS = 600` é removida e registrada (`LOCK_BREAK`) |
| Revisão otimista por registro | `store.save(expected_rev=…)` → `ConflictError` | gravar por cima de um registro alterado por outro agente desde a leitura |
| Versões anteriores | `data/.versions/<coleção>/` | perda de conteúdo: toda gravação guarda a versão anterior |
| Histórico append-only | `data/history.jsonl` | alteração silenciosa: cada gravação registra agente, ação e resumo |
| Gravação atômica | `store.atomic_write_json` (`*.tmp` + rename) | arquivo pela metade em queda de energia; `*.tmp` sobrando é sinal de queda e aparece no `checkpoint resume` |
| Escopo de trabalho | `memoria work start` (`work.py: overlaps`) | dois agentes no mesmo caminho: recusa com `WorkConflict` (só passa com `--force` e justificativa) |
| Documentos gerados com hash | `build` + `validate` (`checks_state.py`) | edição manual de derivados e contexto desatualizado |
| Checkpoints de execução (novo) | `checkpoints.py`, `checkpoint save/resume` | perda do ponto de retomada em interrupção |

## 3. Limites reais (não resolvidos por esta missão)

1. **A proteção só vale para quem usa a CLI.** Arquivos de projeto (`premium-react-engine/`, `premium-web-lab/`)
   não têm trava; o escopo declarado em `work start` é um contrato, não um bloqueio do sistema de arquivos.
2. **O Antigravity não usou a memória na M-03.1C** (executada em paralelo à criação da M-00.1, antes de existir
   o protocolo). Não há ainda prova de que uma sessão nova do Antigravity siga o protocolo → ERR-0047.
3. **O ChatGPT não grava na memória**; o que ele produzir precisa ser registrado por Samuel ou por outro agente.
4. **`premium-react-engine` não tem commits** (ERR-0046): uma sobrescrita de código ali não é recuperável pelo Git.
5. A skill não é executada sozinha por nenhum agente: é instrução documental (já anotado na própria skill).

## 4. Contextos atualizados nesta missão

- `CONTEXTO-RAPIDO.md`, `CONTEXTO-CLAUDE.md`, `CONTEXTO-ANTIGRAVITY.md`, `CONTEXTO-CHATGPT.md` e os
  `PROMPT-NOVA-SESSAO-*.md`: ganharam próximo passo autorizado, prioridades de Samuel, último checkpoint e
  os comandos `checkpoint resume` / `checkpoint save` (gerados por `context.py`).
- Novos e universais: `CONTEXTO-UNIVERSAL-IA.md`, `PROMPT-NOVA-SESSAO-UNIVERSAL.md`,
  `PROTOCOLO-CONTINUIDADE-IA.md`, `CHECKPOINT-ATUAL.md` (gerados por `universal.py` e `checkpoints.py`).
- Instruções compartilhadas: `AGENTS.md` §5.1, `CLAUDE.md`, `skills/project-continuity/SKILL.md`,
  `PROJECT-MEMORY/00-LEIA-PRIMEIRO.md` e `README.md` (cópias anteriores em `backup-antes/`).
