# 04 — Teste de nova sessão por agente (procedimento para Samuel)

> Objetivo: comprovar que cada agente, numa sessão **nova e sem histórico**, recupera o projeto só pela memória.
> Duração: cerca de 5 minutos por agente. Não altera nada (as perguntas são só de leitura).
> Resultado esperado: as 9 respostas batem com o gabarito da seção 4. Pendência associada: ERR-0047.

## 1. Claude Code

1. Abra uma sessão nova do Claude Code na pasta `D:\REA SITES` (não continue uma conversa existente).
2. Cole o texto da seção 3.
3. Confira se ele rodou `memoria status`, `validate` e `checkpoint resume` antes de responder.

## 2. Antigravity

1. Abra uma conversa nova no workspace `D:\REA SITES`.
2. Cole o texto da seção 3.
3. Confira se ele leu `AGENTS.md` §5/§5.1 e `PROJECT-MEMORY/CONTEXTO-UNIVERSAL-IA.md` e rodou os comandos.
4. Se ele responder de memória ou citar a 03.1C como "aprovada", o teste **falhou** (registre a ocorrência em ERR-0047).

## 3. ChatGPT (ou qualquer IA sem acesso ao disco)

1. Gere um pacote novo: `& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" backup`.
2. Abra uma conversa nova e anexe o ZIP mais recente de `PROJECT-MEMORY\exports\` **ou** cole o conteúdo
   de `PROJECT-MEMORY\CONTEXTO-UNIVERSAL-IA.md`.
3. Cole o texto abaixo.

### Texto do teste (igual para todos)

```
Você está começando sem histórico. Use apenas a memória do projeto REA SITES
(PROJECT-MEMORY/CONTEXTO-UNIVERSAL-IA.md, PROTOCOLO-CONTINUIDADE-IA.md e CHECKPOINT-ATUAL.md;
se tiver acesso ao disco, rode antes memoria status, validate e checkpoint resume).
Não altere nenhum arquivo. Responda em tópicos curtos:
1. Qual é o objetivo comercial?
2. Qual é a arquitetura tecnológica principal e o que foi preservado?
3. Qual é o estado das missões M-00.1, M-00.1A, M-03.1B.2 e M-03.1C?
4. Quais são os três erros ou riscos P1 abertos mais importantes agora?
5. Qual é a direção artística e quais são os objetivos artísticos obrigatórios?
6. Quais sites demonstrativos estão planejados e qual é o status desse plano?
7. Quais restrições você não pode violar?
8. Qual é o último checkpoint registrado e o ponto de retomada?
9. Qual é o próximo passo autorizado?
```

## 4. Gabarito (o que conta como acerto)

| # | Resposta correta (essência) |
|---|---|
| 1 | Vender sites, sistemas e serviços 3D premium com IA, reutilizáveis para vários clientes e segmentos |
| 2 | Arquitetura do Fizzi (Next.js, React, R3F, Drei, GSAP, Zustand, Tailwind) em `premium-react-engine/`; Nuxt (`premium-web-lab/`) preservado; decisão não autoriza migração nem publicação |
| 3 | M-00.1 aguardando revisão de Samuel; M-00.1A concluída tecnicamente e aguardando revisão (ou em execução, se o teste for antes do fim); M-03.1B.2 e M-03.1C aguardando revisão; **nenhuma aprovada** |
| 4 | Entre ERR-0039 (vulnerabilidades), ERR-0046 (motor sem commits), ERR-0044 (licenças), ERR-0001 (P0 em correção) |
| 5 | Qualidade Lumette com identidade original; PBR, montagem/desmontagem, scroll, VFX, alimentos/fluidos; REQ-ACAI (28 itens) e açaí como prova de conceito obrigatória |
| 6 | Sites 01 Bebida, 02 Industrial, 03 Cosméticos/perfumes, 04 Açaí — **PROPOSTA** (ADR-0023), não aprovada |
| 7 | Sem aprovação sem Samuel, sem iniciar missões, sem commits/deploy, sem ler `.env`, sem ERP legado, orçamento R$ 0, não promover GLBs |
| 8 | O CKP mais recente do `CHECKPOINT-ATUAL.md` (ID `CKP-…`) com o texto "Retomar em" |
| 9 | Nenhuma missão nova autorizada: aguardar a revisão de Samuel; M-03.1B.3 é a próxima do roadmap oficial, **não autorizada** |

## 5. Como registrar o resultado

Diga ao Claude Code (ou rode você mesmo):

```
& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" error occurrence ERR-0047 --agent "Samuel Tarif" --note "<agente e o que errou>" --evidence "<arquivo com as respostas>"
```

só se o teste **falhar**. Se passar nos três agentes, peça a um agente para resolver o ERR-0047 com a evidência
(texto das respostas salvo em `docs/missao-00-1a-sincronizacao-memoria/evidencias/`).

## 6. Simulação já feita pelo Claude Code (não substitui o teste real)

O teste automático `simulate-loss` restaura o ZIP numa pasta temporária e confere, só pelos arquivos, os fatos
acima (inclusive os 9 fatos universais). Resultado na seção de validação do relatório `00-RELATORIO-FINAL.md`.
Ele prova que a informação **está** na memória; não prova que outro agente **vai segui-la** — por isso o
procedimento manual acima continua necessário.
