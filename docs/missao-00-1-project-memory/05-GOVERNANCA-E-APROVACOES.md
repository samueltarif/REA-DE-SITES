# 05 — Governança e Aprovações

## Regra central

**Quem implementa não aprova.** Somente Samuel Tarif registra aprovações (APR-). Validações de IA (VAL-) são registros técnicos e não liberam nenhuma transição. Silêncio não é aprovação. Este prompt não autoriza missões futuras.

## Escopos de aprovação (independentes)

INICIO, PLANEJAMENTO, VISUAL, COMERCIAL, PUBLICACAO, MISSAO_SEGUINTE, ALTERACAO_REQUISITO e REFERENCIA. Aprovar o visual de uma missão não autoriza seu início, e vice-versa (teste 35).

## Exigências do código

- O aprovador precisa ser "Samuel Tarif". Qualquer outro nome é recusado.
- A evidência precisa ter pelo menos 15 caracteres e trazer o texto literal ou a referência da mensagem de Samuel.
- `recordedBy` registra qual agente transcreveu a aprovação.
- O validador marca FAIL para aprovação com aprovador diferente de Samuel, sem evidência, ou missão APROVADA sem APR- correspondente.

## Aprovações registradas (reais)

| ID | Missão | Escopo | Evidência |
| :--- | :--- | :--- | :--- |
| APR-0001 | M-00.1 | INICIO | Trecho literal da §38 do prompt de Samuel |
| APR-0002 | — | REFERENCIA | Calibre e Sola (lumette.ai), trecho da §10 |

Nenhuma outra aprovação foi registrada. As missões históricas aparecem como "autorização não registrada".

## Solicitação de revisão

`memoria approval request M-00.1` gera `PROJECT-MEMORY/aprovacoes/solicitacoes/SOL-*.md`, com checklist e opções de decisão (aprovar, aprovar com ressalvas, pedir correções, reprovar, suspender, cancelar, adiar). A solicitação não cria nenhuma aprovação.

## Como Samuel registra uma decisão

```powershell
& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" approval record M-00.1 --scope VISUAL --decision APROVADO --evidence "Texto literal da mensagem de Samuel" --agent "Samuel Tarif"
```

Quando outro agente transcreve a decisão, informa seu próprio nome em `--agent`. A evidência continua sendo a mensagem de Samuel.
