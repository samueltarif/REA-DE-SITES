# 07 — Controle de Consumo de IA

## Modelo

Cada observação (CON-) registra a plataforma, o horário, a fonte e uma lista de métricas `nome=valor:UNIDADE[:janela]`. Unidades aceitas: PERCENT, USD, BRL, TOKENS, MESSAGES, MINUTES e COUNT. Uma unidade desconhecida é recusada.

**Diferenças só são calculadas dentro da mesma janela.** Se o identificador da janela mudar (renovação) ou for desconhecido (`null`), a diferença fica vazia. Isso evita subtrações falsas quando o limite renova (teste 29).

## Registros iniciais

CON-0001 a CON-0003 registram os números informados por Samuel no prompt: uso de sessão e semana em %, e gasto extra em US$ (1,85 → 2,43). Os limites declarados são US$ 75 por 24 h e US$ 500 por semana. O `windowId` ficou `null` porque a janela exata não foi informada, por isso não há diferenças calculadas.

## Limites

- A memória não lê o consumo automaticamente. Nenhuma plataforma expõe isso de forma gratuita e local. Alguém registra manualmente.
- Os valores são declarados, não auditados.
- O orçamento adicional da missão foi R$ 0,00. Nenhum serviço pago foi usado.

## Exemplo

```powershell
& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" consumption --add --platform "Claude" --observed-at 2026-12-17T08:00 --metric "sessao=40:PERCENT:sess-2026-12-17" --source "tela de uso"
& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" consumption
```
