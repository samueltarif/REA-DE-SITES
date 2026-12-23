<!-- GERADO AUTOMATICAMENTE pela CLI da memória (build). NÃO EDITE: fonte = data/decisoes -->
# Registro de decisões

> Documento gerado · revisão da memória 709 · hash-dados: 573fea5f8e07c4da · gerado em 2026-12-23T05:01:53-03:00
> Para alterar, edite os registros em `data/` pela CLI e rode `build`.


## ADR-0001 — Prioridade para 3D real interativo [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-16 |
| problem | Como entregar a experiência principal? |
| context | — |
| alternatives | Vídeo de IA por scroll; sequência de imagens; 3D real |
| criteria | — |
| decision | Geometria 3D real em tempo real; vídeo de IA e sequência de imagens não substituem a experiência principal. |
| rationale | Exigência de interatividade (rotação, desmontagem, personalização). |
| consequences | Exige pipeline de assets e otimização. |
| limitations | — |
| owner | Samuel Tarif |
| evidence | Prompt Missão 00.1 (Samuel Tarif, 2026-12-16) §11 |
| supersedes | — |
| sourceLevel | SAMUEL |

## ADR-0002 — Three.js + WebGL2 como renderizador; WebGPU apenas em avaliação futura [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-15 |
| problem | Qual tecnologia de renderização? |
| context | — |
| alternatives | — |
| criteria | — |
| decision | Three.js 0.186 sobre WebGL2. |
| rationale | As 6 referências analisadas usam WebGL2 + Three.js (auditoria M-01). |
| consequences | — |
| limitations | — |
| owner | Samuel Tarif |
| evidence | docs/auditoria-3d/00-RESUMO-EXECUTIVO.md |
| supersedes | — |
| sourceLevel | RELATORIO |

## ADR-0003 — Blender como ferramenta de produção de assets [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-15 |
| problem | Ferramenta de materiais/render/export? |
| context | — |
| alternatives | — |
| criteria | — |
| decision | Blender 5.3.1 local (workspace.config.json) com Blender MCP. |
| rationale | Gratuito, scriptável e exporta glTF. |
| consequences | — |
| limitations | — |
| owner | Samuel Tarif |
| evidence | docs/missao-02-5/00-RESUMO-EXECUTIVO.md |
| supersedes | — |
| sourceLevel | RELATORIO |

## ADR-0004 — FreeCAD para CAD paramétrico [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-15 |
| problem | Como gerar peças industriais com dimensões reais? |
| context | — |
| alternatives | — |
| criteria | — |
| decision | FreeCAD 26.3.0 (freecadcmd) para B-Rep/STEP e tesselação. |
| rationale | Gratuito e paramétrico. |
| consequences | — |
| limitations | — |
| owner | Samuel Tarif |
| evidence | docs/missao-02-5/02-AUTOMACAO-FREECAD.md |
| supersedes | — |
| sourceLevel | RELATORIO |

## ADR-0005 — Preferência por recursos profissionais gratuitos com licença verificada [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-16 |
| problem | Origem dos assets? |
| context | — |
| alternatives | — |
| criteria | — |
| decision | CC0/licenças comerciais verificadas; SOMENTE_ESTUDO bloqueado em comercial. |
| rationale | Orçamento zero e segurança jurídica. |
| consequences | — |
| limitations | — |
| owner | Samuel Tarif |
| evidence | docs/missao-03-1a-asset-research/09-CLASSIFICACAO-DE-LICENCAS.md |
| supersedes | — |
| sourceLevel | RELATORIO |

## ADR-0006 — Estratégia híbrida de modelagem (CAD paramétrico + refinamento Blender + procedural) [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-16 |
| problem | Como obter peças fiéis e bonitas? |
| context | — |
| alternatives | — |
| criteria | — |
| decision | Base paramétrica no FreeCAD, refinamento e materiais no Blender, detalhes procedurais na web. |
| rationale | Combina precisão dimensional e acabamento. |
| consequences | — |
| limitations | — |
| owner | Samuel Tarif |
| evidence | docs/missao-03-assembly-vfx/00-RESUMO-EXECUTIVO.md |
| supersedes | — |
| sourceLevel | RELATORIO |

## ADR-0007 — Preservação do laboratório técnico [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-16 |
| problem | Manter rotas /lab? |
| context | — |
| alternatives | — |
| criteria | — |
| decision | Laboratórios preservados como ferramenta interna. |
| rationale | Diagnóstico e calibração contínuos. |
| consequences | — |
| limitations | — |
| owner | Samuel Tarif |
| evidence | Prompt Missão 00.1 (Samuel Tarif, 2026-12-16) §21 |
| supersedes | — |
| sourceLevel | SAMUEL |

## ADR-0008 — Separação futura entre laboratório e site comercial [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-16 |
| problem | Interfaces de laboratório foram apresentadas como site comercial. |
| context | — |
| alternatives | — |
| criteria | — |
| decision | Sites comerciais terão interface própria, sem controles técnicos de laboratório. |
| rationale | Samuel rejeitou interfaces de laboratório como site comercial. |
| consequences | — |
| limitations | Implementação futura (ainda não separada no código). |
| owner | Samuel Tarif |
| evidence | Prompt Missão 00.1 (Samuel Tarif, 2026-12-16) §10 e §21 |
| supersedes | — |
| sourceLevel | SAMUEL |

## ADR-0009 — Uso de CAD oficial somente quando autorizado [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-16 |
| problem | Usar CAD de fabricante? |
| context | — |
| alternatives | — |
| criteria | — |
| decision | Somente com licença/autorização comercial confirmada. |
| rationale | Risco jurídico. |
| consequences | — |
| limitations | — |
| owner | Samuel Tarif |
| evidence | Prompt Missão 00.1 (Samuel Tarif, 2026-12-16) §21 |
| supersedes | — |
| sourceLevel | SAMUEL |

## ADR-0010 — Validação independente de GLBs (quem implementa não aprova) [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-16 |
| problem | Assets defeituosos chegaram à produção. |
| context | — |
| alternatives | — |
| criteria | — |
| decision | Validador técnico 03.1B.1 como portão antes de promover GLB; revisão cruzada entre agentes. |
| rationale | P0 de texturas pretas passou sem detecção. |
| consequences | — |
| limitations | — |
| owner | Samuel Tarif |
| evidence | docs/missao-03-1b-1-validator/00-RESUMO-EXECUTIVO.md |
| supersedes | — |
| sourceLevel | TESTE |

## ADR-0011 — Aprovação estética exclusivamente humana [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-16 |
| problem | Quando a estética está aprovada? |
| context | — |
| alternatives | — |
| criteria | — |
| decision | Somente com inspeção visual real e aprovação de Samuel; testes e FPS não bastam. |
| rationale | Regra AGENTS.md §3. |
| consequences | — |
| limitations | — |
| owner | Samuel Tarif |
| evidence | AGENTS.md |
| supersedes | — |
| sourceLevel | SAMUEL |

## ADR-0012 — Desenvolvimento modular com limites de linhas [SUBSTITUIDA]
| Campo | Valor |
|---|---|
| date | 2026-12-16 |
| problem | Manutenção por IAs. |
| context | — |
| alternatives | — |
| criteria | — |
| decision | Lógica ≤ 200 linhas, demais ≤ 500, responsabilidade única. |
| rationale | Facilita revisão e contexto. |
| consequences | — |
| limitations | — |
| owner | Samuel Tarif |
| evidence | AGENTS.md (substituída em 2026-12-22 pela diretriz oficial de limites por responsabilidade) |
| supersedes | — |
| sourceLevel | SAMUEL |

## ADR-0013 — Orçamento adicional zero [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-16 |
| problem | Gastos. |
| context | — |
| alternatives | — |
| criteria | — |
| decision | R$ 0,00; sem compras, assinaturas ou APIs pagas. |
| rationale | Decisão do responsável. |
| consequences | — |
| limitations | — |
| owner | Samuel Tarif |
| evidence | Prompt Missão 00.1 (Samuel Tarif, 2026-12-16) §3 |
| supersedes | — |
| sourceLevel | SAMUEL |

## ADR-0014 — Separação de responsabilidades entre agentes [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-16 |
| problem | Divergência entre IAs. |
| context | — |
| alternatives | — |
| criteria | — |
| decision | Samuel decide/aprova; ChatGPT planeja; Claude Code engenharia/auditoria/validadores/memória; Antigravity produção 3D/visual. |
| rationale | Reduz conflitos e garante revisão cruzada. |
| consequences | — |
| limitations | — |
| owner | Samuel Tarif |
| evidence | Prompt Missão 00.1 (Samuel Tarif, 2026-12-16) §22 |
| supersedes | — |
| sourceLevel | SAMUEL |

## ADR-0015 — Controle de qualidade: Auto único dinâmico; manuais fixos e persistidos [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-16 |
| problem | Regressões de qualidade. |
| context | — |
| alternatives | — |
| criteria | — |
| decision | Somente Auto altera qualidade; Econômico/Alto/Ultra persistidos em localStorage. |
| rationale | Evitar reversões indesejadas. |
| consequences | — |
| limitations | — |
| owner | Samuel Tarif |
| evidence | AGENTS.md |
| supersedes | — |
| sourceLevel | RELATORIO |

## ADR-0016 — Rejeição de sites genéricos e de laboratório apresentado como site comercial [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-16 |
| problem | Entregas anteriores não atingiram a qualidade pretendida. |
| context | — |
| alternatives | — |
| criteria | — |
| decision | Rejeitar experiências genéricas; buscar padrão Calibre/Sola de forma original. |
| rationale | Decisão de Samuel. |
| consequences | — |
| limitations | — |
| owner | Samuel Tarif |
| evidence | Prompt Missão 00.1 (Samuel Tarif, 2026-12-16) §10 |
| supersedes | — |
| sourceLevel | SAMUEL |

## ADR-0017 — Memória permanente local (JSON + Markdown + CLI Python stdlib) [PROPOSTA]
| Campo | Valor |
|---|---|
| date | 2026-12-16 |
| problem | Perda de contexto entre conversas e agentes. |
| context | — |
| alternatives | — |
| criteria | — |
| decision | Registros JSON por arquivo como fonte, documentos gerados, CLI, dashboard estático e pacote ZIP portátil. |
| rationale | Sem dependências, offline, versionável. |
| consequences | — |
| limitations | Aguarda revisão humana da Missão 00.1. |
| owner | Claude Code |
| evidence | docs/missao-00-1-project-memory/01-ARQUITETURA-DA-MEMORIA.md |
| supersedes | — |
| sourceLevel | CODIGO |

## ADR-0018 — Adoção de WebGPU [PROPOSTA]
| Campo | Valor |
|---|---|
| date | 2026-12-16 |
| problem | Usar WebGPU? |
| context | — |
| alternatives | — |
| criteria | — |
| decision | Avaliar quando pertinente; não adotado. |
| rationale | Referências não usam WebGPU em produção. |
| consequences | — |
| limitations | — |
| owner | Samuel Tarif |
| evidence | Prompt Missão 00.1 (Samuel Tarif, 2026-12-16) §11 |
| supersedes | — |
| sourceLevel | PLANEJAMENTO |

## ADR-0019 — Arquitetura Fizzi como referência tecnológica principal [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-17 |
| problem | Qual arquitetura usar como base dos sites comerciais 3D? |
| context | — |
| alternatives | — |
| criteria | — |
| decision | Referência tecnológica principal: arquitetura do projeto Fizzi (Next.js, React, TypeScript, Three.js, React Three Fiber, Drei, GSAP, ScrollTrigger, Zustand, Tailwind CSS, Blender, FreeCAD, GLSL, gltfjsx, Asset Validator). premium-web-lab (Nuxt) e recursos anteriores preservados como patrimônio técnico reutilizável. |
| rationale | — |
| consequences | — |
| limitations | Não autoriza migrações, publicação nem substituição dos projetos anteriores; não exclui tecnologias, ferramentas ou projetos. |
| owner | Samuel Tarif |
| evidence | Mensagem de Samuel Tarif, 2026-12-17 08:06 BRT, texto integral em prompts/PRM-0011 §3. |
| supersedes | — |
| sourceLevel | SAMUEL |

## ADR-0020 — Prioridade: sites demonstrativos antes da revisão completa de segurança [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-17 |
| problem | O que fazer primeiro: protótipos ou segurança completa? |
| context | — |
| alternatives | — |
| criteria | — |
| decision | Objetivo imediato: 3 a 4 sites demonstrativos premium. Revisão completa de segurança e de dependências depois da aprovação visual dos protótipos e antes de comercializar/publicar. Vulnerabilidades ficam como pendências abertas. Prototipagem local isolada, sem servidores públicos, sem credenciais de produção, sem dados reais; só correções indispensáveis à execução local segura. |
| rationale | — |
| consequences | — |
| limitations | Nada pode ser publicado antes da missão de segurança (ERR-0039). |
| owner | Samuel Tarif |
| evidence | Mensagem de Samuel Tarif, 2026-12-17 08:06 BRT, texto integral em prompts/PRM-0011 §1. |
| supersedes | — |
| sourceLevel | SAMUEL |

## ADR-0021 — Memória universal, checkpoints e protocolo obrigatório para qualquer IA [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-17 |
| problem | Como garantir continuidade com qualquer agente, inclusive desconhecido? |
| context | — |
| alternatives | — |
| criteria | — |
| decision | Contexto, prompt, protocolo e checkpoint universais gerados da fonte central; checkpoints durante a execução; protocolo obrigatório (consultar memória, erros, preservar decisões, registrar progresso/erros, atualizar ao concluir, pedir revisão humana). |
| rationale | — |
| consequences | — |
| limitations | Implementação da M-00.1A aguarda revisão de Samuel. |
| owner | Samuel Tarif |
| evidence | Mensagem de Samuel Tarif, 2026-12-17 08:06 BRT, texto integral em prompts/PRM-0011 §3–§5. |
| supersedes | — |
| sourceLevel | SAMUEL |

## ADR-0022 — Objetivos artísticos permanentes [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-17 |
| problem | Quais objetivos artísticos são obrigatórios? |
| context | — |
| alternatives | — |
| criteria | — |
| decision | Sites comerciais premium 3D. Direção artística original. Experiências inspiradas na qualidade dos projetos Lumette (sem copiar código, marcas ou recursos). Modelagem industrial e orgânica. Materiais PBR realistas. Animações cinematográficas. Montagem e desmontagem. Animações sincronizadas ao scroll. Líquidos, gases, vapor e partículas. Fluidos viscosos. Frutas e alimentos tridimensionais. Embalagens e identidade visual. Configuradores interativos. Otimização para computadores e celulares. Recursos gratuitos, produzidos internamente ou devidamente licenciados. Os 28 requisitos da Missão 05.2 (REQ-ACAI) preservados integralmente. A experiência original de açaí é prova de conceito obrigatória da evolução artística. |
| rationale | — |
| consequences | — |
| limitations | — |
| owner | Samuel Tarif |
| evidence | Mensagem de Samuel Tarif, 2026-12-17 08:06 BRT, texto integral em prompts/PRM-0011 (Missão 00.1A §5). |
| supersedes | — |
| sourceLevel | SAMUEL |

## ADR-0023 — Portfólio demonstrativo de 4 sites, ordem e referências estéticas [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-17 |
| problem | Quais sites demonstrativos produzir e em que ordem? |
| context | — |
| alternatives | — |
| criteria | — |
| decision | Site 01 Bebida (referência estética Fizzi); Site 02 Industrial (Lumette Calibre); Site 03 Perfumes e cosméticos (Copper & Main e Nadir); Site 04 Açaí (Lumette Sola). Identidade visual original em todos. Os 28 requisitos da M-05.2 (REQ-ACAI) preservados integralmente. Todos em pt-BR e com a assinatura "Design e desenvolvimento por S. Tarif" (ADR-0025). |
| rationale | — |
| consequences | — |
| limitations | Aprovação do planejamento; não autoriza iniciar nenhum site (cada fase exige autorização INICIO). |
| owner | Samuel Tarif |
| evidence | Mensagem de Samuel Tarif no projeto REA SITES (cmsg_01VV156pVjM3DQV5Rg9qvr8hV2oLy7ezq3DvYGbgGQW7TH, 2026-12-17 08:55 BRT), texto integral em prompts/PRM-0012/texto-original.md, item 1 (APR-0007). |
| supersedes | — |
| sourceLevel | SAMUEL |

## ADR-0024 — Roadmap v1 (fases F0–F9) aprovado com ordem de execução [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-17 |
| problem | Como reorganizar o roadmap para as novas prioridades sem perder missões? |
| context | — |
| alternatives | — |
| criteria | — |
| decision | Ordem de execução: F0 Governança e memória → F1 Estabilização local do motor Fizzi → F3 Primeiro site autoral de bebida → F4 Blender avançado, materiais e animações → F2 Validação dos modelos industriais → F5 Segundo site industrial → F6 Terceiro site de perfumes → F7 Quarto site de açaí → F8 Segurança e dependências → F9 Templates e automação. Identificadores históricos preservados. |
| rationale | — |
| consequences | — |
| limitations | A aprovação do planejamento não autoriza iniciar fases; cada fase exige approval record INICIO de Samuel. |
| owner | Samuel Tarif |
| evidence | Mensagem de Samuel Tarif no projeto REA SITES (cmsg_01VV156pVjM3DQV5Rg9qvr8hV2oLy7ezq3DvYGbgGQW7TH, 2026-12-17 08:55 BRT), texto integral em prompts/PRM-0012/texto-original.md, item 2 (APR-0008). |
| supersedes | — |
| sourceLevel | SAMUEL |

## ADR-0025 — Requisitos universais de todos os sites: idioma pt-BR e assinatura [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-17 |
| problem | Garantir idioma e autoria em todos os sites, inclusive demonstrativos, sem que se percam em missões futuras. |
| context | — |
| alternatives | — |
| criteria | — |
| decision | Todo site integralmente em pt-BR (<html lang="pt-BR">; REQ-IDI) e com a assinatura "Design e desenvolvimento por S. Tarif" no rodapé, visível em computador e celular, legível, acessível, discreta e preparada para link futuro ao portfólio (REQ-ASS). Verificação preventiva obrigatória: `memoria validate` (presença na memória e nos contextos) e ferramentas/verificar-requisitos-site (no site) antes de pedir aprovação. |
| rationale | — |
| consequences | Critério de aprovação de todo site; o premium-react-engine (base Fizzi, em inglês e sem assinatura) só cumpre quando virar o Site 01 autoral (F3). |
| limitations | — |
| owner | Samuel Tarif |
| evidence | Samuel Tarif, PRM-0012 §3 (2026-12-17 08:55 BRT, cmsg_01VV156pVjM3DQV5Rg9qvr8hV2oLy7ezq3DvYGbgGQW7TH): "Registrar permanentemente os seguintes requisitos na fonte central de dados, nos contextos das IAs, nas regras de desenvolvimento e nos critérios de aprovação." |
| supersedes | — |
| sourceLevel | SAMUEL |

## ADR-0026 — Decisões complementares de 2026-12-17 (Prismic, staging, Nuxt, validador, segurança, isolamento) [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-17 |
| problem | Pendências de decisão listadas na M-00.1A. |
| context | — |
| alternatives | — |
| criteria | — |
| decision | Prismic mantido como recurso opcional; GLBs industriais corrigidos mantidos em staging e modelos públicos não promovidos; Nuxt (premium-web-lab) preservado como laboratório técnico; validador de assets preservado; todas as vulnerabilidades registradas preservadas (ERR-0039) e revisão completa de segurança mantida para a F8; protótipos mantidos em ambiente local isolado. |
| rationale | — |
| consequences | — |
| limitations | — |
| owner | Samuel Tarif |
| evidence | Samuel Tarif, PRM-0012 §5: "Manter Prismic como recurso opcional." / "Manter os GLBs industriais corrigidos em staging." / "Não promover modelos públicos." / "Preservar Nuxt como laboratório técnico." / "Preservar o validador de assets." / "Preservar todas as vulnerabilidades registradas." / "Manter a revisão completa de segurança para F8." / "Manter os protótipos em ambiente local isolado." |
| supersedes | — |
| sourceLevel | SAMUEL |

## ADR-0027 — Commit LOCAL inicial do premium-react-engine como ponto de recuperação [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-17 |
| problem | premium-react-engine sem nenhum commit (ERR-0046). |
| context | — |
| alternatives | — |
| criteria | — |
| decision | Autorizado exclusivamente o primeiro commit LOCAL, após conferência de arquivos, segredos, .env, node_modules, caches e integridade. Sem push, publicação de repositório, deploy ou alteração do código gráfico. |
| rationale | — |
| consequences | — |
| limitations | Vale só para este primeiro commit; commits seguintes exigem novo pedido explícito. |
| owner | Samuel Tarif |
| evidence | Samuel Tarif, PRM-0012 §6: "Autorizo exclusivamente o primeiro commit LOCAL do premium-react-engine como ponto de recuperação." "Não realizar push. Não publicar repositórios. Não realizar deploy. Não modificar o código gráfico." |
| supersedes | — |
| sourceLevel | SAMUEL |

## ADR-0028 — Roadmap oficial F0→F1→F3→F4→F2→F5→F6→F7→F8→F9 e início da F1 pelo Antigravity [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-17 |
| problem | Oficializar a reorganização do roadmap e autorizar o início da F1 sem perder missões, requisitos ou evidências. |
| context | Confirma e oficializa a ADR-0024 (não a substitui). |
| alternatives | — |
| criteria | — |
| decision | Ordem oficial de execução F0 → F1 → F3 → F4 → F2 → F5 → F6 → F7 → F8 → F9 (confirma ADR-0024). Identificadores históricos e todas as missões anteriores preservados, sem excluir requisitos ou evidências. M-03.1B.3 permanece vinculada à F2. F1 registrada como M-F1 e autorizada (APR-0011), executada pelo Antigravity; Claude Code faz auditoria independente. |
| rationale | — |
| consequences | — |
| limitations | Não autoriza a F3 nem outras fases; cada fase exige approval record INICIO de Samuel. Sem deploy, push, promoção de GLBs ou atualização de dependências. |
| owner | Samuel Tarif |
| evidence | Samuel Tarif, PRM-0013 (cmsg_01VV156pVjM3DQV5Rg9qvr8hEFUSTGE9vEnR4GMev1p8L4, 2026-12-17 09:18 BRT), texto integral em prompts/PRM-0013/texto-original.md |
| supersedes | — |
| sourceLevel | SAMUEL |

## ADR-0029 — Figma como ferramenta de direção artística e planejamento visual (MCP em validação) [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-17 |
| problem | Registrar a ferramenta para direção artística e planejamento visual dos sites. |
| context | — |
| alternatives | — |
| criteria | — |
| decision | Figma adotado como ferramenta de direção artística e planejamento visual (moodboards, wireframes, layout, tipografia, paleta e storyboard de câmera/scroll). Integração MCP em validação: em 2026-12-17 o Claude Code confirmou conexão autenticada do MCP oficial do Figma (whoami OK, plano starter); nenhum arquivo foi lido ou criado. Não substitui o 3D real interativo nem a aprovação de Samuel. |
| rationale | — |
| consequences | — |
| limitations | Orçamento R$ 0,00: somente plano gratuito/atual, sem upgrade. Integração MCP só é considerada validada após teste de leitura e escrita em arquivo de teste aprovado por Samuel. Textos de layout em pt-BR e assinatura obrigatória preservada. |
| owner | Samuel Tarif |
| evidence | Samuel Tarif, PRM-0013 (cmsg_01VV156pVjM3DQV5Rg9qvr8hEFUSTGE9vEnR4GMev1p8L4, 2026-12-17 09:18 BRT), item 6, texto integral em prompts/PRM-0013/texto-original.md |
| supersedes | — |
| sourceLevel | SAMUEL |

## ADR-0030 — F3 passa a ser vitaminas em gomas e todos os produtos demonstrativos usam so a marca S. Tarif [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-17 |
| problem | Samuel substituiu o projeto de bebidas da F3 e definiu a marca dos produtos demonstrativos. |
| context | — |
| alternatives | — |
| criteria | — |
| decision | F3 (identificador preservado) = Site 01, vitaminas em gomas, produto ficticio demonstrativo. Fizzi segue como referencia tecnologica. Marca unica 'S. Tarif' sem complementos (sem Beauty, Engineering, Essence ou outra extensao); categoria em linha separada (ex.: S. Tarif / Vitaminas em Gomas). Lamari e so referencia de categoria: proibido usar marca, propriedade visual, fotografias, embalagens ou depoimentos. Proibido inventar resultados clinicos, eficacia, composicao nutricional certificada, registros sanitarios ou depoimentos. |
| rationale | — |
| consequences | — |
| limitations | Início da F3 limitado inicialmente à F3.1 (APR-0014); F3.2–F3.9 permanecem NÃO autorizadas. Demais restrições de marca única S. Tarif e proibição de alegações clínicas mantidas integralmente. |
| owner | Samuel Tarif |
| evidence | Mensagem direta de Samuel Tarif em 2026-12-17 (prompts/PRM-0015/texto-original.md, itens 2 e 6, APR-0013): 'Eu, Samuel Tarif, aprovo: ... - ADR-0030 — Vitaminas em gomas e marca única S. Tarif.' |
| supersedes | — |
| sourceLevel | SAMUEL |

## ADR-0031 — Direcao artistica universal de todos os sites [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-17 |
| problem | Registrar a direcao artistica que vale para todos os sites. |
| context | — |
| alternatives | — |
| criteria | — |
| decision | Todos os sites: estetica premium, minimalismo, composicao clean, liberdade criativa das IAs, identidade visual original, paletas sofisticadas, tipografia profissional, iluminacao cinematografica, materiais 3D realistas, maxima riqueza de animacoes tecnicamente viavel, fluidez e acessibilidade, e produto visivel na primeira tela mobile. |
| rationale | — |
| consequences | — |
| limitations | Riqueza de animação limitada pela fluidez medida em GPU física e celular; acessibilidade inclui prefers-reduced-motion. |
| owner | Samuel Tarif |
| evidence | Mensagem direta de Samuel Tarif em 2026-12-17 (prompts/PRM-0015/texto-original.md, itens 2 e 6, APR-0013): 'Eu, Samuel Tarif, aprovo: ... - ADR-0031 — Direção artística universal.' |
| supersedes | — |
| sourceLevel | SAMUEL |

## ADR-0032 — Proposta artística do Site 01 (S. Tarif — Vitaminas em Gomas): Pureza, Prisma (recomendada) e Fluidez [PROPOSTA]
| Campo | Valor |
|---|---|
| date | 2026-12-17 |
| problem | Escolher entre três direções artísticas distintas para o Site 01 preservando o Conceito F (Prata e Lavanda), marca única S. Tarif e 17 objetivos artísticos. |
| context | — |
| alternatives | — |
| criteria | — |
| decision | Propostas produzidas na M-F3.1 (Figma 4iWekFTPd975IFQIJSBRrj + pranchas editáveis locais em docs/missao-f3-1-direcao-artistica/): (A) Pureza, (B) Prisma [recomendação técnica e visual do agente por realce máximo do cromo espelhado, vidro e gomas rubi com eficiência 3D], e (C) Fluidez. Permanece como PROPOSTA até escolha explícita de Samuel Tarif. |
| rationale | — |
| consequences | — |
| limitations | — |
| owner | Antigravity |
| evidence | docs/missao-f3-1-direcao-artistica/00-RESUMO-EXECUTIVO.md e 02-PROPOSTAS-ARTISTICAS-A-B-C.md |
| supersedes | — |
| sourceLevel | PLANEJAMENTO |

## ADR-0033 — Proposta D — Fusão Fluida Integrada (60% Fluidez, 30% Pureza, 10% Prisma) para o Site 01 S. Tarif [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-17 |
| problem | Superar a reprovacao de fundo retangular das propostas A, B e C (ERR-0061) entregando direcao artistica com integracao total ao ambiente (REQ-AMB). |
| context | — |
| alternatives | — |
| criteria | — |
| decision | Proposta D (F3.1 Rodada 02): composicao continua de ponta a ponta sem molduras, caixas ou cantos arredondados; vidro transparente real sobre lamina d'agua, frutas inteiras e cortadas, folhas botânicas, gomas em 3 planos de profundidade e momento 10% Prisma na cena de abertura em rosca. Status PROPOSTA aguardando revisao visual de Samuel Tarif. |
| rationale | — |
| consequences | — |
| limitations | — |
| owner | Samuel Tarif |
| evidence | PRM-0018: Consolidacao da F3.1 utilizando composicao D e modelos reais do Blender. |
| supersedes | — |
| sourceLevel | SAMUEL |

## ADR-0034 — Direcao artistica 3D realista S. Tarif (Cycles/AgX, Luz B hero e pipeline WebGL) [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-17 |
| problem | A prototipagem vetorial (ERR-0062) foi reprovada visualmente por gomas esfericas, vidro opaco e liquidos simplificados. |
| context | — |
| alternatives | — |
| criteria | — |
| decision | Propor a Samuel a aprovacao da base artistica 3D gerada na M-F3.1A em Blender 5.3.1 Cycles/AgX: frasco ampulheta com rosca helicoidal verdadeira, tampa cromada espelhada (variante prata acetinada CC0 Metal032), rotulo lavanda metalico pt-BR, gomas rubi com Volume Absorption e microbolhas, morangos com aquenios escavados/sementes e agua 3D continua sem moldura (Setup Luz B hero + variantes A/C), usando os arquivos .blend como mestres de baking/retopologia para WebGL nas etapas F3.3-F3.7. |
| rationale | — |
| consequences | — |
| limitations | Renderizado em Cycles CPU sem GPU CUDA/HIP; materiais volumetricos e malhas high-poly exigirao baking e InstancedMesh no Three.js. |
| owner | Samuel Tarif |
| evidence | PRM-0018: Aprovacao com ressalvas da prova de conceito 3D M-F3.1A como base. |
| supersedes | — |
| sourceLevel | SAMUEL |

## ADR-0035 — Priorizacao de entrega funcional web e backlog de 9 refinamentos artisticos adiados [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-17 |
| problem | Evitar ciclos interminaveis de experimentacao offline antes de existir site 3D funcional no navegador. |
| context | — |
| alternatives | — |
| criteria | — |
| decision | Prioridade 1-8: produto 3D convincente, experiencia funcional no navegador, animacoes, interatividade, integracao ao ambiente, responsividade, desempenho e refinamentos avancados posteriores. Backlog adiado (NAO concluido, reapresentar apos 1a versao funcional): simulacao avancada de liquidos, respingos complexos, frutas fotorrealistas avancadas, microimperfeicoes vidro/metal, refinamento macro gomas, aprimoramento condensacao, reflexos, iluminacao avancada e comparacao final Blender vs navegador. |
| rationale | — |
| consequences | — |
| limitations | — |
| owner | Samuel Tarif |
| evidence | PRM-0018 (Samuel Tarif, 2026-12-17): Priorizacao de entrega funcional e registro do backlog de 9 refinamentos adiados (§3 e §8). |
| supersedes | — |
| sourceLevel | SAMUEL |

## ADR-0036 — Diretriz universal de conteudo comercial e direcao artistica dos sites demonstrativos [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-18 |
| problem | Textos da F3.6 falavam de vidro, cromo, tampa, modelagem e do funcionamento do 3D/site, promovendo o desenvolvimento em vez do produto. |
| context | — |
| alternatives | — |
| criteria | — |
| decision | Todo site futuro, de qualquer segmento: conteudo integral em pt-BR; produtos demonstrativos com a marca S. Tarif; assinatura 'Design e desenvolvimento por S. Tarif'; direcao artistica sofisticada, minimalista e autoral com liberdade criativa da IA; conteudo comercial coerente com o produto e o publico, para o visitante sentir que conhece uma marca profissional; evitar textos sobre desenvolvimento, programacao, tecnologias, modelagem, renderizacao e producao artistica; evitar descricoes da embalagem sem relevancia comercial; manter transparencia discreta sobre o carater demonstrativo (rodape e junto a simulacao de compra); nao inventar certificacoes, avaliacoes, resultados clinicos, dosagens ou beneficios medicos. |
| rationale | — |
| consequences | — |
| limitations | — |
| owner | Samuel Tarif |
| evidence | PRM-0024 secao 2 |
| supersedes | — |
| sourceLevel | SAMUEL |

## ADR-0037 — Nova diretriz artistica universal de minimalismo e leveza para todos os proximos sites [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-21 |
| problem | Como consolidar a identidade visual clean, minimalista e leve para os proximos sites a partir do Site 02? |
| context | — |
| alternatives | — |
| criteria | — |
| decision | Todos os proximos sites (Site 02+) adotam design clean/minimalista/sofisticado com fundos integrados discretos, transparencias elegantes, transicoes quase imperceptiveis, rodapes leves sem grandes faixas de degrade escuro, sem excesso de blur/cards/caixas/divisorias, com espacos negativos, pt-BR integral, marca S. Tarif e assinatura no rodape; sem alterar o Site 01. |
| rationale | — |
| consequences | — |
| limitations | — |
| owner | Samuel Tarif |
| evidence | Samuel Tarif (2026-12-21, F4 §2): Registrar permanentemente para todos os proximos sites. |
| supersedes | — |
| sourceLevel | SAMUEL |

## ADR-0038 — Generant 4GDR-500B como padrao minimo de qualidade do catalogo 3D [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-22 |
| problem | Qual nivel de qualidade todo produto do catalogo deve atingir? |
| context | — |
| alternatives | — |
| criteria | — |
| decision | O Generant 4GDR-500B-V-C (M-CAT-09) e o padrao minimo do catalogo. Todo produto novo segue docs/catalogo-3d/METODO-PADRAO-DE-PRODUTO.md: CAD oficial primeiro, fidelidade geometrica medida, forjado e usinado distintos, funcionamento mecanico coerente e o visualizador completo do laboratorio. O Generant fica congelado. |
| rationale | — |
| consequences | — |
| limitations | Nao autoriza iniciar produto, publicar, nem usar comercialmente geometria SOMENTE_ESTUDO. |
| owner | Samuel Tarif |
| evidence | Samuel Tarif (2026-12-22T15:54:50Z, PRM-0033): 'Esse será o novo padrão mínimo de qualidade para todos os produtos do catálogo.' |
| supersedes | — |
| sourceLevel | SAMUEL |

## ADR-0039 — Repositorio unico publico, com pacote privado para o que nao pode ser publicado [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-22 |
| problem | Como continuar o projeto em outro computador sem publicar ativos restritos, credenciais ou dados pessoais? |
| context | — |
| alternatives | — |
| criteria | — |
| decision | A raiz virou um repositorio Git unico, publico, em https://github.com/samueltarif/REA-DE-SITES (branch main, Git LFS para binarios). O que tem licenca restrita (CAD Generant e derivados, fotos e PDFs de fabricantes, fonte Alpino, copias de terceiros), as evidencias pesadas e os backups ficam fora do Git e vao no pacote privado gerado por ferramentas/portabilidade/pacote_privado.py, com SHA-256 de cada arquivo. Scripts calculam a raiz do projeto pela propria localizacao (REA_WORKSPACE_ROOT opcional). |
| rationale | Os dois sites tinham repositorios locais separados com o e-mail pessoal nos commits; o historico foi preservado em bundles verificados (backups-codigo/git-historico) e nao foi publicado. |
| consequences | — |
| limitations | Nao autoriza deploy. A uniao dos dois repositorios locais em um so foi escolha tecnica do Claude Code, reversivel pelos bundles. Arquivo privado novo exige gerar outro pacote. Cota gratuita do Git LFS: 10 GB de armazenamento e 10 GB de trafego por mes. Atualizacao de 2026-12-22T19:24Z (PRM-0036): Samuel decidiu que o repositorio deve ser privado. O pacote privado e as exclusoes do Git continuam valendo. |
| owner | Samuel Tarif |
| evidence | Samuel Tarif (2026-12-22, PRM-0035): 'Faça commit e push para o repositório privado do projeto', 'Preserve separadamente os ativos que não possam ser enviados ao repositório' e, depois, 'pode ser repositorio publico'. |
| supersedes | — |
| sourceLevel | SAMUEL |

## ADR-0040 — Limites oficiais de linhas por responsabilidade principal [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-22 |
| problem | Os limites antigos de 200/500 linhas (ADR-0012) não diferenciavam componentes visuais, modelagem 3D (Blender/FreeCAD), automação Python e shaders. |
| context | — |
| alternatives | — |
| criteria | — |
| decision | Substituir ADR-0012: lógica geral ≤ 300; componentes visuais e interfaces ≤ 900; scripts Python/Blender/FreeCAD de modelagem 3D ≤ 800; automação e validação 3D (incl. Python) ≤ 500; shaders GLSL/WGSL ≤ 500; demais códigos ≤ 500; CAD/3D, texturas/binários e auditorias/relatórios/evidências sem limite. Limites são máximos, nunca metas; fonte única em AGENTS.md e validador em ferramentas/verificar-limites-linhas/. |
| rationale | — |
| consequences | — |
| limitations | — |
| owner | Samuel Tarif |
| evidence | Solicitação explícita de Samuel Tarif na consolidação do ambiente 3D (2026-12-22), AGENTS.md |
| supersedes | ADR-0012 |
| sourceLevel | SAMUEL |

## ADR-0041 — Diretriz permanente de máxima autonomia dos agentes [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-22 |
| problem | Reduzir tarefas manuais repetitivas transferidas ao usuário. |
| context | — |
| alternatives | — |
| criteria | — |
| decision | Claude Code, Antigravity e demais agentes devem executar autonomamente pesquisa, download, instalação, configuração de venv/env/MCPs, restauração de backups, diagnóstico, testes, inicialização de servidores e atualização da memória dentro do escopo autorizado. Intervenção humana apenas para autenticação, autorização administrativa, decisão indispensável ou ação destrutiva. Nunca aprovar estética ou tecnicamente em nome de Samuel Tarif. |
| rationale | — |
| consequences | — |
| limitations | — |
| owner | Samuel Tarif |
| evidence | Solicitação explícita de Samuel Tarif na consolidação do ambiente 3D (2026-12-22), AGENTS.md |
| supersedes | — |
| sourceLevel | SAMUEL |

## ADR-0042 — Diretriz permanente de economia de tokens [ACEITA]
| Campo | Valor |
|---|---|
| date | 2026-12-22 |
| problem | Reduzir consumo de contexto sem prejudicar qualidade, testes ou precisão. |
| context | — |
| alternatives | — |
| criteria | — |
| decision | Reutilizar scripts determinísticos locais, JSON compacto, logs filtrados, leituras direcionadas, cache com verificação de alterações, comparações automáticas antes de inspeção visual e resumos com evidências completas em disco. Proibido reduzir qualidade de modelos, omitir testes, ignorar erros ou declarar percentuais de economia sem medição real. |
| rationale | — |
| consequences | — |
| limitations | — |
| owner | Samuel Tarif |
| evidence | Solicitação explícita de Samuel Tarif na consolidação do ambiente 3D (2026-12-22), AGENTS.md |
| supersedes | — |
| sourceLevel | SAMUEL |
