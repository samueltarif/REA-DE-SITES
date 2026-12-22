<!-- Texto ORIGINAL do prompt da Missão 00.1, parte 3/5. Extraído do registro da sessão do Claude Code; entidades HTML convertidas (&#34; -> aspas). Não editar. -->

Ao alterar câmera:

- Enquadramento.
- Vetores normalizados.
- Bounding boxes.
- Objetos desmontados.
- Responsividade.

Ao alterar controle de qualidade:

- Persistência.
- SSR.
- Modos manuais.
- Auto.
- DPR.
- MSAA.
- Telemetria.

Ao alterar VFX:

- Abertura mecânica.
- Estado de montagem.
- Direção de fluxo.
- Densidade.
- Representação de vazamentos.
- Coerência física e visual.

Implementar uma consulta equivalente a:

memory preflight --mission 03.1B.2

A saída deverá indicar:

- Erros históricos aplicáveis.
- Cuidados obrigatórios.
- Testes recomendados.
- Arquivos envolvidos.
- Riscos conhecidos.
- Decisões que precisam ser preservadas.

Durante esta missão, não alterar as suítes de testes
dos outros projetos.

Registrar testes de regressão existentes e criar um
backlog de testes preventivos ausentes.

## 18. FASE F — GESTÃO DE APROVAÇÕES HUMANAS

Implementar os seguintes estados:

- PLANEJADA
- AGUARDANDO_REVISAO_DO_PLANO
- AUTORIZADA
- EM_EXECUCAO
- AGUARDANDO_VALIDACAO
- AGUARDANDO_REVISAO_HUMANA
- EM_REVISAO
- APROVADA
- REPROVADA
- SUSPENSA
- CONCLUIDA_TECNICAMENTE

Distinguir separadamente:

- Autorização para iniciar.
- Aprovação do planejamento.
- Conclusão técnica.
- Aprovação visual.
- Aprovação comercial.
- Autorização para publicação.
- Autorização da missão seguinte.

Essas permissões não são equivalentes.

REGRA FUNDAMENTAL:

Nenhum agente poderá registrar aprovação humana fictícia.

Uma missão tecnicamente concluída deverá permanecer
aguardando revisão humana quando essa revisão for exigida.

A aprovação deverá possuir:

- Identificador.
- Missão.
- Versão do plano.
- Data.
- Responsável.
- Escopo aprovado.
- Evidência da autorização explícita.
- Ressalvas.
- Requisitos ainda pendentes.

Não considerar silêncio como aprovação.

Não considerar aprovação técnica feita por uma IA como
aprovação humana do Samuel.

Não considerar este prompt autorização para executar
as missões futuras do roadmap.

## 19. REVISÃO OBRIGATÓRIA DOS PLANOS FUTUROS

Esta é uma exigência expressa do usuário.

Sempre que uma missão planejada for alcançada no roadmap,
o agente deverá recuperar o planejamento original e
solicitar permissão para revisá-lo antes de implementá-lo.

Apresentar:

1. Objetivo original.
2. Requisitos obrigatórios.
3. Decisões anteriores.
4. Dependências concluídas.
5. Dependências pendentes.
6. Erros históricos relacionados.
7. Limitações identificadas.
8. Tecnologias originalmente previstas.
9. Possíveis alternativas atuais.
10. Riscos.
11. Custos adicionais, se existirem.
12. Critérios de aceitação.
13. Recomendação técnica.

Utilizar uma mensagem equivalente a:

"Samuel, chegamos à Missão [ID].

O planejamento original foi recuperado da memória
permanente.

Antes de iniciar a implementação, você autoriza a revisão
deste plano para verificarmos se devemos manter, ampliar
ou modificar a estratégia originalmente definida?"

Oferecer as opções:

1. Revisar o planejamento.
2. Manter o planejamento original.
3. Acrescentar requisitos.
4. Alterar a abordagem.
5. Suspender a missão.
6. Autorizar a execução do plano apresentado.

Ao revisar um plano:

- Preservar a versão anterior.
- Registrar mudanças propostas.
- Registrar justificativas.
- Identificar impactos.
- Solicitar aprovação das mudanças relevantes.
- Manter requisitos obrigatórios não removidos
  explicitamente pelo usuário.

Uma missão poderá ser autorizada diretamente por um
prompt explícito do Samuel que já determine o escopo
e a execução.

Não solicitar autorizações redundantes quando o usuário
já tiver dado autorização específica suficiente.

## 20. REVISÃO OBRIGATÓRIA NO ENCERRAMENTO

Ao finalizar tecnicamente cada missão:

- Atualizar o estado.
- Registrar as evidências.
- Registrar os testes.
- Registrar erros encontrados.
- Registrar soluções.
- Registrar limitações.
- Atualizar o resumo de continuidade.
- Preparar a revisão humana.

Apresentar mensagem equivalente a:

"Samuel, a Missão [ID] foi concluída tecnicamente.

Resultados alcançados:
- ...

Requisitos atendidos:
- ...

Requisitos pendentes:
- ...

Erros corrigidos:
- ...

Riscos de regressão:
- ...

Evidências disponíveis:
- ...

Você autoriza iniciar a revisão do plano alcançado?"

Permitir:

- Revisar.
- Aprovar.
- Reprovar.
- Solicitar melhorias.
- Adicionar novos requisitos.
- Revisar o roadmap.
- Suspender.

Não iniciar automaticamente a missão seguinte.

## 21. FASE G — REGISTRO DE DECISÕES TÉCNICAS

Implementar registros estruturados de decisões
arquiteturais, seguindo uma abordagem ADR simplificada.

Registrar:

- ID.
- Data.
- Problema.
- Contexto.
- Alternativas consideradas.
- Critérios de avaliação.
- Decisão.
- Justificativa.
- Consequências.
- Limitações.
- Responsável.
- Estado.
- Evidências.
- Decisão substituída, quando aplicável.

Incluir as decisões anteriores conhecidas:

- Prioridade para 3D real.
- Utilização de Three.js e Blender.
- Utilização de FreeCAD.
- Preferência por recursos profissionais gratuitos.
- Estratégia híbrida de modelagem.
- Preservação do laboratório técnico.
- Separação futura entre laboratório e site comercial.
- Utilização de CAD oficial quando autorizado.
- Validação independente de GLBs.
- Aprovação estética humana.
- Desenvolvimento modular.
- Orçamento adicional zero.
- Separação de responsabilidades entre agentes.

Não inventar uma decisão quando existir apenas uma
proposta ainda não aprovada.

## 22. FASE H — COORDENAÇÃO MULTIAGENTE

Registrar a divisão inicial de responsabilidades.

### Samuel Tarif

- Decisões comerciais.
- Priorização.
- Fornecimento de materiais.
- Aprovação de planejamento.
- Aprovação estética.
- Autorização de gastos.
- Autorização de publicação.

### ChatGPT

- Planejamento de missões.
- Elaboração de prompts.
- Revisão de resultados.
- Auditoria comparativa.
- Direção artística.
- Investigação de alternativas.
- Manutenção da visão geral do projeto.

### Claude Code

- Engenharia gráfica.
- Auditoria independente.
- Validadores.
- Automação.
- Análise de GLB.
- Otimização.
- Ferramentas de diagnóstico.
- Arquitetura.
- Memória permanente.
- Revisão técnica do trabalho do Antigravity.

### Antigravity

- Blender MCP.
- FreeCAD.
- Produção e processamento de modelos.
- Materiais.
- Iluminação.
- Acabamento artístico.
- Renders.
- Desenvolvimento visual.
- Implementação de animações.
- Interfaces comerciais.
- Revisão técnica quando Claude for o implementador.

Essa divisão poderá evoluir por decisão humana.

Implementar um registro de trabalho ativo contendo:

- Agente.
- Missão.
- Data de início.
- Arquivos autorizados.
- Responsabilidades.
- Dependências.
- Estado.
- Última atualização.

Implementar proteção contra escritas concorrentes
na memória, utilizando mecanismo local apropriado.

Preferir gravações atômicas, controle de versão dos
registros e detecção de conflitos.

Não implementar bloqueios permanentes que impeçam
recuperação após interrupção de uma sessão.

## 23. FASE I — CONTROLE DE CONSUMO DAS IAs

Criar registro manual ou importável de consumo.

Registrar:

- Plataforma.
- Plano.
- Modelo, quando conhecido.
- Missão.
- Data e horário.
- Consumo antes.
- Consumo depois.
- Diferença.
- Duração.
- Limites.
- Data de renovação.
- Custo financeiro confirmado.
- Créditos promocionais.
- Observações.

Dados históricos fornecidos pelo usuário em capturas
de tela de 16/12/2026, horário de São Paulo:

Registro inicial:
Sessão Claude Pro: 3%.
Semanal: 0%.
Créditos promocionais Duet: US$ 1,85.

Após auditoria 03.1B.0:
Sessão Claude Pro: 28%.
Semanal: 4%.
Créditos promocionais Duet: US$ 2,43.

Após implementação 03.1B.1:
Sessão Claude Pro: 72%.
Semanal: 10%.
Créditos promocionais Duet: US$ 2,43.

Limites promocionais observados:

- US$ 75 por janela de 24 horas.
- US$ 500 por janela semanal.

Registrar esses dados como observações históricas.

Não presumir que os limites permanecerão iguais
indefinidamente.

Não atribuir automaticamente toda diferença de consumo
a uma missão quando houver outras atividades simultâneas.

Não realizar subtrações indevidas entre janelas renovadas.

Não confundir porcentagem de franquia com valor financeiro.

Não acessar contas, credenciais ou APIs de cobrança.

## 24. FASE J — REGISTRO DE PROMPTS

Criar uma biblioteca de prompts utilizados.

Cada prompt deverá possuir:

- ID.
- Missão.
- Versão.
- Data.
- Agente destinatário.
- Objetivo.
- Texto original quando disponível.
- Resultado.
- Status.
- Alterações posteriores.
- Relação com documentos de evidência.

Não reconstruir textos antigos como se fossem transcrições
originais quando não estiverem disponíveis.

Quando o prompt original for desconhecido, registrar um
resumo identificado como reconstrução documental.

Preservar este prompt como referência da Missão 00.1,
quando tecnicamente possível.

Não armazenar credenciais ou informações pessoais
desnecessárias.

## 25. FASE K — MEMÓRIA EM TRÊS NÍVEIS

Implementar recuperação progressiva de contexto.

### NÍVEL 1 — ESSENCIAL

Informações consultadas no início de cada sessão:

- Identidade do projeto.
- Objetivo.
- Regras permanentes.
- Estado atual.
- Missão ativa.
- Próxima missão.
- Bloqueios críticos.
- Aprovações pendentes.

Meta de aproximadamente 800 a 1.500 palavras.

### NÍVEL 2 — ESPECIALIZADO

Consultar conforme a tarefa:

- Materiais.
- Geometria.
- Blender.
- FreeCAD.
- Engine.
- VFX.
- Animações.
- Design.
- Licenciamento.
- Performance.
- Automação.
- Histórico de erros relacionados.

### NÍVEL 3 — HISTÓRICO
