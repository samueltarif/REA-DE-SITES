# 02 — Arquivos e Diretórios Realocados / Preservados

## 1. Movimentações Efetivamente Executadas (`Move-Item`)

Todas as movimentações abaixo foram executadas sem sobrescrita e com verificação de existência prévia:

| Origem (`D:\REA SITES\...`) | Destino (`D:\REA SITES\...`) | Status |
|---|---|---|
| `rea-main` | `ferramentas\rea-main` | **Movido** |
| `app` | `legado\erp-qualitec\app` | **Movido** |
| `server` | `legado\erp-qualitec\server` | **Movido** |
| `public` | `legado\erp-qualitec\public` | **Movido** |
| `.output` | `legado\erp-qualitec\.output` | **Movido** |
| `node_modules` | `legado\erp-qualitec\node_modules` | **Movido** |
| `nuxt.config.ts` | `legado\erp-qualitec\nuxt.config.ts` | **Movido** |
| `package.json` | `legado\erp-qualitec\package.json` | **Movido** |
| `tailwind.config.ts` | `legado\erp-qualitec\tailwind.config.ts` | **Movido** |
| `tsconfig.json` | `legado\erp-qualitec\tsconfig.json` | **Movido** |
| `.gitignore` | `legado\erp-qualitec\.gitignore` | **Movido** |
| `.env.example` | `legado\erp-qualitec\.env.example` | **Movido** |
| `.env` | `legado\erp-qualitec\.env` | **Movido** *(sem ler nem expor conteúdo)* |

---

## 2. Itens Preservados no Local Original (Por Segurança)

- **Blender 5.3.1** (`blender.exe`, `5.3/`, `blender.crt/`, `blender.shared/`, `license/`, DLLs e `.cmd`): mantidos na raiz por vínculo ao registro MSI (`HKLM`). Referência documentada em [`ferramentas/blender/README.md`](file:///d:/REA%20SITES/ferramentas/blender/README.md).
- **FreeCAD 26.3.0** (`FreeCAD 26.3/`): mantido na raiz por vínculo ao instalador NSIS (`Uninstall-FreeCAD.exe`). Referência documentada em [`ferramentas/freecad/README.md`](file:///d:/REA%20SITES/ferramentas/freecad/README.md).
- **REA MCP Operacional** (`D:\Ferramentas\rea\scripts\rea.mjs`): externo ao workspace e mantido em operação sem alterações.
- **Laboratório 3D** (`D:\REA SITES\premium-web-lab\`): intacto, com checkpoint Git local `a09a22045be517e05d4cc0d62b2bf9f964865816`.
- **Artefatos de runtime na raiz** (`.playwright-mcp/`, `testsprite_tests/`, `debug.log`): preservados para não interferir em processos MCP ou logs abertos.
