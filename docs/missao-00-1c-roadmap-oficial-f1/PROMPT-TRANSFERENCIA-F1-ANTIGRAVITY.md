# Prompt de transferência — F1 (M-F1) para uma nova sessão do Antigravity

> Preparado pelo Claude Code na M-00.1C (2026-12-17). Autorização: Samuel Tarif, PRM-0013, registrada
> como APR-0011 (INICIO da M-F1) e ADR-0028. Copie o bloco abaixo inteiro no início de uma NOVA conversa
> do Antigravity. Este arquivo é editável; se a memória mudar, confira a revisão com `memoria status`.

```text
Projeto REA SITES — Premium 3D Studio (workspace D:\REA SITES). Responsável e aprovador final: Samuel Tarif.
Orçamento adicional: R$ 0,00. Você é o Antigravity e vai EXECUTAR a fase F1 do roadmap oficial.

MISSÃO DESTA SESSÃO: M-F1 — F1, Estabilização local do motor Fizzi (premium-react-engine).
Autorização de início: APR-0011 (Samuel Tarif, 2026-12-17, PRM-0013): "Sim, autorizo a reorganização
oficial do roadmap e o início da F1 — Estabilização local do motor Fizzi." "A F1 será executada pelo
Antigravity." Ordem oficial das fases (ADR-0024, ADR-0028): F0 → F1 → F3 → F4 → F2 → F5 → F6 → F7 → F8 → F9.
A M-03.1B.3 continua na F2. Só a F1 está autorizada. A F3 NÃO está autorizada.

1) ANTES DE QUALQUER AÇÃO (protocolo de continuidade, obrigatório):
   - Ler D:\REA SITES\AGENTS.md, PROJECT-MEMORY\00-LEIA-PRIMEIRO.md, PROJECT-MEMORY\CONTEXTO-PARA-ANTIGRAVITY.md,
     PROJECT-MEMORY\PROTOCOLO-CONTINUIDADE-IA.md, PROJECT-MEMORY\CHECKPOINT-ATUAL.md e a skill
     skills\project-continuity\SKILL.md.
   - Rodar (PowerShell), conferindo revisão e hash com o cabeçalho do contexto lido:
       & "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" status
       & "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" validate        (deve dar 0 FAIL)
       & "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" agents
       & "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" checkpoint resume --mission M-F1
       & "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" mission show M-F1   (autorização APROVADO, APR-0011)
       & "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" preflight --mission M-F1
       & "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" errors --open
   - Iniciar e declarar escopo:
       & "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" mission start M-F1 --agent Antigravity
       & "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" work start --mission M-F1 --agent Antigravity --paths premium-react-engine/ docs/missao-f1-estabilizacao-fizzi/
   - Primeiro registro desta sessão: confirme que o fluxo acima funcionou numa sessão nova do Antigravity
     (isto é a evidência que falta para fechar o ERR-0047; registre com `memoria error solve` ou
     `error occurrence`, com a saída dos comandos como evidência).

2) ESCOPO DA F1 (somente isto):
   a. Medir FPS da página comercial "/" em GPU física (desktop) e em celular real, com método, aparelho,
      navegador e saída registrados (ERR-0041, ERR-0042). Sem GPU física ou celular disponível: registrar
      BLOCKED com o motivo, nunca estimar.
   b. Verificar a hipótese de cor de fundo ao voltar ao topo (ERR-0040): reproduzir com captura antes/depois;
      é HIPÓTESE até haver evidência.
   c. Inventário de licenças dos recursos artísticos do Fizzi (modelos, texturas, fontes, áudio) com
      origem e licença de cada item (ERR-0044). Não copiar marcas, textos nem recursos sem licença.
   d. Dar evidência individual por teste declarado na M-03.1C (ERR-0045): comando + saída de
      `npm run check:lines`, `npm run typecheck`, `npm run test:unit` e `npm run test:e2e`.
   e. Somente correções indispensáveis à execução LOCAL segura, cada uma com erro registrado na memória.
   f. Toda página entregue: conteúdo integral em pt-BR (<html lang="pt-BR">) e a assinatura
      "Design e desenvolvimento por S. Tarif" no rodapé, visível em 1440×900 e 390×844. Rodar
      ferramentas\verificar-requisitos-site\ (verificar_estatico.py e verificar_execucao.mjs) e anexar a saída.
      Nunca remover, traduzir ou esconder a assinatura.
   g. Figma pode ser usado como referência de direção artística e planejamento visual (ADR-0029); a
      integração MCP está EM VALIDAÇÃO: não depender dela, não comprar plano.

3) PROIBIDO NESTA FASE:
   - Iniciar a F3 ou qualquer outra fase/missão; registrar aprovação humana (só Samuel aprova).
   - Atualização ampla de dependências, `npm audit fix`, troca de versões de Next/React/R3F/Drei (fica para
     a F8; as vulnerabilidades do ERR-0039 continuam ABERTAS, não classificar como resolvidas).
   - Deploy, push, publicar repositório, expor servidor fora de 127.0.0.1.
   - Promover GLBs de staging; alterar 3d-toolchain, premium-web-lab ou o ERP legado; ler .env/credenciais.
   - Commits no premium-react-engine sem pedido explícito de Samuel (o commit local 8c5fe5d é o ponto de
     recuperação, ADR-0027).
   - Arquivos de lógica com mais de 200 linhas; demais com mais de 500 (auditorias isentas).

4) DURANTE A EXECUÇÃO: a cada etapa concluída,
     & "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" checkpoint save --mission M-F1 --agent Antigravity --step "..." --resume "próxima ação exata" --done ... --pending ... --tests ... --files ...
   Distinguir sempre: DECLARADO (por você), VERIFICADO (com comando e saída) e APROVADO (só por Samuel).

5) AO TERMINAR:
   - Relatório em docs\missao-f1-estabilizacao-fizzi\ (modelo: PROJECT-MEMORY\templates\RELATORIO-DE-MISSAO.md).
   - memoria mission finish M-F1 --agent Antigravity --evidence <caminhos> --summary "..."
   - memoria work finish <WRK>; memoria build; memoria validate (0 FAIL); memoria backup.
   - Pedir a Samuel a aprovação visual da base R3F (portão da F1) e informar que o Claude Code fará a
     auditoria independente. NÃO iniciar a F3.
```
