# 03 — Modelagem Multicomponente: Comparativo Blender-Only vs FreeCAD → Blender

## 1. Arquitetura Híbrida Oficial do Workspace
Conforme diretriz do projeto, o pipeline CAD (`FreeCAD → STEP/FCStd → OBJ → Blender → GLB → Three.js`) **não é imposto a todos os produtos futuros**:
- **Componentes Industriais Paramétricos / Engenharia Mecânica**: utilizam `FreeCAD` (`Part` / `MeshPart`) como fonte B-Rep paramétrica com cotas reais em milímetros, exportação `.FCStd`/`.step` e refinamento PBR/GLB no Blender.
- **Produtos Orgânicos, Artísticos, Embalagens Esculpidas e Conceitos Não-CAD**: seguem diretamente via `Blender` (`bmesh`, subdivisão, sculpt, `ShaderNode` e exportação `.glb`), preservando agilidade criativa.

Ambos os modelos da válvula conceitual (**Série V-08**, exclusivamente demonstrativa e sem certificação dimensional/normativa) foram preservados no repositório de ativos para comparação objetiva.

---

## 2. Componentes da Válvula Conceitual (9 Peças Independentes)
Todas as 9 peças preservam nomes idênticos de nó e pivô individual coaxial em `(0, 0, 0)` (Y-up em metros no glTF):
1. `Valve_BodyCore` — Corpo Principal Fundido (`Mat_Valve_CastBronze`)
2. `Valve_CutawayCap` — Tampa Frontal de Inspeção (`Mat_Valve_CastBronze`)
3. `Valve_InletFlange` — Contra-Flange Entrada `-X` com 4 parafusos sextavados (`Mat_Inox_Escovado`)
4. `Valve_OutletFlange` — Contra-Flange Saída `+X` com 4 parafusos sextavados (`Mat_Inox_Escovado`)
5. `Valve_SeatSeal` — Duplo Anel de Vedação EPDM/PTFE (`Mat_Valve_Elastomer`)
6. `Valve_ControlBall` — Esfera de Controle Usinada com furo passante (`Mat_Inox_Polido`)
7. `Valve_BonnetGland` — Castelo e Porca Sextavada CNC (`Mat_Valve_MachinedBrass`)
8. `Valve_ControlStem` — Haste de Acionamento Inox com encaixe inferior (`Mat_Inox_Polido`)
9. `Valve_ActuatorWheel` — Alavanca / Volante de Comando 1/4 de volta (`Mat_Valve_GripRubber`)

---

## 3. Comparação Direta: Blender-Only vs FreeCAD → Blender (`comparacao-blender-vs-freecad.json`)

| Critério Medido | Modelo Referência (`valve-demo-blender-ref`) | Modelo Principal (`valve-demo`) |
| :--- | :--- | :--- |
| **Origem Geométrica** | Scripts `bmesh` + Boolean no Blender (`valve_parts_builder.py`) | B-Rep Paramétrico FreeCAD 26.3.0 (`valve_builder.py`) + Blender PBR (`process_valve.py`) |
| **Arquivos CAD-Fonte** | Apenas `.blend` (`679.523` bytes) | `.FCStd`, `.step` (`6.176` entidades), 9 `.obj`, `.manifest.json`, `.blend` |
| **Dimensões Finais (L×A×P)** | `162,0 × 111,0 × 96,0 mm` | `227,0 × 170,0 × 104,0 mm` (desvio FreeCAD↔GLB: **`0,0 mm`** em X/Y/Z) |
| **Contagem de Malhas / Nós** | `9` malhas / `9` primitivas / `10` nós | `9` malhas / `9` primitivas / `10` nós |
| **Vértices / Triângulos** | `16.304` vértices / `21.566` triângulos | `64.489` vértices / `80.068` triângulos (`0,025 mm / 0,045 rad`) |
| **Texturas PBR Embarcadas** | `2` imagens (`1024×1024`) | `12` imagens (`1024×1024` Roughness + Normal para 6 materiais) |
| **Tamanho do GLB** | `960.464` bytes (`~0,94 MB`) | `3.812.800` bytes (`~3,64 MB`) |
| **Qualidade Visual e Chanfros** | Boa silhueta, booleans ocasionam leve marcação no encaixe pescoço/tampa | Cilindros livres de facetas, chanfros B-Rep contínuos no pescoço/castelo/flanges |
| **Prevenção de Interseção** | Explodida inicial teve colisão leve entre esfera e porca do castelo | Zero colisão B-Rep em repouso (`VOL_CAP_STEM_T0 = 0.0`) e trajetória AABB validada em 21 passos |
| **Reutilização Industrial** | Média (edição depende de scripts Blender) | Alta (reparametrização instantânea via `configs/valve-demo.json`) |

---

## 4. Pipeline Automatizado e Reproduzível
Um único comando executa `FreeCAD → OBJ/STEP/FCStd → Blender PBR/Renders/GLB → Validação`:
```powershell
& "C:\Python314\python.exe" "D:\REA SITES\3d-toolchain\scripts\run_pipeline.py" valve-demo
& "C:\Python314\python.exe" "D:\REA SITES\3d-toolchain\scripts\validation\compare_valve_pipelines.py"
```
Saídas validadas em `biblioteca-3d/modelos/valve-demo/` e sincronizadas automaticamente em `premium-web-lab/public/models/valve-demo.glb`.
