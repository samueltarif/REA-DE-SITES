# CLAUDE.md — REA SITES (Claude Code)

A fonte única e principal das regras permanentes do workspace está em [AGENTS.md](AGENTS.md) (incluindo os novos limites oficiais de linhas, máxima autonomia, economia de tokens, segurança e referências estéticas). Este arquivo acrescenta apenas o roteiro do Claude Code; não duplica regras.

## Ao iniciar cada sessão

1. Ler `AGENTS.md`, `PROJECT-MEMORY/00-LEIA-PRIMEIRO.md` e `PROJECT-MEMORY/CONTEXTO-RAPIDO.md`.
2. Seguir `skills/project-continuity/SKILL.md` (leia o arquivo diretamente).
3. Rodar:
   - `& ".\PROJECT-MEMORY\memoria.cmd" status`
   - `& ".\PROJECT-MEMORY\memoria.cmd" validate`
   - `& ".\PROJECT-MEMORY\memoria.cmd" agents`
   - `& ".\PROJECT-MEMORY\memoria.cmd" checkpoint resume`
   - `& ".\PROJECT-MEMORY\memoria.cmd" preflight --mission <ID>` antes de alterar código.
4. Durante a missão, registrar `memoria checkpoint save --mission <ID> --step "..." --resume "..."` a cada etapa.

## Papel do Claude Code

Engenharia gráfica, auditoria independente, validadores, automação, análise de GLB, otimização, diagnóstico, arquitetura, memória permanente e revisão técnica. Aprovação estética e comercial é exclusiva de Samuel Tarif (`PROJECT-MEMORY/15-PROTOCOLO-DE-APROVACAO.md`).

## Requisitos universais de todo site (ADR-0025)

Todo site integralmente em pt-BR (`<html lang="pt-BR">`) e com "Design e desenvolvimento por S. Tarif" no rodapé, visível em computador e celular. Verificar com `memoria site-reqs` e `ferramentas/verificar-requisitos-site/`.

## Ao encerrar

`memoria mission finish` → `memoria build` → `memoria validate` → `memoria backup` → pedir revisão humana. Não iniciar a missão seguinte nem fazer commits/push sem autorização explícita.
