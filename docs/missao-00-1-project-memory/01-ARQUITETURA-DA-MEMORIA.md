# 01 — Arquitetura da Memória

## Princípios

1. **Local e versionável:** arquivos de texto em `D:\REA SITES\PROJECT-MEMORY`. Sem banco externo, sem internet, sem dependências pagas.
2. **Dados separados de documentos:** a fonte da verdade é `data/` (um JSON por registro). Os Markdown gerados são reconstruídos por `memoria build`. Os editáveis (00, 04, 05, 09, 11, 15, planos futuros) nunca são sobrescritos pelo build.
3. **Escrita só pela CLI:** gravação atômica (arquivo temporário + fsync + `os.replace`), trava de escrita com expiração (600 s) e concorrência otimista (`rev` / `expected_rev`): conflito gera erro, nunca sobrescrita silenciosa.
4. **Histórico imutável:** cada versão anterior vai para `data/.versions/`. Cada operação é registrada em `data/history.jsonl` (somente acréscimo).
5. **Detecção de desatualização:** o hash dos dados (`hash-dados`) é embutido em cada documento gerado. O validador acusa contexto desatualizado quando o hash muda.

## Coleções (`data/`)

| Coleção | Pasta | Prefixo |
| :--- | :--- | :--- |
| Missões | `missoes/` | M- |
| Requisitos | `requisitos/` + `requisitos-baseline.json` | REQ- |
| Erros | `erros/` | ERR- |
| Decisões | `decisoes/` | ADR- |
| Aprovações humanas | `aprovacoes/` | APR- |
| Validações de IA | `validacoes-ia/` | VAL- |
| Regras de prevenção | `prevencao/` | REG- |
| Testes | `testes/` | TST- |
| Prompts | `prompts/` | PRM- |
| Consumo | `consumo/` | CON- |
| Agentes | `agentes/` | AG- |
| Trabalho ativo | `trabalho-ativo/` | WRK- |
| Referências | `referencias/` | REF- |

Também ficam em `data/`: `project.json` (visão, regras permanentes, próxima ação) e `meta.json` (revisão, último build).

## Máquina de estados das missões

PLANEJADA → AGUARDANDO_REVISAO_DO_PLANO → AUTORIZADA → EM_EXECUCAO → (AGUARDANDO_VALIDACAO) → CONCLUIDA_TECNICAMENTE → AGUARDANDO_REVISAO_HUMANA → EM_REVISAO / APROVADA / REPROVADA. SUSPENSA e CANCELADA são saídas laterais.

Pré-requisitos impostos pelo código:
- AUTORIZADA e APROVADA exigem uma aprovação APR- de Samuel Tarif no escopo correto.
- CONCLUIDA_TECNICAMENTE exige evidência.
- Uma validação de IA (VAL-) nunca libera transição.

## Módulos (`scripts/memcli/`, todos com ≤200 linhas)

`config`, `store`, `states`, `schema`, `missions`, `approvals`, `errors_db`, `preflight`, `search`, `checks_records`, `checks_state`, `validate`, `consumption`, `render_core`, `render_docs`, `render_index`, `context`, `build`, `package`, `recovery`, `reports`, `work`, `review`, `commands`, `cli`.

## Variáveis de ambiente

`REA_MEMORY_ROOT` e `REA_WORKSPACE_ROOT` apontam para outra memória (os testes usam isso). `REA_PYTHON` escolhe o interpretador.
