# 07 — Regras Permanentes e Skills no Sistema Antigravity

Documentação baseada na guia oficial interna [`agy-customizations`](file:///c:/Users/<usuario>/.gemini/antigravity/builtin/skills/agy-customizations/SKILL.md) e seus documentos complementares (`rules.md`, `skills.md`, `json_configs.md`).

---

## 1. Como o Antigravity Descobre e Carrega `AGENTS.md`

- O sistema percorre do diretório de trabalho atual (`CWD`) até a raiz do workspace/repositório e carrega automaticamente arquivos **`AGENTS.md`** e **`GEMINI.md`** encontrados nesse caminho.
- Regras definidas em `AGENTS.md` aplicam-se ao diretório onde o arquivo reside (`D:\REA SITES\`) e a **todos os seus subdiretórios** (incluindo `premium-web-lab/`, `projetos/`, `3d-toolchain/`).
- Limites oficiais observados: máximo de **24 KB (`24.000` bytes)** por arquivo de regra e orçamento agregado de **20.000 tokens** entre regras sempre ativas. O arquivo [`AGENTS.md`](file:///d:/REA%20SITES/AGENTS.md) criado tem menos de 3 KB, garantindo carregamento integral sem truncamento.
- Regras são deduplicadas automaticamente por caminho resolvido.

---

## 2. Como o Antigravity Descobre `skills/` (E Por Que `skills/` Sozinha Não Basta)

Conforme [`agy-customizations/SKILL.md`](file:///c:/Users/<usuario>/.gemini/antigravity/builtin/skills/agy-customizations/SKILL.md) e [`json_configs.md`](file:///c:/Users/<usuario>/.gemini/antigravity/builtin/skills/agy-customizations/docs/json_configs.md):

1. Por padrão, o Antigravity busca automaticamente apenas diretórios padrão (`.agents/skills/*/SKILL.md` no projeto e `~/.gemini/config/` globalmente). Uma pasta chamada **`skills/` na raiz** (`D:\REA SITES\skills\`) **não** é descoberta automaticamente sozinha.
2. Para suportar pastas fora de `.agents/skills/`, o mecanismo oficial exige um manifesto **`skills.json`** dentro de `.agents/`:
   - Arquivo criado: [`D:\REA SITES\.agents\skills.json`](file:///d:/REA%20SITES/.agents/skills.json)
   - Conteúdo:
     ```json
     {
       "entries": [
         {
           "path": "skills"
         }
       ]
     }
     ```
   - Cada entrada `entries[].path` é varrida em **1 nível de profundidade** procurando `<nome>/SKILL.md` com frontmatter YAML (`name`, `description`).
3. **Progressive Disclosure**: Quando futuras skills forem criadas em `skills/<nome>/SKILL.md`, apenas `name` e `description` entram inicialmente no contexto; o corpo completo só é lido sob demanda quando a skill é relevante para o pedido.

---

## 3. Como Iniciar Futuros Projetos com Prompts Curtos

Com `AGENTS.md` + `workspace.config.json` + `.agents/skills.json` ativos na raiz:
1. Um futuro prompt curto dentro de `D:\REA SITES` já herda automaticamente os caminhos oficiais (`workspace.config.json`), os limites de linhas (`200`/`500`), o isolamento de `legado/erp-qualitec/` e os 4 benchmarks visuais (`Sola`, `Calibre`, `Copper & Main`, `Nadir`).
2. Quando futuras skills forem adicionadas em `skills/<nome>/SKILL.md` (ex.: conversão CAD-to-Web ou criação de projeto cliente), o Antigravity as descobrirá via `.agents/skills.json` sem configuração manual por conversa.
