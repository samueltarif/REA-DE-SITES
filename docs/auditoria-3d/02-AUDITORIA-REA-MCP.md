# 02 — Auditoria da Pasta `rea-main` e Capacidades Reais dos MCPs

| Metadado | Valor |
|---|---|
| **Data da Auditoria** | 2026-12-15 |
| **Diretórios Auditados** | `D:\REA SITES\rea-main` e schemas em `C:\Users\<usuario>\.gemini\antigravity\mcp\` |
| **Servidor MCP REA Ativo** | `rea-agents` v6.9.0 (`D:\Ferramentas\rea\scripts\rea.mjs`) |
| **Ferramentas Utilizadas** | `rea` (`binary_session`, `capture_browser_scenario`, `analyze_javascript_application`), `playwright`, `context7`, `fetch`, `StitchMCP`, `TestSprite`, `supabase_mcp` |

---

## 1. O que é `D:\REA SITES\rea-main` e sua Origem Documentada

Com base em `D:\REA SITES\rea-main\README.md`, `package.json`, `server.json`, `LICENSE` e `DISCLAIMER.md`:

- **Identidade**: **REA — Reverse Engineer Anything** (`morluto/rea`, pacote npm `rea-agents`, licença **MIT**, Copyright © 2026 morluto, site `https://rea.tools/`).
- **Propósito**: Plataforma local-only de engenharia reversa via CLI (`rea` / `rea-agents`) e servidor MCP (`io.github.morluto/rea`) projetada para inspecionar binários nativos, aplicações JavaScript/Electron, sites via CDP/Playwright, assemblies .NET, APKs Android, firmwares, SQLite, WASM, bytecode EVM e capturas de rede (HAR/SAZ/PCAP), retornando descobertas com **Evidence IDs** rastreáveis, proveniência, inferências e limitações explícitas.
- **Estado da pasta `D:\REA SITES\rea-main`**: Trata-se de um **snapshot parcial/incompleto da versão `6.4.0`** (`package.json` e `server.json`). Contém metadados raiz, `README*`, `AGENTS.md`, `CONTRIBUTING.md`, `CHANGELOG.md`, `DISCLAIMER.md`, `THIRD_PARTY_NOTICES.md`, `install.sh`, `.agents/skills/reverse-engineer-anything/` (SKILL + 6 guias de referência) e `bridge/` (pontes em Python, Java e Swift para Hopper, Ghidra, JADX, mitmproxy, Native UI/LLDB, NativeAOT, process, pwndbg e pwntools).
- **Por que `rea-main` local não executa**: Faltam `src/`, `dist/`, `docs/`, `scripts/`, `tests/` e `node_modules/`. Não deve ser confundido com a instalação funcional do servidor MCP.

---

## 2. Arquitetura do REA e Comunicação com o MCP Ativo

### 2.1. Arquitetura (Confirmada em `rea-main/AGENTS.md`)
O projeto segue fluxo de dependências para dentro (Clean/Hexagonal):
1. **Camada de Domínio e Contratos**: Semântica de evidências (`observations`, `derivations`, `inferences`, `unknowns`), álgebra de erros tipados e `Result`, geração de catálogo e contratos JSON Schema.
2. **Adaptadores de Provedores (`bridge/` e engines externas)**: Hopper, Ghidra (banco efêmero), IDA (somente leitura via MCP), JADX, `playwright-core` (1.58.2), `@babel/parser` (8.0.4), Frida (opcional), `@lydell/node-pty`, `pwntools`, `tshark`, `sigrok-cli`.
3. **Workflows de Aplicação Compartilhados**: Orquestração comum usada tanto pela CLI quanto pelo servidor MCP, com retenção de `Evidence` em memória e projeções paginadas (`inspect_analysis_view`).
4. **Adaptadores CLI e MCP**: Transporte `stdio` usando `@modelcontextprotocol/server` `2.3.1` (`incur` para CLI).

### 2.2. Comunicação com o MCP REA Ativo (`v6.9.0`)
A chamada direta à ferramenta `binary_session` (`detail: "summary"`) confirmou o servidor efetivamente conectado nesta sessão:

- **Pacote ativo**: `rea-agents` **versão `6.9.0`** (mais novo que o `6.4.0` em `rea-main`).
- **Caminho do executável**: `D:\Ferramentas\rea\scripts\rea.mjs`.
- **Protocolo negociado**: `2026-07-28` (`progress: true`, `cancellation: true`).
- **Catálogo exposto**: **255 ferramentas MCP**, **196 comandos CLI**, **6 prompts MCP**.
- **Orçamento de retenção em memória**: `maximum_representation_bytes: 1.088.121.550` (~1,01 GiB).
- **Requisitos de instalação (conforme `package.json` / `README.md`)**: Node.js `^22.19.0 || ^24.11.0 || >=26.0.0` (o host possui `v24.20.0`), npm, e provedores externos opcionais conforme o alvo (Chrome/Edge para browser; Ghidra/IDA/JADX para nativo/Android; Linux x64 para Wakaru/pwntools/binwalk/tshark).

---

## 3. Capacidades Web, de Inspeção Gráfica e Integração com Playwright

### 3.1. Ferramentas Web/JS e Browser Disponíveis no Host Windows (`available: true`)
Conforme `tool_availability` retornado por `binary_session` e schemas em `C:\Users\<usuario>\.gemini\antigravity\mcp\rea\`:

| Ferramenta REA | Modo de Operação | Uso Real na Engenharia Reversa Web |
|---|---|---|
| `inspect_web_page` | Passivo via CDP loopback (não executa JS) | DOM, acessibilidade, lista de scripts/recursos, metadata de rede/console, workers, storage (redigido) |
| `analyze_web_bundle` | Estático via CDP + source maps | Grafo de chunks, rotas candidatas, endpoints e metadados WebMCP sem executar o bundle |
| `capture_browser_scenario` | Ativo via `playwright-core` (lança Chrome ou conecta CDP) | Executa passos explícitos, captura URLs, DOM, acessibilidade, screenshots e transações de rede |
| `inspect_web_network_capture` | Offline (HAR, SAZ, mitmproxy, qlog) | Inspeciona tráfego salvo e payloads sem refazer requisições |
| `export_web_scripts` / `trace_web_module_imports` / `trace_web_source_location` | Estático / CDP | Exporta scripts de sessão e rastreia imports/source maps (resolução nativa requer `REA_BROWSER_EXECUTABLE`) |
| `capture_web_screenshot` / `compare_web_screenshots` / `compare_web_captures` | CDP / Comparação | Regressão visual pixel a pixel e comparação estrutural de capturas |
| `inspect_playwright_trace` | Offline (`.zip` Playwright v10) | Audita traces Playwright com ações, console, rede e screenshots |
| `analyze_javascript_application` | Estático (`@babel/parser`) | Grafo semântico de módulos, AST, call-flow, data-flow, closures e object-flow em bundles/ASAR |
| `observe_web_session` / `observe_web_execution` / `inspect_web_event_listeners` / `reconcile_javascript_runtime` | CDP / Híbrido | Correlaciona bundles estáticos (por SHA-256) com scripts carregados em runtime |

### 3.2. Testes Empíricos Executados com o REA nesta Auditoria
1. **`binary_session` (`detail: "summary"`)**: Mapeou o catálogo de 255 ferramentas, capacidades e indisponibilidades no Windows.
2. **`capture_browser_scenario`** em `https://copper.lumette.ai/` usando `C:\Program Files\Google\Chrome\Application\chrome.exe` (`Chromium@159.0.8154.58`):
   - Navegou, aguardou 3.000 ms para estabilização da cena 3D e encerrou o processo isolado em `18.086 ms`.
   - Gerou Evidence ID `ev_d63fe9a7e63529c15975f779c0b406b6c02b5b5cce70966b50b93d3ab6416457` (view summary `ev_5a8b72ad528f94c9f734a28140b6b2e2eac77b16a6fdeced922a1bfecd0d7409`).
   - **Nota de contrato**: A primeira tentativa com chaves não previstas (`capture.dom`, `capture.screenshots`, `capture.network.enabled`) foi rejeitada estritamente por validação de schema, exigindo o formato exato documentado em `capture_browser_scenario.json`.
3. **`analyze_javascript_application`** em `D:\REA SITES\.output\public`:
   - Analisou 16 arquivos relevantes (14 JS parseados, 330.668 bytes, 92.592 nós AST, 389 findings) sem executar código, gerando Evidence ID `ev_1777c7cf54451e695fd6f3d2b40dccd297aa286dae38210a0c2e583249a72ced`.

### 3.3. Capacidades de Inspeção Gráfica e Limitações Reais
- **O que o REA FAZ para 3D**: Inventaria scripts WebGL, recupera AST de shaders/materiais em texto JS, captura screenshots deterministicamente (`capture_web_screenshot`), compara visualmente screenshots (`compare_web_screenshots`) e audita traces Playwright (`inspect_playwright_trace`). As ferramentas `inspect_gpu_code_objects` e `inspect_model_artifact` aplicam-se a artefatos/binários locais, não a cenas WebGL ao vivo no navegador.
- **O que o REA NÃO FAZ**:
  - **Não é um profiler GPU**: Não lê draw calls WebGL2, contagem de triângulos por frame, FBOs ativos, tempo de GPU ou estado de cena Three.js em memória (para isso foi necessário instrumentar `WebGL2RenderingContext.prototype` e `window.__cm` via `playwright` `browser_evaluate`).
  - **Limitações no host Windows**: `recover_javascript_sources` (Wakaru deobfuscator) requer Linux x64 (`unsupported_host`). Provedores como `hopper` (`unsupported_host`), `ida`, `kuna`, `jadx`, `adb`, `apktool`, `jeb` e `wabt` encontram-se indisponíveis ou não configurados (`provider_unavailable` / `provider_missing`). Ferramentas de captura de processo PTY, ELF layout, firmware (`binwalk`/`unblob`), `tshark` e `sigrok` também exigem Linux.
- **Possibilidade de integração REA + Playwright (Fluxo Sinérgico)**:
  1. **Playwright MCP** navega, interage (scroll, cliques, drag na cena 3D), injeta telemetria WebGL2/FPS e grava traces v10 ou screenshots de referência.
  2. **REA MCP** (`capture_browser_scenario` / `analyze_web_bundle` / `inspect_playwright_trace` / `compare_web_screenshots`) audita bundles de forma inerte, verifica diffs pixel a pixel contra capturas de CAD/referência e mantém registro imutável por Evidence ID com SHA-256.

---

## 4. Auditoria Completa de Todos os MCPs Disponíveis na Sessão

| MCP | Estado na Sessão | Ferramentas Testadas | Papel no Projeto 3D | Limitações / Lacunas |
|---|---|---|---|---|
| **`rea`** | **Disponível e ativo** (`v6.9.0`) | `binary_session`, `capture_browser_scenario`, `analyze_javascript_application` | Engenharia reversa AST, bundles, traces Playwright, regressão visual por screenshots | Sem profiling WebGL2 por frame; desobfuscação Wakaru exige Linux x64 |
| **`playwright`** | **Disponível e ativo** | `browser_navigate`, `browser_evaluate`, `browser_network_requests`, `browser_click`, `browser_wait_for`, `browser_close` | Inspeção visual real, rede, console, interação 3D e telemetria WebGL2 ao vivo | Medições dependem da GPU local do host |
| **`context7`** | **Disponível e ativo** | `resolve-library-id`, `query-docs` | Documentação atualizada de Three.js (`r186+`), TSL, `@tresjs/nuxt`, Nuxt 4, GSAP, Lenis | Fonte estritamente documental |
| **`fetch`** | **Disponível e ativo** | `get_markdown`, `get_markdown_summary` | Extração rápida de HTML/Markdown estático (`threejs.org`, Lumette) | Não executa SPAs JS (ex.: páginas Lumette retornam shell mínimo) e bloqueia em Cloudflare (ex.: `wika.com`) |
| **`StitchMCP`** | **Disponível e ativo** | `list_projects` | Design systems e prototipação de interfaces (HUD comercial, UI dos 8 laboratórios) | Não gera modelos 3D nem shaders |
| **`supabase_mcp`** | **Disponível e ativo** | `list_projects` | Gestão Postgres/Auth/Storage caso o projeto adote Supabase no futuro | Não aplicável ao backend MySQL ERP atual |
| **`TestSprite`** | **Erro de credencial** | `testsprite_check_account_info` | Planejamento e execução futura de testes E2E/backend/frontend | Retornou `"Invalid TestSprite API Key"` (chave placeholder não configurada) |
| **`shadcn-ui`** | **Não conectado** | Schema presente em `C:\Users\<usuario>\.gemini\antigravity\mcp\shadcn-ui`, mas não registrado na sessão | Referência opcional de componentes UI | Indisponível para chamadas nesta sessão |

---

## 5. Conclusões e Recomendações

- **Não depender do `D:\REA SITES\rea-main` como runtime**: Ele é apenas documentação/bridge da v6.4.0; todas as chamadas operacionais devem continuar usando o MCP `rea` v6.9.0 já configurado ou CLI global.
- **Usar REA + Playwright em conjunto**: Na construção dos futuros **Laboratórios 3D**, o Playwright validará FPS, draw calls, ausência de erros de console e scroll; o REA validará regressão visual (`compare_web_screenshots`) e integridade de bundles compilados (`analyze_javascript_application`).
- **Regularizar `TestSprite` antes da Fase 5 (QA)** caso se deseje geração automatizada de planos de teste complementares ao Playwright.
