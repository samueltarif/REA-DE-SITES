<!-- GERADO AUTOMATICAMENTE pela CLI da memória (build). NÃO EDITE: fonte = data/ -->
# Contexto rápido (Nível 1)

> Projeto: REA SITES — Premium 3D Studio · gerado em 2026-12-23T05:01:53-03:00 · revisão da memória 709 · hash-dados: 573fea5f8e07c4da
> Se o hash não coincidir com `memoria status`, regenere com `memoria build`.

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

## Como recuperar mais informação
- Nível 1 (sempre): `PROJECT-MEMORY/CONTEXTO-RAPIDO.md` e `00-LEIA-PRIMEIRO.md`.
- Nível 2 (por tarefa): `memoria preflight --mission <ID>`, `memoria errors --tag <tag>`, `requisitos/`, `decisoes/INDICE.md`, `planos-futuros/`.
- Nível 3 (histórico): `docs/` (auditorias e relatórios), `prompts/`, `historico/`.
- Protocolo de aprovação: `15-PROTOCOLO-DE-APROVACAO.md`. Nunca registrar aprovação humana sem manifestação explícita de Samuel.
