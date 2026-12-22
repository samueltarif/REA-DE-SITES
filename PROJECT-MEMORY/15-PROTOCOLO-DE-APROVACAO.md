# 15 — Protocolo de aprovação humana

> Documento editável. Implementado na CLI (`memcli/states.py`, `approvals.py`, `review.py`).

## Regra fundamental

**Nenhum agente pode registrar aprovação humana fictícia.** Só Samuel Tarif aprova. Silêncio não é
aprovação. Validação técnica feita por IA (`VAL-xxxx`) nunca equivale à aprovação de Samuel (`APR-xxxx`).
Este prompt de missão ou qualquer outro não autoriza missões futuras do roadmap.

## Estados de missão

`PLANEJADA` · `AGUARDANDO_REVISAO_DO_PLANO` · `EM_REVISAO` · `AUTORIZADA` · `EM_EXECUCAO` ·
`AGUARDANDO_VALIDACAO` · `CONCLUIDA_TECNICAMENTE` · `AGUARDANDO_REVISAO_HUMANA` · `APROVADA` ·
`REPROVADA` · `SUSPENSA`.

- `AUTORIZADA` exige aprovação registrada de escopo `INICIO`.
- `APROVADA` exige aprovação registrada de escopo `VISUAL`, `COMERCIAL` ou `PLANEJAMENTO`.
- `CONCLUIDA_TECNICAMENTE` exige evidência e passa automaticamente para `AGUARDANDO_REVISAO_HUMANA`.
- Transições fora do mapa são recusadas pela CLI.

## Escopos (não equivalentes entre si)

`INICIO` (autorização para iniciar) · `PLANEJAMENTO` (aprovação do plano) · `VISUAL` · `COMERCIAL` ·
`PUBLICACAO` · `MISSAO_SEGUINTE` · `ALTERACAO_REQUISITO` · `REFERENCIA`.
A conclusão técnica não é um escopo de aprovação: é registrada pelo agente com evidências.

## Conteúdo obrigatório de uma aprovação

ID · missão · versão do plano · data · responsável (Samuel Tarif) · escopo aprovado · **evidência da
autorização explícita** (texto literal e origem) · ressalvas · requisitos ainda pendentes · agente que registrou.

## Limite de confiança

O registro é local e **não autentica pessoas**. Ele prova apenas que um agente afirmou ter recebido a
manifestação citada. Por isso a evidência literal e rastreável é obrigatória, e `validate` acusa
aprovações sem evidência ou com aprovador diferente de Samuel.

## Ao alcançar uma missão planejada

```powershell
& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" approval request M-03.1B.3 --agent "Claude Code"
```

Gera a mensagem "Samuel, chegamos à Missão [ID]…" com os 13 itens (objetivo, requisitos, decisões,
dependências, erros, limitações, tecnologias, alternativas, riscos, custos, critérios, recomendação) e as
opções 1–6. Um prompt explícito de Samuel que já determine escopo e execução vale como autorização: não
pedir autorizações redundantes.

## Ao concluir tecnicamente

```powershell
& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" mission finish M-XX --evidence "docs\..." --summary "..." --agent "Claude Code"
```

Gera "Samuel, a Missão [ID] foi concluída tecnicamente…" com resultados, requisitos, erros, riscos,
evidências e opções (revisar, aprovar, reprovar, melhorias, requisitos, roadmap, suspender). A missão
seguinte **não** é iniciada.

## Registrar a resposta de Samuel

```powershell
& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" approval record M-XX --scope VISUAL --decision APROVADO --evidence "Mensagem de Samuel em <canal>, <data>: '<texto literal>'" --agent "Claude Code"
& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" approval reject M-XX --scope VISUAL --evidence "..." --agent "Claude Code"
```

## Revisão de planos

Ao revisar: preservar a versão anterior (`planos-futuros/historico/` e `plan.versions` da missão), registrar
mudanças, justificativas e impactos, pedir aprovação de escopo `PLANEJAMENTO` para mudanças relevantes e
manter requisitos obrigatórios não removidos explicitamente por Samuel.
