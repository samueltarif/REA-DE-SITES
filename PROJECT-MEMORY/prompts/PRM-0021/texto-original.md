# PRM-0021 — M-F3.4A: Correções, estabilização, testes de regressão e auditoria pós-implementação

> Autor: Samuel Tarif · Data: 2026-12-18T08:40:26-03:00 · Missão: M-F3.4A · Executor: Claude Code
> Recebido no thread do projeto (claude.ai), mensagem cmsg_01VV156pVjM3DQV5Rg9qvr8hKU325Prs41XgKjiUAa3HLX.

## Trecho literal da autorização

"Autorizo o Claude a implementar as correções identificadas na auditoria independente das missões F3.1 até F3.4,
executar os testes e realizar uma nova auditoria técnica sobre o resultado das próprias correções.
A aprovação humana permanece exclusivamente comigo.
A F3.4 continua aguardando aprovação.
A F3.5 permanece NÃO AUTORIZADA."

"Não realizar push ou deploy. Não efetuar commits sem autorização específica."

## Escopo resumido (16 seções da mensagem)

1. Memória e continuidade: consultar memória, auditoria `docs/auditoria-f3-claude-code/`, ERR-0066..0076, VAL-0008/0009;
   status, preflight, validação, backup; registrar a autorização; checkpoints por grupo de correções.
2. Proteção: inspecionar Git, preservar 34a0f04, backup independente do código-fonte (componentes, modelos, HDRIs,
   configurações, scripts), sem segredos, node_modules, .next; verificar restauração. Sem push, deploy ou commit.
3. P0 câmera/enquadramento (ERR-0066/0067): transição termina com posição E alvo alinhados; enquadramento por caixa
   envolvente, proporção, FOV, área útil, tampa erguida, trajetórias das gomas, frutas, inclinação, resize; câmera da demo;
   sem encolher o produto; preservar zoom manual e presets macro; testes automáticos de enquadramento.
4. P1 gomas × tampa (ERR-0068): trajetórias pelo gargalo, tampa sem colisão (avaliar deslocamento lateral), variação
   individual; teste de colisão em todo o intervalo, inclusive invertido.
5. P1 hierarquia/água (ERR-0069): inclinação não move piso, água ou ambiente; não iniciar novas simulações de líquidos.
6. P1 controles (ERR-0070): uma única fonte de transformações; Reproduzir após 100%, indicador 1%/99%, rótulos das etapas,
   troca de modelo durante a demo, comandos de redefinição; retorno à pose original sem resíduos.
7. Arquitetura: ProductStage e ProductPose incrementais, genéricos, prontos para progresso 0–1 do ScrollTrigger;
   não reconstruir o motor; registrar o restante.
8. P1 mobile (ERR-0071): gaveta inferior ≤ 45%, rolagem interna, botões ≥ 44×44, recolher, sem sobreposição com rodapé
   e título; recalcular enquadramento ao abrir/fechar.
9. P1 iluminação/desempenho (ERR-0072): sem recriar materiais, sem congelamentos > 100 ms após aquecimento.
10. Carregamento mobile (ERR-0073): sem GLB Desktop no celular, ambientes secundários sob demanda; otimização avançada na F3.7.
11. Vidro, água e sombras (ERR-0075/0076): sombra de contato na demo, separação vidro/fundo, sem reintroduzir ERR-0064.
12. Testes automatizados e regressão: 6 resoluções (1920×1080, 1440×900, 1366×768, 768×1024, 390×844, 360×800),
   ≥ 10 ciclos ida/volta, build, typecheck, unitários, linhas, pt-BR/assinatura, Playwright, asset-validator se GLB mudar.
   Não flexibilizar testes ou limites.
13. Auditoria pós-implementação separada, antes × depois, desempenho contínuo, distinguir GPU física, SwiftShader e emulação;
   não apresentar como auditoria independente.
14. MCPs conforme disponibilidade; nada pago.
15. Regras universais: pt-BR, marca S. Tarif, assinatura, limites de linhas, sem legado, sem compras, sem F3.5.
16. Entrega: 20 itens (resumo, correções, tabela ERR-0066..0076, comparativos, testes, evidências das 6 resoluções, vídeo,
   tampa, trajetórias, água, componentes reutilizáveis, inventário, proteção do código, pendências, recomendações F3.5,
   URL local, galeria e ZIP verificado). Não aprovar em nome de Samuel.
