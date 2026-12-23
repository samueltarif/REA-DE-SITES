<!-- GERADO AUTOMATICAMENTE pela CLI da memória (build). NÃO EDITE: fonte = data/ -->
# Contexto para Chatgpt

> Projeto: REA SITES — Premium 3D Studio · gerado em 2026-12-23T05:01:53-03:00 · revisão da memória 709 · hash-dados: 573fea5f8e07c4da
> Se o hash não coincidir com `memoria status`, regenere com `memoria build`.

## Seu papel
Você é o ChatGPT: planejamento de missões, elaboração de prompts, revisão de resultados, auditoria comparativa, direção artística e visão geral. Você NÃO tem acesso ao disco D:; trabalhe com este documento e com os arquivos anexados.

## Identidade
REA SITES — Premium 3D Studio, repositório https://github.com/samueltarif/REA-DE-SITES (Samuel decidiu em 2026-12-22 que ele deve ser privado). Responsável humano, proprietário das decisões e aprovador final: Samuel Tarif. Agentes: Claude Code, Antigravity e ChatGPT. Orçamento adicional: R$ 0,00.

## Objetivo
O projeto REA SITES pretende construir uma infraestrutura profissional e reutilizável para desenvolvimento de sites comerciais tridimensionais premium.

## Regras permanentes
- Orçamento adicional R$ 0,00; nada pago, nenhuma compra.
- Limites oficiais por responsabilidade principal (substitui 200/500 da ADR-0012; fonte única: AGENTS.md): lógica geral ≤ 300; componentes visuais/UI ≤ 900; modelagem 3D Python/Blender/FreeCAD ≤ 800; automação e validação 3D (incl. Python) ≤ 500; shaders GLSL/WGSL ≤ 500; demais códigos ≤ 500; CAD/3D, texturas/binários e auditorias/relatórios sem limite.
- Máxima autonomia (ADR-0041): executar autonomamente pesquisa, downloads, instalações, venv/env/MCPs, restauração, diagnóstico, testes, servidores locais e memória dentro do escopo autorizado; intervenção humana só para auth, admin, decisão indispensável ou ação destrutiva.
- Economia de tokens (ADR-0042): reutilizar scripts determinísticos locais, JSON compacto, logs filtrados, leituras direcionadas, cache e comparações automáticas; nunca reduzir qualidade nem omitir testes.
- Não modificar nem executar o ERP legado (legado/erp-qualitec); não ler .env nem credenciais.
- Sem commits automáticos e sem Git destrutivo.
- Aprovação estética, comercial e de publicação é exclusiva de Samuel; silêncio não é aprovação.
- Missões futuras não estão autorizadas; ao alcançar uma, pedir autorização para revisar o plano.
- Antes de alterar código: rodar o preflight e consultar o banco de erros.
- 3D real interativo é a experiência principal (não vídeo de IA nem sequência de imagens).
- Não declarar resultados sem evidências.
- Todo site integralmente em português brasileiro (pt-BR), com <html lang="pt-BR"> (REQ-IDI, ADR-0025).
- Todo site exibe no rodapé "Design e desenvolvimento por S. Tarif", visível em computador e celular (REQ-ASS, ADR-0025).
- Toda IA, de qualquer fornecedor, consulta a memória (PROJECT-MEMORY) antes de desenvolver.
- Usar os MCPs pertinentes e disponíveis (Context7, Fetch, Playwright, Blender, Figma, shadcn/ui, Supabase) quando aplicáveis; Figma para direção artística e planejamento visual (MCP em validação, ADR-0029).
- Marca única de todos os produtos demonstrativos: "S. Tarif", sem complementos (nada de Beauty, Engineering, Essence ou outra extensão); a categoria aparece separada, ex.: "S. Tarif" / "Vitaminas em Gomas" (PRM-0014).
- Produtos demonstrativos são fictícios: não inventar resultados clínicos, eficácia, composição nutricional certificada, registros sanitários ou depoimentos reais (PRM-0014).
- Empresas citadas como referência de categoria (ex.: Lamari) não cedem marca, propriedade visual, fotografias, embalagens nem depoimentos (PRM-0014).
- Integração total ao ambiente em todos os sites 3D e protótipos (REQ-AMB, ERR-0061, PRM-0016): proibido exibir o produto principal dentro de foto retangular, cartão, moldura, cantos arredondados ou canvas com borda visível.
- Conteúdo comercial de todo site (ADR-0036, PRM-0024): linguagem de marca profissional coerente com o produto e o público; direção artística sofisticada, minimalista e autoral com liberdade criativa da IA; proibido falar de desenvolvimento, programação, tecnologias, modelagem, renderização, produção artística ou do funcionamento do 3D/site; sem descrições de embalagem sem relevância comercial; aviso discreto de produto demonstrativo no rodapé e junto à simulação de compra; sem certificações, avaliações, dosagens, resultados clínicos ou benefícios médicos inventados.

## Requisitos universais de todos os sites (obrigatórios, Samuel Tarif)
- **Idioma (pt-BR):** todo site integralmente em português brasileiro: títulos, descrições, menus, navegação, botões, CTAs, formulários, validações, mensagens de erro, animações, interfaces 3D, carregamento, SEO, metadados, acessibilidade, alt, datas/moedas/números no formato brasileiro e embalagens/rótulos das marcas autorais; documento com <html lang="pt-BR">. Exceções só para nomes próprios, marcas e termos técnicos quando necessários.
- **Assinatura:** "Design e desenvolvimento por S. Tarif" — obrigatória em todo site (inclusive demonstrativos), no rodapé, visível em computador e celular, legível e acessível, discreta, elegante, na identidade visual do projeto e preparada para um link futuro ao portfólio de Samuel.
- Critério de aprovação: nenhum site é apresentado a Samuel para aprovação sem pt-BR integral e sem a assinatura verificados (verificador estático + em execução em 1440×900 e 390×844).
- Remover ou alterar REQ-IDI/REQ-ASS exige aprovação ALTERACAO_REQUISITO de Samuel; `memoria validate` acusa FAIL se sumirem da memória, dos contextos, das regras ou das instruções dos agentes.
- Verificação: `memoria validate` (presença na memória) e `ferramentas/verificar-requisitos-site/ (verificar_estatico.py e verificar_execucao.mjs)` (no site). Grupos: REQ-IDI, REQ-ASS. Evidência: PRM-0012 §3 (Samuel Tarif, 2026-12-17).

## Missão ativa
- (nenhum)

## Próxima missão planejada por numeração (não autorizada)
M-03.1B.3 — Comparador gráfico profissional e cena de referência única (fase F2)
Ordem oficial de fases aprovada por Samuel (ADR-0024, ADR-0028): F0 → F1 → F3 → F4 → F2 → F5 → F6 → F7 → F8 → F9. Fase AUTORIZADA: F1 — Estabilização local do motor Fizzi (missão M-F1, APR-0011, executor Antigravity). Fase AUTORIZADA: F3 — Site 01 — Vitaminas em gomas (marca S. Tarif) (missão M-F3.1 (somente F3.1; F3.2–F3.9 NÃO autorizadas), APR-0014, executor Antigravity (aguardando briefing artístico)). Próxima fase depois dela: F3 — Site 01, vitaminas em gomas da marca S. Tarif (autorizada somente F3.1 via APR-0014; aguardando briefing artístico) (NÃO autorizada).

## Bloqueios críticos (P0 abertos)
- ERR-0001 Texturas PBR procedurais pretas (normal map e metallic-roughness zerados) — EM_CORRECAO

## Aprovações humanas pendentes
- M-00.1B Registro das aprovações de Samuel, requisitos universais (pt-BR e assinatura) e commit local inicial
- M-00.1C Oficialização do roadmap, autorização da F1, Figma e transferência ao Antigravity
- M-01 Investigação técnica e referências
- M-02 Arquitetura gráfica e laboratórios
- M-ORG Reorganização do workspace D:\REA SITES
- M-02.5 Pipeline CAD, Blender e integração gráfica
- M-03 Montagem, desmontagem, VFX experimentais e primeira experiência comercial
- M-03.1A Pesquisa autônoma de recursos gratuitos, biblioteca PBR, HDRIs e experimentos
- M-03.1B.0 Auditoria independente CAD -> Blender -> GLB -> Three.js
- M-03.1B.1 Validador técnico de assets GLB
- M-03.1B.2 Correção das texturas PBR pretas
- M-03.1C Base gráfica R3F baseada no Fizzi (premium-react-engine)
- M-F3.3 F3.3 — Modelagem tridimensional do frasco
- M-F3.4 F3.4 — Gomas, frutas e materiais orgânicos
- M-F3.4A F3.4A — Correções, estabilização, regressão e auditoria pós-implementação
- M-F3.5 F3.5 — Líquidos, partículas e efeitos especiais
- M-F3.6 F3.6 — Desenvolvimento e animações
- M-F3.7 F3.7 — Otimização desktop e mobile
- M-F3.7A F3.7A — Transições visuais e auditoria independente
- M-F2 F2 consolidada - validação da válvula v3 para o Site 02
- M-CAT-09 Catalogo industrial, item 09: regulador Generant 4GDR-500B-V-C e laboratorio do catalogo
- M-CAT-09.1 Catalogo industrial, item 09: ajuste visual do Generant 4GDR-500B-V-C em tres areas
- M-PORT-01 Preparar o projeto para continuar em outro computador

## Próxima ação
M-CAT-09.2 APROVADA e encerrada formalmente por Samuel Tarif em 2026-12-23 (APR-0061 VISUAL e APR-0062 REFERENCIA). Generant 4GDR-500B-V-C (versao refinada com guia inferior corrigida) registrado como referencia de qualidade para proximos produtos; hashes congelados em docs/catalogo-3d/generant-4gdr-500b-refinado-congelado.sha256, snapshot aprovado em backups-codigo/M-CAT-09.2-20261223-aprovada e backup complementar em PACOTE-PRIVADO-20261223. Diretrizes permanentes unificadas em AGENTS.md (ADR-0040..0042). Pendentes: ERR-0099 (manopla da variante), ERR-0100 (licenca SOMENTE_ESTUDO do CAD Generant: nao publicar), ERR-0101 (pontas do corpo da HEROSE 01321, adiada), ERR-0095 a ERR-0098, ERR-0093, ERR-0094, ERR-0058 e ERR-0060. Sem deploy. Nenhuma outra missao autorizada ou iniciada ate o proximo prompt de Samuel Tarif.

## Próximo passo autorizado
Nenhum. F3 (Site 01) encerrada; M-F4.2 APROVADA com ressalvas (APR-0044; commit local 03284bb). M-F4 e M-F4.1 aguardam revisao de Samuel. A F2 e obrigatoria antes da F5.

## Prioridades atuais (Samuel)
- Objetivo imediato: produzir de três a quatro sites demonstrativos com qualidade artística e comercial premium.
- Revisão completa de segurança, atualização de dependências e tratamento de vulnerabilidades: depois da aprovação visual dos protótipos e antes de comercializar ou publicar.
- Vulnerabilidades identificadas continuam pendências abertas: não encerrar, apagar nem classificar como resolvidas (ERR-0039).
- Todos os produtos dos sites demonstrativos devem ter identidade visual original.
- A experiência original de açaí é prova de conceito obrigatória da evolução artística (REQ-ACAI, 28 itens).
- Requisitos universais em todos os sites: pt-BR integral e assinatura "Design e desenvolvimento por S. Tarif" no rodapé (ADR-0025).

## Último checkpoint
CKP-0130 (M-CAT-09.2, 2026-12-23T05:01:49-03:00): Aguardar proximo prompt de Samuel Tarif antes de iniciar qualquer nova missao.
Protocolo obrigatório para qualquer IA: `PROTOCOLO-CONTINUIDADE-IA.md`; contexto universal: `CONTEXTO-UNIVERSAL-IA.md`; retomada: `memoria checkpoint resume`.

## Referências estéticas aprovadas por Samuel
- Calibre (kit): https://lumette.ai/kits/calibre
- Sola (kit): https://lumette.ai/kits/sola
- Copper & Main: https://copper.lumette.ai/
- Nadir: https://aevion.lumette.ai/
- Fizzi (curso Prismic): https://prismic.io/courses/fizzi-3d-website
- Válvula HEROSE 01321.2533.002 do Site 02 (M-F5.1): n/a

## Requisitos obrigatórios (grupos)
- REQ-ABD Restrições de abordagem: 3 itens
- REQ-ACAI Missão 05.2 — checklist obrigatório da experiência de açaí: 28 itens
- REQ-AMB Integração total do produto tridimensional ao ambiente do site (sem fundo retangular ou moldura): 5 itens
- REQ-ASS Assinatura obrigatória no rodapé: "Design e desenvolvimento por S. Tarif": 6 itens
- REQ-AUT Escopo progressivo da automação: 19 itens
- REQ-DEV Regras de desenvolvimento: 15 itens
- REQ-GOV Governança, segurança e orçamento: 14 itens
- REQ-IDI Idioma: todos os sites integralmente em português brasileiro (pt-BR): 16 itens
- REQ-INT Interatividade: 11 itens
- REQ-RND Renderização: 17 itens
- REQ-VFX Líquidos, gases e VFX (obrigatórios, definidos por Samuel): 20 itens
- REQ-VIS Direção visual: 14 itens
Líquidos, gases, vapor e VFX são obrigatórios (REQ-VFX). A Missão 05.2 (açaí e fluidos viscosos) tem plano próprio em planos-futuros/ e não pode ser esquecida.

## Quem faz o quê
- Antigravity: Blender MCP, FreeCAD, Produção e processamento de modelos, Materiais, Iluminação
- ChatGPT: Planejamento de missões, Elaboração de prompts, Revisão de resultados, Auditoria comparativa, Direção artística
- Claude Code: Engenharia gráfica, Auditoria independente, Validadores, Automação, Análise de GLB
- Samuel Tarif: Decisões comerciais, Priorização, Fornecimento de materiais, Aprovação de planejamento, Aprovação estética

## Resultados recentes
- M-03.1B.0 (Claude Code): auditoria com P0 de texturas pretas e plano em 9 etapas.
- M-03.1B.1 (Claude Code): validador de GLB; 58/58 testes reexecutados pelo Claude Code em 2026-12-17.
- M-03.1B.2 (Antigravity, relatório final em 2026-12-16 15:40): staging sem P0; GLBs públicos não promovidos; valve-demo 21,86 MB (ERR-0038).
- M-03.1C (Antigravity, 2026-12-16, fora do roadmap): base R3F do Fizzi em premium-react-engine; 29 PASS declarados; check:lines e test:unit reexecutados (PASS); aguarda revisão visual.
- M-00.1 (Claude Code): memória permanente implementada; APROVADA por Samuel em 2026-12-17.
- M-00.1A (Claude Code): diretrizes de 2026-12-17, memória universal, checkpoints e roadmap proposto. APROVADA por Samuel em 2026-12-17.
- M-00.1B (Claude Code): aprovações de Samuel registradas (M-00.1, M-00.1A, ADR-0023, ADR-0024), requisitos universais pt-BR e assinatura com verificações preventivas, decisões complementares (ADR-0026) e commit local inicial do premium-react-engine.
- Auditoria F1 (Claude Code, 2026-12-17): correções do ERR-0040 e ERR-0053 confirmadas; travamento único de 100–217 ms na primeira rolagem persiste (ERR-0054, compilação síncrona de shader comprovada por profiler); pt-BR falha em SVG e rótulos (ERR-0057); recomendação: aprovar a F1 com ressalvas.
- Encerramento da F1 e preparação da F3 (Antigravity, 2026-12-17, PRM-0015): M-F1 APROVADA com ressalvas (APR-0012; ERR-0054..0060, ERR-0042 e ERR-0039 preservados abertos); commit local único de checkpoint 34a0f04 no premium-react-engine; ADR-0030 e ADR-0031 ACEITAS (APR-0013); subetapas M-F3.1..M-F3.9 registradas com início limitado exclusivamente à M-F3.1 (APR-0014), aguardando briefing artístico de Samuel.
- Encerramento da M-F4.2 (Claude Code, 2026-12-22, PRM-0026): APROVADA com ressalvas (APR-0044), commit local 03284bb sem push, backup verificado em backups-codigo/encerramento-M-F4.2-20261222, refinamentos futuros em ERR-0092, plano do Site 02 em planos-futuros/SITE-02-S-TARIF-INDUSTRIAL.md.
- M-F5 Site 02 S. Tarif Industrial (Claude Code, 2026-12-22, PRM-0027): rota /industrial entregue, commit local 10ebcc5 sem push, backup em backups-codigo/M-F5-20261222, relatorio em docs/missao-f5-site-02/RELATORIO-M-F5.md. Mediana 59,9 qps; p95 maximo 33,4 ms (meta 33) acima da meta em 5 de 105 medicoes por cena. Celular fisico nao testado. Aguarda revisao estetica de Samuel.
- M-F5.1 (Claude Code, 2026-12-22, PRM-0028): volante HEROSE e correcoes da 01321.2533.002 so no Site 02 (public/models/s-tarif-industrial), sem commit. Relatorio em docs/missao-f5-1-volante/RELATORIO-M-F5.1.md.
- 2026-12-22 (PRM-0029): Samuel aprovou visualmente M-F5 e M-F5.1 com ressalvas tecnicas. Commit local 5bef055, sem push ou deploy. Valvula HEROSE 01321 registrada como referencia de qualidade visual para modelos industriais (APR-0052).
- M-CAT-02 (Claude Code, 2026-12-22, PRM-0030/PRM-0031): estudo 3D isolado da HEROSE 01331.2533.000 em experimentos-3d/cat-02-herose-01331, APROVADO visualmente com ressalvas (APR-0054), geometria preservada, sem commit nem integracao. H = 140 mm e nominal documentada; altura fechada 127,9 mm e curso 12,1 mm sao hipoteses visuais, nao do fabricante. Pendencias ERR-0095 a ERR-0098 para otimizacao conjunta futura do catalogo. Backup em backups-codigo/M-CAT-02-20261222.
- M-CAT-09.2 e consolidacao do ambiente (Antigravity, 2026-12-23): ambiente 3D consolidado (Node 24 LTS via fnm, .venv-3d, CloudCompare C2M/pycc, gltf-validator 58/58, Blender Cycles HIP RX 7600, MCPs); diretrizes permanentes unificadas em AGENTS.md (ADR-0040 limites por responsabilidade, ADR-0041 maxima autonomia, ADR-0042 economia de tokens); Generant 4GDR-500B-V-C regenerado localmente a partir do commit 4024434, validado (110/110 cliques, zero alteracoes inesperadas), APROVADO formalmente por Samuel Tarif (APR-0061 VISUAL, APR-0062 REFERENCIA) como referencia de qualidade para os proximos produtos, preservado em backups-codigo/M-CAT-09.2-20261223-aprovada e no pacote PACOTE-PRIVADO-20261223.

## Comandos essenciais (PowerShell, na raiz do projeto)
```powershell
& "PROJECT-MEMORY\memoria.cmd" status
& "PROJECT-MEMORY\memoria.cmd" preflight --mission <ID>
& "PROJECT-MEMORY\memoria.cmd" validate
```

## Visão completa
O projeto REA SITES pretende construir uma infraestrutura profissional e reutilizável para desenvolvimento de sites comerciais tridimensionais premium.

O objetivo comercial de Samuel Tarif é desenvolver e vender sites, sistemas e serviços tecnológicos utilizando IA, reduzindo a dependência de programação e modelagem manual avançada.

O usuário possui conhecimento limitado de programação profissional e deseja operar a infraestrutura principalmente por meio de prompts e aprovação visual.

O usuário deseja utilizar essa infraestrutura em diversos clientes e segmentos. O projeto não deverá ficar limitado à instrumentação industrial.

### Automação pretendida (progressiva)
Recebimento de referências do cliente; Interpretação de catálogos; Interpretação de fotografias; Pesquisa de modelos profissionais; Aquisição autorizada de recursos gratuitos; Processamento de CAD; Modelagem complementar; Preparação de materiais; Iluminação; Produção de renders; Validação gráfica; Otimização; Montagem e desmontagem; Desenvolvimento de VFX; Desenvolvimento de interfaces; Desenvolvimento de sites; Testes; Preparação para publicação; Manutenção e evolução.

### Segmentos
Instrumentação industrial; Válvulas; Reguladores; Manômetros; Máquinas industriais; Relojoaria; Cosméticos; Perfumes; Alimentos; Açaí; Sorvetes; Bebidas; Embalagens; Eletrônicos; Câmeras; Equipamentos tecnológicos; Produtos automotivos; Outros segmentos comercialmente relevantes.

## Requisitos obrigatórios (resumo integral por grupo)

**REQ-ABD — Restrições de abordagem:** Não substituir a experiência interativa 3D principal por vídeos de IA controlados pelo scroll; Não substituir a experiência 3D principal por sequências de imagens quando o requisito for interatividade 3D real; Permitido usar simulações 3D pré-calculadas, animações exportadas e recursos auxiliares que preservem a experiência.

**REQ-ACAI — Missão 05.2 — checklist obrigatório da experiência de açaí:** Frutas tridimensionais realistas; Morangos; Bananas fatiadas; Outros ingredientes orgânicos; Granola individualizada; Chocolate e complementos; Açaí com aparência cremosa; Leite condensado escorrendo; Calda de chocolate; Mel e outros fluidos viscosos; Respingos; Gotas; Condensação; Copo personalizado; Identidade visual do cliente; Queda de ingredientes; Montagem progressiva; Desmontagem; Separação dos ingredientes; Personalização interativa; Animação de preenchimento; Movimentação cinematográfica; Controle pelo scroll; Movimentação reversível; Otimização para dispositivos móveis; Recursos gratuitos ou produzidos internamente; Comparação visual com o padrão estético desejado; Aprovação humana.

**REQ-AMB — Integração total do produto tridimensional ao ambiente do site (sem fundo retangular ou moldura):** O produto tridimensional deve parecer fisicamente presente dentro do ambiente do site, com fundo contínuo de ponta a ponta; Proibido apresentar o produto principal dentro de fotografias retangulares com fundo próprio, cartões, molduras, caixas decorativas, cantos arredondados, blocos com limites visíveis ou canvas com bordas perceptíveis; Exigir iluminação coerente, sombras de contato naturais, reflexos coerentes com o ambiente, transparência do frasco e refração visualmente convincente; Compor profundidade em múltiplos planos (1º, 2º e 3º planos), integração entre tipografia e produto, elementos ultrapassando limites das seções e continuidade visual durante a rolagem; Critério válido inclusive para protótipos conceituais e provas visuais submetidas para aprovação de Samuel.

**REQ-ASS — Assinatura obrigatória no rodapé: "Design e desenvolvimento por S. Tarif":** Todo site apresenta obrigatoriamente a assinatura "Design e desenvolvimento por S. Tarif" (texto exato), inclusive os sites demonstrativos; A assinatura está no rodapé; A assinatura é visível em computadores e em celulares; A assinatura é legível e acessível (texto real, contraste adequado, lida por leitores de tela); A assinatura respeita a identidade visual do projeto, de forma discreta e elegante; A estrutura permite incluir futuramente um link para o portfólio de Samuel Tarif (sem link inventado).

**REQ-AUT — Escopo progressivo da automação:** Recebimento de referências do cliente; Interpretação de catálogos; Interpretação de fotografias; Pesquisa de modelos profissionais; Aquisição autorizada de recursos gratuitos; Processamento de CAD; Modelagem complementar; Preparação de materiais; Iluminação; Produção de renders; Validação gráfica; Otimização; Montagem e desmontagem; Desenvolvimento de VFX; Desenvolvimento de interfaces; Desenvolvimento de sites; Testes; Preparação para publicação; Manutenção e evolução.

**REQ-DEV — Regras de desenvolvimento:** Limites oficiais por responsabilidade principal (substitui 200/500 da ADR-0012): lógica geral ≤ 300 linhas; componentes visuais e interfaces ≤ 900 linhas; scripts Python/Blender/FreeCAD de modelagem 3D ≤ 800 linhas; automação/validação 3D (incl. Python) ≤ 500 linhas; shaders GLSL/WGSL ≤ 500 linhas; Demais arquivos de código sem classificação específica ≤ 500 linhas; arquivos CAD/3D (STEP, FCStd, GLB, GLTF, OBJ, FBX, BLEND), texturas/binários e auditorias/relatórios/evidências sem limite (fonte única: AGENTS.md); Modularização; Responsabilidade única; Tipagem adequada; Tratamento de erros; Caminhos configuráveis; Compatibilidade com Windows; Suporte a diretórios contendo espaços; UTF-8; Testes automatizados; Documentação em português brasileiro; Ausência de duplicações desnecessárias; Three.js puro desacoplado da reatividade Vue (shallowRef) e descarte explícito de recursos GPU; Auto é o único modo que ajusta qualidade; Econômico, Alto e Ultra fixos e persistidos em localStorage.

**REQ-GOV — Governança, segurança e orçamento:** Orçamento adicional máximo de R$ 0,00; Não instalar programas pagos; Não realizar compras ou assinaturas; Não acessar .env, senhas, credenciais, cookies, chaves privadas ou tokens; Não modificar nem executar o ERP legado (legado/erp-qualitec); Não modificar projetos fora de D:\REA SITES; Não realizar commits automaticamente nem comandos Git destrutivos; Aprovação estética exige inspeção visual real e aprovação humana (testes e 60 FPS não bastam); Nenhum agente registra aprovação humana fictícia; silêncio não é aprovação; Aprovação técnica de IA não equivale à aprovação de Samuel; Missões futuras não estão autorizadas automaticamente; Ao alcançar missão planejada, pedir autorização para revisar o plano antes de implementar; Ao concluir tecnicamente, solicitar revisão humana e não iniciar a missão seguinte; Não declarar resultados sem evidências.

**REQ-IDI — Idioma: todos os sites integralmente em português brasileiro (pt-BR):** Todo site desenvolvido integralmente em português brasileiro (pt-BR), inclusive os sites demonstrativos; Documento HTML com idioma pt-BR (<html lang="pt-BR">); Títulos e descrições em pt-BR; Menus e navegação em pt-BR; Botões e chamadas para ação em pt-BR; Formulários em pt-BR; Validações e mensagens de erro em pt-BR; Conteúdo das animações em pt-BR; Interfaces tridimensionais (rótulos, dicas e controles da cena 3D) em pt-BR; Textos de carregamento em pt-BR; SEO e metadados em pt-BR (title, description, Open Graph com og:locale pt_BR); Acessibilidade em pt-BR (aria-label, títulos e anúncios para leitores de tela); Textos alternativos (alt) em pt-BR; Datas, moedas e números no formato brasileiro (pt-BR, R$/BRL, dd/mm/aaaa, vírgula decimal); Embalagens e rótulos das marcas autorais em pt-BR; Exceções somente para nomes próprios, marcas e termos técnicos quando necessários.

**REQ-INT — Interatividade:** Rotação; Zoom; Exploração de componentes; Seleção individual de peças; Controle de câmera; Montagem sequencial; Desmontagem reversível; Cortes internos; Funcionamento mecânico; Personalização de produtos; Animações sincronizadas ao scroll.

**REQ-RND — Renderização:** Geometria tridimensional real; Three.js e WebGL; Avaliação futura de WebGPU quando pertinente; Materiais PBR; Texturas profissionais; Iluminação cinematográfica; HDRI; Reflexos controlados; Sombras de contato; Microdetalhes; Transparência; Refração; Anisotropia; Acabamento industrial; Acabamento artístico; Qualidade adaptativa; Compatibilidade mobile.

**REQ-VFX — Líquidos, gases e VFX (obrigatórios, definidos por Samuel):** Escoamento de água; Escoamento de gases; Vapor; Névoa; Condensação; Turbulência; Microbolhas; Partículas; Refração e distorção; Congelamento; Aplicações criogênicas; Gotas; Respingos; Espuma; Preenchimento de recipientes; Líquidos viscosos; Interação visual com componentes mecânicos; Coerência entre abertura, fechamento e fluxo; Coerência entre desmontagem e funcionamento; Diferenciar visualizações ilustrativas de simulações físicas ou de engenharia validadas.

**REQ-VIS — Direção visual:** Apresentação publicitária de alto padrão; Objetos tridimensionais protagonistas; Realismo de materiais; Microdetalhamento; Composição cinematográfica; Tipografia editorial; Navegação fluida; Minimalismo; Interações sofisticadas; Narrativa visual controlada pelo scroll; Movimentação reversível; Transições contínuas; Experiências desktop e mobile; Experiências originais: não reproduzir código, marcas ou recursos proprietários das referências.

## Referências
- Calibre (kit) (https://lumette.ai/kits/calibre): APROVADA_PELO_USUARIO — Precisão mecânica e detalhamento; referência estética do Site 02 (Industrial)
- Sola (kit) (https://lumette.ai/kits/sola): APROVADA_PELO_USUARIO — Qualidade visual e interatividade comercial; referência estética do Site 04 (Açaí) e da Missão 05.2
- Calibre (demo) (https://calibre.lumette.ai/): PERMANENTE_DOCUMENTADA — Precisão mecânica (AGENTS.md)
- Sola (demo) (https://sola.lumette.ai/): PERMANENTE_DOCUMENTADA — Qualidade visual e interatividade (AGENTS.md)
- Copper & Main (https://copper.lumette.ai/): APROVADA_PELO_USUARIO — Materiais e arquitetura gráfica; referência estética do Site 03 (Perfumes e cosméticos)
- Nadir (https://aevion.lumette.ai/): APROVADA_PELO_USUARIO — Direção cinematográfica; referência estética do Site 03 (Perfumes e cosméticos)
- Stamen (https://stamen-377574d8.base44.app/): EXPERIMENTAL — Analisada nas auditorias M-01/M-02
- Shoyu (https://shoyu-c9048102.base44.app/): EXPERIMENTAL — Analisada na auditoria M-01
- Sites genéricos e interfaces de laboratório como site comercial (n/a): REJEITADA — Rejeitados por Samuel
- Sites industriais do setor pesquisados (n/a): INFORMATIVA — Nenhum atingiu o padrão Lumette (auditoria M-01)
- Fizzi (curso Prismic) (https://prismic.io/courses/fizzi-3d-website): APROVADA_PELO_USUARIO — Referência estética do Site 01 (Bebida) e base tecnológica (premium-react-engine, ADR-0019); marca e produto originais
- Válvula HEROSE 01321.2533.002 do Site 02 (M-F5.1) (n/a): APROVADA_PELO_USUARIO — Referência de qualidade visual para os próximos modelos industriais: proporções medidas em foto com câmera calibrada, acabamento e relevo. Modelo em premium-react-engine/public/models/s-tarif-industrial; comparativos em docs/missao-f5-1-volante. Não vale como especificação oficial: há medidas estimadas.

## Arquitetura resumida
- premium-react-engine/ (M-03.1C; referência tecnológica principal por decisão de Samuel, ADR-0019): Next.js 14.2.35 + React 18.3.1 + TypeScript + Three.js 0.167.1 + React Three Fiber 8.17.6 + Drei 9.111.3 + GSAP 3.12.5/ScrollTrigger + Zustand 4.5.5 + Tailwind CSS 3.4.10; núcleo reutilizável em src/engine/; rotas /, /lab/product, /lab/rendering; preview local 127.0.0.1:3100. Aguarda revisão visual.
- premium-web-lab/: Nuxt 4.7 + Vue 3.5 + TypeScript + Three.js 0.186 (WebGL2) + Lenis; engine em app/three/ desacoplada do Vue. Preservado como patrimônio técnico reutilizável (não substituído).
- Rotas do premium-web-lab: / , /lab/lighting, /lab/material, /lab/geometry, /lab/cad-showcase, /experience/valvula-pro.
- 3d-toolchain/: scripts FreeCAD e Blender (Python), pipeline run_pipeline.py, asset-validator (Node puro, 58 testes).
- Pipeline de produto proposto pela M-03.1C: FreeCAD/Blender -> GLB -> gltfjsx --types -> componente R3F + materialRegistry.
- biblioteca-3d/: modelos, texturas, materiais, HDRIs e catálogo SHA-256; GLBs corrigidos da M-03.1B.2 só em staging.
- referencias/: clones oficiais intactos de Fizzi (0f55a83, Apache-2.0) e Suburbia (4a09e67).
- Blender 5.3.1 e FreeCAD 26.3.0 instalados na raiz de D:\REA SITES (workspace.config.json).
- Git: premium-web-lab (último checkpoint 78d4707); premium-react-engine (8c5fe5d base M-03.1C + 34a0f04 checkpoint local da F1, sem remoto/push); a raiz não é repositório Git.
- PROJECT-MEMORY/: memória permanente (dados JSON + documentos gerados + CLI Python stdlib), com contexto universal para qualquer IA e checkpoints de execução (M-00.1A).

## Estado real das missões
- M-00.1 Memória permanente, governança multiagente e aprovação humana: APROVADA (concluída tecnicamente; revisão humana REGISTRADA)
- M-00.1A Sincronização da memória permanente e reconciliação do roadmap: APROVADA (concluída tecnicamente; revisão humana REGISTRADA)
- M-00.1B Registro das aprovações de Samuel, requisitos universais (pt-BR e assinatura) e commit local inicial: AGUARDANDO_REVISAO_HUMANA (concluída tecnicamente; revisão humana PENDENTE)
- M-00.1C Oficialização do roadmap, autorização da F1, Figma e transferência ao Antigravity: AGUARDANDO_REVISAO_HUMANA (concluída tecnicamente; revisão humana PENDENTE)
- M-01 Investigação técnica e referências: AGUARDANDO_REVISAO_HUMANA (concluída tecnicamente; revisão humana NAO_REGISTRADA)
- M-02 Arquitetura gráfica e laboratórios: AGUARDANDO_REVISAO_HUMANA (concluída tecnicamente; revisão humana NAO_REGISTRADA)
- M-ORG Reorganização do workspace D:\REA SITES: AGUARDANDO_REVISAO_HUMANA (concluída tecnicamente; revisão humana NAO_REGISTRADA)
- M-02.5 Pipeline CAD, Blender e integração gráfica: AGUARDANDO_REVISAO_HUMANA (concluída tecnicamente; revisão humana NAO_REGISTRADA)
- M-03 Montagem, desmontagem, VFX experimentais e primeira experiência comercial: AGUARDANDO_REVISAO_HUMANA (concluída tecnicamente; revisão humana NAO_REGISTRADA)
- M-03.1A Pesquisa autônoma de recursos gratuitos, biblioteca PBR, HDRIs e experimentos: AGUARDANDO_REVISAO_HUMANA (concluída tecnicamente; revisão humana NAO_REGISTRADA)
- M-03.1B.0 Auditoria independente CAD -> Blender -> GLB -> Three.js: AGUARDANDO_REVISAO_HUMANA (concluída tecnicamente; revisão humana NAO_REGISTRADA)
- M-03.1B.1 Validador técnico de assets GLB: AGUARDANDO_REVISAO_HUMANA (concluída tecnicamente; revisão humana NAO_REGISTRADA)
- M-03.1B.2 Correção das texturas PBR pretas: AGUARDANDO_REVISAO_HUMANA (concluída tecnicamente; revisão humana PENDENTE)
- M-03.1B.3 Comparador gráfico profissional e cena de referência única: PLANEJADA
- M-03.1B.4 Correção do processamento geométrico CAD: PLANEJADA
- M-03.1B.5 Baking e transferência de materiais Blender -> WebGL: PLANEJADA
- M-03.1B.6 Compressão e otimização de modelos: PLANEJADA
- M-03.1B.7 Correções da engine gráfica: PLANEJADA
- M-03.1B.8 Validação técnica e aprovação visual independente: PLANEJADA
- M-03.1C Base gráfica R3F baseada no Fizzi (premium-react-engine): AGUARDANDO_REVISAO_HUMANA (concluída tecnicamente; revisão humana PENDENTE)
- M-F1 F1 — Estabilização local do motor Fizzi (premium-react-engine): APROVADA (concluída tecnicamente; revisão humana REGISTRADA)
- M-F3.1 F3.1 — Direção artística e propostas visuais: APROVADA (concluída tecnicamente; revisão humana REGISTRADA)
- M-F3.1A F3.1A — Laboratório de Realismo e Produção Artística 3D: APROVADA (concluída tecnicamente; revisão humana REGISTRADA)
- M-F3.2 F3.2 — Identidade visual, logotipo e embalagem: APROVADA (concluída tecnicamente; revisão humana REGISTRADA)
- M-F3.3 F3.3 — Modelagem tridimensional do frasco: AGUARDANDO_REVISAO_HUMANA (concluída tecnicamente; revisão humana REGISTRADA)
- M-F3.4 F3.4 — Gomas, frutas e materiais orgânicos: AGUARDANDO_REVISAO_HUMANA (concluída tecnicamente; revisão humana REGISTRADA)
- M-F3.4A F3.4A — Correções, estabilização, regressão e auditoria pós-implementação: AGUARDANDO_REVISAO_HUMANA (concluída tecnicamente; revisão humana REGISTRADA)
- M-F3.5 F3.5 — Líquidos, partículas e efeitos especiais: AGUARDANDO_REVISAO_HUMANA (concluída tecnicamente; revisão humana REGISTRADA)
- M-F3.6 F3.6 — Desenvolvimento e animações: AGUARDANDO_REVISAO_HUMANA (concluída tecnicamente; revisão humana REGISTRADA)
- M-F3.7 F3.7 — Otimização desktop e mobile: AGUARDANDO_REVISAO_HUMANA (concluída tecnicamente; revisão humana REGISTRADA)
- M-F3.7A F3.7A — Transições visuais e auditoria independente: AGUARDANDO_REVISAO_HUMANA (concluída tecnicamente; revisão humana REGISTRADA)
- M-F3.8 F3.8 — Auditoria independente: APROVADA (concluída tecnicamente; revisão humana REGISTRADA)
- M-F3.9 F3.9 — Aprovação estética final: APROVADA (concluída tecnicamente; revisão humana REGISTRADA)
- M-PILOTO Site piloto antecipado: PLANEJADA
- M-03.2 Reconstrução 3D assistida por fotografias, desenhos e documentação: PLANEJADA
- M-04 Animações cinematográficas, montagem, desmontagem e câmera: PLANEJADA
- M-F4.1 F4.1 — Refinamento artístico e realismo industrial da válvula criogênica: APROVADA (concluída tecnicamente; revisão humana REGISTRADA)
- M-F4.2 F4.2 — Realismo fotorrealista da geada criogênica: APROVADA (concluída tecnicamente; revisão humana REGISTRADA)
- M-F2 F2 consolidada - validação da válvula v3 para o Site 02: AGUARDANDO_REVISAO_HUMANA (concluída tecnicamente; revisão humana PENDENTE)
- M-05 Líquidos, água, gases, vapor, partículas e VFX: PLANEJADA
- M-F5 F5 - Site 02 S. Tarif Industrial completo: APROVADA (concluída tecnicamente; revisão humana REGISTRADA)
- M-05.1 Efeitos criogênicos, congelamento e condensação: PLANEJADA
- M-F5.1 Site 02: volante HEROSE e correcoes visuais da 01321.2533.002: APROVADA (concluída tecnicamente; revisão humana REGISTRADA)
- M-05.2 Modelagem orgânica, alimentos e fluidos viscosos (açaí): PLANEJADA
- M-CAT-02 Catalogo industrial, item 02: estudo 3D da HEROSE 01331.2533.000: APROVADA (concluída tecnicamente; revisão humana REGISTRADA)
- M-CAT-09 Catalogo industrial, item 09: regulador Generant 4GDR-500B-V-C e laboratorio do catalogo: AGUARDANDO_REVISAO_HUMANA (concluída tecnicamente; revisão humana REGISTRADA)
- M-CAT-09.1 Catalogo industrial, item 09: ajuste visual do Generant 4GDR-500B-V-C em tres areas: AGUARDANDO_REVISAO_HUMANA (concluída tecnicamente; revisão humana REGISTRADA)
- M-PORT-01 Preparar o projeto para continuar em outro computador: AGUARDANDO_REVISAO_HUMANA (concluída tecnicamente; revisão humana PENDENTE)
- M-CAT-09.2 Corrigir a borracha do obturador no Generant: APROVADA (concluída tecnicamente; revisão humana REGISTRADA)
- M-06 Engine gráfica compartilhada e componentes reutilizáveis: PLANEJADA
- M-07 Direção artística, identidade visual e scroll cinematográfico: PLANEJADA
- M-08 Skills especializadas e automação da produção: PLANEJADA
- M-09 Sites comerciais completos e portfólio: PLANEJADA
- M-10 Automação da produção de sites para múltiplos clientes: PLANEJADA
- M-F4 F4 - Site 02 S. Tarif Industrial: valvula criogenica, gelo 3D e direcao artistica: APROVADA (concluída tecnicamente; revisão humana REGISTRADA)

## Resultados mais recentes
- M-03.1B.0 (Claude Code): auditoria com P0 de texturas pretas e plano em 9 etapas.
- M-03.1B.1 (Claude Code): validador de GLB; 58/58 testes reexecutados pelo Claude Code em 2026-12-17.
- M-03.1B.2 (Antigravity, relatório final em 2026-12-16 15:40): staging sem P0; GLBs públicos não promovidos; valve-demo 21,86 MB (ERR-0038).
- M-03.1C (Antigravity, 2026-12-16, fora do roadmap): base R3F do Fizzi em premium-react-engine; 29 PASS declarados; check:lines e test:unit reexecutados (PASS); aguarda revisão visual.
- M-00.1 (Claude Code): memória permanente implementada; APROVADA por Samuel em 2026-12-17.
- M-00.1A (Claude Code): diretrizes de 2026-12-17, memória universal, checkpoints e roadmap proposto. APROVADA por Samuel em 2026-12-17.
- M-00.1B (Claude Code): aprovações de Samuel registradas (M-00.1, M-00.1A, ADR-0023, ADR-0024), requisitos universais pt-BR e assinatura com verificações preventivas, decisões complementares (ADR-0026) e commit local inicial do premium-react-engine.
- Auditoria F1 (Claude Code, 2026-12-17): correções do ERR-0040 e ERR-0053 confirmadas; travamento único de 100–217 ms na primeira rolagem persiste (ERR-0054, compilação síncrona de shader comprovada por profiler); pt-BR falha em SVG e rótulos (ERR-0057); recomendação: aprovar a F1 com ressalvas.
- Encerramento da F1 e preparação da F3 (Antigravity, 2026-12-17, PRM-0015): M-F1 APROVADA com ressalvas (APR-0012; ERR-0054..0060, ERR-0042 e ERR-0039 preservados abertos); commit local único de checkpoint 34a0f04 no premium-react-engine; ADR-0030 e ADR-0031 ACEITAS (APR-0013); subetapas M-F3.1..M-F3.9 registradas com início limitado exclusivamente à M-F3.1 (APR-0014), aguardando briefing artístico de Samuel.
- Encerramento da M-F4.2 (Claude Code, 2026-12-22, PRM-0026): APROVADA com ressalvas (APR-0044), commit local 03284bb sem push, backup verificado em backups-codigo/encerramento-M-F4.2-20261222, refinamentos futuros em ERR-0092, plano do Site 02 em planos-futuros/SITE-02-S-TARIF-INDUSTRIAL.md.
- M-F5 Site 02 S. Tarif Industrial (Claude Code, 2026-12-22, PRM-0027): rota /industrial entregue, commit local 10ebcc5 sem push, backup em backups-codigo/M-F5-20261222, relatorio em docs/missao-f5-site-02/RELATORIO-M-F5.md. Mediana 59,9 qps; p95 maximo 33,4 ms (meta 33) acima da meta em 5 de 105 medicoes por cena. Celular fisico nao testado. Aguarda revisao estetica de Samuel.
- M-F5.1 (Claude Code, 2026-12-22, PRM-0028): volante HEROSE e correcoes da 01321.2533.002 so no Site 02 (public/models/s-tarif-industrial), sem commit. Relatorio em docs/missao-f5-1-volante/RELATORIO-M-F5.1.md.
- 2026-12-22 (PRM-0029): Samuel aprovou visualmente M-F5 e M-F5.1 com ressalvas tecnicas. Commit local 5bef055, sem push ou deploy. Valvula HEROSE 01321 registrada como referencia de qualidade visual para modelos industriais (APR-0052).
- M-CAT-02 (Claude Code, 2026-12-22, PRM-0030/PRM-0031): estudo 3D isolado da HEROSE 01331.2533.000 em experimentos-3d/cat-02-herose-01331, APROVADO visualmente com ressalvas (APR-0054), geometria preservada, sem commit nem integracao. H = 140 mm e nominal documentada; altura fechada 127,9 mm e curso 12,1 mm sao hipoteses visuais, nao do fabricante. Pendencias ERR-0095 a ERR-0098 para otimizacao conjunta futura do catalogo. Backup em backups-codigo/M-CAT-02-20261222.
- M-CAT-09.2 e consolidacao do ambiente (Antigravity, 2026-12-23): ambiente 3D consolidado (Node 24 LTS via fnm, .venv-3d, CloudCompare C2M/pycc, gltf-validator 58/58, Blender Cycles HIP RX 7600, MCPs); diretrizes permanentes unificadas em AGENTS.md (ADR-0040 limites por responsabilidade, ADR-0041 maxima autonomia, ADR-0042 economia de tokens); Generant 4GDR-500B-V-C regenerado localmente a partir do commit 4024434, validado (110/110 cliques, zero alteracoes inesperadas), APROVADO formalmente por Samuel Tarif (APR-0061 VISUAL, APR-0062 REFERENCIA) como referencia de qualidade para os proximos produtos, preservado em backups-codigo/M-CAT-09.2-20261223-aprovada e no pacote PACOTE-PRIVADO-20261223.

## Erros críticos abertos (P0/P1)
- ERR-0001 [P0] Texturas PBR procedurais pretas (normal map e metallic-roughness zerados) — EM_CORRECAO. Prevenção: REG-0001: colorspace antes dos pixels; portão do validador (NORMAL_MAP_INVALID) antes de promover GLB.
- ERR-0006 [P1] Borracha com aparência metálica — PARCIALMENTE_CORRIGIDO. Prevenção: REG-0001
- ERR-0007 [P1] Propriedades procedurais perdidas na exportação glTF (ShaderNodeMix, MapRange, projeção BOX) — ABERTO. Prevenção: REG-0001
- ERR-0008 [P1] Normais de shading divididas em ângulos rasos (Generant) — ABERTO. Prevenção: REG-0005
- ERR-0009 [P1] Superfícies CAD facetadas: decimação antes do weld e EdgeSplit inadequado — ABERTO. Prevenção: REG-0005
- ERR-0010 [P1] Tangentes inválidas e triângulos degenerados — ABERTO. Prevenção: REG-0005
- ERR-0011 [P1] Reflexos metálicos excessivamente escuros nos flanges — ABERTO. Prevenção: REG-0012
- ERR-0012 [P1] Bronze com desgaste exagerado e escala inadequada de microtexturas — ABERTO. Prevenção: REG-0001
- ERR-0013 [P1] Ausência de sombras de contato; câmera de sombra fixa — ABERTO. Prevenção: REG-0012
- ERR-0014 [P1] Divergência entre tone mappers, exposição e ambiente (PMREM x HDRI) — ABERTO. Prevenção: REG-0012
- ERR-0015 [P1] Câmera distante: produto ocupa área pequena da tela — ABERTO. Prevenção: REG-0002
- ERR-0017 [P1] Componentes cortados na vista desmontada e possíveis colisões — ABERTO. Prevenção: REG-0009
- ERR-0023 [P1] Comparador usando o mesmo GLB em modos diferentes (metodologia inválida) — ABERTO. Prevenção: REG-0010
- ERR-0029 [P1] Coerência VFX: fluxo durante desmontagem, vapor parecendo vazamento e fluxo com válvula fechada — ABERTO. Prevenção: REG-0004
- ERR-0030 [P1] Interface comercial técnica demais, excesso de controles no mobile e perda de legibilidade do produto — ABERTO. Prevenção: REG-0011
- ERR-0039 [P1] 53 vulnerabilidades npm audit no premium-react-engine (4 críticas, 23 altas) — ABERTO. Prevenção: —
- ERR-0057 [P1] Verificadores de idioma nao cobrem SVG vetorizado, imagens, texturas, canvas e 3D (falso PASS) — ABERTO. Prevenção: —
- ERR-0061 [P1] Produto tridimensional apresentado dentro de uma fotografia retangular desconectada do ambiente — ABERTO. Prevenção: —
- ERR-0072 [P1] Travamento de 0,5 a 1,2 s ao trocar iluminacao (materiais recriados e recompilados) — PARCIALMENTE_CORRIGIDO. Prevenção: —
- ERR-0073 [P1] Carga de 12,5 MB no celular: HDRI 2K de 6,2 MB e GLB Desktop pre-carregado sem uso — PARCIALMENTE_CORRIGIDO. Prevenção: —
- ERR-0074 [P1] Trabalho F3.3/F3.4 do premium-react-engine sem checkpoint Git e fora de qualquer backup — ABERTO. Prevenção: —
- ERR-0075 [P1] Vidro e agua ilegiveis sobre fundo claro (Lavanda/Porcelana) — PARCIALMENTE_CORRIGIDO. Prevenção: —
- ERR-0078 [P1] Abertura desktop ~8s (5.5s GPU/PMREM/shaders + 1.92s cortina) e mediana ~30 FPS em Intel UHD 1440x900 — PARCIALMENTE_CORRIGIDO. Prevenção: —
- ERR-0081 [P1] Mola de retenção misturada na válvula globo convencional — ABERTO. Prevenção: —
- ERR-0084 [P1] Congelamento com aparência de tinta branca e octaedros soltos — ABERTO. Prevenção: —
- ERR-0086 [P1] Vista explodida cortada no topo e explosão manual instantânea — ABERTO. Prevenção: —
- ERR-0100 [P1] Geometria da 4GDR-500B derivada de CAD SOMENTE_ESTUDO — ABERTO. Prevenção: —

## Decisões aceitas
- ADR-0001 Prioridade para 3D real interativo
- ADR-0002 Three.js + WebGL2 como renderizador; WebGPU apenas em avaliação futura
- ADR-0003 Blender como ferramenta de produção de assets
- ADR-0004 FreeCAD para CAD paramétrico
- ADR-0005 Preferência por recursos profissionais gratuitos com licença verificada
- ADR-0006 Estratégia híbrida de modelagem (CAD paramétrico + refinamento Blender + procedural)
- ADR-0007 Preservação do laboratório técnico
- ADR-0008 Separação futura entre laboratório e site comercial
- ADR-0009 Uso de CAD oficial somente quando autorizado
- ADR-0010 Validação independente de GLBs (quem implementa não aprova)
- ADR-0011 Aprovação estética exclusivamente humana
- ADR-0013 Orçamento adicional zero
- ADR-0014 Separação de responsabilidades entre agentes
- ADR-0015 Controle de qualidade: Auto único dinâmico; manuais fixos e persistidos
- ADR-0016 Rejeição de sites genéricos e de laboratório apresentado como site comercial
- ADR-0019 Arquitetura Fizzi como referência tecnológica principal
- ADR-0020 Prioridade: sites demonstrativos antes da revisão completa de segurança
- ADR-0021 Memória universal, checkpoints e protocolo obrigatório para qualquer IA
- ADR-0022 Objetivos artísticos permanentes
- ADR-0023 Portfólio demonstrativo de 4 sites, ordem e referências estéticas
- ADR-0024 Roadmap v1 (fases F0–F9) aprovado com ordem de execução
- ADR-0025 Requisitos universais de todos os sites: idioma pt-BR e assinatura
- ADR-0026 Decisões complementares de 2026-12-17 (Prismic, staging, Nuxt, validador, segurança, isolamento)
- ADR-0027 Commit LOCAL inicial do premium-react-engine como ponto de recuperação
- ADR-0028 Roadmap oficial F0→F1→F3→F4→F2→F5→F6→F7→F8→F9 e início da F1 pelo Antigravity
- ADR-0029 Figma como ferramenta de direção artística e planejamento visual (MCP em validação)
- ADR-0030 F3 passa a ser vitaminas em gomas e todos os produtos demonstrativos usam so a marca S. Tarif
- ADR-0031 Direcao artistica universal de todos os sites
- ADR-0033 Proposta D — Fusão Fluida Integrada (60% Fluidez, 30% Pureza, 10% Prisma) para o Site 01 S. Tarif
- ADR-0034 Direcao artistica 3D realista S. Tarif (Cycles/AgX, Luz B hero e pipeline WebGL)
- ADR-0035 Priorizacao de entrega funcional web e backlog de 9 refinamentos artisticos adiados
- ADR-0036 Diretriz universal de conteudo comercial e direcao artistica dos sites demonstrativos
- ADR-0037 Nova diretriz artistica universal de minimalismo e leveza para todos os proximos sites
- ADR-0038 Generant 4GDR-500B como padrao minimo de qualidade do catalogo 3D
- ADR-0039 Repositorio unico publico, com pacote privado para o que nao pode ser publicado
- ADR-0040 Limites oficiais de linhas por responsabilidade principal
- ADR-0041 Diretriz permanente de máxima autonomia dos agentes
- ADR-0042 Diretriz permanente de economia de tokens

## Responsabilidades
- Antigravity: Blender MCP; FreeCAD; Produção e processamento de modelos; Materiais; Iluminação; Acabamento artístico; Renders; Desenvolvimento visual; Implementação de animações; Interfaces comerciais; Revisão técnica quando Claude implementa
- ChatGPT: Planejamento de missões; Elaboração de prompts; Revisão de resultados; Auditoria comparativa; Direção artística; Investigação de alternativas; Visão geral do projeto
- Claude Code: Engenharia gráfica; Auditoria independente; Validadores; Automação; Análise de GLB; Otimização; Ferramentas de diagnóstico; Arquitetura; Memória permanente; Revisão técnica do trabalho do Antigravity
- Samuel Tarif: Decisões comerciais; Priorização; Fornecimento de materiais; Aprovação de planejamento; Aprovação estética; Autorização de gastos; Autorização de publicação

## Como recuperar mais informação
- Nível 1 (sempre): `PROJECT-MEMORY/CONTEXTO-RAPIDO.md` e `00-LEIA-PRIMEIRO.md`.
- Nível 2 (por tarefa): `memoria preflight --mission <ID>`, `memoria errors --tag <tag>`, `requisitos/`, `decisoes/INDICE.md`, `planos-futuros/`.
- Nível 3 (histórico): `docs/` (auditorias e relatórios), `prompts/`, `historico/`.
- Protocolo de aprovação: `15-PROTOCOLO-DE-APROVACAO.md`. Nunca registrar aprovação humana sem manifestação explícita de Samuel.
- Sem acesso ao disco: peça a Samuel o pacote `REA-SITES-CONTEXTO-*.zip` (pasta `PROJECT-MEMORY/exports/`) ou arquivos específicos.
