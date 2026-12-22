# M-00.1B — Aprovações de Samuel, requisitos universais e commit local inicial

> Executor: Claude Code · 2026-12-17 · Autorização: APR-0004 (INICIO), mensagem de Samuel preservada
> integralmente em `PROJECT-MEMORY/prompts/PRM-0012/texto-original.md`. Fase F0 (governança).
> Esta missão **não** inicia a F1 nem qualquer outra missão.

## 1. Aprovações registradas (mecanismos oficiais: `approval record`, `mission set-state`, `decision accept`)

| Registro | Missão | Escopo | Conteúdo |
|---|---|---|---|
| APR-0004 | M-00.1B | INICIO | Executar os itens 1–8 da PRM-0012 (sem push, deploy ou código gráfico) |
| APR-0005 | M-00.1 | PLANEJAMENTO | Encerramento conforme as entregas → estado **APROVADA** |
| APR-0006 | M-00.1A | PLANEJAMENTO | Encerramento conforme as entregas → estado **APROVADA** |
| APR-0007 | M-00.1A | PLANEJAMENTO | ADR-0023 (portfólio) → **ACEITA** |
| APR-0008 | M-00.1A | PLANEJAMENTO | ADR-0024 (roadmap, ordem F0→F1→F3→F4→F2→F5→F6→F7→F8→F9) → **ACEITA** |
| APR-0009 | M-00.1A | REFERENCIA | Fizzi (REF-0011, nova), Calibre (REF-0001), Copper & Main (REF-0005), Nadir (REF-0006), Sola (REF-0002) |

Escopo usado para os encerramentos: `PLANEJAMENTO`, porque as missões de governança não têm escopo visual
nem comercial e a CLI só aceita `APROVADA` com VISUAL, COMERCIAL ou PLANEJAMENTO. A aprovação do roadmap
não autoriza fases: cada fase exige `approval record INICIO`.

## 2. Portfólio (ADR-0023) e roadmap (ADR-0024)

- Site 01 Bebida (Fizzi) · Site 02 Industrial (Calibre) · Site 03 Perfumes e cosméticos (Copper & Main e
  Nadir) · Site 04 Açaí (Sola). Identidade visual original em todos; REQ-ACAI com 28 itens preservado
  (verificação `plano-05.2` PASS).
- Roadmap: fases reordenadas na execução F0 → F1 → F3 → F4 → F2 → F5 → F6 → F7 → F8 → F9, IDs históricos
  preservados (nenhuma missão renumerada). Próxima fase: **F1, não autorizada**.
- Divergência a decidir: o campo `order` das missões oficiais não foi alterado. Por isso a "próxima missão
  oficial" calculada continua M-03.1B.3 (fase F2), que pela ordem aprovada vem depois da F3 e da F4. Os
  contextos mostram as duas informações. Reordenar o `order` das missões depende de pedido de Samuel.

## 3. Requisitos universais (fonte central, contextos, regras, critérios)

| Onde | O que entrou |
|---|---|
| `data/requisitos/REQ-IDI.json` | 16 itens obrigatórios (pt-BR integral, `<html lang="pt-BR">`, SEO, alt, formatação brasileira…) |
| `data/requisitos/REQ-ASS.json` | 6 itens obrigatórios ("Design e desenvolvimento por S. Tarif", rodapé, desktop e celular…) |
| `data/requisitos-baseline.json` | +22 IDs protegidos (remoção exige `ALTERACAO_REQUISITO`) |
| `data/project.json` | `universalSiteRequirements`, 4 regras permanentes, prioridade, protocolo universal (start/during/finish/never) |
| ADR-0025 | Decisão ACEITA de Samuel sobre os requisitos universais |
| Contextos gerados | CONTEXTO-RAPIDO, -UNIVERSAL-IA, -PARA-CLAUDE/ANTIGRAVITY/CHATGPT, 4 prompts de nova sessão, PROTOCOLO, 02-REQUISITOS, dashboard |
| Manuais | 09-PADROES (critérios de aprovação), 11-REGRAS, 00-LEIA-PRIMEIRO, AGENTS.md §5.2, CLAUDE.md, skill project-continuity |

Hashes anteriores e posteriores dos arquivos compartilhados: `evidencias/antes/` e `evidencias/sha256-depois.txt`.
As alterações em AGENTS.md, CLAUDE.md e na skill só acrescentaram texto; nada existente foi removido.

## 4. Verificações preventivas

1. **Memória:** nova verificação `requisitos-universais` no `memoria validate` (módulo `site_reqs.py`). Dá
   FAIL se a assinatura exata ou o pt-BR sumirem do project.json, dos grupos REQ-IDI/REQ-ASS ou de qualquer
   um dos 17 documentos acima. Consulta rápida: `memoria site-reqs`.
2. **Site:** `ferramentas/verificar-requisitos-site/`, que verifica o site de duas formas:
   - `verificar_estatico.py`: confere `lang`, a assinatura no rodapé e textos em inglês (este último só avisa);
   - `verificar_execucao.mjs`: usa o Playwright em 1440×900 e 390×844 e mede visibilidade, fonte, opacidade
     e contraste.
3. **Preflight:** REG-0013 (categorias `ui-comercial`, `site`, `idioma`, `assinatura`…) e testes TST-0109 a TST-0113.

Situação real do premium-react-engine: `lang="en"` e sem assinatura (ERR-0052, P2, REQUISITO_PENDENTE). Não
foi corrigido porque Samuel proibiu alterar o código gráfico. O requisito deve ser cumprido quando a base
virar o Site 01 autoral (F3).

## 5. Decisões complementares (ADR-0026, ACEITA)

Prismic opcional; GLBs industriais corrigidos em staging e nenhum modelo público promovido; Nuxt
(premium-web-lab) preservado como laboratório; validador de assets preservado; vulnerabilidades registradas
preservadas (ERR-0039 continua ABERTO); revisão de segurança na F8; protótipos em ambiente local isolado.
Nenhum GLB, vulnerabilidade ou laboratório foi alterado nesta missão.

## 6. Commit LOCAL inicial (ADR-0027, ERR-0046 → CORRIGIDO)

- Hash: **`8c5fe5d6117a79c70e1d6c644b416a6a6d7eec27`** (`8c5fe5d`), 109 arquivos, branch `master`.
- Conferências: nenhum `.env` no projeto. A varredura de segredos só encontrou nomes de variáveis e chamadas
  em tempo de execução, sem nenhum valor. Ficaram de fora `node_modules/`, `.next/`, `tsconfig.tsbuildinfo` e
  `next-env.d.ts`. Todos os recursos de `public/` referenciados no código existem, e o `.gltf` aponta para o
  `.bin` presente. Resultados: `check:lines` PASS, `test:unit` 7/7, `tsc --noEmit` sem erros e `git fsck` OK.
- Único ajuste: `debug.log` (log do Chromium gerado pelo E2E) foi adicionado ao `.gitignore`. Nenhum código
  gráfico foi alterado.
- Não há remoto configurado, nada foi enviado por push e nada foi publicado.
- Aviso do Git: `core.autocrlf` global converterá LF→CRLF quando ele tocar nos arquivos. O commit e a cópia
  de trabalho não foram alterados.

## 7. Testes e validação

- Memória: 61/61 testes (55 anteriores + 6 novos em `tests/test_universal.py`).
- Verificadores: 8/8, sendo 3 em execução real com Playwright sobre sites fictícios.
- `memoria validate`: 0 FAIL. Os 16 WARN são todos anteriores a esta missão, e a nova verificação dá PASS.

Evidências: `evidencias/` (commit, testes, verificador aplicado ao premium-react-engine e capturas da fixture).
- Backup: o primeiro pacote (`exports/REA-SITES-CONTEXTO-2026-12-17-0912.zip`) acusou 3 FAIL na recuperação
  isolada, porque o pacote contém só a memória e não leva AGENTS.md, CLAUDE.md nem a skill. A verificação
  foi corrigida: um arquivo do workspace ausente na cópia passa a contar como NOT_VERIFIED, e um arquivo
  presente sem os requisitos continua FAIL. Foi incluído um teste para esse caso e o backup foi refeito.
