<!-- GERADO AUTOMATICAMENTE pela CLI da memória (build). NÃO EDITE: fonte = data/decisoes/*.json -->
# 08 — Decisões técnicas (ADR simplificado)

> Documento gerado · revisão da memória 709 · hash-dados: 573fea5f8e07c4da · gerado em 2026-12-23T05:01:53-03:00
> Para alterar, edite os registros em `data/` pela CLI e rode `build`.

| ID | Decisão | Estado | Data | Responsável | Evidência |
|---|---|---|---|---|---|
| ADR-0001 | Prioridade para 3D real interativo | ACEITA | 2026-12-16 | Samuel Tarif | Prompt Missão 00.1 (Samuel Tarif, 2026-12-16) §11 |
| ADR-0002 | Three.js + WebGL2 como renderizador; WebGPU apenas em avaliação futura | ACEITA | 2026-12-15 | Samuel Tarif | docs/auditoria-3d/00-RESUMO-EXECUTIVO.md |
| ADR-0003 | Blender como ferramenta de produção de assets | ACEITA | 2026-12-15 | Samuel Tarif | docs/missao-02-5/00-RESUMO-EXECUTIVO.md |
| ADR-0004 | FreeCAD para CAD paramétrico | ACEITA | 2026-12-15 | Samuel Tarif | docs/missao-02-5/02-AUTOMACAO-FREECAD.md |
| ADR-0005 | Preferência por recursos profissionais gratuitos com licença verificada | ACEITA | 2026-12-16 | Samuel Tarif | docs/missao-03-1a-asset-research/09-CLASSIFICACAO-DE-LICENCAS.md |
| ADR-0006 | Estratégia híbrida de modelagem (CAD paramétrico + refinamento Blender + procedural) | ACEITA | 2026-12-16 | Samuel Tarif | docs/missao-03-assembly-vfx/00-RESUMO-EXECUTIVO.md |
| ADR-0007 | Preservação do laboratório técnico | ACEITA | 2026-12-16 | Samuel Tarif | Prompt Missão 00.1 (Samuel Tarif, 2026-12-16) §21 |
| ADR-0008 | Separação futura entre laboratório e site comercial | ACEITA | 2026-12-16 | Samuel Tarif | Prompt Missão 00.1 (Samuel Tarif, 2026-12-16) §10 e §21 |
| ADR-0009 | Uso de CAD oficial somente quando autorizado | ACEITA | 2026-12-16 | Samuel Tarif | Prompt Missão 00.1 (Samuel Tarif, 2026-12-16) §21 |
| ADR-0010 | Validação independente de GLBs (quem implementa não aprova) | ACEITA | 2026-12-16 | Samuel Tarif | docs/missao-03-1b-1-validator/00-RESUMO-EXECUTIVO.md |
| ADR-0011 | Aprovação estética exclusivamente humana | ACEITA | 2026-12-16 | Samuel Tarif | AGENTS.md |
| ADR-0012 | Desenvolvimento modular com limites de linhas | SUBSTITUIDA | 2026-12-16 | Samuel Tarif | AGENTS.md (substituída em 2026-12-22 pela diretriz oficial de limites por responsabilidade) |
| ADR-0013 | Orçamento adicional zero | ACEITA | 2026-12-16 | Samuel Tarif | Prompt Missão 00.1 (Samuel Tarif, 2026-12-16) §3 |
| ADR-0014 | Separação de responsabilidades entre agentes | ACEITA | 2026-12-16 | Samuel Tarif | Prompt Missão 00.1 (Samuel Tarif, 2026-12-16) §22 |
| ADR-0015 | Controle de qualidade: Auto único dinâmico; manuais fixos e persistidos | ACEITA | 2026-12-16 | Samuel Tarif | AGENTS.md |
| ADR-0016 | Rejeição de sites genéricos e de laboratório apresentado como site comercial | ACEITA | 2026-12-16 | Samuel Tarif | Prompt Missão 00.1 (Samuel Tarif, 2026-12-16) §10 |
| ADR-0017 | Memória permanente local (JSON + Markdown + CLI Python stdlib) | PROPOSTA | 2026-12-16 | Claude Code | docs/missao-00-1-project-memory/01-ARQUITETURA-DA-MEMORIA.md |
| ADR-0018 | Adoção de WebGPU | PROPOSTA | 2026-12-16 | Samuel Tarif | Prompt Missão 00.1 (Samuel Tarif, 2026-12-16) §11 |
| ADR-0019 | Arquitetura Fizzi como referência tecnológica principal | ACEITA | 2026-12-17 | Samuel Tarif | Mensagem de Samuel Tarif, 2026-12-17 08:06 BRT, texto integral em prompts/PRM-0011 §3. |
| ADR-0020 | Prioridade: sites demonstrativos antes da revisão completa de segurança | ACEITA | 2026-12-17 | Samuel Tarif | Mensagem de Samuel Tarif, 2026-12-17 08:06 BRT, texto integral em prompts/PRM-0011 §1. |
| ADR-0021 | Memória universal, checkpoints e protocolo obrigatório para qualquer IA | ACEITA | 2026-12-17 | Samuel Tarif | Mensagem de Samuel Tarif, 2026-12-17 08:06 BRT, texto integral em prompts/PRM-0011 §3–§5. |
| ADR-0022 | Objetivos artísticos permanentes | ACEITA | 2026-12-17 | Samuel Tarif | Mensagem de Samuel Tarif, 2026-12-17 08:06 BRT, texto integral em prompts/PRM-0011 (Missão 00.1A §5). |
| ADR-0023 | Portfólio demonstrativo de 4 sites, ordem e referências estéticas | ACEITA | 2026-12-17 | Samuel Tarif | Mensagem de Samuel Tarif no projeto REA SITES (cmsg_01VV156pVjM3DQV5Rg9qvr8hV2oLy7ezq3DvYGbgGQW7TH, 2026-12-17 08:55 BRT), texto integral em prompts/PRM-0012/texto-original.md, item 1 (APR-0007). |
| ADR-0024 | Roadmap v1 (fases F0–F9) aprovado com ordem de execução | ACEITA | 2026-12-17 | Samuel Tarif | Mensagem de Samuel Tarif no projeto REA SITES (cmsg_01VV156pVjM3DQV5Rg9qvr8hV2oLy7ezq3DvYGbgGQW7TH, 2026-12-17 08:55 BRT), texto integral em prompts/PRM-0012/texto-original.md, item 2 (APR-0008). |
| ADR-0025 | Requisitos universais de todos os sites: idioma pt-BR e assinatura | ACEITA | 2026-12-17 | Samuel Tarif | Samuel Tarif, PRM-0012 §3 (2026-12-17 08:55 BRT, cmsg_01VV156pVjM3DQV5Rg9qvr8hV2oLy7ezq3DvYGbgGQW7TH): "Registrar permanentemente os seguintes requisitos na fonte central de dados, nos contextos das IAs, nas regras de desenvolvimento e nos critérios de aprovação." |
| ADR-0026 | Decisões complementares de 2026-12-17 (Prismic, staging, Nuxt, validador, segurança, isolamento) | ACEITA | 2026-12-17 | Samuel Tarif | Samuel Tarif, PRM-0012 §5: "Manter Prismic como recurso opcional." / "Manter os GLBs industriais corrigidos em staging." / "Não promover modelos públicos." / "Preservar Nuxt como laboratório técnico." / "Preservar o validador de assets." / "Preservar todas as vulnerabilidades registradas." / "Manter a revisão completa de segurança para F8." / "Manter os protótipos em ambiente local isolado." |
| ADR-0027 | Commit LOCAL inicial do premium-react-engine como ponto de recuperação | ACEITA | 2026-12-17 | Samuel Tarif | Samuel Tarif, PRM-0012 §6: "Autorizo exclusivamente o primeiro commit LOCAL do premium-react-engine como ponto de recuperação." "Não realizar push. Não publicar repositórios. Não realizar deploy. Não modificar o código gráfico." |
| ADR-0028 | Roadmap oficial F0→F1→F3→F4→F2→F5→F6→F7→F8→F9 e início da F1 pelo Antigravity | ACEITA | 2026-12-17 | Samuel Tarif | Samuel Tarif, PRM-0013 (cmsg_01VV156pVjM3DQV5Rg9qvr8hEFUSTGE9vEnR4GMev1p8L4, 2026-12-17 09:18 BRT), texto integral em prompts/PRM-0013/texto-original.md |
| ADR-0029 | Figma como ferramenta de direção artística e planejamento visual (MCP em validação) | ACEITA | 2026-12-17 | Samuel Tarif | Samuel Tarif, PRM-0013 (cmsg_01VV156pVjM3DQV5Rg9qvr8hEFUSTGE9vEnR4GMev1p8L4, 2026-12-17 09:18 BRT), item 6, texto integral em prompts/PRM-0013/texto-original.md |
| ADR-0030 | F3 passa a ser vitaminas em gomas e todos os produtos demonstrativos usam so a marca S. Tarif | ACEITA | 2026-12-17 | Samuel Tarif | Mensagem direta de Samuel Tarif em 2026-12-17 (prompts/PRM-0015/texto-original.md, itens 2 e 6, APR-0013): 'Eu, Samuel Tarif, aprovo: ... - ADR-0030 — Vitaminas em gomas e marca única S. Tarif.' |
| ADR-0031 | Direcao artistica universal de todos os sites | ACEITA | 2026-12-17 | Samuel Tarif | Mensagem direta de Samuel Tarif em 2026-12-17 (prompts/PRM-0015/texto-original.md, itens 2 e 6, APR-0013): 'Eu, Samuel Tarif, aprovo: ... - ADR-0031 — Direção artística universal.' |
| ADR-0032 | Proposta artística do Site 01 (S. Tarif — Vitaminas em Gomas): Pureza, Prisma (recomendada) e Fluidez | PROPOSTA | 2026-12-17 | Antigravity | docs/missao-f3-1-direcao-artistica/00-RESUMO-EXECUTIVO.md e 02-PROPOSTAS-ARTISTICAS-A-B-C.md |
| ADR-0033 | Proposta D — Fusão Fluida Integrada (60% Fluidez, 30% Pureza, 10% Prisma) para o Site 01 S. Tarif | ACEITA | 2026-12-17 | Samuel Tarif | PRM-0018: Consolidacao da F3.1 utilizando composicao D e modelos reais do Blender. |
| ADR-0034 | Direcao artistica 3D realista S. Tarif (Cycles/AgX, Luz B hero e pipeline WebGL) | ACEITA | 2026-12-17 | Samuel Tarif | PRM-0018: Aprovacao com ressalvas da prova de conceito 3D M-F3.1A como base. |
| ADR-0035 | Priorizacao de entrega funcional web e backlog de 9 refinamentos artisticos adiados | ACEITA | 2026-12-17 | Samuel Tarif | PRM-0018 (Samuel Tarif, 2026-12-17): Priorizacao de entrega funcional e registro do backlog de 9 refinamentos adiados (§3 e §8). |
| ADR-0036 | Diretriz universal de conteudo comercial e direcao artistica dos sites demonstrativos | ACEITA | 2026-12-18 | Samuel Tarif | PRM-0024 secao 2 |
| ADR-0037 | Nova diretriz artistica universal de minimalismo e leveza para todos os proximos sites | ACEITA | 2026-12-21 | Samuel Tarif | Samuel Tarif (2026-12-21, F4 §2): Registrar permanentemente para todos os proximos sites. |
| ADR-0038 | Generant 4GDR-500B como padrao minimo de qualidade do catalogo 3D | ACEITA | 2026-12-22 | Samuel Tarif | Samuel Tarif (2026-12-22T15:54:50Z, PRM-0033): 'Esse será o novo padrão mínimo de qualidade para todos os produtos do catálogo.' |
| ADR-0039 | Repositorio unico publico, com pacote privado para o que nao pode ser publicado | ACEITA | 2026-12-22 | Samuel Tarif | Samuel Tarif (2026-12-22, PRM-0035): 'Faça commit e push para o repositório privado do projeto', 'Preserve separadamente os ativos que não possam ser enviados ao repositório' e, depois, 'pode ser repositorio publico'. |
| ADR-0040 | Limites oficiais de linhas por responsabilidade principal | ACEITA | 2026-12-22 | Samuel Tarif | Solicitação explícita de Samuel Tarif na consolidação do ambiente 3D (2026-12-22), AGENTS.md |
| ADR-0041 | Diretriz permanente de máxima autonomia dos agentes | ACEITA | 2026-12-22 | Samuel Tarif | Solicitação explícita de Samuel Tarif na consolidação do ambiente 3D (2026-12-22), AGENTS.md |
| ADR-0042 | Diretriz permanente de economia de tokens | ACEITA | 2026-12-22 | Samuel Tarif | Solicitação explícita de Samuel Tarif na consolidação do ambiente 3D (2026-12-22), AGENTS.md |

Detalhes completos: [decisoes/INDICE.md](decisoes/INDICE.md)
