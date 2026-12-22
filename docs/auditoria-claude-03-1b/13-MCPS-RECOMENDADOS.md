# 13 — MCPs recomendados para o Claude Code

Nada foi instalado. Situação verificada: `~/.claude.json` sem `mcpServers` globais; projeto `D:/REA SITES` sem `mcpServers`; não existe `D:\REA SITES\.mcp.json`.

## 1. Já disponíveis nesta sessão do Claude Code

| MCP / ferramenta | Uso neste projeto |
|---|---|
| Navegador interno (Claude Browser) | Capturas do comparador e do lab, console, rede (requer servidor local iniciado pela missão) |
| Claude in Chrome | Alternativa com GPU real do usuário |
| Computer use | Inspeção da janela do Blender/FreeCAD com interface, se necessário |
| Claude Docs / Artifacts | Relatórios compartilháveis |
| 21st, Canva, Picsart, ElevenLabs, Stewdio, Supabase, NOUS, ScraperCompany | Sem uso direto para o pipeline 3D |

## 2. Não configurados e recomendados

| MCP | Por quê | Prioridade |
|---|---|---|
| **Playwright MCP** | Capturas determinísticas, comparações de pixel, testes de troca de modelo; o Antigravity já usa (há logs `.playwright-mcp`). Mesma ferramenta nos dois agentes = evidências comparáveis. | Alta |
| **Blender MCP** | Inspecionar/operar a cena sem escrever um script por pergunta. Existe `validate_blender_mcp.py` do lado do Antigravity. Usar em modo que respeite `--disable-autoexec` com assets externos. | Média (scripts headless já funcionam) |
| **Context7** (docs versionadas) | Consultar API do Three.js r186 e do exportador glTF do Blender 5.x sem depender de memória. | Média |
| Fetch MCP | Desnecessário: o Claude Code já tem WebFetch embutido. | Baixa |

## 3. Não recomendados

* `rea` (Reverse Engineer Anything, Ghidra/Frida): ferramenta de engenharia reversa de binários; sem relação com o pipeline 3D. Manter fora deste projeto.
* MCPs de geração de imagem para "melhorar" renders: misturam arte gerada com evidência técnica.

## 4. Ferramentas (não MCP) realmente necessárias

| Ferramenta | Motivo |
|---|---|
| KTX-Software (`toktx`) | Única peça que falta para KTX2/Basis (VRAM em mobile) |
| `gltf-validator` como dependência de dev do lab | Portão automático |
| (Opcional) `gltfpack` | Alternativa rápida ao gltf-transform; não é obrigatório |

Instalação depende de autorização explícita do usuário (fora do escopo desta auditoria).
