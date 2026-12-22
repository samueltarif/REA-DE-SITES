# 12 — Estratégia multiagente: Claude Code + Antigravity (Fase L)

## 1. Observações sobre o trabalho anterior

* O Antigravity produziu bastante infraestrutura útil (scripts, comparador, evidências organizadas, licenças).
* Pontos fracos recorrentes: conclusões mais fortes que as evidências ("alta fidelidade 1:1", "ACESFilmic" quando o código usa AgX), causas atribuídas a iluminação quando eram de dados, e ausência de verificação dos próprios artefatos (texturas pretas foram para produção).
* Conclusão: o problema não é de capacidade, é de **falta de verificação independente** entre produzir e aprovar.

## 2. Divisão proposta

| Responsabilidade | Antigravity | Claude Code |
|---|---|---|
| Execução Blender/FreeCAD (bake, exportação, renders) | **Principal** (já tem scripts e blender-mcp) | Revisão de scripts; reprodução isolada de bugs |
| Pipeline de assets (weld, normais, UV, bake, ORM) | Implementação | Especificação dos portões e revisão |
| Engine Three.js (`premium-web-lab/app/three`) | Implementação de features | Correções de descarte, loaders, controlador de qualidade; revisão de PR |
| Ferramentas de verificação (validador, paridade de material, métricas de imagem) | Uso | **Principal** (escreve e mantém) |
| Comparador e protocolo de captura | Uso | **Principal** |
| Auditoria e aprovação técnica | — | **Principal** (independente de quem implementou) |
| Direção de arte / aprovação estética | — | — (humano: SAMUEL) |

Regra: **quem implementa não aprova**. Cada missão termina com relatório de evidências do implementador e verificação do outro agente antes da aprovação humana.

## 3. Protocolo de entrega entre agentes

1. Implementador abre branch no `premium-web-lab` (ou pasta de missão para o toolchain) e grava evidências em `docs/missao-XX/evidencias/`.
2. Checklist automático (scripts do doc 14) roda e produz `relatorio-portoes.json`.
3. Revisor roda o mesmo checklist de forma independente e compara capturas.
4. Só então o humano recebe o lado a lado para aprovação.

## 4. Evitar conflito

* Nunca os dois agentes editando os mesmos arquivos na mesma missão.
* `toolchain` e `premium-web-lab` com donos distintos por missão.
* Fontes únicas de verdade (offsets, câmera, cena de referência) em JSON versionado, para que nenhum agente "corrija" localmente no seu lado.
