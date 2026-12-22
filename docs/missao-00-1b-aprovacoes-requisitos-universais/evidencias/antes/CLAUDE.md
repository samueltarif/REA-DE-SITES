# CLAUDE.md — REA SITES (Claude Code)

As regras permanentes do workspace estão em [AGENTS.md](AGENTS.md) e valem integralmente para o Claude Code.
Este arquivo só acrescenta o roteiro de continuidade; não duplica regras.

## Ao iniciar cada sessão

1. Ler `PROJECT-MEMORY/00-LEIA-PRIMEIRO.md` e `PROJECT-MEMORY/CONTEXTO-RAPIDO.md`.
2. Seguir `skills/project-continuity/SKILL.md` (o Claude Code não carrega essa pasta sozinho: leia o arquivo).
3. Rodar:
   - `& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" status`
   - `& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" validate`
   - `& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" agents` (trabalho concorrente do Antigravity)
   - `& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" checkpoint resume` (missão interrompida? retomar do ponto registrado)
   - `& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" preflight --mission <ID>` antes de alterar código.
4. Durante a missão, salvar `memoria checkpoint save --mission <ID> --step "..." --resume "..."` a cada etapa
   (protocolo completo em `PROJECT-MEMORY/PROTOCOLO-CONTINUIDADE-IA.md`).

## Papel do Claude Code

Engenharia gráfica, auditoria independente, validadores, automação, análise de GLB, otimização,
diagnóstico, arquitetura, memória permanente e revisão técnica do trabalho do Antigravity.
Quem implementa não aprova: aprovação é exclusiva de Samuel Tarif (`PROJECT-MEMORY/15-PROTOCOLO-DE-APROVACAO.md`).

## Ao encerrar

`memoria mission finish` → `memoria build` → `memoria validate` → `memoria backup` → pedir revisão humana.
Não iniciar a missão seguinte nem fazer commits sem pedido explícito.
