<!-- GERADO AUTOMATICAMENTE pela CLI da memória (build). NÃO EDITE: fonte = data/project.json -->
# 16 — Direção estratégica e roadmap proposto

> Documento gerado · revisão da memória 699 · hash-dados: ed5a1ad36cfdec5e · gerado em 2026-12-22T17:11:14-03:00
> Para alterar, edite os registros em `data/` pela CLI e rode `build`.

Roadmap **aprovado por Samuel** (APR-0008, ADR-0024 ACEITA (PRM-0012 §2); oficialização e início da F1: APR-0011, ADR-0028 ACEITA (Samuel Tarif, 2026-12-17, PRM-0013)). Ordem de execução das fases: F0 → F1 → F3 → F4 → F2 → F5 → F6 → F7 → F8 → F9. A aprovação do planejamento NÃO autoriza iniciar fases: cada fase exige autorização explícita (approval record INICIO). Identificadores históricos preservados; o detalhamento por missão continua em [06-ROADMAP-COMPLETO.md](06-ROADMAP-COMPLETO.md).

## Prioridades decididas por Samuel
- Objetivo imediato: produzir de três a quatro sites demonstrativos com qualidade artística e comercial premium.
- Revisão completa de segurança, atualização de dependências e tratamento de vulnerabilidades: depois da aprovação visual dos protótipos e antes de comercializar ou publicar.
- Vulnerabilidades identificadas continuam pendências abertas: não encerrar, apagar nem classificar como resolvidas (ERR-0039).
- Todos os produtos dos sites demonstrativos devem ter identidade visual original.
- A experiência original de açaí é prova de conceito obrigatória da evolução artística (REQ-ACAI, 28 itens).
- Requisitos universais em todos os sites: pt-BR integral e assinatura "Design e desenvolvimento por S. Tarif" no rodapé (ADR-0025).

## Regras durante a prototipagem
- Prototipagem: execução local isolada (127.0.0.1); não expor servidores publicamente.
- Prototipagem: não usar credenciais de produção nem dados reais de clientes.
- Prototipagem: corrigir só os problemas indispensáveis à execução local segura.
- Sem deploy, sem promover assets de staging e sem commits sem pedido explícito de Samuel.
- Decisões complementares (ADR-0026): Prismic opcional; GLBs industriais corrigidos em staging, sem promover modelos públicos; Nuxt preservado como laboratório; validador de assets preservado; vulnerabilidades preservadas até a F8.

## Direção tecnológica
- Decisão: Arquitetura do projeto Fizzi como referência tecnológica principal dos sites comerciais 3D (ACEITA (decisão de Samuel); Samuel Tarif, 2026-12-17; PRM-0011 §3; ADR-0019)
- Pilha principal: Next.js, React, TypeScript, Three.js, React Three Fiber, Drei, GSAP, ScrollTrigger, Zustand, Tailwind CSS, Blender, FreeCAD, GLSL, gltfjsx, Asset Validator.
- Base de código: premium-react-engine/ (M-03.1C; aguarda revisão visual de Samuel).
- Preservado: premium-web-lab/ (Nuxt) e seus laboratórios: patrimônio técnico reutilizável.
- Preservado: 3d-toolchain/ e asset-validator, biblioteca-3d/, ferramentas/ e skills/.
- Limite: A adoção não autoriza migrações, publicação nem substituição dos projetos anteriores.
- Limite: Nenhuma tecnologia, ferramenta ou projeto existente é excluído.

## Objetivos artísticos permanentes
- Sites comerciais premium 3D.
- Direção artística original.
- Experiências inspiradas na qualidade dos projetos Lumette (Sola, Calibre, Copper & Main, Nadir), sem copiar código, marcas ou recursos.
- Modelagem industrial e orgânica.
- Materiais PBR realistas.
- Animações cinematográficas.
- Montagem e desmontagem.
- Animações sincronizadas ao scroll.
- Líquidos, gases, vapor e partículas.
- Fluidos viscosos.
- Frutas e alimentos tridimensionais.
- Embalagens e identidade visual.
- Configuradores interativos.
- Otimização para computadores e celulares.
- Recursos gratuitos, produzidos internamente ou devidamente licenciados.
- Os 28 requisitos da Missão 05.2 (REQ-ACAI) preservados integralmente.
- A experiência original de açaí permanece prova de conceito obrigatória da evolução artística.
- Site 01 (F3): vitaminas em gomas da marca S. Tarif — objetivos artísticos em planos-futuros/F3-VITAMINAS-EM-GOMAS.md (PRM-0014).

## Portfólio demonstrativo
Situação: **APROVADO** — Planejamento aprovado por Samuel; não autoriza iniciar nenhum site. Identidade visual original em todos; REQ-ACAI (28 itens) preservado integralmente; todos em pt-BR e com a assinatura (ADR-0025).

| Site | Segmento | Inspiração de qualidade | Foco técnico |
|---|---|---|---|
| Site 01 | Vitaminas em gomas | Fizzi como referência tecnológica (REF-0011); Lamari apenas como referência de categoria, sem marca, fotos, embalagens ou depoimentos | Frasco transparente e tampa com rosca animada, gomas translúcidas elásticas com colisões, frutas, gotas, líquidos viscosos, respingos, partículas e microbolhas, scroll reversível e câmera cinematográfica |
| Site 02 | Industrial | Referência estética Lumette Calibre (REF-0001) | Montagem e desmontagem, metais, líquidos e gases coerentes com o estado mecânico |
| Site 03 | Perfumes e cosméticos | Referências estéticas Copper & Main (REF-0005) e Nadir (REF-0006) | Vidro, transparência, refração e iluminação cinematográfica |
| Site 04 | Açaí | Referência estética Lumette Sola (REF-0002) | REQ-ACAI integral (28 itens), fluidos viscosos, frutas e ingredientes 3D |

## Roadmap proposto (versão 1, APROVADO_OFICIAL, Claude Code (M-00.1A), a partir das diretrizes de Samuel, 2026-12-17)

Roadmap OFICIAL aprovado por Samuel (ADR-0024; oficializado em PRM-0013, ADR-0028): F0 → F1 → F3 → F4 → F2 → F5 → F6 → F7 → F8 → F9. M-F1 APROVADA com ressalvas (APR-0012; commit local 34a0f04); ADR-0030 e ADR-0031 ACEITAS (APR-0013). Início da F3 autorizado EXCLUSIVAMENTE para M-F3.1 (APR-0014); M-F3.2–M-F3.9 e demais fases seguem não autorizadas.

### F0 — Governança e memória

**Objetivo:** Memória fiel ao estado real e continuidade entre agentes.

**Missões existentes envolvidas:** M-00.1, M-00.1A

**Entrega:** Memória sincronizada, contexto universal, checkpoints.

**Portão:** Revisão de Samuel da M-00.1 e da M-00.1A.

### F1 — Estabilização local do motor Fizzi

**Objetivo:** Base R3F confiável para prototipar, sem expor nada publicamente.

**Missões existentes envolvidas:** M-03.1C, M-F1

**Itens novos propostos (sem ID oficial):**
- Checkpoint Git inicial do premium-react-engine: FEITO na M-00.1B (commit LOCAL autorizado por Samuel, ADR-0027)
- Medição de FPS da página / em GPU física e em celular real (ERR-0041, ERR-0042)
- Verificação da hipótese de cor ao voltar ao topo (ERR-0040)
- Inventário de licenças dos recursos do Fizzi (ERR-0044)
- Somente correções indispensáveis à execução local segura (sem atualização ampla de dependências)

**Entrega:** Base R3F estável, medida e com checkpoint local 34a0f04 (sobre 8c5fe5d).

**Portão:** M-F1 APROVADA com ressalvas por Samuel em 2026-12-17 (APR-0012, PRM-0015). Ressalvas em aberto: ERR-0054..ERR-0060, ERR-0042 e ERR-0039.

**Autorização de início:** APROVADO (APR-0011, missão M-F1, executor Antigravity, 2026-12-17)

### F3 — Site 01 — Vitaminas em gomas (marca S. Tarif)

**Objetivo:** Primeiro site demonstrativo autoral: produto fictício de vitaminas em gomas da marca única S. Tarif (ADR-0030 ACEITA); Fizzi (premium-react-engine) só como referência tecnológica.

**Missões existentes envolvidas:** M-F3.1, M-F3.2, M-F3.3, M-F3.4, M-F3.5, M-F3.6, M-F3.7, M-F3.8, M-F3.9, M-PILOTO, M-07

**Itens novos propostos (sem ID oficial):**
- F3.1 — Direção artística e propostas visuais (AUTORIZADA via APR-0014; aguarda briefing artístico de Samuel)
- F3.2 — Identidade visual, logotipo e embalagem (NÃO autorizada)
- F3.3 — Modelagem tridimensional do frasco (NÃO autorizada)
- F3.4 — Gomas, frutas e materiais orgânicos (NÃO autorizada)
- F3.5 — Líquidos, partículas e efeitos especiais (NÃO autorizada)
- F3.6 — Desenvolvimento e animações (NÃO autorizada)
- F3.7 — Otimização desktop e mobile (NÃO autorizada; produto visível na 1ª tela mobile, ERR-0055/0056)
- F3.8 — Auditoria independente (NÃO autorizada; inclui cobertura SVG/texturas/3D e licenças, ERR-0057/0058/0059)
- F3.9 — Aprovação estética final (NÃO autorizada)
- Preservar integralmente os 17 objetivos artísticos em planos-futuros/F3-VITAMINAS-EM-GOMAS.md

**Entrega:** Site 01 local navegável em desktop e celular.

**Portão:** Cada subetapa F3.1–F3.9 apresenta evidências visuais e aguarda revisão de Samuel antes da seguinte; aprovação estética final na F3.9.

**Autorização de início:** APROVADO (APR-0014, missão M-F3.1 (somente F3.1; F3.2–F3.9 NÃO autorizadas), executor Antigravity (aguardando briefing artístico), 2026-12-17)

### F4 — Blender avançado, materiais e animações

**Objetivo:** Qualidade Lumette repetível entre sites.

**Missões existentes envolvidas:** M-06, M-04, M-07

**Itens novos propostos (sem ID oficial):**
- Produção artística avançada no Blender (modelagem, UV, baking)
- Biblioteca reutilizável de materiais PBR
- Sistema de animações cinematográficas e de scroll (GSAP/ScrollTrigger + R3F)

**Entrega:** Componentes, materiais e animações reaproveitáveis.

**Portão:** Revisão técnica independente + aprovação de Samuel.

### F2 — Validação dos modelos industriais corrigidos

**Objetivo:** GLBs industriais aprovados tecnicamente e visualmente.

**Missões existentes envolvidas:** M-03.1B.3, M-03.1B.4, M-03.1B.5, M-03.1B.6, M-03.1B.7, M-03.1B.8

**Itens novos propostos (sem ID oficial):**
- Aplicar as correções da engine (M-03.1B.7) também ao motor R3F

**Entrega:** GLBs no orçamento COMMERCIAL_WEB (inclui ERR-0038) e comparação Blender × WebGL válida.

**Portão:** Samuel decide a promoção dos GLBs.

### F5 — Site 02 — Segundo site industrial

**Objetivo:** Montagem, desmontagem, metais, líquidos e gases.

**Missões existentes envolvidas:** M-03, M-04, M-05, M-03.2

**Entrega:** Site 02 local com VFX coerente com o estado mecânico.

**Portão:** Aprovação visual e comercial de Samuel.

### F6 — Site 03 — Terceiro site de perfumes e cosméticos

**Objetivo:** Vidro, transparência, refração e iluminação cinematográfica.

**Missões existentes envolvidas:** M-09

**Itens novos propostos (sem ID oficial):**
- Laboratório de vidro, transmissão e refração

**Entrega:** Site 03 local.

**Portão:** Aprovação visual e comercial de Samuel.

### F7 — Site 04 — Quarto site de açaí (modelagem orgânica, alimentos e fluidos viscosos)

**Objetivo:** Prova de conceito artística obrigatória com a qualidade estética do Sola.

**Missões existentes envolvidas:** M-05.1, M-05.2

**Entrega:** Site 04 cumprindo os 28 itens do REQ-ACAI.

**Portão:** Checklist REQ-ACAI integral + aprovação de Samuel.

### F8 — Segurança e dependências

**Objetivo:** Nada vai a público com vulnerabilidades críticas ou altas na execução.

**Missões existentes envolvidas:** nenhuma

**Itens novos propostos (sem ID oficial):**
- Revisão completa de segurança
- Atualização controlada da pilha (Next 15+, React 19, R3F 9, Drei 10)
- npm audit da cadeia de execução sem críticas/altas (ERR-0039)
- Licenças confirmadas (ERR-0031, ERR-0044)

**Entrega:** Relatório de segurança e dependências.

**Portão:** Obrigatório antes de qualquer publicação ou venda.

### F9 — Templates e automação

**Objetivo:** Produzir sites para clientes a partir dos demonstrativos.

**Missões existentes envolvidas:** M-08, M-09, M-10

**Entrega:** Templates, skills e automação da produção.

**Portão:** Aprovação de Samuel por etapa.

## Matriz: planejamento anterior × proposta

| Missão oficial | Título | Estado oficial | Na proposta | Mudança proposta |
|---|---|---|---|---|
| M-00.1 | Memória permanente, governança multiagente e aprovação humana | APROVADA | F0 | Aprovada por Samuel em 2026-12-17 (PRM-0012). |
| M-00.1A | Sincronização da memória permanente e reconciliação do roadmap | APROVADA | F0 | Aprovada por Samuel em 2026-12-17 (PRM-0012). |
| M-00.1B | Registro das aprovações de Samuel, requisitos universais (pt-BR e assinatura) e commit local inicial | AGUARDANDO_REVISAO_HUMANA | F0 | Nova: registro das aprovações, requisitos universais e commit local inicial (PRM-0012). |
| M-00.1C | Oficialização do roadmap, autorização da F1, Figma e transferência ao Antigravity | AGUARDANDO_REVISAO_HUMANA | F0 | Nova (PRM-0013): oficialização do roadmap, autorização da F1, Figma e transferência ao Antigravity. |
| M-01 | Investigação técnica e referências | AGUARDANDO_REVISAO_HUMANA | — | Histórica; mantida. |
| M-02 | Arquitetura gráfica e laboratórios | AGUARDANDO_REVISAO_HUMANA | — | Histórica; mantida. |
| M-ORG | Reorganização do workspace D:\REA SITES | AGUARDANDO_REVISAO_HUMANA | — | Histórica; mantida (sem número oficial). |
| M-02.5 | Pipeline CAD, Blender e integração gráfica | AGUARDANDO_REVISAO_HUMANA | — | Histórica; mantida. |
| M-03 | Montagem, desmontagem, VFX experimentais e primeira experiência comercial | AGUARDANDO_REVISAO_HUMANA | F5 | Histórica; base do Site 02. |
| M-03.1A | Pesquisa autônoma de recursos gratuitos, biblioteca PBR, HDRIs e experimentos | AGUARDANDO_REVISAO_HUMANA | — | Histórica; mantida (biblioteca de recursos reutilizada nas fases F3–F7). |
| M-03.1B.0 | Auditoria independente CAD -> Blender -> GLB -> Three.js | AGUARDANDO_REVISAO_HUMANA | — | Histórica; mantida. |
| M-03.1B.1 | Validador técnico de assets GLB | AGUARDANDO_REVISAO_HUMANA | F2 | Histórica; o validador é portão de todas as fases. |
| M-03.1B.2 | Correção das texturas PBR pretas | AGUARDANDO_REVISAO_HUMANA | F2 | Histórica; promoção dos GLBs depende de Samuel. |
| M-03.1C | Base gráfica R3F baseada no Fizzi (premium-react-engine) | AGUARDANDO_REVISAO_HUMANA | F1 | Histórica fora do roadmap; vira a base da F1. |
| M-03.1B.3 | Comparador gráfico profissional e cena de referência única | PLANEJADA | F2 | Mantida e na mesma ordem; não bloqueia mais o Site 01. Permanece vinculada à F2 (Samuel, PRM-0013). |
| M-03.1B.4 | Correção do processamento geométrico CAD | PLANEJADA | F2 | Mantida. |
| M-03.1B.5 | Baking e transferência de materiais Blender -> WebGL | PLANEJADA | F2 | Mantida. |
| M-03.1B.6 | Compressão e otimização de modelos | PLANEJADA | F2 | Mantida; inclui o tamanho de 21,86 MB (ERR-0038). |
| M-03.1B.7 | Correções da engine gráfica | PLANEJADA | F2 | Ampliada: correções também no motor R3F. |
| M-03.1B.8 | Validação técnica e aprovação visual independente | PLANEJADA | F2 | Mantida. |
| M-PILOTO | Site piloto antecipado | PLANEJADA | F3 | Reorientada: passa a ser o Site 01 (Bebida); dependência da M-03.1B.8 trocada pela F1. |
| M-03.2 | Reconstrução 3D assistida por fotografias, desenhos e documentação | PLANEJADA | F5 | Mantida; opcional para o Site 02. |
| M-04 | Animações cinematográficas, montagem, desmontagem e câmera | PLANEJADA | F4/F5 | Mantida; ganha sistema de animações reutilizável. |
| M-05 | Líquidos, água, gases, vapor, partículas e VFX | PLANEJADA | F5 | Mantida (líquidos e gases do Site 02). |
| M-05.1 | Efeitos criogênicos, congelamento e condensação | PLANEJADA | F7 | Mantida (congelamento e condensação no açaí). |
| M-05.2 | Modelagem orgânica, alimentos e fluidos viscosos (açaí) | PLANEJADA | F7 | Mantida integralmente (28 requisitos); vira o Site 04. |
| M-06 | Engine gráfica compartilhada e componentes reutilizáveis | PLANEJADA | F4 | Ampliada: engine compartilhada passa a ser o núcleo R3F (src/engine). |
| M-07 | Direção artística, identidade visual e scroll cinematográfico | PLANEJADA | F3/F4 | Mantida; direção artística original por site. |
| M-08 | Skills especializadas e automação da produção | PLANEJADA | F9 | Mantida. |
| M-09 | Sites comerciais completos e portfólio | PLANEJADA | F6/F9 | Alterada na proposta: de 3 para 3–4 projetos demonstrativos (Sites 01–04). |
| M-10 | Automação da produção de sites para múltiplos clientes | PLANEJADA | F9 | Mantida. |
| M-F1 | F1 — Estabilização local do motor Fizzi (premium-react-engine) | APROVADA | F1 | APROVADA com ressalvas por Samuel (APR-0012, PRM-0015); commit local único 34a0f04; ressalvas ERR-0054..0060, ERR-0042 e ERR-0039 preservadas em aberto. |
| M-F3.1 | F3.1 — Direção artística e propostas visuais | APROVADA | F3 | Subetapa F3.1 — Direção artística e propostas visuais; AUTORIZADA (APR-0014, aguarda briefing artístico). |
| M-F3.2 | F3.2 — Identidade visual, logotipo e embalagem | APROVADA | F3 | Subetapa F3.2 — Identidade visual, logotipo e embalagem (PLANEJADA, NÃO autorizada). |
| M-F3.3 | F3.3 — Modelagem tridimensional do frasco | AGUARDANDO_REVISAO_HUMANA | F3 | Subetapa F3.3 — Modelagem tridimensional do frasco (PLANEJADA, NÃO autorizada). |
| M-F3.4 | F3.4 — Gomas, frutas e materiais orgânicos | AGUARDANDO_REVISAO_HUMANA | F3 | Subetapa F3.4 — Gomas, frutas e materiais orgânicos (PLANEJADA, NÃO autorizada). |
| M-F3.5 | F3.5 — Líquidos, partículas e efeitos especiais | AGUARDANDO_REVISAO_HUMANA | F3 | Subetapa F3.5 — Líquidos, partículas e efeitos especiais (PLANEJADA, NÃO autorizada). |
| M-F3.6 | F3.6 — Desenvolvimento e animações | AGUARDANDO_REVISAO_HUMANA | F3 | Subetapa F3.6 — Desenvolvimento e animações (PLANEJADA, NÃO autorizada). |
| M-F3.7 | F3.7 — Otimização desktop e mobile | AGUARDANDO_REVISAO_HUMANA | F3 | Subetapa F3.7 — Otimização desktop e mobile (PLANEJADA, NÃO autorizada). |
| M-F3.8 | F3.8 — Auditoria independente | APROVADA | F3 | Subetapa F3.8 — Auditoria independente (PLANEJADA, NÃO autorizada). |
| M-F3.9 | F3.9 — Aprovação estética final | APROVADA | F3 | Subetapa F3.9 — Aprovação estética final (PLANEJADA, NÃO autorizada). |

Missões oficiais fora da matriz (mantidas sem alteração): M-CAT-02, M-CAT-09, M-CAT-09.1, M-CAT-09.2, M-F2, M-F3.1A, M-F3.4A, M-F3.7A, M-F4, M-F4.1, M-F4.2, M-F5, M-F5.1, M-PORT-01

## Decisões que aguardam Samuel
- Enviar o briefing artístico para o início da produção da F3.1 (M-F3.1 — Direção artística e propostas visuais, já autorizada via APR-0014).
- Revisar a M-00.1B (registros anteriores) e M-00.1C (roadmap oficial).
- Revisão visual da M-03.1C (base R3F do Fizzi original) e da M-03.1B.2.
- Tratamento dos 21,86 MB do valve-demo (ERR-0038) na F2; GLBs seguem em staging (ADR-0026).
- Endereço do portfólio para o link futuro da assinatura (REQ-ASS-06), quando Samuel decidir.
- Validar permissões de leitura/escrita do Figma MCP em arquivo de teste (ADR-0029), quando houver criação na F3.1/F3.2.
- Conectar Blender MCP em 127.0.0.1:9876 e validar antes da F3.3 (modelagem tridimensional do frasco).
- Aprovar visualmente cada subetapa F3.1–F3.9 antes de avançar à seguinte.
- Tratar ressalvas abertas da F1: ERR-0054..ERR-0060 na F3, medição em celular real (ERR-0042) e vulnerabilidades npm audit (ERR-0039) na F8.
