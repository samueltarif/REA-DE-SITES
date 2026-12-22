# AGENTS.md — Central de Desenvolvimento 3D Web (`D:\REA SITES`)

Este arquivo define as regras permanentes do Antigravity para este workspace e seus subdiretórios.

## 1. Localização de Ferramentas (Não Depender do `PATH`)

Antes de invocar Blender, FreeCAD, REA ou Node/Python em scripts ou automações, leia os caminhos oficiais em [`workspace.config.json`](./workspace.config.json):
- **Blender 5.3.1**: `D:\REA SITES\blender.exe` (Python interno: `D:\REA SITES\5.3\python\bin\python.exe`). Instalação MSI mantida na raiz; nunca mover ou apagar pastas `5.3/`, `blender.crt/`, `blender.shared/` ou DLLs adjacentes.
- **FreeCAD 26.3.0**: `D:\REA SITES\FreeCAD 26.3\bin\freecadcmd.exe` e `freecad.exe` (Python interno: `bin\python.exe`). Instalação NSIS mantida na raiz.
- **REA MCP ativo**: `D:\Ferramentas\rea\scripts\rea.mjs` (não alterar). Cópia de referência do repositório em `ferramentas/rea-main/`.
- **Laboratório gráfico principal**: `premium-web-lab/`.

## 2. Regras Obrigatórias de Código e Arquitetura

- **Limite de linhas**: arquivos de lógica (`.ts`, `.js`, `.mjs`, `.glsl`) e o bloco `<script>` de componentes `.vue` devem possuir no máximo **200 linhas**. Demais arquivos autorais devem possuir no máximo **500 linhas**. Apenas arquivos de auditoria/documentação estão dispensados.
- **Exclusões**: excluir `node_modules/`, binários, lockfiles, `.nuxt/`, `.output/` e artefatos gerados das verificações de código autoral.
- **Arquitetura 3D**: utilizar Three.js puro desacoplado da reatividade Vue (`shallowRef`), responsabilidade única por módulo e descarte explícito de recursos GPU.
- **Controlador de qualidade**: `Auto` é o único modo autorizado a ajustar qualidade dinamicamente; `Econômico`, `Alto` e `Ultra` são fixos e persistidos em `localStorage`.

## 3. Referências Permanentes e Critério Estético

Referências obrigatórias de qualidade:
- **Sola** (`https://sola.lumette.ai/`): qualidade visual e interatividade comercial.
- **Calibre** (`https://calibre.lumette.ai/`): precisão mecânica e detalhamento.
- **Copper & Main** (`https://copper.lumette.ai/`): materiais industriais e arquitetura gráfica.
- **Nadir** (`https://aevion.lumette.ai/`): direção cinematográfica.

**Regra de aprovação**: qualidade estética **não** pode ser considerada aprovada apenas porque testes unitários/E2E passaram ou porque o renderizador atingiu 60 FPS. Inspeção visual real das capturas e aprovação humana são obrigatórias.

## 4. Isolamento, Segurança e Customizações

- **Legado isolado**: `legado/erp-qualitec/` contém arquivos descontinuados do ERP antigo. **Nunca** executar seu servidor, conectar ao banco MySQL ou reutilizar credenciais/autenticação antigas.
- **Sigilo**: nunca expor variáveis de `.env`, tokens ou chaves de API em código, logs, commits ou relatórios.
- **Outros projetos**: não modificar arquivos de projetos externos fora de `D:\REA SITES\`.
- **Skills Antigravity**: `skills/` na raiz está declarada em `.agents/skills.json` para descoberta futura (atualmente vazia/reservada; nenhuma skill operacional configurada ainda).
- **Documentação de referência**: consulte `docs/auditoria-3d/`, `docs/missao-03/` e `docs/organizacao-workspace/`.

## 5. Memória Permanente e Continuidade (Missão 00.1)

Antes de qualquer trabalho neste workspace:
- Ler `PROJECT-MEMORY/00-LEIA-PRIMEIRO.md` e `PROJECT-MEMORY/CONTEXTO-RAPIDO.md`; estado em `PROJECT-MEMORY/07-ESTADO-ATUAL.md` e próxima missão em `PROJECT-MEMORY/13-PROXIMA-MISSAO.md`.
- Seguir a skill `skills/project-continuity/SKILL.md` (início de sessão, preflight, erros, encerramento).
- Rodar `& "D:\REA SITES\PROJECT-MEMORY\memoria.cmd" status`, `validate` e `preflight --mission <ID>`; histórico de erros em `PROJECT-MEMORY/erros-e-solucoes/INDICE.md`.
- Protocolo de aprovação: `PROJECT-MEMORY/15-PROTOCOLO-DE-APROVACAO.md`. Nenhum agente registra aprovação humana sem manifestação explícita de Samuel Tarif; missões futuras não estão autorizadas; ao concluir, pedir revisão humana e não iniciar a missão seguinte.
- Alterar a memória somente pela CLI e regenerar derivados com `memoria build`. Não editar arquivos marcados `GERADO AUTOMATICAMENTE`.
- Observação: a seção 4 descreve `skills/` como vazia; desde a Missão 03.1A existem `skills/3d-asset-research/` e, desde a 00.1, `skills/project-continuity/`.
