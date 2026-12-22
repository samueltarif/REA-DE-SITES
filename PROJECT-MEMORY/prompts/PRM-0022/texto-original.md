# PRM-0022 — Texto original (Samuel Tarif, 2026-12-18T11:25:28-03:00)

Recebido pelo Claude Code via thread do projeto (mensagem de Samuel Tarif, autor direto).

MISSÃO M-F3.5 — LÍQUIDOS, PARTÍCULAS E VFX

Aprovo com ressalvas a F3.4 e a F3.4A após assistir à demonstração corrigida.

Autorizo o commit local de checkpoint do estado atual do premium-react-engine, sem push ou deploy, verificando previamente os arquivos e excluindo segredos e caches.

Autorizo o início e execução da F3.5 pelo Claude.

1. CONTINUIDADE E ECONOMIA DE TOKENS — Utilize a PROJECT-MEMORY e o protocolo de continuidade. Consulte o checkpoint atual, requisitos e decisões relacionados à missão. Faça leitura incremental, evitando reler documentos já conhecidos e inalterados. Registre as aprovações, checkpoint Git e nova missão. Preserve pendências anteriores. Crie checkpoints por etapa para retomada em caso de interrupção.

2. IMPLEMENTAÇÃO — Evolua a experiência existente em /lab/vitaminas. Preserve ProductStage, StageCamera, ProductPose, ProgressDriver e as correções da F3.4A. Implemente efeitos tridimensionais em tempo real: ondulações dinâmicas na superfície da água; água reagindo ao movimento do produto; animação dos respingos existentes; gotas suspensas com movimento orgânico; partículas sutis com profundidade e paralaxe; reflexos e refração visualmente convincentes; efeitos sincronizados à abertura, dispersão e recomposição do produto; transições suaves, reversíveis e determinísticas. Utilize geometria procedural, shaders e instancing quando apropriado. Reaproveite os recursos existentes. Evite simulações físicas pesadas e reconstruções desnecessárias no Blender. Prepare os efeitos para controle pelo progresso normalizado 0–1 do ProgressDriver e futura integração com GSAP ScrollTrigger. Preserve a estética clean, minimalista e premium. Tenha liberdade criativa. Não utilizar vídeos ou sequências de imagens como substitutos da experiência 3D.

3. DESEMPENHO — Criar níveis de qualidade adaptáveis. Priorizar fluidez e estabilidade, incluindo mobile. Evitar novas compilações durante a animação, alocações por quadro e vazamentos de memória. Preservar enquadramento, reversibilidade, estabilidade do piso e independência dos componentes.

4. REGRAS PERMANENTES — Português brasileiro integral. Marca exclusiva S. Tarif. Assinatura: Design e desenvolvimento por S. Tarif. Produto integrado ao ambiente sem molduras. Preservar arquitetura tecnológica Fizzi. Máximo de 200 linhas por arquivo de lógica. Máximo de 500 linhas nos demais arquivos de código. Exceção exclusiva para auditorias. Orçamento adicional R$ 0,00. Utilizar MCPs disponíveis quando aplicáveis: Context7, Fetch, Playwright, Blender, Figma, Shadcn UI e Supabase.

5. TESTES E ENTREGA — Executar build, typecheck, testes unitários e npm run test:regressao. Testar os novos efeitos, desempenho, estabilidade e reversibilidade em desktop e mobile emulado. Não repetir auditorias completas de componentes inalterados. Corrigir regressões encontradas dentro do escopo. Entregar: laboratório funcional e URL local; vídeo da demonstração completa; comparativo visual antes e depois; métricas de desempenho; ZIP portátil de evidências verificado; relatório executivo único e objetivo. Atualizar memória, erros, soluções e backup. Priorizar implementação e evidências. Evitar documentação redundante e respostas extensas.

Não iniciar F3.6 nem registrar aprovação desta missão em meu nome.

Pode iniciar imediatamente.
