# 09 — Laboratório de Renderização, IBL, Partículas & Qualidade (`/lab/rendering`)

## 1. Finalidade

Fornecer um ambiente de engenharia visual dedicado a comparar materiais PBR, alternar mapas HDRI, calibrar sistemas de partículas GPU e auditar em tempo real a política de qualidade gráfica e acessibilidade.

## 2. Recursos Implementados

- `src/components/lab/RenderingLabScene.tsx`:
  - Palco de comparação com **5 conjuntos esfera + pedestal cilíndrico** lado a lado (`Alumínio Fizzi`, `Rótulo Acetinado`, `Latão Usinado`, `Borracha Técnica`, `Vidro Transparente` com `transmission: 0.9` e `ior: 1.5`) sobre piso neutro para validar refração e sombras de contato.
  - Ambiente HDRI trocável entre `/hdr/lobby.hdr` e `/hdr/field.hdr` com slider de intensidade IBL.
  - Motor `<ParticleSystem>` com slider de contagem base (`40..480`), velocidade (`0.5x..5.0x`) e modos (`rise`, `swirl`, `suspend`).
- `src/components/lab/QualityModeSection.tsx` & `RenderingLabControls.tsx`:
  - Seletor explícito de qualidade (`Auto`, `Econômico`, `Alto`, `Ultra`), exibindo separadamente **Modo selecionado** vs **Qualidade aplicada (`Aplicado: ...`)**, faixa de DPR e status de sombras.
  - Toggles de `Simular prefers-reduced-motion` (congela partículas) e `Testar fallback sem WebGL` (renderiza `DefaultWebGLFallback` acessível sem quebra de página).
- `src/engine/SceneTelemetryBridge.tsx`: soma geometria real da cena (`113.424` triângulos com 220 partículas + 5 pedestais) e exibe `[Hardware GPU]` ou `[SwiftShader]`.
