# Modelo — Pedido e registro de aprovação humana

1. Gere o pedido: `memoria approval request M-XX --agent "<agente>"` (texto salvo em `aprovacoes/solicitacoes/`).
2. Envie o texto a Samuel. **Não** registre nada até a resposta explícita.
3. Registre exatamente o que Samuel disse, com a origem:

```powershell
& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" approval record M-XX --scope PLANEJAMENTO --decision APROVADO --evidence "Samuel, <canal>, <data hora>: '<texto literal>'" --approved-scope "<o que foi aprovado>" --caveats "<ressalvas>" --pending "<pendências>" --agent "<agente>"
```

Escopos: INICIO, PLANEJAMENTO, VISUAL, COMERCIAL, PUBLICACAO, MISSAO_SEGUINTE, ALTERACAO_REQUISITO, REFERENCIA.
