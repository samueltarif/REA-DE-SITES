# 11 — Limitações e Pendências

## Limitações reais

1. **Disciplina dos agentes:** a memória só protege o que passa pela CLI. Um agente que edite `data/` à mão ou ignore o preflight não é impedido. O validador apenas detecta parte disso depois.
2. **ChatGPT sem disco:** a continuidade depende de Samuel colar `PROMPT-NOVA-CONVERSA-CHATGPT.md` ou anexar o ZIP.
3. **Descoberta da skill:** o Antigravity foi configurado via `.agents/skills.json` sem teste numa sessão real. O Claude Code depende do CLAUDE.md para ler a skill.
4. **Consumo de IA manual:** não há leitura automática do uso. Os valores são declarados.
5. **Histórico parcialmente reconstruído:** prompts PRM-0002 a PRM-0009 são reconstruções documentais e não o texto original. Missões antigas não têm autorização registrada.
6. **Estado da M-03.1B.2** é o declarado pelo Antigravity. O Claude Code conferiu só que os GLBs públicos não mudaram. Não reauditou o staging.
7. **Git Bash + memoria.cmd** com argumentos entre aspas falha por causa da forma como o cmd.exe trata o caminho com espaço. Use PowerShell, cmd ou `memoria.ps1`.
8. **Dashboard** verificado só no Chromium headless (file://), não no navegador de uso diário de Samuel.
9. **Simulação de perda** prova presença da informação, não interpretação correta por outra IA.

## Pendências registradas na memória (não executadas, aguardam Samuel)

- Revisão humana da **M-00.1** (`aprovacoes/solicitacoes/SOL-M-00.1-encerramento-2026-12-17.md`).
- Revisão humana da **M-03.1B.2** e decisão sobre promover os GLBs de staging (ERR-0001 continua EM_CORRECAO até lá).
- **ERR-0038:** `valve-demo.glb` com 21,86 MB, acima do orçamento comercial. Previsto para a M-03.1B.3.
- Registrar (ou não) a aprovação das missões históricas. Só Samuel pode fazer isso.
- Implementar os testes preventivos do backlog TST-0101 a TST-0108.
- WRK-0002 (Antigravity) continua ATIVO. O encerramento cabe ao Antigravity ou a Samuel.

## Fora do escopo (respeitado)

Nenhuma alteração em engine, modelos 3D, Blender, FreeCAD, GLB, texturas, asset-validator, ERP legado ou configurações globais. Nenhum MCP instalado, nenhuma compra, nenhum commit, nenhum `.env` lido.
