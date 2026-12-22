# 02 — Roadmap antigo × roadmap proposto (Missão 00.1A)

> Status: **PROPOSTA** (ADR-0024). Só vale depois de aprovação explícita de Samuel com escopo PLANEJAMENTO.
> Fonte única: `PROJECT-MEMORY/data/project.json` → `roadmapProposal`. Versão completa, com a matriz por missão:
> [`PROJECT-MEMORY/16-DIRECAO-ESTRATEGICA-E-ROADMAP-PROPOSTO.md`](../../PROJECT-MEMORY/16-DIRECAO-ESTRATEGICA-E-ROADMAP-PROPOSTO.md)
> (gerado; este arquivo é só o resumo para revisão).

## Antigo (oficial, inalterado — `06-ROADMAP-COMPLETO.md`)

Sequência linear: 03.1B.3 → 03.1B.4 → … → 03.1B.8 → M-PILOTO → 03.2 → 04 → 05 → 05.1 → 05.2 → 06 → 07 → 08 → 09 → 10.
O primeiro site só viria depois das seis etapas de correção dos modelos industriais.

## Proposto (orientado aos 3–4 sites demonstrativos)

| Fase | Tema | Missões existentes | Itens novos (sem ID) |
|---|---|---|---|
| F0 | Governança e memória | M-00.1, M-00.1A | — |
| F1 | Estabilização local do motor Fizzi | M-03.1C | commit inicial (com pedido), FPS em GPU/celular, hipótese de cor, licenças |
| F2 | Validação dos industriais corrigidos | M-03.1B.3 a M-03.1B.8 | correções da engine também no R3F |
| F3 | **Site 01 — Bebida** (produto autoral) | M-PILOTO, M-07 | lata/garrafa e marca autorais; início da biblioteca de materiais |
| F4 | Blender avançado, materiais, animações | M-06, M-04, M-07 | biblioteca PBR; sistema de animações e scroll |
| F5 | **Site 02 — Industrial** | M-03, M-04, M-05, M-03.2 | — |
| F6 | **Site 03 — Cosméticos/perfumes** | M-09 | laboratório de vidro e refração |
| F7 | **Site 04 — Açaí** | M-05.1, M-05.2 | — (REQ-ACAI integral) |
| F8 | Segurança e dependências antes de publicar | — | revisão completa, atualização da pilha, audit sem críticas/altas, licenças |
| F9 | Templates e automação | M-08, M-09, M-10 | — |

## O que muda e o que não muda

- **Nenhuma missão removida ou renumerada.** Todas as missões até M-10 aparecem na matriz do documento 16.
- **Muda (se aprovado):** o Site 01 deixa de depender da M-03.1B.8 e passa a depender da F1; M-PILOTO vira o Site 01;
  M-06 passa a ter o núcleo R3F como engine compartilhada; M-09 passa de 3 para 3–4 demonstrativos.
- **Não muda:** M-05.2 com os 28 requisitos; validador como portão; aprovação humana por fase; segurança antes de
  qualquer publicação (F8 obrigatória).
- **Próxima missão oficial continua M-03.1B.3 — NÃO autorizada.**

## Pontos que dependem de Samuel

1. Aprovar, ajustar ou recusar o portfólio (ADR-0023) e o roadmap (ADR-0024).
2. Definir a inspiração de qualidade dos Sites 02 e 03 (não informada; a sugestão Calibre/Copper & Main é do Claude Code).
3. Decidir se a F2 roda antes, depois ou em paralelo à F3 (a proposta permite paralelismo, já que o Site 01 não usa GLB industrial).
