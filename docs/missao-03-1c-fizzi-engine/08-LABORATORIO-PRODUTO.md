# 08 — Laboratório de Configurador de Produto (`/lab/product`)

## 1. Finalidade

Validar um ambiente interativo de inspeção e configuração de produto em React Three Fiber, combinando os padrões do **Fizzi** (`SodaCan`, HDRIs, rótulos) com os padrões de configurador e câmera do **Suburbia** (`CameraControls`, `Hotspot`, troca de variantes por swatch).

## 2. Módulos Envolvidos (`<= 200` linhas por arquivo)

- `src/app/lab/product/page.tsx`: página de rota isolada (sem `ViewCanvas` duplicado graças ao `FizziShell.tsx`).
- `src/components/lab/ProductLabScene.tsx`: `<Canvas>` R3F com `WebGLErrorBoundary`, `<Environment>`, luz direcional, `<ContactShadows>`, plano colisor de piso invisível e `<SodaCan>` parametrizada.
- `src/components/lab/ProductLabControls.tsx`: painel lateral com seleção de sabor, presets de câmera, estúdio IBL, sliders PBR e telemetria real (`LabTelemetryBox.tsx`).
- `src/engine/CameraRig.tsx` e `src/engine/Hotspot.tsx`: presets suaves (`Hero`, `Frontal`, `Detalhe Rótulo`, `Topo / Anel`, `Verso / Nutricional`) + botão `Resetar Câmera`.

## 3. Controles Validados

1. **Troca de Sabor / Rótulo em Tempo Real**: `Black Cherry`, `Grape Goodness`, `Lemon Lime`, `Strawberry Lemonade`, `Watermelon Crush`.
2. **Presets de Câmera e Órbita Livre**: transição animada via `CameraControls` (`setTarget`/`setPosition`), zoom entre `1.05` e `5.5` e bloqueio de piso.
3. **Estúdio IBL**: alternância imediata entre `Lobby HDR`, `Field HDR` e modo `Contraste` escuro.
4. **Inspeção PBR**: ajuste ao vivo de `Metal Roughness`, `Metalness`, `Label Roughness`, `Wireframe` e exibição/ocultação de `Hotspots`.
5. **Telemetria Real**: exibe `FPS`, `Frame time (ms)`, `Draws`, `Tris` reais (`47.242` com hotspots/piso), `Geoms`, `DPR` e identificação explícita `[Hardware GPU]` vs `[SwiftShader]`.
