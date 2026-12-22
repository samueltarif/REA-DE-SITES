# 00 — LEIA PRIMEIRO

> Documento editável. Vale para qualquer agente (Claude Code, Antigravity, ChatGPT) e para Samuel.

## O que é esta pasta

`PROJECT-MEMORY/` é a memória permanente do projeto **REA SITES — Premium 3D Studio**. Ela permite que
um agente novo, sem o histórico das conversas, entenda o projeto, recupere o estado, consulte decisões e
erros anteriores e continue o trabalho com segurança.

Responsável humano e aprovador final: **Samuel Tarif**. Orçamento adicional: **R$ 0,00**.

## Ordem de leitura (recuperação progressiva)

0. **Qualquer IA, inclusive sem histórico (M-00.1A):** [CONTEXTO-UNIVERSAL-IA.md](CONTEXTO-UNIVERSAL-IA.md),
   [PROTOCOLO-CONTINUIDADE-IA.md](PROTOCOLO-CONTINUIDADE-IA.md) e [CHECKPOINT-ATUAL.md](CHECKPOINT-ATUAL.md)
   (prompt pronto: [PROMPT-NOVA-SESSAO-UNIVERSAL.md](PROMPT-NOVA-SESSAO-UNIVERSAL.md)). Direção estratégica e
   roadmap PROPOSTO: [16-DIRECAO-ESTRATEGICA-E-ROADMAP-PROPOSTO.md](16-DIRECAO-ESTRATEGICA-E-ROADMAP-PROPOSTO.md).
1. **Nível 1 — sempre (≈ 1.000 palavras):** [CONTEXTO-RAPIDO.md](CONTEXTO-RAPIDO.md).
2. **Estado:** [07-ESTADO-ATUAL.md](07-ESTADO-ATUAL.md) e [13-PROXIMA-MISSAO.md](13-PROXIMA-MISSAO.md).
3. **Nível 2 — conforme a tarefa:** `preflight` da missão, [erros-e-solucoes/INDICE.md](erros-e-solucoes/INDICE.md),
   [requisitos/](02-REQUISITOS-OBRIGATORIOS.md), [decisoes/INDICE.md](decisoes/INDICE.md),
   [planos-futuros/](planos-futuros/SEGMENTOS-E-PROJETOS-DEMONSTRATIVOS.md).
4. **Nível 3 — só quando necessário:** auditorias e relatórios em `D:\REA SITES\docs\`, prompts integrais em
   [prompts/INDICE.md](prompts/INDICE.md), histórico em [historico/HISTORICO.md](historico/HISTORICO.md).

## Procedimento ao iniciar uma sessão (resumo da skill `project-continuity`)

```powershell
& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" status
& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" validate
& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" agents
& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" checkpoint resume
& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" preflight --mission M-03.1B.3
```

- Missão interrompida (tokens, limite de uso, queda, troca de IA, reinício): `checkpoint resume` mostra o
  último checkpoint, o ponto exato de retomada e os arquivos alterados depois dele.
- Durante a missão: `checkpoint save --mission <ID> --step "..." --resume "..."` a cada etapa.

- Verifique se há outro agente trabalhando no mesmo escopo (`agents`) antes de editar arquivos.
- Não repita missões já concluídas tecnicamente; não inicie missão sem autorização registrada.
- Missão planejada alcançada → pedir a Samuel autorização para revisar o plano (`approval request`).
- Missão concluída tecnicamente → `mission finish` e pedir revisão humana; **não** iniciar a seguinte.

## Regras que nunca mudam sem decisão de Samuel

- Nenhuma aprovação humana pode ser inventada. Silêncio não é aprovação. Validação técnica de IA não é
  aprovação de Samuel. Ver [15-PROTOCOLO-DE-APROVACAO.md](15-PROTOCOLO-DE-APROVACAO.md).
- Requisitos obrigatórios não podem ser removidos sem aprovação de escopo `ALTERACAO_REQUISITO`.
- Regras de código: [11-REGRAS-DE-DESENVOLVIMENTO.md](11-REGRAS-DE-DESENVOLVIMENTO.md).
- **Requisitos universais de todo site (ADR-0025):** conteúdo integral em pt-BR (`<html lang="pt-BR">`)
  e a assinatura "Design e desenvolvimento por S. Tarif" no rodapé, visível em computador e celular.
  Verificação: `memoria site-reqs` e `ferramentas/verificar-requisitos-site/`.

## Arquivos editáveis x gerados

| Tipo | Onde | Como alterar |
|---|---|---|
| **Fonte estruturada** | `data/**/*.json` (um arquivo por registro) | pela CLI (`memoria ...`); edição manual só com `validate` depois |
| **Editáveis à mão** | `README.md`, `00`, `04`, `05`, `09`, `11`, `15`, `planos-futuros/*.md`, `templates/`, `schemas/` | editor de texto |
| **Gerados (não editar)** | `01`–`03`, `06`–`08`, `10`, `12`–`14`, `16`, `CONTEXTO-*.md`, `PROMPT-NOVA-*.md`, `PROTOCOLO-CONTINUIDADE-IA.md`, `CHECKPOINT-ATUAL.md`, índices das pastas, `dashboard/dados.js` | `memoria build` |
| **Preservados** | `prompts/PRM-0001/` (texto original), `data/.versions/` (versões anteriores), `data/history.jsonl` | nunca editar |

Todo documento gerado começa com o aviso `GERADO AUTOMATICAMENTE` e informa a revisão e o hash dos dados.
