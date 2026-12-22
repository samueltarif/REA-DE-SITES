# 12 — Experimento 3: Upgrade PBR & Iluminação na Válvula Industrial (`valve-demo`)

## 1. Metodologia e preservação de referência

Uma cópia integral e isolada de `D:\REA SITES\biblioteca-3d\modelos\valve-demo\source\valve-demo.blend` foi criada em `D:\REA SITES\biblioteca-3d\modelos\experimentais\exp3-valve-upgraded.blend`, preservando integralmente o arquivo original da Missão 03 para comparação justa antes/depois.

## 2. Substituição de materiais procedurais por packs CC0 reais (`exp3_valve_upgrade.py`)

| Componente (`Valve_Demo_Assembly`) | Material CC0 Aplicado | Parâmetros Principais (`pbr_library_loader.py`) | Resultado no Cycles AgX |
| :--- | :--- | :--- | :--- |
| `Valve_BodyCore`, `Valve_CutawayCap` | `Metal008` (`CC0_CastBronze`) | `uv_scale=8.0`, `metallic=0.94`, `rough=0.30–0.46`, `normal=0.42` | Microgranulação e pátina metálica crível no corpo e no corte |
| `Valve_InletFlange`, `Valve_OutletFlange` | `Metal049A` (`CC0_InoxBrushed`) | `uv_scale=10.0`, `metallic=1.0`, `rough=0.22–0.38`, `anisotropy=0.55` | Escovado metálico com transições suaves nos parafusos |
| `Valve_BonnetGland` | `Metal048A` (`CC0_MachinedBrass`) | `uv_scale=10.0`, `metallic=1.0`, `rough=0.18–0.32`, `anisotropy=0.35` | Castelo sextavado dourado com leitura nítida dos chanfros |
| `Valve_ControlBall`, `Valve_ControlStem` | `Metal032` (`CC0_InoxPolished`) | `uv_scale=8.0`, `metallic=1.0`, `rough=0.12–0.22` | Esfera e haste polidas refletindo as sedes internas no cutaway |
| `Valve_SeatSeal` | `Rubber001` (`CC0_EPDMSeal`) | `uv_scale=12.0`, `metallic=0.0`, `rough=0.80–0.94`, `specular_ior=0.22` | Elastômero fosco granulado visível internamente |
| `Valve_ActuatorWheel` | `Plastic013A` (`CC0_RedGrip`) | `tint_rgba=(0.24, 0.012, 0.012)`, `tint_mix=0.96`, `rough=0.38–0.56` | Vermelho carmesim saturado no Cycles (com ressalva glTF abaixo) |

## 3. Depuração estética realizada após inspeção visual

1. **Ajuste do grip da alavanca e exposição**: a primeira execução gerou a alavanca em tom rosado (`tint_mix=0.78` sobre mapa claro de `Plastic013A`) e estourou altas luzes em bordas horizontais (`exposure=0.12`, `Key=10.0`). O ajuste para `tint_mix=0.96` com vermelho saturado + `exposure=-0.10` (`Key=5.5`, `Rim=7.5`, `Fill=2.5`) corrigiu o tom carmesim no Cycles e preservou detalhes metálicos.
2. **Enquadramento hero e vista explodida**: o recuo para `80mm` no hero e `(0.88, -1.08, 0.56)` a `70mm` na explodida colocou **todas as 9 peças** (inclusive a alavanca completa no topo) dentro do quadro sem cortes.
3. **Exportação GLB**: `exp3-valve-upgraded.glb` (`9` meshes, `80.068` tris, `69.478.040` bytes). O tamanho elevado decorre do embutimento de `18` imagens em PNG sem recompressão WebP/KTX2.

## 4. Evidências visuais verificadas

- Antes: [`exp3-ciclo0-original.png`](file:///D:/REA%20SITES/docs/missao-03-1a-asset-research/evidencias/renders-originais/exp3-ciclo0-original.png)
- Ciclo 1 (Novos Materiais): [`exp3-ciclo1-novos-materiais.png`](file:///D:/REA%20SITES/docs/missao-03-1a-asset-research/evidencias/refinamento-01/exp3-ciclo1-novos-materiais.png)
- Ciclo 2 (Nova Iluminação sobre original): [`exp3-ciclo2-nova-iluminacao.png`](file:///D:/REA%20SITES/docs/missao-03-1a-asset-research/evidencias/refinamento-02/exp3-ciclo2-nova-iluminacao.png)
- Final Hero 1080p: [`exp3-final-hero.png`](file:///D:/REA%20SITES/docs/missao-03-1a-asset-research/evidencias/renders-finais/exp3-final-hero.png)
- Final Macro 105mm: [`exp3-final-macro.png`](file:///D:/REA%20SITES/docs/missao-03-1a-asset-research/evidencias/renders-finais/exp3-final-macro.png)
- Final Cutaway: [`exp3-final-cutaway.png`](file:///D:/REA%20SITES/docs/missao-03-1a-asset-research/evidencias/renders-finais/exp3-final-cutaway.png)
- Final Vista Explodida: [`exp3-final-explodida.png`](file:///D:/REA%20SITES/docs/missao-03-1a-asset-research/evidencias/renders-finais/exp3-final-explodida.png)
- Comparativo Antes vs Depois: [`comp-exp3-antes-vs-depois.png`](file:///D:/REA%20SITES/docs/missao-03-1a-asset-research/evidencias/comparativos/comp-exp3-antes-vs-depois.png)
