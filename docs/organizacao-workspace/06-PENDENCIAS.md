# 06 — Pendências e Itens Preservados para Próximas Etapas

1. **Instalações na Raiz por Vinculação de Instalador**:
   - `Blender 5.3.1` (`D:\REA SITES\blender.exe`) e `FreeCAD 26.3.0` (`D:\REA SITES\FreeCAD 26.3\`) permanecem na raiz por integridade dos instaladores MSI/NSIS. Caso o usuário deseje consolidar tudo fisicamente em `ferramentas/`, isso exigirá desinstalar e reinstalar explicitamente nesses diretórios (fora do escopo atual).
2. **Diretórios Reservados Ainda Sem Implementação Operacional**:
   - `3d-toolchain/`, `shared-engine/`, `biblioteca-3d/*`, `skills/`, `templates/`, `projetos/` e `referencias/` contêm apenas a estrutura e seus respectivos `README.md` explicativos — não há scripts Python CAD-to-Web, catálogo PBR compartilhado nem skills operacionais implementados nesta etapa.
3. **Configurações Adicionais Não Iniciadas por Restrição de Escopo**:
   - **Blender MCP**: não configurado nesta missão.
   - **Automação CAD-to-Web**: não implementada nesta missão.
   - **Novos modelos/laboratórios e `.STEP` comercial**: aguardam fornecimento de arquivo CAD licenciado e aprovação estética humana do laboratório atual.
4. **Arquivos Auxiliares Mantidos na Raiz**:
   - `.playwright-mcp/`, `testsprite_tests/` e `debug.log` permanecem na raiz porque pertencem a execuções de ferramentas MCP/Chromium locais.
5. **Aviso Opcional no `nuxt typecheck` e Limitações de Ferramentas**:
   - `@vue/language-core` emite aviso não bloqueante sobre `vue-router/volar/sfc-route-blocks` (`exit 0`).
   - `TestSprite` MCP segue indisponível (`Invalid TestSprite API Key`).
   - `vitest run`, `nuxt build` e `freecadcmd.exe` continuam requerendo execução fora de sandboxes Windows que restringem `realpathSync.native`/`GetFinalPathNameByHandle`.
