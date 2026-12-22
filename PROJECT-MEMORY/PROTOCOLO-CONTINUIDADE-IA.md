<!-- GERADO AUTOMATICAMENTE pela CLI da memória (build). NÃO EDITE: fonte = data/ -->
# Protocolo de continuidade para qualquer IA

> Projeto: REA SITES — Premium 3D Studio · gerado em 2026-12-22T14:44:17-03:00 · revisão da memória 678 · hash-dados: 9d89d8c1446d2eae
> Documento autossuficiente para qualquer IA, sem histórico de conversa. Se o hash divergir de `memoria status`, rode `memoria build`.

Obrigatório para Claude Code, Antigravity, ChatGPT e qualquer agente novo. Fonte: `data/project.json` (`aiProtocol`). Comandos em PowerShell; no Git Bash use `python -X utf8 PROJECT-MEMORY/scripts/memoria.py <comando>`.

## 1. Ao iniciar
1. Consultar a memória antes de desenvolver, qualquer que seja o fornecedor da IA (Claude, Antigravity, ChatGPT ou outro).
2. Ler AGENTS.md, PROJECT-MEMORY/CONTEXTO-UNIVERSAL-IA.md e CHECKPOINT-ATUAL.md (ou o contexto do seu agente).
3. Rodar `memoria status` e conferir a revisão e o hash com o cabeçalho do contexto lido.
4. Rodar `memoria validate` (sem FAIL) e `memoria agents` (trabalho de outro agente no mesmo escopo?).
5. Rodar `memoria checkpoint resume`: se houver missão interrompida, retomar do ponto registrado.
6. Confirmar a autorização da missão (`memoria mission show <ID>`); sem autorização registrada, não executar.
7. Rodar `memoria preflight --mission <ID>` e ler os erros históricos aplicáveis (`memoria errors --open`, `memoria search`).
8. Declarar o escopo: `memoria work start --mission <ID> --paths <pastas> --agent "<agente>"` (cria checkpoint automático).

## 2. Durante a execução
1. Preservar decisões ACEITAS e requisitos obrigatórios (não remover sem aprovação ALTERACAO_REQUISITO).
2. A cada etapa concluída: `memoria checkpoint save --mission <ID> --step "..." --resume "próxima ação exata" --done ... --pending ... --tests ... --files ...`.
3. Registrar checkpoint também antes de operações longas ou arriscadas e quando o consumo de tokens estiver alto.
4. Missão executada fora do roadmap deve ser registrada na hora (`memoria mission register ... --historical`), nunca só no relatório.
5. Todo site 3D e protótipo conceitual: produto integrado continuamente ao ambiente sem fotografia retangular, moldura, cartão, cantos arredondados ou borda de canvas visível (REQ-AMB, REG-0006, ERR-0061).
6. Todo site: conteúdo integral em pt-BR (<html lang="pt-BR">) e assinatura "Design e desenvolvimento por S. Tarif" no rodapé; não remover nem traduzir a assinatura.

## 3. Ao encontrar um erro
1. Pesquisar ocorrências anteriores (`memoria search`, `memoria error show`).
2. Mesmo erro: `memoria error occurrence`; erro novo: `memoria error add` com evidência e classe correta (hipótese não é defeito).
3. Solução aplicada só com evidência (`memoria error solve`); solução só proposta: `memoria error propose`.

## 4. Ao finalizar
1. Site entregue: anexar a saída de ferramentas/verificar-requisitos-site (estático e em execução) antes de pedir aprovação; sem pt-BR e assinatura, não pedir aprovação.
2. Registrar resultados distinguindo declarado, verificado e aprovado por Samuel.
3. `memoria mission finish <ID> --evidence ... --summary ...` (cria checkpoint e pedido de revisão).
4. `memoria work finish <WRK>`; `memoria build`; `memoria validate`; `memoria backup`.
5. Pedir revisão humana a Samuel e NÃO iniciar a missão seguinte.

## 5. Retomar após interrupção
1. Ler CHECKPOINT-ATUAL.md e rodar `memoria checkpoint resume [--mission <ID>]`.
2. Conferir os arquivos alterados depois do checkpoint antes de continuar (podem estar incompletos).
3. Se houver temporários (*.tmp) ou trava órfã, rodar `memoria validate`; a próxima escrita remove travas vencidas.
4. Registrar um novo checkpoint dizendo o que foi recuperado e continuar do ponto de retomada.

## 6. Nunca
1. Registrar aprovação humana sem manifestação explícita de Samuel (texto literal + origem).
2. Tratar validação técnica de IA como aprovação de Samuel; tratar silêncio como aprovação.
3. Iniciar missão futura, fazer commit, deploy ou promover assets sem pedido explícito.
4. Editar à mão arquivos marcados GERADO AUTOMATICAMENTE (alterar data/ pela CLI e rodar build).
5. Ler .env/credenciais, executar o ERP legado ou gastar dinheiro (orçamento R$ 0,00).
6. Remover, traduzir ou esconder a assinatura "Design e desenvolvimento por S. Tarif" ou publicar texto fora de pt-BR sem exceção justificada.

## Requisitos universais de todos os sites (obrigatórios, Samuel Tarif)
- **Idioma (pt-BR):** todo site integralmente em português brasileiro: títulos, descrições, menus, navegação, botões, CTAs, formulários, validações, mensagens de erro, animações, interfaces 3D, carregamento, SEO, metadados, acessibilidade, alt, datas/moedas/números no formato brasileiro e embalagens/rótulos das marcas autorais; documento com <html lang="pt-BR">. Exceções só para nomes próprios, marcas e termos técnicos quando necessários.
- **Assinatura:** "Design e desenvolvimento por S. Tarif" — obrigatória em todo site (inclusive demonstrativos), no rodapé, visível em computador e celular, legível e acessível, discreta, elegante, na identidade visual do projeto e preparada para um link futuro ao portfólio de Samuel.
- Critério de aprovação: nenhum site é apresentado a Samuel para aprovação sem pt-BR integral e sem a assinatura verificados (verificador estático + em execução em 1440×900 e 390×844).
- Remover ou alterar REQ-IDI/REQ-ASS exige aprovação ALTERACAO_REQUISITO de Samuel; `memoria validate` acusa FAIL se sumirem da memória, dos contextos, das regras ou das instruções dos agentes.
- Verificação: `memoria validate` (presença na memória) e `ferramentas/verificar-requisitos-site/ (verificar_estatico.py e verificar_execucao.mjs)` (no site). Grupos: REQ-IDI, REQ-ASS. Evidência: PRM-0012 §3 (Samuel Tarif, 2026-12-17).

## Agente sem acesso ao disco (ex.: ChatGPT)
Trabalhe com CONTEXTO-UNIVERSAL-IA.md e com o pacote ZIP. Devolva a Samuel, em texto, o que deve ser registrado (erros, decisões, checkpoints); um agente com acesso ao disco registra pela CLI.
