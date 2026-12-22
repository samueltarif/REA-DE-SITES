# Modelo — Registro de erro pela CLI

```powershell
& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" search --query "<sintoma>"          # 1. procure antes
& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" error occurrence ERR-0001 --note "..." # 2a. mesmo erro/causa
& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" error occurrence ERR-0001 --note "..." --different-cause  # 2b. vinculado
& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" error add --title "..." --category materiais --severity P1 --symptoms "..." --evidence "docs\..." --tags pbr gltf --mission M-XX --agent "Claude Code"
& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" error propose ERR-00XX --fix "..."     # só proposta: estado não muda
& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" error solve ERR-00XX --fix "..." --evidence "docs\..." --test TST-0001
& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" error link-test ERR-00XX TST-0001
& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" build
```

Gravidade: P0 integridade · P1 visual significativo · P2 desempenho/escala · P3 refinamento.
Classe: DEFEITO · HIPOTESE · RISCO · LIMITACAO_EXTERNA · REQUISITO_PENDENTE · DECISAO_DE_DESIGN · NAO_IMPLEMENTADO.
