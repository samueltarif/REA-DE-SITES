# 03 — Banco de Erros e Soluções

## Consolidação

Os **59 itens históricos** informados por Samuel e encontrados nos relatórios foram consolidados em **38 registros** (ERR-0001 a ERR-0038). Cada registro guarda o campo `samuelItems`, com os itens de origem. Há 60 vínculos porque um item pertence a dois registros. Itens com o mesmo sintoma e a mesma causa foram unidos. Itens com o mesmo sintoma e causas diferentes ficaram separados e vinculados.

O índice gerado está em `PROJECT-MEMORY/erros-e-solucoes/INDICE.md`, com um cartão por erro em `erros-e-solucoes/ERR-*.md`.

## Situação

| Status | Qtde | Registros |
| :--- | :---: | :--- |
| ABERTO | 23 | ver índice |
| MONITORADO | 7 | 0024, 0026, 0028, 0031, 0033, 0034, 0035 |
| NAO_VERIFICADO | 3 | 0016, 0025, 0032 |
| EM_CORRECAO | 1 | 0001 (P0, texturas pretas) |
| PARCIALMENTE_CORRIGIDO | 1 | 0006 |
| CORRIGIDO | 3 | 0002, 0005, 0022 |

Categorias com mais registros: materiais (6), depois qualidade, geometria, iluminação, engine, otimização e validação (3 cada).

**ERR-0001** continua EM_CORRECAO de propósito. A M-03.1B.2 declara a correção (9→0 P0) apenas em staging. A produção (`premium-web-lab/public/models`) segue com o hash da baseline. A correção só pode ser registrada com `memoria error solve --evidence` depois da promoção aprovada por Samuel.

**ERR-0038** (novo nesta missão) registra o aumento do `valve-demo.glb` de 3,81 MB para 21,86 MB depois da correção. Isso viola o orçamento comercial de 10 MB e fica para a M-03.1B.3.

## Regras do banco (impostas pelo código)

- Marcar como corrigido (`solve`) exige evidência. Uma proposta (`propose`) não muda o status.
- Uma reincidência com a mesma causa incrementa `recurrenceCount` e reabre o erro. Com causa diferente, cria um registro vinculado.
- A reabertura preserva a solução anterior em `reopenHistory`.
- Um teste preventivo só pode ser vinculado se o TST- existir.
- O validador acusa erro "corrigido" sem evidência, reincidência alta (≥3) e P0 aberto.

## Comandos

```powershell
& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" errors --open
& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" errors --category materiais
& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" error show ERR-0001
```
