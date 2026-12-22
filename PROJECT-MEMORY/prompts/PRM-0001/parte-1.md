<!-- Texto ORIGINAL do prompt da Missão 00.1, parte 1/5. Extraído do registro da sessão do Claude Code; entidades HTML convertidas (&#34; -> aspas). Não editar. -->

# MISSÃO 00.1 — IMPLEMENTAÇÃO DE MEMÓRIA PERMANENTE,
# GOVERNANÇA MULTIAGENTE, CONTINUIDADE DE CONTEXTO,
# PREVENÇÃO DE REGRESSÕES E APROVAÇÃO HUMANA

## 1. CONTEXTO

Você está trabalhando no projeto REA SITES — Premium 3D Studio.

Workspace principal:

D:\REA SITES

Este projeto será desenvolvido durante várias semanas ou
meses, envolvendo múltiplas conversas, agentes de inteligência
artificial, ferramentas especializadas e diferentes missões
de desenvolvimento.

Os agentes envolvidos são:

- Claude Code.
- Antigravity.
- ChatGPT.

O responsável humano, proprietário das decisões e
aprovador final é Samuel Tarif.

Existe um risco significativo de perda de contexto,
esquecimento de requisitos, repetição de erros anteriores,
alterações indevidas de planejamento e divergências entre
agentes.

Sua missão é implementar uma infraestrutura permanente,
local, versionável e reutilizável de gestão do conhecimento
do projeto.

Essa infraestrutura deverá permitir que um novo agente,
mesmo sem acesso ao histórico original das conversas,
consiga compreender o projeto, recuperar seu estado,
consultar decisões anteriores e continuar o trabalho
com segurança.

Não criar apenas documentos estáticos.

Implementar também ferramentas executáveis de validação,
atualização, consolidação e recuperação de contexto.

## 2. OBJETIVOS PRINCIPAIS

Implementar:

1. Memória central permanente.
2. Histórico de missões.
3. Registro de requisitos obrigatórios.
4. Roadmap técnico e comercial.
5. Banco de erros e soluções.
6. Prevenção de regressões.
7. Registro de decisões técnicas.
8. Controle de aprovações humanas.
9. Histórico de alterações dos planos.
10. Registro dos prompts utilizados.
11. Controle de consumo das IAs.
12. Coordenação entre agentes.
13. Recuperação de contexto em novas conversas.
14. Controle de integridade da documentação.
15. Procedimento de backup e recuperação.
16. Skill permanente de continuidade.
17. Interface visual HTML para acompanhamento.
18. CLI para atualização e consulta da memória.

A solução deverá ser utilizável por pessoas com conhecimento
limitado de programação.

## 3. RESTRIÇÕES E SEGURANÇA DO WORKSPACE

Orçamento adicional máximo:

R$ 0,00.

Não instalar programas pagos.

Não instalar novos MCPs nesta missão.

Não realizar compras, assinaturas ou chamadas a APIs pagas.

Não utilizar serviços externos como banco de dados da
memória.

Não depender de internet para funcionamento básico.

Priorizar Markdown, JSON, Python e Node.js já disponíveis.

Utilizar bibliotecas padrão sempre que suficientes.

Não modificar:

- Código da engine gráfica.
- Modelos 3D.
- Arquivos Blender.
- Arquivos FreeCAD.
- Arquivos GLB.
- Texturas e materiais.
- Implementação do asset-validator.
- Projetos legados.
- Instalações de programas.
- Arquivos de outros sistemas.

Não acessar arquivos .env, senhas, credenciais, cookies,
chaves privadas ou tokens.

Não enviar arquivos para serviços externos.

Não realizar upload automático para Google Drive.

Não executar comandos Git destrutivos.

Não modificar configurações globais do computador.

Não realizar commits automaticamente.

Não sobrescrever arquivos existentes sem preservar
seu conteúdo e suas instruções válidas.

## 4. REGRAS DE DESENVOLVIMENTO

Consultar previamente:

- AGENTS.md
- CLAUDE.md, se existente.
- workspace.config.json
- .agents/skills.json
- Documentações das missões anteriores.
- Regras específicas de cada diretório.

Respeitar permanentemente:

- Máximo de 200 linhas por arquivo de lógica.
- Máximo de 500 linhas nos demais arquivos.
- Exceção exclusivamente para documentos de auditoria.
- Modularização.
- Responsabilidade única.
- Tipagem adequada.
- Tratamento de erros.
- Caminhos configuráveis.
- Compatibilidade com Windows.
- Suporte a diretórios contendo espaços.
- UTF-8.
- Testes automatizados.
- Documentação em português brasileiro.
- Ausência de duplicações desnecessárias.

Fragmentar documentos de memória extensos em arquivos
menores, organizados por assunto e identificadores estáveis.

Não utilizar a documentação como pretexto para criar
arquivos de lógica acima dos limites estabelecidos.

## 5. MCPs E FERRAMENTAS

Verificar quais MCPs estão efetivamente disponíveis.

Utilizar quando aplicáveis:

- Context7.
- Fetch.
- Playwright.
- Blender MCP.
- REA.
- StitchMCP.
- shadcn/ui.
- Supabase MCP quando realmente necessário.

Nesta missão não existe necessidade de acessar bancos
de dados ou utilizar Supabase.

A ausência de MCPs não deverá impedir a execução.

Utilizar prioritariamente:

- Python.
- Node.js.
- PowerShell.
- Git em modo de inspeção.
- Leitura direta de arquivos.
- Ferramentas locais existentes.
- Análise de documentação.
- Scripts determinísticos.

Se outro agente estiver trabalhando simultaneamente,
preservar o isolamento das alterações.

## 6. DIRETÓRIOS AUTORIZADOS

Criar a infraestrutura principal em:

D:\REA SITES\PROJECT-MEMORY\

Criar a skill em:

D:\REA SITES\skills\project-continuity\

Criar as evidências da implementação em:

D:\REA SITES\docs\missao-00-1-project-memory\

É autorizada a integração coordenada com:

- D:\REA SITES\AGENTS.md
- D:\REA SITES\CLAUDE.md
- D:\REA SITES\.agents\skills.json

Somente modificar esses arquivos quando necessário,
preservando as instruções existentes.

Antes de editar arquivos compartilhados:

1. Registrar hash e conteúdo anterior.
2. Verificar alterações concorrentes.
3. Preservar instruções preexistentes.
4. Evitar sobrescrever trabalho de outro agente.
5. Verificar novamente o hash imediatamente antes
   da escrita.
6. Em caso de conflito, gerar uma proposta de integração
   separada e registrar a pendência.

Não alterar outras configurações sem necessidade.

## 7. FASE A — INVENTÁRIO E RECUPERAÇÃO HISTÓRICA

Inspecionar a documentação disponível em:

D:\REA SITES\docs\

E os demais diretórios relevantes:

- premium-web-lab/
- 3d-toolchain/
- biblioteca-3d/
- shared-engine/
- skills/
- referencias/
- templates/
- projetos/

Localizar:

- Relatórios anteriores.
- Auditorias.
- Documentações técnicas.
- Decisões de arquitetura.
- Registros de erros.
- Correções realizadas.
- Evidências de testes.
- Checkpoints Git.
- Ferramentas operacionais.
- Recursos experimentais.
- Requisitos ainda pendentes.

Consultar seletivamente os arquivos necessários.

Não percorrer indiscriminadamente:

- node_modules.
- Instalações completas do Blender e FreeCAD.
- Arquivos binários sem necessidade.
- Diretórios de cache.
- ERP legado.
- Credenciais.

Construir uma linha do tempo baseada em evidências.

Não inventar datas, testes, arquivos ou aprovações.

Diferenciar:

- Informação comprovada no código.
- Informação comprovada por teste.
- Informação declarada em relatório.
- Informação fornecida por Samuel neste prompt.
- Hipótese.
- Planejamento futuro.
- Informação conflitante.
- Informação desconhecida.

Quando houver divergências, preservar ambas as evidências
e indicar qual possui maior confiabilidade.

## 8. FASE B — ESTRUTURA DA MEMÓRIA CENTRAL

Criar uma estrutura equivalente a:

PROJECT-MEMORY/
    README.md
    00-LEIA-PRIMEIRO.md
    01-VISAO-E-OBJETIVOS.md
    02-REQUISITOS-OBRIGATORIOS.md
    03-REFERENCIAS-VISUAIS.md
    04-ARQUITETURA-ATUAL.md
    05-FERRAMENTAS-E-MCPS.md
    06-ROADMAP-COMPLETO.md
    07-ESTADO-ATUAL.md
    08-DECISOES-TECNICAS.md
    09-PADROES-DE-QUALIDADE.md
    10-RESPONSABILIDADES-IAS.md
    11-REGRAS-DE-DESENVOLVIMENTO.md
    12-CONTROLE-DE-CONSUMO.md
    13-PROXIMA-MISSAO.md
    14-PENDENCIAS-E-RISCOS.md
    15-PROTOCOLO-DE-APROVACAO.md

    erros-e-solucoes/
    prevencao-de-regressoes/
    requisitos/
    planos-futuros/
    aprovacoes/
    missoes/
    prompts/
    decisoes/
    auditorias/
    evidencias/
    checkpoints/
    historico/
    templates/
    schemas/
    data/
    scripts/
    tests/
    exports/
    dashboard/

    CONTEXTO-PARA-CHATGPT.md
    CONTEXTO-PARA-CLAUDE.md
    CONTEXTO-PARA-ANTIGRAVITY.md

Adaptar a arquitetura quando houver uma justificativa
técnica, sem eliminar nenhuma funcionalidade solicitada.

Evitar manter múltiplas fontes editáveis da mesma informação.

Utilizar registros estruturados como fonte de dados
quando apropriado e gerar documentos derivados
automaticamente.

Documentar claramente quais arquivos podem ser editados
e quais são gerados.

## 9. REGISTRO PERMANENTE DA VISÃO DO PROJETO

Registrar integralmente os seguintes objetivos.

O projeto REA SITES pretende construir uma infraestrutura
profissional e reutilizável para desenvolvimento de sites
comerciais tridimensionais premium.

O objetivo comercial de Samuel Tarif é desenvolver e vender
sites, sistemas e serviços tecnológicos utilizando IA,
reduzindo a dependência de programação e modelagem manual
avançada.

O usuário possui conhecimento limitado de programação
profissional e deseja operar a infraestrutura principalmente
por meio de prompts e aprovação visual.

A automação deverá abranger progressivamente:

- Recebimento de referências do cliente.
- Interpretação de catálogos.
- Interpretação de fotografias.
- Pesquisa de modelos profissionais.
- Aquisição autorizada de recursos gratuitos.
- Processamento de CAD.
- Modelagem complementar.
- Preparação de materiais.
- Iluminação.
- Produção de renders.
- Validação gráfica.
- Otimização.
- Montagem e desmontagem.
- Desenvolvimento de VFX.
- Desenvolvimento de interfaces.
- Desenvolvimento de sites.
- Testes.
- Preparação para publicação.
- Manutenção e evolução.

O usuário deseja utilizar essa infraestrutura em diversos
clientes e segmentos.

O projeto não deverá ficar limitado à instrumentação
industrial.

## 10. REFERÊNCIAS VISUAIS PRIORITÁRIAS

Registrar como referências estéticas aprovadas pelo usuário:

https://lumette.ai/kits/calibre

https://lumette.ai/kits/sola

Registrar também as demais referências anteriores
efetivamente encontradas na documentação, diferenciando
referências aprovadas, experimentais e rejeitadas.

Direção visual desejada:

- Apresentação publicitária de alto padrão.
- Objetos tridimensionais protagonistas.
- Realismo de materiais.
- Microdetalhamento.
- Composição cinematográfica.
- Tipografia editorial.
- Navegação fluida.
- Minimalismo.
- Interações sofisticadas.
- Narrativa visual controlada pelo scroll.
- Movimentação reversível.
- Transições contínuas.
- Experiências desktop e mobile.

Não afirmar que conhecemos integralmente as tecnologias
internas das referências sem evidências.

Não reproduzir código, marcas ou recursos proprietários
sem autorização.

Produzir experiências originais inspiradas no padrão
de qualidade desejado.

O usuário rejeitou anteriormente diversos sites genéricos,
interfaces de laboratório apresentadas como sites comerciais
e experiências que não reproduziam a qualidade pretendida.

Preservar essa decisão.

## 11. REQUISITOS GRÁFICOS OBRIGATÓRIOS

Registrar como requisitos permanentes:

### Renderização

- Geometria tridimensional real.
- Three.js e WebGL.
- Avaliação futura de WebGPU quando pertinente.
- Materiais PBR.
- Texturas profissionais.
- Iluminação cinematográfica.
- HDRI.
- Reflexos controlados.
- Sombras de contato.
- Microdetalhes.
- Transparência.
