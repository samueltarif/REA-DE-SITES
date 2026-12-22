# 01 — Inventário Original (`D:\REA SITES\` Pré-Reorganização)

Inventário completo levantado antes de qualquer movimentação em `2026-12-15`.

## 1. Classificação por Origem e Responsabilidade

| Item na Raiz Original | Tipo | Origem / Responsabilidade Comprovada | Ação Adotada |
|---|---|---|---|
| `blender.exe`, `blender-launcher.exe`, `blender.pdb`, `5.3/`, `blender.crt/`, `blender.shared/`, `license/`, `*.dll`, `*.cmd`, `*.lib`, `copyright.txt`, `oculus.json`, `readme.html` | Instalação MSI | **Blender 5.3.1** (`HKLM\...\Uninstall`, `InstallLocation = D:\REA SITES\`, `MsiExec /X{E817FF75-88B1-49B4-B960-9FB0627FDCC2}`). | **Preservado na raiz** para não quebrar registro MSI / DLLs. |
| `FreeCAD 26.3/` | Instalação NSIS | **FreeCAD 26.3.0** (`HKCU\...\Uninstall`, `Uninstall-FreeCAD.exe`, `install.log`). | **Preservado na raiz** para não quebrar desinstalador NSIS. |
| `rea-main/` | Repositório de referência | Cópia local do repositório REA (não é o servidor operacional, que roda em `D:\Ferramentas\rea\scripts\rea.mjs`). | **Movido** -> `ferramentas/rea-main/`. |
| `app/`, `server/`, `public/`, `.output/`, `node_modules/`, `nuxt.config.ts`, `package.json`, `tailwind.config.ts`, `tsconfig.json`, `.gitignore`, `.env.example`, `.env` | Projeto Nuxt legado | ERP legado Qualitec com artefatos antigos e arquivos ausentes na camada `app/`. Nenhum processo ativo os utilizava. | **Movido** -> `legado/erp-qualitec/`. |
| `premium-web-lab/` | Laboratório 3D ativo | Aplicação Nuxt 4 + Three.js WebGL2 (Missão 03 + Controlador de Qualidade). Servidor ativo exclusivo na porta `3000` (`PID 29172`). | **Preservado intacto** + checkpoint Git `a09a220`. |
| `docs/` | Documentação | Relatórios e evidências visuais das Missões 01, 02 e 03. | **Preservado na raiz** (+ subpasta `organizacao-workspace/`). |
| `.playwright-mcp/` | Logs/snapshots runtime | Artefatos gerados pelo servidor `@playwright/mcp` em execução (`PID 36156`/`24624`). | **Preservado na raiz**. |
| `testsprite_tests/` | Diretório de tool MCP | Criado por tentativas anteriores do TestSprite MCP. | **Preservado na raiz**. |
| `debug.log` | Log Chromium/ANGLE | Log de inicialização gráfica (`6.712 bytes`). | **Preservado na raiz**. |
