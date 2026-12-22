# 10 — Testes e Validação

## Suíte automatizada

- **Local:** `PROJECT-MEMORY/tests/` (6 arquivos de teste + `fixture.py`, todos com ≤200 linhas). Usa apenas `unittest` da biblioteca padrão.
- **Isolamento:** cada teste cria uma memória **fictícia** numa pasta temporária com espaços no nome e a apaga no fim. Nenhum teste lê ou grava a memória real. Nenhuma aprovação fictícia toca os registros reais.
- **Resultado:** **47 testes, 47 aprovados** (≈12 s). Log completo em `evidencias/testes-automatizados.txt`.

```powershell
cd "D:\REA SITES\PROJECT-MEMORY\tests"; C:\Python314\python.exe -X utf8 -m unittest discover -s . -v
```

## Cobertura dos 35 casos exigidos

| # | Caso | Teste |
| :-: | :--- | :--- |
| 1 | Criação de missão | test_missions 01 |
| 2–3 | Transição válida / inválida | test_missions 02, 03 |
| 4 | Aprovação sem evidência ou por não-Samuel | test_missions 04 |
| 5 | Solicitação de revisão (encerramento e plano) | test_missions 05, 05b |
| 6 | Preservação de requisitos obrigatórios | test_validate 06 |
| 7–12 | Erro: registro, correção, reabertura, reincidência, teste preventivo, filtros | test_errors 07–12, 10b |
| 13 | Preflight | test_generation 13 |
| 14 | Decisão (ADR) | test_generation 14 |
| 15–18 | IDs duplicados, documento ausente, JSON corrompido, link e referência quebrados | test_validate 15–18b |
| 19–20 | Geração de contexto / contexto desatualizado | test_generation 19, test_validate 20 |
| 21–22 | Dashboard gerado e atualizado | test_generation 21_22 |
| 23–25 | Exportação, hashes (adulteração detectada), restauração isolada | test_package 23–25 |
| 26 | Conflito de escrita, trava ocupada/abandonada, escopo sobreposto | test_store 26, 26b, 26c |
| 27 | Interrupção durante gravação | test_store 27 |
| 28 | Versões anteriores preservadas | test_store 28 |
| 29 | Renovação de janela de consumo | test_store 29 |
| 30 | Exclusão de arquivos sensíveis | test_package 30 |
| 31 | Recuperação do plano 05.2 | test_generation 31 |
| 32 | Bloqueio de avanço indevido | test_missions 32 |
| 33 | Documentos históricos preservados | test_generation 33 |
| 34 | Caminhos com espaços | test_store 34 (e todos os testes) |
| 35 | Aprovações separadas por escopo | test_missions 35 |

Testes extras: validação de IA não é aprovação, aprovação fictícia detectada, missão APROVADA sem registro, próxima missão inconsistente, erro corrigido sem evidência, agentes concorrentes e simulação de perda.

## Validação da memória real

`memoria validate` (2026-12-17): **0 FAIL**, 11 WARN, 15 PASS. Os WARN são 9 missões históricas sem autorização registrada e 2 erros corrigidos sem teste preventivo (ERR-0005, ERR-0022).

`memoria doctor`: 0 temporários, nenhuma trava ativa, 0 JSON corrompidos, 0 arquivos de lógica acima de 200 linhas. O maior documento comum tem 452 linhas (partes do PRM-0001).

## O que não foi testado

- Uso real numa sessão do Antigravity e num chat do ChatGPT.
- O dashboard foi aberto via `file://` no Chromium headless do Playwright local: 27 missões carregadas, 0 erros de console. Captura em `evidencias/dashboard.png`. Não foi testado em Edge ou Chrome instalados.
- Concorrência entre processos simultâneos reais. A trava e o `expected_rev` foram testados em processo único.
