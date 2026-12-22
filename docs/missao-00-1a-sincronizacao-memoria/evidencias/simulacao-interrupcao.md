# Simulação de interrupção no meio de uma missão (dados isolados)

Cenários cobertos pelo mesmo mecanismo: limite de tokens, limite de utilização, encerramento inesperado, troca de inteligência artificial, reinicialização do computador, perda de contexto, falha de execução. Em todos, o processo do agente termina e o próximo agente só conta com o disco.

Resultado: **9/9** verificações.

| Verificação | Resultado |
|---|---|
| missão identificada sem informar --mission | PASS |
| último checkpoint identificado | PASS |
| ponto exato de retomada recuperado | PASS |
| pendências recuperadas | PASS |
| testes recuperados | PASS |
| alteração posterior ao checkpoint detectada | PASS |
| trabalho ativo do agente anterior listado | PASS |
| sinais de queda detectados (temporário e trava) | PASS |
| CHECKPOINT-ATUAL.md contém o ponto de retomada | PASS |

## Saída que o agente B (sem histórico) recebeu

```text
RETOMADA — missão: M-SIM.INTERRUPCAO
Último checkpoint: CKP-0006 em 2026-12-17T08:26:52-03:00 por IA Simulada A (MANUAL)
Etapa: etapa 2 de 4 concluída
PONTO DE RETOMADA: executar a etapa 3: gerar sim/etapa.txt linha 3 e rodar o teste T-3
Feito:
  - etapa 1
  - etapa 2
Testes:
  - T-2 PASS (fictício)
Pendente:
  - etapa 3
  - etapa 4
  - relatório final
Arquivos alterados depois do checkpoint: sim/etapa.txt
Eventos da memória depois do checkpoint: 0
Trabalho ativo: WRK-0005 (IA Simulada A)
SINAL DE INTERRUPÇÃO: gravação interrompida: data/missoes/x.json.tmp
SINAL DE INTERRUPÇÃO: trava de escrita presente (processo encerrado durante gravação?)
Antes de continuar: rode `memoria validate`, confira os arquivos alterados e registre um novo checkpoint. Retomar não autoriza nenhuma missão nova.
```

A pasta temporária foi removida ao final; a memória real não foi alterada.
