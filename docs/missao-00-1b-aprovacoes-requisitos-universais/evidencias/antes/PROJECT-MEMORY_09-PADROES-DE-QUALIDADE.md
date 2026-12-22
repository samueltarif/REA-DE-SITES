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
