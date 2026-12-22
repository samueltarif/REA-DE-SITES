---
name: project-continuity
description: Continuidade do projeto REA SITES entre sessões e agentes — consultar a memória permanente (PROJECT-MEMORY) ao iniciar, rodar preflight antes de alterar código, registrar erros e soluções, respeitar o protocolo de aprovação humana e encerrar missões pedindo revisão de Samuel.
---

# Skill permanente: `project-continuity`

Vale para **Claude Code**, **Antigravity** e, de forma manual, **ChatGPT** (que recebe o pacote de contexto).
Memória: `PROJECT-MEMORY\`. CLI: `& ".\PROJECT-MEMORY\memoria.cmd" <comando>`.

> **Limite de automação (verificado em 2026-12-16):** esta skill é uma instrução documental. Nenhum agente
> a executa sozinho. O Antigravity a encontra pelo manifesto `.agents/skills.json` (entrada `skills`),
> conforme o padrão da skill `3d-asset-research`; o Claude Code é direcionado a ela pelo `CLAUDE.md`. Quem
> executa os comandos abaixo é o agente, seguindo estas instruções.

## 1. Ao iniciar uma sessão

1. Ler `PROJECT-MEMORY/00-LEIA-PRIMEIRO.md` e `PROJECT-MEMORY/CONTEXTO-RAPIDO.md` (nível 1). IA sem
   contexto próprio: `CONTEXTO-UNIVERSAL-IA.md` + `PROTOCOLO-CONTINUIDADE-IA.md` + `CHECKPOINT-ATUAL.md`.
   Rodar `memoria checkpoint resume`: missão interrompida é retomada do ponto registrado, conferindo
   os arquivos alterados depois do checkpoint.
2. Rodar `memoria status` e conferir a revisão e o hash da memória com o cabeçalho do contexto lido.
3. Identificar a missão ativa e o responsável (`memoria roadmap`).
4. Verificar autorizações: `memoria mission show <ID>` e `memoria approval list --mission <ID>`.
5. Ver alterações desde a última sessão: `memoria history --limit 40`.
6. Consultar erros relacionados: `memoria errors --open` e `memoria search --query "<tema>"`.
7. Rodar `memoria preflight --mission <ID>` quando houver missão definida.
8. Verificar trabalho concorrente: `memoria agents` (não editar escopo ativo de outro agente).
9. Não repetir missões concluídas tecnicamente.
10. Informar a Samuel divergências reais entre memória, arquivos e pedido.

## 2. Antes de alterar código

1. Consultar requisitos relacionados (`requisitos/`, `02-REQUISITOS-OBRIGATORIOS.md`).
2. Consultar decisões (`decisoes/INDICE.md`); não contrariar decisão ACEITA sem aprovação.
3. Verificar erros recorrentes do tema (`memoria errors --tag <tag>`).
4. Identificar arquivos sensíveis (saída do `preflight`).
5. Planejar testes preventivos (testes existentes e backlog do `preflight`).
6. Registrar o escopo: `memoria work start --mission <ID> --paths <pastas> --agent "<agente>"`
   (grava checkpoint automático).
7. Durante a execução, a cada etapa: `memoria checkpoint save --mission <ID> --step "..." --resume
   "próxima ação exata" --done ... --pending ... --tests ... --files ...`. Não deixar para o fim.
8. Missão feita fora do roadmap: registrar na hora com `memoria mission register <ID> --title "..." --order <n> --objective "..." --historical`.
9. Requisitos universais de todo site (ADR-0025): conteúdo integral em pt-BR (`<html lang="pt-BR">`) e
   assinatura "Design e desenvolvimento por S. Tarif" no rodapé, visível em computador e celular. Rodar
   `ferramentas/verificar-requisitos-site/` antes de pedir aprovação; nunca remover nem traduzir a assinatura.

## 3. Ao encontrar um erro

1. Pesquisar ocorrências anteriores (`memoria search`).
2. Verificar soluções existentes e reaberturas (`memoria error show ERR-xxxx`).
3. Não repetir correções que já falharam (ver `reopenHistory`).
4. Registrar evidências (caminhos locais, comandos, saídas).
5. Classificar gravidade (P0–P3) e classe (DEFEITO, RISCO, HIPÓTESE…).
6. Associar prevenção: `memoria error link-test ERR-xxxx TST-xxxx`.
   Mesmo erro → `error occurrence` (reabre e conta reincidência). Sintoma igual, causa diferente →
   `error occurrence --different-cause` (cria registro vinculado). Solução só proposta → `error propose`.

## 4. Ao finalizar uma missão

1. Atualizar o estado: `memoria mission finish <ID> --evidence <caminhos> --summary "<resumo>"`.
2. Registrar o trabalho realizado e os resultados nos relatórios da missão (`templates/RELATORIO-DE-MISSAO.md`).
3. Registrar erros e soluções (`error add`, `error solve` com evidência).
4. Registrar testes executados (comando e resultado).
5. Atualizar pendências e riscos.
6. Atualizar o consumo quando Samuel informar (`memoria consumption --add ...`).
7. Gerar os contextos de retomada: `memoria build`.
8. Validar: `memoria validate` (sem FAIL).
9. Fazer backup: `memoria backup`.
10. Solicitar revisão humana com o texto gerado pelo `mission finish`.
11. **Aguardar autorização** para novas etapas. Nunca iniciar a missão seguinte automaticamente.

## 5. Proibições

- Registrar aprovação humana sem manifestação explícita de Samuel (texto literal + origem).
- Tratar validação técnica de IA como aprovação humana.
- Considerar missões futuras autorizadas.
- Remover requisito obrigatório sem aprovação de escopo `ALTERACAO_REQUISITO`.
- Editar à mão documentos marcados `GERADO AUTOMATICAMENTE`.
- Classificar hipótese como defeito confirmado, ou vulnerabilidade como resolvida sem evidência.
- Registrar resultado declarado por outro agente como verificado: distinguir declarado, verificado e
  aprovado por Samuel (campo `results` da missão).
