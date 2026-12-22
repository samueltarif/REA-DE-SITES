# 03 — Estrutura Final de `D:\REA SITES`

## 1. Árvore Organizacional Resultante

```text
D:\REA SITES\
├── .agents/
│   └── skills.json                  # Registra explicitamente a pasta skills/ no Antigravity
├── 3d-toolchain/                    # Reservado para futuros scripts FreeCAD/Blender (vazio + README)
├── biblioteca-3d/                   # Reservado para catálogo futuro (vazio + README)
│   ├── animacoes/
│   ├── iluminacao/
│   ├── materiais/
│   ├── modelos/
│   ├── shaders/
│   └── texturas/
├── docs/
│   ├── auditoria-3d/                # Missões 01 e 02
│   ├── missao-03/                   # Missão 03 + evidências Ciclo 1 e Ciclo 2
│   └── organizacao-workspace/       # Esta entrega organizacional
├── ferramentas/
│   ├── blender/                     # README apontando para D:\REA SITES\blender.exe (MSI preservado)
│   ├── freecad/                     # README apontando para D:\REA SITES\FreeCAD 26.3\ (NSIS preservado)
│   └── rea-main/                    # Cópia de referência movida da raiz
├── legado/
│   ├── README.md
│   └── erp-qualitec/                # 12 itens do ERP legado isolados com segurança
├── premium-web-lab/                 # Projeto Nuxt 4 + Three.js preservado + checkpoint Git a09a220
├── projetos/                        # Reservado para projetos independentes de clientes (vazio + README)
├── referencias/                     # Reservado para CAD/fotos autorizadas (vazio + README)
├── shared-engine/                   # Reservado para futuro núcleo Three.js compartilhado (vazio + README)
├── skills/                          # Reservado para skills locais registradas em .agents/skills.json
├── templates/                       # Reservado para starters futuros (vazio + README)
├── [Instalação Blender 5.3.1]       # blender.exe, 5.3/, blender.crt/, blender.shared/, DLLs na raiz (MSI)
├── [Instalação FreeCAD 26.3.0]      # FreeCAD 26.3\ na raiz (NSIS)
├── AGENTS.md                        # Regras permanentes do workspace (carregado pelo Antigravity)
└── workspace.config.json            # Manifesto central de caminhos verificados
```

## 2. Manifesto Central e Regras

- [`workspace.config.json`](file:///d:/REA%20SITES/workspace.config.json): centraliza os caminhos absolutos de Blender, FreeCAD, REA, Node, NPM, Python e diretórios internos, sem qualquer segredo ou variável de `.env`.
- [`AGENTS.md`](file:///d:/REA%20SITES/AGENTS.md): formaliza regras de código (`<= 200` linhas lógica / `<script>` Vue, `<= 500` demais arquivos), referências permanentes (`Sola`, `Calibre`, `Copper & Main`, `Nadir`), critério de aprovação humana obrigatória e isolamento do legado.
