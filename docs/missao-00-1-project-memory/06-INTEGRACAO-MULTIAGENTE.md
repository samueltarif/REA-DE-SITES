# 06 — Integração Multiagente

## Arquivos de governança

| Arquivo | Ação | SHA-256 antes | SHA-256 depois |
| :--- | :--- | :--- | :--- |
| `AGENTS.md` | Acréscimo da seção "§5 Memória Permanente e Continuidade". O conteúdo original foi preservado (36 → 46 linhas). | `e844ebe9fdf17f6c…` | `32b45f0bc0974424…` |
| `CLAUDE.md` | Criado (não existia). Remete ao AGENTS.md e só acrescenta o roteiro de continuidade. | — | `01713d3bb71a4ec7…` |
| `.agents/skills.json` | **Não modificado.** A entrada `{"path":"skills"}` já descobre a nova skill. | `73441f68088a87e9…` | igual |

Procedimento seguido: hash registrado, cópia integral em `evidencias/AGENTS.md.antes` e `evidencias/skills.json.antes`, verificação do hash imediatamente antes da escrita e acréscimo sem reescrita.

A §5 também registra que o trecho da §4, que descreve `skills/` como vazia, está desatualizado. O texto da §4 não foi alterado.

## Skill `skills/project-continuity/SKILL.md`

Roteiro obrigatório em cinco blocos:
1. Ao iniciar a sessão (ler contexto, `status`, `validate`, `agents`).
2. Antes de alterar código (`preflight`, `work start`, conferir a autorização).
3. Ao encontrar um erro (buscar no banco, registrar ocorrência, nunca declarar correção sem evidência).
4. Ao encerrar (`mission finish`, `build`, `validate`, `backup`, pedir revisão humana).
5. Proibições.

## Coordenação de trabalho concorrente

- `memoria work start --mission … --paths …` registra o escopo de arquivos. Um escopo sobreposto ao de outro agente ativo é recusado (teste 26c).
- `memoria agents` mostra quem está trabalhando em quê.
- Gravações concorrentes no mesmo registro geram `ConflictError` (teste 26).

## Situação atual

- WRK-0001 (Claude Code, M-00.1): encerrado ao final desta missão.
- WRK-0002 (Antigravity, M-03.1B.2): continua ATIVO, com nível INFERIDO. Encerrá-lo cabe ao Antigravity ou a Samuel.

## Limites reais da descoberta automática

- **Antigravity:** descobre a skill por `.agents/skills.json`. Não foi testado numa sessão real do Antigravity.
- **Claude Code:** lê o `CLAUDE.md` automaticamente, mas não a pasta `skills/`. Por isso o CLAUDE.md manda ler o SKILL.md.
- **ChatGPT:** não tem acesso ao disco. Samuel precisa colar `PROMPT-NOVA-CONVERSA-CHATGPT.md` ou anexar o ZIP.
- Nenhum MCP novo foi instalado. O `mcp_config.json` do Antigravity não foi lido.
