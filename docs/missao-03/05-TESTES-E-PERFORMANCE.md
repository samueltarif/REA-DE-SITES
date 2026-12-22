# 05 — Auditoria de Segurança, Testes e Performance

## 1. Auditoria de Dependências (`npm audit`) e `esbuild@0.28.2`

### 1.1. Diagnóstico Inicial (22 Vulnerabilidades) vs Estado Final (0)
| Severidade | Antes | Depois | Origem e Ação Aplicada |
|---|---:|---:|---|
| **Críticas** | 3 | **0** | `vitest@3.2.7` / `tinypool<=2.1.1` (RCE prototype pollution) e `happy-dom@17.6.3` (VM Context Escape RCE) -> atualizados para `vitest@^5.1.2` e `happy-dom@^21.0.4`. |
| **Alta** | 1 | **0** | `tar@7.5.24` (via `nuxt -> nitropack -> @vercel/nft -> @mapbox/node-pre-gyp`) -> mitigado por `"overrides": { "tar": ">=8.0.2" }` sem `--force`. |
| **Moderadas** | 18 | **0** | `@nuxtjs/tailwindcss` (`tailwind-config-viewer -> replace-in-file -> glob@7`) substituído por PostCSS nativo + `autoprefixer@^10.4.21`; `vue-tsc@2.2.12` atualizado para `vue-tsc@^3.4.1`; `@vitest/coverage-v8@^5.1.2` atualizado; `minimatch` mitigado por `"overrides": { "minimatch": ">=10.2.9" }`. |
| **Total (`npm audit --json`)** | **22** | **0** | **`found 0 vulnerabilities` em 676 pacotes auditados** (510 prod, 68 dev, 97 opt, 2 peer), sem `--force` e sem desativar SSL. |

### 1.2. Auditoria do Script `postinstall` de `esbuild@0.28.2`
- **Arquivos inspecionados**: `node_modules/esbuild/package.json` e `node_modules/esbuild/install.js` (linhas 1–300).
- **Procedência e Comportamento**: Repositório oficial `git+https://github.com/evanw/esbuild.git`, exigido pelo pipeline Vite 8 / Rolldown. Localiza `@esbuild/win32-x64/esbuild.exe` (`esbuild --version` retornou `0.28.2`), verifica hash SHA-256 em caso de download fallback (`esbuild.binaryHashes`) e valida compatibilidade da versão.
- **Autorização**: Após validação de procedência, executado `npm install-scripts approve esbuild`, confirmando `No packages with unreviewed install scripts.` via `npm install-scripts ls`.

---

## 2. Gates de Qualidade Executados Após o Ajuste Final

| Verificação | Comando | Ambiente | Resultado Verificado |
|---|---|---|---|
| **Limite de Linhas** | `npm run check:lines` | Sandbox Windows | **Passou (exit 0)**: `47 arquivos verificados sem violações` (`<= 200` lógica/Vue script, `<= 500` demais). |
| **Checagem de Tipos** | `npm run typecheck` | Sandbox Windows | **Passou (exit 0)**: 0 erros TypeScript (`@vue/language-core` emite apenas aviso opcional para `vue-router/volar/sfc-route-blocks`). |
| **Testes Unitários** | `npm run test:unit` | Fora do sandbox (`EPERM realpath` em `node_modules`) | **Passou (exit 0)**: **3 arquivos, 8/8 testes aprovados** em `10.06s` (`qualityController`, `resourceRegistry` + `disposeSubtree`, `presetsAndBounds` + `weldLatheSeamNormals`). |
| **Build de Produção** | `npm run build` | Fora do sandbox (`EPERM realpath` no `DRACOLoader`) | **Passou (exit 0)** em `54.1s`: Client `2.35 MB` (`617.25 kB` gzip), Server `163.03 kB`, Nitro `3.88 MB`. |
| **Testes E2E Playwright** | `npm run test:e2e` | Sandbox contra `127.0.0.1:3000` | **Passou (exit 0)** em `1.9m`: **6/6 testes aprovados** (Hub 0 console errors `[14.3s]`, Lighting 3 estúdios `[33.5s]`, Material presets + localStorage `[19.5s]`, Geometry vistas/modos/mm `[31.0s]`, WebGL fallback `[1.3s]`, Mobile 390×844 sem overflow `[14.5s]`). |

---

## 3. Telemetria Gráfica Real Observada (Headless SwiftShader)

- **Condição do Ambiente**: Playwright Chromium Headless `DPR 1.0`, driver **`ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)`** (rasterização por software em CPU; janelas passivas de ~2,6s por estado após estabilização, sem proxy WebGL invasivo).
- **Registros Reais**: [`evidencias/telemetria-real.json`](file:///d:/REA%20SITES/docs/missao-03/evidencias/telemetria-real.json) e capturas finais pós-bloom ([`01-hub-desktop.png`](file:///d:/REA%20SITES/docs/missao-03/evidencias/ciclo-2/01-hub-desktop.png), [`02-hub-mobile.png`](file:///d:/REA%20SITES/docs/missao-03/evidencias/ciclo-2/02-hub-mobile.png)).

| Rota / Estado | Viewport | Modo Qualidade | FPS | Frame Time (p95) | Draw Calls | Triângulos |
|---|---|---|---:|---:|---:|---:|
| Hub `/` (G-01) pós-bloom final | `1440×900` | `Alto` | `4.6` | `218.5 ms (250.0)` | `24` | `16.056` |
| Hub `/` (G-01) pós-bloom final | `390×844` | `Alto` | `4.6` | `215.7 ms (250.0)` | `24` | — |
| Hub `/` (G-01) Ciclo 2 | `1440×900` | `Econômico` | `4.6` | `217.9 ms (250.0)` | `24` | — |
| Hub `/` (G-01) Ciclo 2 (c/ composer anterior) | `1440×900` | `Ultra` | `4.3` | `231.1 ms (250.0)` | `38` | — |
| `/lab/lighting` (`industrial-dark`) | `1440×900` | `Auto (economic)` | `4.3` | `230.8 ms (250.0)` | `24` | `16.056` |
| `/lab/lighting` (`industrial-light`) | `1440×900` | `Auto (economic)` | `4.2` | `239.6 ms (250.0)` | `24` | `16.056` |
| `/lab/material` (`assembly clear-glass`) | `1440×900` | `Auto (economic)` | `4.0` | `247.2 ms (250.0)` | `11` | `13.088` |
| `/lab/geometry` (`iso PBR`) | `1440×900` | `Auto (economic)` | `4.5` | `222.2 ms (250.0)` | `24` | `16.056` |

> [!NOTE]
> Os valores acima de `4.0–5.6 FPS` refletem o rasterizador em CPU **SwiftShader** no Playwright headless. A validação real de `60 FPS` em GPU dedicada/integrada e a verificação em tela física devem ser realizadas pelo usuário em `http://127.0.0.1:3000`.
