# 05 — Procedimento de Rollback

## 1. Rollback do `premium-web-lab` (Checkpoint Git)

Antes da reorganização, foi criado um commit limpo exclusivamente com os 49 arquivos autorais + configuração do projeto (excluindo `node_modules`, `.nuxt`, `.output`, `.env` e artefatos):

- **Commit Hash**: `a09a22045be517e05d4cc0d62b2bf9f964865816`
- **Mensagem**: `checkpoint: baseline verificada antes da reorganizacao do workspace`

Para restaurar exatamente esse estado no repositório (caso necessário):
```powershell
git -C "D:\REA SITES\premium-web-lab" status
git -C "D:\REA SITES\premium-web-lab" restore .
# ou reset completo ao checkpoint:
git -C "D:\REA SITES\premium-web-lab" reset --hard a09a22045be517e05d4cc0d62b2bf9f964865816
```

---

## 2. Rollback das Movimentações no Workspace (`D:\REA SITES\`)

Caso seja necessário reverter a realocação de `rea-main` e `legado/erp-qualitec` para a raiz de `D:\REA SITES`:

```powershell
# 1. Retornar rea-main
Move-Item "D:\REA SITES\ferramentas\rea-main" "D:\REA SITES\rea-main"

# 2. Retornar itens do ERP legado para a raiz
$items = @('app','server','public','.output','node_modules','nuxt.config.ts','package.json','tailwind.config.ts','tsconfig.json','.gitignore','.env.example','.env')
foreach ($item in $items) {
  Move-Item -LiteralPath "D:\REA SITES\legado\erp-qualitec\$item" -Destination "D:\REA SITES\$item"
}
```

## 3. Remoção Opcional de Artefatos Organizacionais Novos

Somente se desejar remover os arquivos novos de governança criados nesta missão:
- `D:\REA SITES\AGENTS.md`
- `D:\REA SITES\workspace.config.json`
- `D:\REA SITES\.agents\skills.json`
- Pastas vazias/READMEs (`3d-toolchain`, `shared-engine`, `biblioteca-3d`, `projetos`, `templates`, `referencias`, `skills`, `ferramentas\blender`, `ferramentas\freecad`, `legado`).

Blender 5.3.1 e FreeCAD 26.3.0 **não foram movidos**, portanto não requerem rollback de registro ou instalador.
