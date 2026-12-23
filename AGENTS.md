# AGENTS.md — Central de Desenvolvimento 3D Web (Fonte Única de Regras)

Este arquivo é a **fonte principal e única** das regras permanentes para Antigravity, Claude Code, Gemini e demais agentes que atuam neste workspace e seus subdiretórios. Os arquivos `CLAUDE.md`, `GEMINI.md`, `.agents/rules/` e `.claude/rules/` apenas referenciam este documento, evitando duplicações e contradições.

## 1. Localização de Ferramentas (Não Depender do `PATH`)

Leia os caminhos oficiais em [`workspace.config.json`](./workspace.config.json) (com suporte a variáveis de ambiente `REA_BLENDER`, `REA_BLENDER_PYTHON`, `REA_FREECADCMD`, `REA_FREECAD`, `REA_PYTHON_3D`, `REA_NODE`, `REA_NPM`):
- **Blender 5.3.1**: resolvido por `REA_BLENDER` ou `workspace.config.json` (neste computador: `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`; Python interno `5.3\python\bin\python.exe`). Nunca mover ou apagar pastas `5.3/`, `blender.crt/`, `blender.shared/` ou DLLs adjacentes.
- **FreeCAD 26.3.0**: resolvido por `REA_FREECADCMD` / `REA_FREECAD` ou `workspace.config.json` (neste computador: `D:\REA SITE\FreeCAD 26.3\bin\freecadcmd.exe` e `freecad.exe`).
- **Python 3D (automação)**: ambiente virtual isolado `.venv-3d/` (`REA_PYTHON_3D`), separado do Python do sistema, Blender, FreeCAD e CloudCompare.
- **CloudCompare 2.14.0**: `C:\Program Files\CloudCompare\CloudCompare.exe` (CLI `-SILENT` e Python embutido via `PythonRuntime.dll`).
- **Node.js**: gerenciar via `fnm` com `.node-version` (`24` LTS) para compatibilidade com Nuxt/Vitest/Next.
- **REA MCP ativo**: conforme `mcp_config.json` / `.claude.json` (não alterar o repositório do REA).
- **Laboratórios principais**: `premium-react-engine/` (Next.js + React + R3F — referência comercial principal, ADR-0019), `premium-web-lab/` (Nuxt 4 + Three.js puro, preservado) e `experimentos-3d/laboratorio-catalogo/` (catálogo industrial 3D).

## 2. Novos Limites Oficiais de Desenvolvimento

Estes limites **substituem integralmente** a regra anterior de 200 linhas por arquivo de lógica (`ADR-0012`, preservada no histórico da memória como `SUBSTITUIDA`). Validador central: `ferramentas/verificar-limites-linhas/verificar.mjs`.

| Categoria (pela responsabilidade principal) | Limite máximo |
|---|---|
| Arquivos de lógica geral | **300 linhas** |
| Componentes visuais e interfaces | **900 linhas** |
| Scripts Python de modelagem 3D | **800 linhas** |
| Scripts de modelagem Blender | **800 linhas** |
| Scripts de modelagem FreeCAD | **800 linhas** |
| Scripts de automação e validação 3D (inclusive Python de automação) | **500 linhas** |
| Shaders GLSL, WGSL e equivalentes | **500 linhas** |
| Demais arquivos de código sem classificação específica | **500 linhas** |
| Arquivos CAD/3D (`STEP`, `STP`, `FCStd`, `GLB`, `GLTF`, `OBJ`, `FBX`, `BLEND`) | **Sem limite** |
| Texturas, materiais binários e recursos gráficos | **Sem limite** |
| Arquivos de auditoria, relatórios técnicos e evidências | **Sem limite** |

**Regras de classificação e organização:**
- Classificar pela **responsabilidade principal** do arquivo, independentemente da extensão.
- Scripts de automação escritos em Python permanecem em **500 linhas**; **800 linhas** aplicam-se apenas aos scripts dedicados à modelagem 3D (Blender/FreeCAD/geometria).
- Arquivos com lógica e interface misturadas seguem a responsabilidade predominante, mantendo separação adequada quando necessária.
- Os limites são **máximos, nunca metas de tamanho**.
- Evitar fragmentação artificial, arquivos gigantes com responsabilidades desconexas e compactação artificial de código.
- Priorizar legibilidade, manutenção, reutilização e desempenho.
- Nunca reduzir qualidade geométrica ou visual por causa dos limites.
- Não refatorar arquivos existentes apenas para aproveitar os novos limites.
- **Exclusões**: `node_modules/`, binários, lockfiles, `.nuxt/`, `.next/`, `.output/`, `dist/`, `coverage/`, `.venv*/`, `backups/`, `backups-codigo/` e artefatos gerados.
- **Arquitetura 3D**: Three.js puro desacoplado da reatividade Vue (`shallowRef`), responsabilidade única por módulo e descarte explícito de recursos GPU.
- **Controlador de qualidade**: `Auto` é o único modo autorizado a ajustar qualidade dinamicamente; `Econômico`, `Alto` e `Ultra` são fixos e persistidos em `localStorage`.

## 3. Diretriz Permanente de Máxima Autonomia

Samuel Tarif deseja realizar o mínimo possível de tarefas manuais. Dentro do escopo autorizado, todo agente deve executar autonomamente:
- Pesquisar documentação técnica; localizar arquivos e recursos existentes; baixar programas e dependências; instalar ferramentas necessárias; configurar ambientes virtuais e variáveis de ambiente; configurar e testar MCPs; localizar, baixar e restaurar backups; diagnosticar e corrigir erros; executar testes automatizados; gerar comparativos e evidências; inicializar servidores locais; entregar links funcionais de visualização; atualizar a memória do projeto; verificar a integridade dos resultados.
- Não transferir ao usuário tarefas que o próprio agente consiga executar, nem pedir confirmações rotineiras para ações já autorizadas.
- **Protocolo diante de bloqueios:** (1) diagnosticar a causa; (2) consultar a documentação necessária; (3) tentar alternativas compatíveis; (4) continuar as demais etapas independentes; (5) registrar a pendência somente se não houver solução disponível.
- Solicitar intervenção humana apenas para autenticação real, autorização administrativa indispensável, decisão de produto/negócio ou ação destrutiva não autorizada.
- Nunca registrar aprovação estética ou técnica em nome de Samuel Tarif.

## 4. Diretriz Permanente de Economia de Tokens

Padrão obrigatório de trabalho:
- Reutilizar scripts e ferramentas existentes; priorizar processamento local determinístico; executar verificações por scripts reutilizáveis; utilizar relatórios compactos em JSON quando aplicável; filtrar logs antes de enviá-los ao contexto da IA; ler apenas trechos relevantes dos arquivos; evitar releituras e pesquisas repetidas; reutilizar resultados válidos de etapas anteriores; usar cache com verificação de alterações; agrupar operações independentes; evitar relatórios excessivamente extensos; realizar comparações automáticas antes da inspeção visual; gerar ampliações das regiões divergentes quando necessário; preservar evidências completas em disco e apresentar apenas resumos relevantes.
- Nunca economizar tokens reduzindo qualidade dos modelos, omitindo testes ou ignorando erros.
- Nunca declarar percentuais de economia sem medições reais.

## 5. Referências Permanentes e Critério Estético

Referências obrigatórias de qualidade:
- **Sola** (`https://sola.lumette.ai/`): qualidade visual e interatividade comercial.
- **Calibre** (`https://calibre.lumette.ai/`): precisão mecânica e detalhamento.
- **Copper & Main** (`https://copper.lumette.ai/`): materiais industriais e arquitetura gráfica.
- **Nadir** (`https://aevion.lumette.ai/`): direção cinematográfica.

**Regra de aprovação**: qualidade estética **não** é aprovada apenas porque testes passaram ou porque atingiu 60 FPS. Inspeção visual real das capturas e aprovação humana são obrigatórias.

## 6. Segurança, Isolamento e Sigilo

- **Legado isolado**: `legado/erp-qualitec/` está descontinuado. Nunca executar seu servidor, conectar ao banco MySQL ou reutilizar credenciais antigas.
- **Sigilo**: nunca expor `.env`, tokens, chaves de API ou credenciais em código, logs, commits ou relatórios.
- **Outros projetos**: não modificar arquivos fora da pasta raiz do projeto.
- **Git**: sem commits, push ou deploy sem autorização explícita de Samuel Tarif. Manter arquivos privados/restritos fora do Git.
- **Skills**: `skills/3d-asset-research/` e `skills/project-continuity/` (declaradas em `.agents/skills.json`).

## 7. Memória Permanente e Continuidade

Antes de qualquer trabalho neste workspace:
- Ler `PROJECT-MEMORY/00-LEIA-PRIMEIRO.md`, `PROJECT-MEMORY/CONTEXTO-RAPIDO.md` e `PROJECT-MEMORY/CHECKPOINT-ATUAL.md`; seguir `skills/project-continuity/SKILL.md`.
- Rodar `& ".\PROJECT-MEMORY\memoria.cmd" status`, `validate`, `checkpoint resume` e `preflight --mission <ID>`.
- Histórico de erros: `PROJECT-MEMORY/erros-e-solucoes/INDICE.md`. Protocolo de aprovação: `PROJECT-MEMORY/15-PROTOCOLO-DE-APROVACAO.md`.
- Retomar missão interrompida: `memoria checkpoint resume [--mission <ID>]`. Salvar checkpoints a cada etapa: `memoria checkpoint save --mission <ID> --step "..." --resume "..."`.
- Alterar memória somente pela CLI e regenerar derivados com `memoria build`. Nunca editar arquivos marcados `GERADO AUTOMATICAMENTE`.
- Direção tecnológica (ADR-0019): `premium-react-engine/` (Next.js + React + R3F) é a referência comercial principal; `premium-web-lab/` (Nuxt) segue preservado. Prioridade (ADR-0020): sites demonstrativos locais (`127.0.0.1`); vulnerabilidades ficam abertas (`ERR-0039`) até a fase de segurança (F8).

## 8. Requisitos Universais de Todo Site (Samuel Tarif · ADR-0025)

- **Idioma:** todo site integralmente em português brasileiro (`pt-BR`), com `<html lang="pt-BR">`: textos, menus, botões, formulários, validações, erros, animações, interfaces 3D, carregamento, SEO, metadados, acessibilidade, `alt`, datas/moedas/números brasileiros e rótulos das marcas autorais (`REQ-IDI`). Exceções só para nomes próprios, marcas e termos técnicos necessários.
- **Assinatura:** todo site, inclusive demonstrativo, exibe no rodapé `"Design e desenvolvimento por S. Tarif"`, visível em computador e celular, legível, acessível, discreta e preparada para link futuro ao portfólio (`REQ-ASS`).
- Antes de pedir aprovação de um site: rodar `ferramentas/verificar-requisitos-site/` (estático e em execução) e anexar a saída. `memoria validate` acusa FAIL se estes requisitos sumirem.
- Roadmap aprovado (ADR-0024): F0 → F1 → F3 → F4 → F2 → F5 → F6 → F7 → F8 → F9; aprovação do planejamento não autoriza iniciar fases. Portfólio aprovado (ADR-0023).
