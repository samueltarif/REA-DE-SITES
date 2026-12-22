# 05 — Ferramentas e MCPs

> Documento editável. Caminhos oficiais em `workspace.config.json` (não depender do PATH).

## Ferramentas locais

| Ferramenta | Versão | Caminho | Fonte |
|---|---|---|---|
| Blender | 5.3.1 | `blender.exe` (Python interno `5.3\python\bin\python.exe`) | workspace.config.json |
| FreeCAD | 26.3.0 | `FreeCAD 26.3\bin\freecadcmd.exe` e `freecad.exe` | workspace.config.json |
| Node.js | v24.20.0 | `C:\Program Files\nodejs\node.exe` | verificado em 2026-12-16 |
| Python (sistema) | 3.14.7 | `C:\Python314\python.exe` | verificado em 2026-12-16 |
| Three.js | 0.186.0 | dependência do premium-web-lab | relatório M-03 |
| Git | — | repositório único na raiz desde 2026-12-22 (`main`, GitHub `samueltarif/REA-DE-SITES`), com Git LFS 3.7.0 | M-PORT-01 |
| REA MCP | 6.9.0 | `..\Ferramentas\rea\scripts\rea.mjs` (não alterar) | AGENTS.md / auditoria M-01 |

Versões de referência do pipeline: Blender 5.3.1 (o bug de colorspace do ERR-0001 foi reproduzido nessa versão, M-03.1B.2) e FreeCAD 26.3.0.

## MCPs

| MCP | Situação registrada | Fonte |
|---|---|---|
| Blender MCP (`mcp-for-blender` 2.6.6) | Configurado no `mcp_config.json` do Antigravity (127.0.0.1:9876, modo seguro); **não conectado nesta sessão** do Antigravity e porta 9876 fechada no momento | M-02.5 / PRM-0015 (teste de porta) |
| REA | Ativo (255 ferramentas na auditoria M-01) | relatório M-01 |
| Playwright | Usado nas validações E2E e capturas | relatórios M-02 a M-03.1A |
| Context7 | Usado; falhas temporárias registradas (ERR-0035) | relatório M-01 / Samuel |
| Fetch, StitchMCP, shadcn/ui | Citados na auditoria M-01 | relatório M-01 |
| TestSprite | Indisponível: credencial inválida (ERR-0034) | relatório M-02.5 |
| Supabase MCP | Disponível; não necessário para a memória | Samuel / M-01 |
| Figma (MCP oficial) | **Ferramenta de direção artística e planejamento visual** (`M-F3.1`). Integração validada em uso real na criação do arquivo `4iWekFTPd975IFQIJSBRrj` (`create_new_file`, `use_figma`, `upload_assets`, `get_screenshot`, `save_file_version` funcionando no plano Starter). Limites reais observados no Starter (`R$ 0,00`): máximo de **3 páginas** por arquivo, **1 modo** por coleção de variáveis e **cota de chamadas MCP do plano Starter** atingida ao final da M-F3.1 (`upgrade=mcp_rate_limit_paywall`), suprida com pranchas locais editáveis gratuitas. | Samuel / Antigravity M-F3.1 (`docs/missao-f3-1-direcao-artistica/01-BRIEFING-E-REFERENCIA.md`) |

**Auditoria da F1 (2026-12-17, Claude Code):** Figma (`whoami`, só leitura), Playwright (pacote local do
`premium-web-lab`, Chromium com janela em GPU física) e busca web (licença GSAP). Blender, Context7, Fetch,
shadcn/ui e Supabase não se aplicavam (auditoria sem modelagem, sem código de interface novo e sem banco).

**Missão 00.1C (2026-12-17):** MCPs usados pelo Claude Code: Figma (`whoami`, só leitura) e Playwright
(captura do dashboard). Context7, Fetch, shadcn/ui e Supabase não se aplicavam (só registros de memória,
sem código de interface, sem banco e sem documentação externa a consultar).

**Missão 00.1:** nenhum MCP novo foi instalado. A sessão do Claude Code desta missão não tinha
Context7, Fetch, Playwright, Blender MCP nem REA conectados; nada disso foi necessário, pois a memória usa
somente Python (biblioteca padrão), PowerShell e leitura de arquivos. A configuração de MCPs do
Antigravity (`C:\Users\<usuario>\.gemini\config\mcp_config.json`) **não foi lida** por poder conter credenciais.

## Ferramentas da memória

- CLI: `PROJECT-MEMORY\memoria.cmd` / `memoria.ps1` → `scripts\memoria.py` (pacote `memcli`).
- Testes: `python -m unittest discover -s "PROJECT-MEMORY\tests"`.
- Dashboard: `PROJECT-MEMORY\dashboard\index.html` (abre direto no navegador, sem servidor).
