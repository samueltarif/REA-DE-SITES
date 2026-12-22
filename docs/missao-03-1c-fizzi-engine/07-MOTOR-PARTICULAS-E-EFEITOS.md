# 07 — Motor de Partículas e Efeitos (`Bubbles` -> `ParticleSystem.tsx`)

## 1. Análise do `Bubbles.tsx` Original do Fizzi

No componente original `src/slices/Hero/Bubbles.tsx`:
- Utiliza `THREE.InstancedMesh` com `SphereGeometry(bubbleSize, 16, 16)` e `MeshStandardMaterial` translúcido.
- Atualiza matrizes por instância dentro de `useFrame`, reciclando partículas quando `y > 4`.
- Limitação identificada: o incremento `o.position.y += bubbleSpeed.current[i]` ocorria sem multiplicação por `delta`, tornando a velocidade dependente da taxa de atualização do monitor (`60 Hz` vs `120 Hz` vs `SwiftShader`).

## 2. Generalização Reutilizável (`src/engine/ParticleSystem.tsx`)

Criado um módulo parametrizável em R3F preservando `Bubbles.tsx` para o Hero comercial e elevando o padrão para reuso industrial/comercial:

- **Independência de Frame Rate**: passo de movimento calculado via `Math.min(delta, 0.05) * speed`, evitando saltos após troca de aba ou diferenças entre 60/120 Hz.
- **Modos de Fluxo (`ParticleFlowMode`)**:
  - `rise`: ascensão contínua (bolhas de bebidas, microgás em fluido).
  - `swirl`: ascensão com oscilação senoidal lateral (vapor, névoa, partículas dispersas).
  - `suspend`: partículas estacionárias em cena.
- **Escala por Qualidade Gráfica**: no `/lab/rendering`, a quantidade efetiva multiplica a contagem base pelo `profile.particleMultiplier` do `qualityController.ts` (`0.35` em Econômico, `1.0` em Alto, `1.25` em Ultra).
- **Acessibilidade (`prefers-reduced-motion`)**: tanto `ParticleSystem.tsx` quanto `Hero/Bubbles.tsx` pausam a movimentação quando `prefers-reduced-motion: reduce` está ativo ou simulado no laboratório.
- **Descarte GPU Explícito**: `geometry.dispose()` e `material.dispose()` em `useEffect` cleanup separados quando dependências ou rota são desmontadas.
