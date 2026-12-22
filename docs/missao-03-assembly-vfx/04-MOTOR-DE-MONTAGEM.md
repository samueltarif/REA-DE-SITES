# 04 — Motor de Montagem, Desmontagem e Controle de Colisões

## 1. Arquitetura Reutilizável Orientada a Dados
O motor reside em `D:\REA SITES\premium-web-lab\app\three\assembly\` e é independente da válvula específica:
- `assemblyTypes.ts`: contratos `AssemblyPartSpec`, `AssemblyPartInfo`, `AssemblyPlayMode` (`'paused' | 'forward' | 'reverse'`) e `AssemblySnapshot`.
- `valveAssemblyManifest.ts`: manifesto declarativo das 9 peças com `explodeOffset`, `stageWindow`, `actuationAxis` e metadados em português.
- `assemblyEngine.ts`: classe `AssemblyEngine` que realiza *binding* pelos nomes dos nós GLB, calcula posições com *easing* cúbico (`cubicEaseInOut`), anima reprodução reversível contínua, modula rotação 1/4 de volta (`0° -> 90°`), gerencia corte interno e aplica destaque emissivo descartável na seleção.

---

## 2. Coreografia Livre de Colisões (Ida e Volta)
Para evitar que peças internas atravessem tampas, flanges ou atuador durante a animação:

| Componente | Eixo / Offset (m glTF) | Janela de Estágio (`t`) | Justificativa Mecânica |
| :--- | :---: | :---: | :--- |
| `Valve_BodyCore` | `[0, 0, 0]` | `[0.00, 0.10]` | Referência estrutural estacionária |
| `Valve_InletFlange` / `OutletFlange` | `[±0.085, 0, 0]` | `[0.00, 0.30]` | Liberam extremidades axiais antes dos anéis e tampa |
| `Valve_ActuatorWheel` | `[0, +0.195, 0]` | `[0.00, 0.35]` | Alavanca sobe primeiro deixando a haste livre |
| `Valve_CutawayCap` | `[0, 0, +0.165]` | `[0.05, 0.40]` | Tampa frontal avança em `+Z`, abrindo toda a câmara |
| `Valve_ControlStem` | `[0, +0.145, 0]` | `[0.18, 0.58]` | Haste extrai para cima através do furo do castelo |
| `Valve_BonnetGland` | `[0, +0.068, 0]` | `[0.35, 0.72]` | Castelo sobe abaixo da haste já deslocada (`gap > 9 mm`) |
| `Valve_SeatSeal` | `[0, 0, +0.105]` | `[0.42, 0.78]` | Anéis avançam atrás da tampa já afastada |
| `Valve_ControlBall` | `[0, 0, +0.048]` | `[0.62, 1.00]` | Esfera emerge por último atrás dos anéis (`gap 4,5 mm`) |

### Correções Validadas Durante a Implementação
1. **Colisão inicial no modelo Blender-only (`blender-ref-valve-exploded.png`)**: `Valve_ControlBall` deslocava em `+Y` na mesma altura de `Valve_BonnetGland`. Resolvida direcionando `SeatSeal` e `ControlBall` para extração frontal `+Z` após saída da tampa.
2. **Interferência B-Rep FreeCAD `CutawayCap` vs `ControlStem` em `t = 0`**: detectada via `cap.common(stem).Volume` (`1.242,37 mm³`), porque o furo da haste no topo da tampa frontal não havia sido perfurado antes da divisão `Y=0`. Corrigida em `valve_builder.py` aplicando `stem_hole_cut` antes do corte frontal, resultando em **`VOL_CAP_STEM_T0 = 0.0`**.
3. **Auditoria AABB em 21 passos (`t = 0,00..1,00`)**: executada por `compare_valve_pipelines.py` usando `solidBoundsMm` individuais por sub-sólido (`finalExplodedOverlaps: []`, `nonMatedTrajectoryCollisions: []`, `collisionFreeTrajectory: true`), espelhada nos testes unitários `assemblyEngine.test.ts` e na gravação `.webm` (`animacao-montagem-reversa.webm`).

---

## 3. Corte Interno e Seleção de Peças
- **`setCutaway(ratio)`**: desloca `Valve_CutawayCap` até `+0,145 m` e oculta a tampa quando `cutawayRatio >= 0,88` e `explodeProgress <= 0,12`, expondo integralmente esfera, anéis EPDM e passagem de fluido.
- **`selectPart(partId)`**: clona o material da peça selecionada aplicando emissivo âmbar discreto (`#c89d58`, `emissiveIntensity: 0,42`), restaurando o material original e chamando `mat.dispose()` na troca ou descarte (`dispose()`).
