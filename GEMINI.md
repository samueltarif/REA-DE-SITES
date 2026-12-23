# GEMINI.md — REA SITES (Antigravity / Gemini)

A fonte única e principal das regras permanentes do workspace está em [AGENTS.md](AGENTS.md). Consulte-o integralmente antes de alterar qualquer arquivo.

## Roteiro rápido de continuidade

1. Ler [AGENTS.md](AGENTS.md) (novos limites oficiais de linhas, máxima autonomia, economia de tokens e segurança).
2. Ler `PROJECT-MEMORY/00-LEIA-PRIMEIRO.md`, `PROJECT-MEMORY/CONTEXTO-RAPIDO.md` e `PROJECT-MEMORY/CHECKPOINT-ATUAL.md`.
3. Seguir `skills/project-continuity/SKILL.md`.
4. Executar `& ".\PROJECT-MEMORY\memoria.cmd" status`, `validate`, `checkpoint resume` e `preflight --mission <ID>`.
5. Usar os caminhos portáveis de `workspace.config.json` e o ambiente Python isolado `.venv-3d/` (`REA_PYTHON_3D`) para automação 3D.

## Requisitos universais de todo site (ADR-0025)

Todo site integralmente em pt-BR (`<html lang="pt-BR">`) e com "Design e desenvolvimento por S. Tarif" no rodapé, visível em computador e celular. Verificar com `memoria site-reqs` e `ferramentas/verificar-requisitos-site/`.

## Encerramento

Atualizar a memória via CLI (`memoria build`, `memoria validate`, `memoria backup`), nunca registrar aprovação em nome de Samuel Tarif e não realizar commits, push ou deploy sem autorização explícita.
