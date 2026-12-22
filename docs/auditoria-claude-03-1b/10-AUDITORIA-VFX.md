# 10 — VFX, montagem e câmera (Fase J)

Arquivos: `premium-web-lab/app/three/assembly/{assemblyEngine,valveAssemblyManifest}.ts`, `vfx/{waterFlowEffect,vfxManager}.ts`, `core/commercialCameraDirector.ts`, `configs/valve-demo.json`, `3d-toolchain/scripts/experiments/exp3_valve_upgrade.py`.

## 1. Montagem / desmontagem

| Capacidade | Situação | Evidência |
|---|---|---|
| Componentes independentes | Sim, por nome de nó do GLB | Manifest com 8 peças (l.13–71) |
| Desmontagem reversível | Sim (interpolação por progresso) | `assemblyEngine.ts` |
| Montagem sequencial | Parcial: offsets lineares por peça; sem trajetórias, sem ordem com dependência | CONFIRMADA |
| Movimento mecânico coerente | Não: não há rotação de rosca ao remover porca, nem giro de alavanca ligado ao estado da esfera | CONFIRMADA |
| Fonte única de offsets | **Não**: três cópias (manifest TS, `configs/valve-demo.json`, exp3 com remapeamento de eixos) | CONFIRMADA |
| Cortes internos | Existem no Blender (cutaway); na web não há plano de corte (`clippingPlanes`) | CONFIRMADA |

## 2. Fluxo de água

| Item | Achado | Linhas |
|---|---|---|
| Geometria | Cilindro com raio 0,0125 m e comprimento 0,225 m, fixo no código | `waterFlowEffect.ts` l.85 |
| Partículas | Faixa x fixa −0,105..0,115 | l.56 |
| Visibilidade | Água visível até `explodeProgress < 0,72`, mas os flanges já se afastam entre 0 e 0,3 → água "no ar" | l.149 |
| Abertura da válvula | Não há ligação entre ângulo da alavanca/esfera e vazão | — |
| Shaders | `ShaderMaterial` sem includes de tone mapping/colorspace → cor da água fora do pipeline da cena | l.~30–60 |
| Tamanho de ponto | `gl_PointSize` não escala por DPR → partículas menores em retina | l.61 |

Classificação: **efeito ilustrativo**, não simulação física. Não deve ser apresentado como engenharia (vazão, pressão, perda de carga).

## 3. Gases, vapor, névoa, criogenia, refração

Não existem no código atual. A arquitetura (`vfxManager` com efeitos registrados e estado compartilhado) comporta novos efeitos. Limitações estruturais para evolução:

1. Sem buffer de profundidade acessível ao efeito → sem partículas suaves (soft particles) nem neblina volumétrica correta.
2. Composer só ativo com bloom → refração/distorção de tela exige reativar a pós-produção com custo controlado.
3. Sem dados de geometria interna (canais) exportados → o fluido não pode seguir o caminho real; precisa de curvas/caminhos exportados do Blender.
4. Sem sistema de tempo/linha do tempo único; cada efeito lê `explodeProgress` com limiares próprios.

## 4. Câmera

* Blender: câmera explodida fixa (exp3 l.132) → corte confirmado.
* Web: capítulos com `distanceScale` estático; `aspectPad` só para retrato (`commercialCameraDirector.ts` l.146–149) → corte PROVÁVEL em explode=1.

## 5. Proposta estrutural

Um **estado mecânico único** (`ValveState { abertura 0..1, explode 0..1, corte on/off }`) do qual derivam: transformações das peças, ângulo da alavanca e da esfera, vazão do efeito, visibilidade de VFX e enquadramento da câmera (caixa do estado-alvo). Offsets, eixos e caminhos de fluido exportados do Blender em JSON e consumidos pela web.
