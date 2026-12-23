<!-- GERADO AUTOMATICAMENTE pela CLI da memória (build). NÃO EDITE: fonte = data/ -->
# Contexto universal para qualquer IA

> Projeto: REA SITES — Premium 3D Studio · gerado em 2026-12-23T05:01:53-03:00 · revisão da memória 709 · hash-dados: 573fea5f8e07c4da
> Documento autossuficiente para qualquer IA, sem histórico de conversa. Se o hash divergir de `memoria status`, rode `memoria build`.

## Como usar
Leia este arquivo inteiro antes de agir. Depois siga [PROTOCOLO-CONTINUIDADE-IA.md](PROTOCOLO-CONTINUIDADE-IA.md) e confira [CHECKPOINT-ATUAL.md](CHECKPOINT-ATUAL.md). Sem acesso ao disco, peça a Samuel o pacote `PROJECT-MEMORY/exports/REA-SITES-CONTEXTO-*.zip`.

## Identidade
REA SITES — Premium 3D Studio, repositório https://github.com/samueltarif/REA-DE-SITES (Samuel decidiu em 2026-12-22 que ele deve ser privado). Responsável humano, proprietário das decisões e aprovador final: Samuel Tarif. Agentes: Claude Code, Antigravity e ChatGPT. Orçamento adicional: R$ 0,00.

## Objetivo comercial
O projeto REA SITES pretende construir uma infraestrutura profissional e reutilizável para desenvolvimento de sites comerciais tridimensionais premium.

O objetivo comercial de Samuel Tarif é desenvolver e vender sites, sistemas e serviços tecnológicos utilizando IA, reduzindo a dependência de programação e modelagem manual avançada.

O usuário possui conhecimento limitado de programação profissional e deseja operar a infraestrutura principalmente por meio de prompts e aprovação visual.

O usuário deseja utilizar essa infraestrutura em diversos clientes e segmentos. O projeto não deverá ficar limitado à instrumentação industrial.

## Prioridades atuais (decididas por Samuel)
- Objetivo imediato: produzir de três a quatro sites demonstrativos com qualidade artística e comercial premium.
- Revisão completa de segurança, atualização de dependências e tratamento de vulnerabilidades: depois da aprovação visual dos protótipos e antes de comercializar ou publicar.
- Vulnerabilidades identificadas continuam pendências abertas: não encerrar, apagar nem classificar como resolvidas (ERR-0039).
- Todos os produtos dos sites demonstrativos devem ter identidade visual original.
- A experiência original de açaí é prova de conceito obrigatória da evolução artística (REQ-ACAI, 28 itens).
- Requisitos universais em todos os sites: pt-BR integral e assinatura "Design e desenvolvimento por S. Tarif" no rodapé (ADR-0025).

## Direção tecnológica
- Decisão: Arquitetura do projeto Fizzi como referência tecnológica principal dos sites comerciais 3D (ACEITA (decisão de Samuel); Samuel Tarif, 2026-12-17; PRM-0011 §3; ADR-0019)
- Pilha principal: Next.js, React, TypeScript, Three.js, React Three Fiber, Drei, GSAP, ScrollTrigger, Zustand, Tailwind CSS, Blender, FreeCAD, GLSL, gltfjsx, Asset Validator.
- Base de código: premium-react-engine/ (M-03.1C; aguarda revisão visual de Samuel).
- Preservado: premium-web-lab/ (Nuxt) e seus laboratórios: patrimônio técnico reutilizável.
- Preservado: 3d-toolchain/ e asset-validator, biblioteca-3d/, ferramentas/ e skills/.
- Limite: A adoção não autoriza migrações, publicação nem substituição dos projetos anteriores.
- Limite: Nenhuma tecnologia, ferramenta ou projeto existente é excluído.

## Arquitetura atual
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

## Estado das missões
| ID | Missão | Estado | Técnica | Revisão humana | Autorização |
|---|---|---|---|---|---|
| M-00.1 | Memória permanente, governança multiagente e aprovação humana | APROVADA | sim | REGISTRADA | APROVADO |
| M-00.1A | Sincronização da memória permanente e reconciliação do roadmap | APROVADA | sim | REGISTRADA | APROVADO |
| M-00.1B | Registro das aprovações de Samuel, requisitos universais (pt-BR e assinatura) e commit local inicial | AGUARDANDO_REVISAO_HUMANA | sim | PENDENTE | APROVADO |
| M-00.1C | Oficialização do roadmap, autorização da F1, Figma e transferência ao Antigravity | AGUARDANDO_REVISAO_HUMANA | sim | PENDENTE | APROVADO |
| M-01 | Investigação técnica e referências | AGUARDANDO_REVISAO_HUMANA | sim | NAO_REGISTRADA | NAO_REGISTRADA |
| M-02 | Arquitetura gráfica e laboratórios | AGUARDANDO_REVISAO_HUMANA | sim | NAO_REGISTRADA | NAO_REGISTRADA |
| M-ORG | Reorganização do workspace D:\REA SITES | AGUARDANDO_REVISAO_HUMANA | sim | NAO_REGISTRADA | NAO_REGISTRADA |
| M-02.5 | Pipeline CAD, Blender e integração gráfica | AGUARDANDO_REVISAO_HUMANA | sim | NAO_REGISTRADA | NAO_REGISTRADA |
| M-03 | Montagem, desmontagem, VFX experimentais e primeira experiência comercial | AGUARDANDO_REVISAO_HUMANA | sim | NAO_REGISTRADA | NAO_REGISTRADA |
| M-03.1A | Pesquisa autônoma de recursos gratuitos, biblioteca PBR, HDRIs e experimentos | AGUARDANDO_REVISAO_HUMANA | sim | NAO_REGISTRADA | NAO_REGISTRADA |
| M-03.1B.0 | Auditoria independente CAD -> Blender -> GLB -> Three.js | AGUARDANDO_REVISAO_HUMANA | sim | NAO_REGISTRADA | NAO_REGISTRADA |
| M-03.1B.1 | Validador técnico de assets GLB | AGUARDANDO_REVISAO_HUMANA | sim | NAO_REGISTRADA | NAO_REGISTRADA |
| M-03.1B.2 | Correção das texturas PBR pretas | AGUARDANDO_REVISAO_HUMANA | sim | PENDENTE | NAO_REGISTRADA |
| M-03.1B.3 | Comparador gráfico profissional e cena de referência única | PLANEJADA | não | NAO_APLICAVEL | NAO_AUTORIZADA |
| M-03.1B.4 | Correção do processamento geométrico CAD | PLANEJADA | não | NAO_APLICAVEL | NAO_AUTORIZADA |
| M-03.1B.5 | Baking e transferência de materiais Blender -> WebGL | PLANEJADA | não | NAO_APLICAVEL | NAO_AUTORIZADA |
| M-03.1B.6 | Compressão e otimização de modelos | PLANEJADA | não | NAO_APLICAVEL | NAO_AUTORIZADA |
| M-03.1B.7 | Correções da engine gráfica | PLANEJADA | não | NAO_APLICAVEL | NAO_AUTORIZADA |
| M-03.1B.8 | Validação técnica e aprovação visual independente | PLANEJADA | não | NAO_APLICAVEL | NAO_AUTORIZADA |
| M-03.1C | Base gráfica R3F baseada no Fizzi (premium-react-engine) | AGUARDANDO_REVISAO_HUMANA | sim | PENDENTE | NAO_REGISTRADA |
| M-F1 | F1 — Estabilização local do motor Fizzi (premium-react-engine) | APROVADA | sim | REGISTRADA | APROVADO |
| M-F3.1 | F3.1 — Direção artística e propostas visuais | APROVADA | sim | REGISTRADA | APROVADO |
| M-F3.1A | F3.1A — Laboratório de Realismo e Produção Artística 3D | APROVADA | sim | REGISTRADA | APROVADO |
| M-F3.2 | F3.2 — Identidade visual, logotipo e embalagem | APROVADA | sim | REGISTRADA | APROVADO |
| M-F3.3 | F3.3 — Modelagem tridimensional do frasco | AGUARDANDO_REVISAO_HUMANA | sim | REGISTRADA | APROVADO |
| M-F3.4 | F3.4 — Gomas, frutas e materiais orgânicos | AGUARDANDO_REVISAO_HUMANA | sim | REGISTRADA | APROVADO |
| M-F3.4A | F3.4A — Correções, estabilização, regressão e auditoria pós-implementação | AGUARDANDO_REVISAO_HUMANA | sim | REGISTRADA | APROVADO |
| M-F3.5 | F3.5 — Líquidos, partículas e efeitos especiais | AGUARDANDO_REVISAO_HUMANA | sim | REGISTRADA | APROVADO |
| M-F3.6 | F3.6 — Desenvolvimento e animações | AGUARDANDO_REVISAO_HUMANA | sim | REGISTRADA | APROVADO |
| M-F3.7 | F3.7 — Otimização desktop e mobile | AGUARDANDO_REVISAO_HUMANA | sim | REGISTRADA | APROVADO |
| M-F3.7A | F3.7A — Transições visuais e auditoria independente | AGUARDANDO_REVISAO_HUMANA | sim | REGISTRADA | APROVADO |
| M-F3.8 | F3.8 — Auditoria independente | APROVADA | sim | REGISTRADA | APROVADO |
| M-F3.9 | F3.9 — Aprovação estética final | APROVADA | sim | REGISTRADA | APROVADO |
| M-PILOTO | Site piloto antecipado | PLANEJADA | não | NAO_APLICAVEL | NAO_AUTORIZADA |
| M-03.2 | Reconstrução 3D assistida por fotografias, desenhos e documentação | PLANEJADA | não | NAO_APLICAVEL | NAO_AUTORIZADA |
| M-04 | Animações cinematográficas, montagem, desmontagem e câmera | PLANEJADA | não | NAO_APLICAVEL | NAO_AUTORIZADA |
| M-F4.1 | F4.1 — Refinamento artístico e realismo industrial da válvula criogênica | APROVADA | sim | REGISTRADA | APROVADO |
| M-F4.2 | F4.2 — Realismo fotorrealista da geada criogênica | APROVADA | sim | REGISTRADA | APROVADO |
| M-F2 | F2 consolidada - validação da válvula v3 para o Site 02 | AGUARDANDO_REVISAO_HUMANA | sim | PENDENTE | APROVADO |
| M-05 | Líquidos, água, gases, vapor, partículas e VFX | PLANEJADA | não | NAO_APLICAVEL | NAO_AUTORIZADA |
| M-F5 | F5 - Site 02 S. Tarif Industrial completo | APROVADA | sim | REGISTRADA | APROVADO |
| M-05.1 | Efeitos criogênicos, congelamento e condensação | PLANEJADA | não | NAO_APLICAVEL | NAO_AUTORIZADA |
| M-F5.1 | Site 02: volante HEROSE e correcoes visuais da 01321.2533.002 | APROVADA | sim | REGISTRADA | APROVADO |
| M-05.2 | Modelagem orgânica, alimentos e fluidos viscosos (açaí) | PLANEJADA | não | NAO_APLICAVEL | NAO_AUTORIZADA |
| M-CAT-02 | Catalogo industrial, item 02: estudo 3D da HEROSE 01331.2533.000 | APROVADA | sim | REGISTRADA | APROVADO |
| M-CAT-09 | Catalogo industrial, item 09: regulador Generant 4GDR-500B-V-C e laboratorio do catalogo | AGUARDANDO_REVISAO_HUMANA | sim | REGISTRADA | APROVADO |
| M-CAT-09.1 | Catalogo industrial, item 09: ajuste visual do Generant 4GDR-500B-V-C em tres areas | AGUARDANDO_REVISAO_HUMANA | sim | REGISTRADA | APROVADO |
| M-PORT-01 | Preparar o projeto para continuar em outro computador | AGUARDANDO_REVISAO_HUMANA | sim | PENDENTE | APROVADO |
| M-CAT-09.2 | Corrigir a borracha do obturador no Generant | APROVADA | sim | REGISTRADA | APROVADO |
| M-06 | Engine gráfica compartilhada e componentes reutilizáveis | PLANEJADA | não | NAO_APLICAVEL | NAO_AUTORIZADA |
| M-07 | Direção artística, identidade visual e scroll cinematográfico | PLANEJADA | não | NAO_APLICAVEL | NAO_AUTORIZADA |
| M-08 | Skills especializadas e automação da produção | PLANEJADA | não | NAO_APLICAVEL | NAO_AUTORIZADA |
| M-09 | Sites comerciais completos e portfólio | PLANEJADA | não | NAO_APLICAVEL | NAO_AUTORIZADA |
| M-10 | Automação da produção de sites para múltiplos clientes | PLANEJADA | não | NAO_APLICAVEL | NAO_AUTORIZADA |
| M-F4 | F4 - Site 02 S. Tarif Industrial: valvula criogenica, gelo 3D e direcao artistica | APROVADA | sim | REGISTRADA | APROVADO |

Em andamento: nenhuma.
Próxima planejada por numeração (NÃO autorizada): M-03.1B.3 — Comparador gráfico profissional e cena de referência única (fase F2).
Ordem oficial de fases aprovada por Samuel (ADR-0024, ADR-0028): F0 → F1 → F3 → F4 → F2 → F5 → F6 → F7 → F8 → F9. Fase AUTORIZADA: F1 — Estabilização local do motor Fizzi (missão M-F1, APR-0011, executor Antigravity). Fase AUTORIZADA: F3 — Site 01 — Vitaminas em gomas (marca S. Tarif) (missão M-F3.1 (somente F3.1; F3.2–F3.9 NÃO autorizadas), APR-0014, executor Antigravity (aguardando briefing artístico)). Próxima fase depois dela: F3 — Site 01, vitaminas em gomas da marca S. Tarif (autorizada somente F3.1 via APR-0014; aguardando briefing artístico) (NÃO autorizada).

## Erros conhecidos (P0/P1 abertos)
- ERR-0001 [P0/DEFEITO] Texturas PBR procedurais pretas (normal map e metallic-roughness zerados) — EM_CORRECAO
- ERR-0006 [P1/DEFEITO] Borracha com aparência metálica — PARCIALMENTE_CORRIGIDO
- ERR-0007 [P1/DEFEITO] Propriedades procedurais perdidas na exportação glTF (ShaderNodeMix, MapRange, projeção BOX) — ABERTO
- ERR-0008 [P1/DEFEITO] Normais de shading divididas em ângulos rasos (Generant) — ABERTO
- ERR-0009 [P1/DEFEITO] Superfícies CAD facetadas: decimação antes do weld e EdgeSplit inadequado — ABERTO
- ERR-0010 [P1/DEFEITO] Tangentes inválidas e triângulos degenerados — ABERTO
- ERR-0011 [P1/DEFEITO] Reflexos metálicos excessivamente escuros nos flanges — ABERTO
- ERR-0012 [P1/DEFEITO] Bronze com desgaste exagerado e escala inadequada de microtexturas — ABERTO
- ERR-0013 [P1/DEFEITO] Ausência de sombras de contato; câmera de sombra fixa — ABERTO
- ERR-0014 [P1/DEFEITO] Divergência entre tone mappers, exposição e ambiente (PMREM x HDRI) — ABERTO
- ERR-0015 [P1/DEFEITO] Câmera distante: produto ocupa área pequena da tela — ABERTO
- ERR-0017 [P1/DEFEITO] Componentes cortados na vista desmontada e possíveis colisões — ABERTO
- ERR-0023 [P1/DEFEITO] Comparador usando o mesmo GLB em modos diferentes (metodologia inválida) — ABERTO
- ERR-0029 [P1/DEFEITO] Coerência VFX: fluxo durante desmontagem, vapor parecendo vazamento e fluxo com válvula fechada — ABERTO
- ERR-0030 [P1/DECISAO_DE_DESIGN] Interface comercial técnica demais, excesso de controles no mobile e perda de legibilidade do produto — ABERTO
- ERR-0039 [P1/RISCO] 53 vulnerabilidades npm audit no premium-react-engine (4 críticas, 23 altas) — ABERTO
- ERR-0057 [P1/DEFEITO] Verificadores de idioma nao cobrem SVG vetorizado, imagens, texturas, canvas e 3D (falso PASS) — ABERTO
- ERR-0061 [P1/DEFEITO] Produto tridimensional apresentado dentro de uma fotografia retangular desconectada do ambiente — ABERTO
- ERR-0072 [P1/DEFEITO] Travamento de 0,5 a 1,2 s ao trocar iluminacao (materiais recriados e recompilados) — PARCIALMENTE_CORRIGIDO
- ERR-0073 [P1/DEFEITO] Carga de 12,5 MB no celular: HDRI 2K de 6,2 MB e GLB Desktop pre-carregado sem uso — PARCIALMENTE_CORRIGIDO
- ERR-0074 [P1/DEFEITO] Trabalho F3.3/F3.4 do premium-react-engine sem checkpoint Git e fora de qualquer backup — ABERTO
- ERR-0075 [P1/DEFEITO] Vidro e agua ilegiveis sobre fundo claro (Lavanda/Porcelana) — PARCIALMENTE_CORRIGIDO
- ERR-0078 [P1/DEFEITO] Abertura desktop ~8s (5.5s GPU/PMREM/shaders + 1.92s cortina) e mediana ~30 FPS em Intel UHD 1440x900 — PARCIALMENTE_CORRIGIDO
- ERR-0081 [P1/DEFEITO] Mola de retenção misturada na válvula globo convencional — ABERTO
- ERR-0084 [P1/DEFEITO] Congelamento com aparência de tinta branca e octaedros soltos — ABERTO
- ERR-0086 [P1/DEFEITO] Vista explodida cortada no topo e explosão manual instantânea — ABERTO
- ERR-0100 [P1/DEFEITO] Geometria da 4GDR-500B derivada de CAD SOMENTE_ESTUDO — ABERTO
Banco completo (inclui P2/P3, hipóteses e soluções): [erros-e-solucoes/INDICE.md](erros-e-solucoes/INDICE.md).

## Direção artística
- Apresentação publicitária de alto padrão
- Objetos tridimensionais protagonistas
- Realismo de materiais
- Microdetalhamento
- Composição cinematográfica
- Tipografia editorial
- Navegação fluida
- Minimalismo
- Interações sofisticadas
- Narrativa visual controlada pelo scroll
- Movimentação reversível
- Transições contínuas
- Experiências desktop e mobile
- Estética premium
- Composição clean
- Liberdade criativa das IAs
- Identidade visual original
- Paletas de cores sofisticadas
- Tipografia profissional
- Iluminação cinematográfica
- Materiais tridimensionais realistas
- Máxima riqueza de animações tecnicamente viáveis
- Fluidez e acessibilidade
- Produto visível na primeira tela mobile
- Integração total do produto 3D ao ambiente (REQ-AMB: proibido fundo retangular, cartão, moldura, cantos arredondados ou borda de canvas; fundo contínuo, vidro transparente real, sombra de contato e planos de profundidade)

### Objetivos artísticos permanentes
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

## Planejamento dos sites demonstrativos
Situação: **APROVADO** — Planejamento aprovado por Samuel; não autoriza iniciar nenhum site. Identidade visual original em todos; REQ-ACAI (28 itens) preservado integralmente; todos em pt-BR e com a assinatura (ADR-0025).

| Site | Segmento | Inspiração de qualidade | Foco técnico |
|---|---|---|---|
| Site 01 | Vitaminas em gomas | Fizzi como referência tecnológica (REF-0011); Lamari apenas como referência de categoria, sem marca, fotos, embalagens ou depoimentos | Frasco transparente e tampa com rosca animada, gomas translúcidas elásticas com colisões, frutas, gotas, líquidos viscosos, respingos, partículas e microbolhas, scroll reversível e câmera cinematográfica |
| Site 02 | Industrial | Referência estética Lumette Calibre (REF-0001) | Montagem e desmontagem, metais, líquidos e gases coerentes com o estado mecânico |
| Site 03 | Perfumes e cosméticos | Referências estéticas Copper & Main (REF-0005) e Nadir (REF-0006) | Vidro, transparência, refração e iluminação cinematográfica |
| Site 04 | Açaí | Referência estética Lumette Sola (REF-0002) | REQ-ACAI integral (28 itens), fluidos viscosos, frutas e ingredientes 3D |

Requisitos do açaí: 28 itens obrigatórios em REQ-ACAI (Missão 05.2), preservados integralmente.

## Requisitos universais de todos os sites (obrigatórios, Samuel Tarif)
- **Idioma (pt-BR):** todo site integralmente em português brasileiro: títulos, descrições, menus, navegação, botões, CTAs, formulários, validações, mensagens de erro, animações, interfaces 3D, carregamento, SEO, metadados, acessibilidade, alt, datas/moedas/números no formato brasileiro e embalagens/rótulos das marcas autorais; documento com <html lang="pt-BR">. Exceções só para nomes próprios, marcas e termos técnicos quando necessários.
- **Assinatura:** "Design e desenvolvimento por S. Tarif" — obrigatória em todo site (inclusive demonstrativos), no rodapé, visível em computador e celular, legível e acessível, discreta, elegante, na identidade visual do projeto e preparada para um link futuro ao portfólio de Samuel.
- Critério de aprovação: nenhum site é apresentado a Samuel para aprovação sem pt-BR integral e sem a assinatura verificados (verificador estático + em execução em 1440×900 e 390×844).
- Remover ou alterar REQ-IDI/REQ-ASS exige aprovação ALTERACAO_REQUISITO de Samuel; `memoria validate` acusa FAIL se sumirem da memória, dos contextos, das regras ou das instruções dos agentes.
- Verificação: `memoria validate` (presença na memória) e `ferramentas/verificar-requisitos-site/ (verificar_estatico.py e verificar_execucao.mjs)` (no site). Grupos: REQ-IDI, REQ-ASS. Evidência: PRM-0012 §3 (Samuel Tarif, 2026-12-17).

## Restrições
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
- Prototipagem: execução local isolada (127.0.0.1); não expor servidores publicamente.
- Prototipagem: não usar credenciais de produção nem dados reais de clientes.
- Prototipagem: corrigir só os problemas indispensáveis à execução local segura.
- Sem deploy, sem promover assets de staging e sem commits sem pedido explícito de Samuel.
- Decisões complementares (ADR-0026): Prismic opcional; GLBs industriais corrigidos em staging, sem promover modelos públicos; Nuxt preservado como laboratório; validador de assets preservado; vulnerabilidades preservadas até a F8.

## Último checkpoint
CKP-0130 · missão M-CAT-09.2 · 2026-12-23T05:01:49-03:00 · Antigravity

Etapa: Aprovacao formal (APR-0061/0062), encerramento oficial, backup complementar e preparacao de commit/push

Ponto de retomada: Aguardar proximo prompt de Samuel Tarif antes de iniciar qualquer nova missao.

## Próximo passo autorizado
Nenhum. F3 (Site 01) encerrada; M-F4.2 APROVADA com ressalvas (APR-0044; commit local 03284bb). M-F4 e M-F4.1 aguardam revisao de Samuel. A F2 e obrigatoria antes da F5.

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
- ADR-0017 Memória permanente local (JSON + Markdown + CLI Python stdlib) (PROPOSTA)
- ADR-0018 Adoção de WebGPU (PROPOSTA)
- ADR-0032 Proposta artística do Site 01 (S. Tarif — Vitaminas em Gomas): Pureza, Prisma (recomendada) e Fluidez (PROPOSTA)

## Onde aprofundar
- Roadmap proposto e matriz: [16-DIRECAO-ESTRATEGICA-E-ROADMAP-PROPOSTO.md](16-DIRECAO-ESTRATEGICA-E-ROADMAP-PROPOSTO.md)
- Requisitos: [02-REQUISITOS-OBRIGATORIOS.md](02-REQUISITOS-OBRIGATORIOS.md) · decisões: [decisoes/INDICE.md](decisoes/INDICE.md) · aprovações: [15-PROTOCOLO-DE-APROVACAO.md](15-PROTOCOLO-DE-APROVACAO.md)
- Relatórios técnicos: `docs\` (um diretório por missão).
