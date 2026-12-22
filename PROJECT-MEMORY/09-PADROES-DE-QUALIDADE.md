# 09 — Padrões de qualidade

> Documento editável. Consolida critérios já registrados nos relatórios e nas regras do projeto.

## Princípio

Qualidade estética **não** é aprovada porque testes passaram ou porque o renderizador atingiu 60 FPS.
Exige inspeção visual real das capturas e **aprovação humana de Samuel** (AGENTS.md §3, ADR-0011).

## Três portões distintos

1. **Implementação** — o agente implementou e registrou evidências.
2. **Validação técnica** — testes, validador de GLB e métricas (registrados como `VAL-xxxx`, nunca como aprovação).
3. **Aprovação humana** — visual, comercial, publicação (registrados como `APR-xxxx`, com evidência literal).

## Critérios técnicos mínimos para promover um GLB

- Validador `3d-toolchain/asset-validator` sem P0 no perfil adequado; COMMERCIAL_WEB `--strict` para produção.
- Normal maps e metallic-roughness com canais válidos (ERR-0001); cores com ΔE2000 < 5 vs. intenção (ERR-0007).
- Tangentes válidas, sem triângulos degenerados (ERR-0010); orçamento de tamanho respeitado (ERR-0020/0038).
- Licença comercial confirmada (ERR-0031).

## Critérios visuais (referências Calibre e Sola)

- Produto protagonista e legível; lente teleobjetiva (FOV 22°–42° nas referências analisadas).
- Materiais com rugosidade estratificada; reflexos controlados; sombras de contato.
- Narrativa por scroll reversível, transições contínuas, desktop e mobile.
- Interface comercial sem controles de laboratório (ADR-0008, ERR-0030).

## Medições

- SwiftShader/CPU não representa GPU real (ERR-0024). Registrar o renderizador em toda métrica.
- Comparações Blender × WebGL exigem a mesma cena, HDRI, exposição e tone mapping (ERR-0014, ERR-0023).

## Critérios de aprovação universais de todo site (Samuel Tarif, PRM-0012 · ADR-0025)

Nenhum site (inclusive demonstrativo) é apresentado a Samuel para aprovação sem cumprir e comprovar:

- **Idioma pt-BR (REQ-IDI):** `<html lang="pt-BR">`; títulos, descrições, menus, botões, CTAs, formulários,
  validações, erros, animações, interfaces 3D, carregamento, SEO, metadados (og:locale pt_BR), aria, alt,
  datas/moedas/números no formato brasileiro e rótulos das marcas autorais em português brasileiro.
  Exceções só para nomes próprios, marcas e termos técnicos necessários.
- **Assinatura (REQ-ASS):** "Design e desenvolvimento por S. Tarif" no rodapé, texto exato, visível em
  computador (1440×900) e celular (390×844), legível, acessível, discreta e na identidade visual do site,
  com estrutura pronta para link futuro ao portfólio de Samuel.
- **Evidência obrigatória:** saída de `ferramentas/verificar-requisitos-site/verificar_estatico.py` e de
  `verificar_execucao.mjs` anexada ao relatório da missão.

## Padrão mínimo do catálogo 3D (Samuel Tarif, PRM-0033 · ADR-0038)

O Generant 4GDR-500B-V-C é a referência: cada produto novo deve alcançar ou superar esse nível.
Método, decisões, aprendizados e ressalvas em `docs/catalogo-3d/METODO-PADRAO-DE-PRODUTO.md`. Ler antes de começar qualquer produto.
