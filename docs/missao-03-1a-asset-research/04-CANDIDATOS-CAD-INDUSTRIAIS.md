# 04 — Candidatos CAD Industriais Pesquisados e Adquiridos

A pesquisa autônoma indexou `420` arquivos CAD oficiais na página pública da **Generant** (`https://www.generant.com/cad-models.html`, `.STEP` + `.GLB` diretos, sem cadastro), além de mapear portais oficiais adicionais (`WIKA 3D`, `HEROSE`, `Swagelok`, `Festo`, `SMC`, `Parker`, `McMaster-Carr`, `TraceParts`, `3Dfindit`, `GrabCAD`).

## 1. Amostra representativa de 25 candidatos CAD indexados (`pesquisa-completa.json`)

| # | ID / Código | Descrição / Produto | Fonte | Formatos | Login? | Classe Licença | Status |
| ---: | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| 1 | `4GDR-500B` | Regulador de Pressão 1/2" FNPT | Generant | STEP, GLB | Não | `SOMENTE_ESTUDO` | **Baixado + FreeCAD + Exp 2** |
| 2 | `4GDR-1000B` | Regulador de Pressão 1" FNPT | Generant | STEP, GLB | Não | `SOMENTE_ESTUDO` | **Baixado + FreeCAD** |
| 3 | `CRV-500B` | Válvula de Alívio Criogênica 1/2" MNPT | Generant | STEP, GLB | Não | `SOMENTE_ESTUDO` | **Baixado + FreeCAD** |
| 4 | `CRV-4` | Válvula de Alívio Criogênica Inox | Generant | STEP, GLB | Não | `SOMENTE_ESTUDO` | **Baixado + FreeCAD** |
| 5 | `PMV-2F` | Válvula Agulha Série PMV | Generant | STEP, GLB | Não | `SOMENTE_ESTUDO` | **Baixado + FreeCAD** |
| 6 | `CV-375` | Válvula de Retenção Série CV | Generant | STEP, GLB | Não | `SOMENTE_ESTUDO` | **Baixado + FreeCAD** |
| 7 | `CRV-250B` | Cryogenic Relief Valve 1/4" (Brass) | Generant | STEP, GLB | Não | `SOMENTE_ESTUDO` | Catalogado |
| 8 | `CRV-375B` | Cryogenic Relief Valve 3/8" (Brass) | Generant | STEP, GLB | Não | `SOMENTE_ESTUDO` | Catalogado |
| 9 | `CRVB4-250B` | Cryogenic Relief Valve B4 1/4" | Generant | STEP, GLB | Não | `SOMENTE_ESTUDO` | Catalogado |
| 10 | `CRVB4-375B` | Cryogenic Relief Valve B4 3/8" | Generant | STEP, GLB | Não | `SOMENTE_ESTUDO` | Catalogado |
| 11 | `CRVB4-500B` | Cryogenic Relief Valve B4 1/2" | Generant | STEP, GLB | Não | `SOMENTE_ESTUDO` | Catalogado |
| 12 | `CRVD-250B` | Cryogenic Relief Valve CRVD | Generant | STEP, GLB | Não | `SOMENTE_ESTUDO` | Catalogado |
| 13 | `CRVP2-250B` | Cryogenic Relief Valve CRVP2 | Generant | STEP, GLB | Não | `SOMENTE_ESTUDO` | Catalogado |
| 14 | `CRVP3-250B` | Cryogenic Relief Valve CRVP3 1/4" | Generant | STEP, GLB | Não | `SOMENTE_ESTUDO` | Catalogado |
| 15 | `CRVP3-375B` | Cryogenic Relief Valve CRVP3 3/8" | Generant | STEP, GLB | Não | `SOMENTE_ESTUDO` | Catalogado |
| 16 | `CRVP4-250B` | Cryogenic Relief Valve CRVP4 1/4" | Generant | STEP, GLB | Não | `SOMENTE_ESTUDO` | Catalogado |
| 17 | `CRVP4-375B` | Cryogenic Relief Valve CRVP4 3/8" | Generant | STEP, GLB | Não | `SOMENTE_ESTUDO` | Catalogado |
| 18 | `CRVP4-500B` | Cryogenic Relief Valve CRVP4 1/2" | Generant | STEP, GLB | Não | `SOMENTE_ESTUDO` | Catalogado |
| 19 | `CRVP-250B` | Cryogenic Relief Valve CRVP 1/4" | Generant | STEP, GLB | Não | `SOMENTE_ESTUDO` | Catalogado |
| 20 | `CRVP-375B` | Cryogenic Relief Valve CRVP 3/8" | Generant | STEP, GLB | Não | `SOMENTE_ESTUDO` | Catalogado |
| 21 | `CRVP-500B` | Cryogenic Relief Valve CRVP 1/2" | Generant | STEP, GLB | Não | `SOMENTE_ESTUDO` | Catalogado |
| 22 | `CRV-7-250-250` | Cryogenic Relief Valve 7-250-250 | Generant | STEP, GLB | Não | `SOMENTE_ESTUDO` | Catalogado |
| 23 | `CRV4-4` | Cryogenic Relief Valve Stainless | Generant | STEP, GLB | Não | `SOMENTE_ESTUDO` | Catalogado |
| 24 | `CRV4-6T` | Cryogenic Relief Valve Tube Fitting | Generant | STEP, GLB | Não | `SOMENTE_ESTUDO` | Catalogado |
| 25 | `CRV-4T` | Cryogenic Relief Valve Tube Connection | Generant | STEP, GLB | Não | `SOMENTE_ESTUDO` | Catalogado |

*Referência adicional por portal fabricante*: **WIKA** (`wika.com/pt-br/dados_3d.WIKA`, manômetros via configurador CADENAS), **HEROSE** (`herose.com/de/`, válvulas criogênicas sob solicitação VIS), **Swagelok** (`swagelok.com/en`, STEP após seleção de part number), **Festo** (`festo.com/br/pt`, STEP/IGES por part number) e **SMC** (`smc.eu/en-eu`, STEP AP214 por part number).

## 2. Achado técnico decisivo nos `.STEP` baixados (`FreeCAD 26.3.0`)

Todos os `6` arquivos `.STEP` da Generant inspecionados pelo `inspect_cad_freecad.py` acusaram **`solids = 1`** (envelope externo único). No caso do `4GDR-500B.step`, o FreeCAD detectou `1` sólido (`7` B-Rep *shells* internos de cavidade/contorno, `1.062` faces B-Rep e dimensões `89,769 x 139,751 x 89,769 mm`). Isso comprova tecnicamente que:
1. Os `.STEP` públicos de catálogo de fabricante vêm **fundidos para verificação espacial**, sem mecanismos internos animados nem separação para vista explodida.
2. Os `.GLB` fornecidos prontos pela Generant (`4GDR-500B.glb`) chegaram com `allMeshesHaveUv = false`, `imageCount = 0` e `22.015` arestas não-manifóldicas (`blender-cad-generant-4gdr-500b-glb.json`), tornando o caminho **`.STEP -> FreeCAD OBJ -> limpeza Blender -> PBR CC0 -> GLB`** muito superior visualmente.
