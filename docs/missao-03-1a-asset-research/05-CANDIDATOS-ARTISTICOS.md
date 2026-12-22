# 05 — Candidatos Artísticos Profissionais (CC0 / Referência)

Foram coletados `30` candidatos prioritários dentre `522` modelos indexados na API aberta da **Poly Haven** (`https://api.polyhaven.com/assets?t=models`), todos sob licença **CC0 1.0 Universal** (`COMERCIAL_WEB_APROVADO`), sem exigência de login ou pagamento. Quatro modelos ricos em metais, borracha, vidro e rigor mecânico foram baixados integralmente em `.blend` + `.gltf` + texturas 2K.

## 1. Os 30 candidatos artísticos coletados (Poly Haven CC0)

| # | ID Poly Haven | Nome | Categorias | Downloads | Status na Missão |
| ---: | :--- | :--- | :--- | ---: | :--- |
| 1 | `Camera_01` | Camera 01 | `props`, `electronics` | 115.539 | **Baixado + Auditado + Exp 1** |
| 2 | `Lantern_01` | Lantern 01 | `props`, `lighting` | 67.828 | Catalogado p/ próxima etapa |
| 3 | `Barrel_01` | Barrel 01 | `industrial`, `containers` | 61.979 | Catalogado |
| 4 | `alarm_clock_01` | Alarm Clock 01 | `props`, `decorative`, `rigged` | 49.152 | **Baixado + Auditado** |
| 5 | `cardboard_box_01` | Cardboard Box 01 | `industrial`, `containers` | 37.575 | Catalogado |
| 6 | `cannon_01` | Cannon 01 | `props`, `rigged` | 34.781 | Catalogado |
| 7 | `WetFloorSign_01` | Wet Floor Sign 01 | `props`, `industrial`, `office` | 33.140 | Catalogado |
| 8 | `cassette_player` | Cassette Player | `props`, `electronics` | 30.864 | Catalogado |
| 9 | `brass_candleholders` | Brass Candleholders | `decorative`, `lighting` | 30.742 | Catalogado |
| 10 | `Drill_01` | Drill 01 | `props`, `tools`, `electronics` | 28.714 | Catalogado |
| 11 | `Barrel_02` | Barrel 02 | `industrial`, `containers` | 27.873 | Catalogado |
| 12 | `barrel_03` | Barrel 03 | `industrial`, `containers` | 23.388 | Catalogado |
| 13 | `Megaphone_01` | Megaphone 01 | `props`, `electronics`, `tools` | 21.235 | Catalogado |
| 14 | `barrel_stove` | Barrel Stove | `industrial`, `containers` | 17.758 | Catalogado |
| 15 | `brass_diya_lantern` | Brass Diya Lantern | `decorative`, `lighting` | 14.219 | Catalogado |
| 16 | `bar_chair_round_01` | Bar Chair Round 01 | `seating`, `furniture` | 9.801 | Catalogado |
| 17 | `bolt_cutters_01` | Bolt Cutters 01 | `tools`, `industrial`, `rigged` | 7.832 | Catalogado |
| 18 | `can_rusted` | Can Rusted | `containers` | 7.798 | Catalogado |
| 19 | `bench_vice_01` | Bench Vice 01 | `tools`, `industrial`, `rigged` | 7.498 | **Baixado + Auditado** |
| 20 | `chinese_stool` | Chinese Stool | `seating`, `furniture` | 5.067 | Catalogado |
| 21 | `american_football` | American Football | `props` | 4.633 | Catalogado |
| 22 | `caged_hanging_light` | Caged Hanging Light | `lighting`, `industrial` | 4.386 | Catalogado |
| 23 | `cleaner_tin_01` | Cleaner Tin 01 | `containers`, `tools`, `industrial` | 4.137 | Catalogado |
| 24 | `chemistry_set` | Chemistry Set | `industrial`, `props`, `tools` | 2.610 | Catalogado |
| 25 | `ammo_box` | Ammo Box | `industrial`, `tools` | 1.853 | Catalogado |
| 26 | `brass_blowtorch` | Brass Blowtorch | `props`, `tools` | 1.445 | **Baixado + Auditado** |
| 27 | `cement_bag` | Cement Bag | `props` | 1.408 | Catalogado |
| 28 | `adjustable_wrench` | Adjustable Wrench | `industrial`, `tools` | 1.347 | Catalogado |
| 29 | `binoculars` | Binoculars | `props`, `tools` | 867 | Catalogado |
| 30 | `bunsen_burner` | Bunsen Burner | `industrial`, `tools` | 398 | Catalogado |

## 2. Resultado das auditorias técnicas nos 4 baixados (`biblioteca-3d/validacao/`)

| Modelo Auditado (`.blend` 2K) | Meshes | Materiais | Triângulos | UVs OK? | Texturas Ausentes | Custo WebGL | Observações |
| :--- | :---: | :---: | ---: | :---: | :--- | :--- | :--- |
| `Camera_01_2k.blend` | `2` | `4` | 26.987 | Sim | Nenhuma (`12` mapas) | `BAIXO` | Modelo de referência; contém marca `LEICA`/`SUMMILUX-M` na textura |
| `brass_blowtorch_2k.blend` | `1` | — | 11.750 | Sim | Nenhuma | `BAIXO` | Latão e bico metálico sem pendências |
| `bench_vice_01_2k.blend` | `7` (3 `wdg_*`) | — | 2.864 | Não (widgets) | Nenhuma | `BAIXO` | Contém 3 *bone widgets* (`wdg_*`) que devem ser ocultados/filtrados na exportação GLB |
| `alarm_clock_01_2k.blend` | `12` (7 `wdg_*`) | — | 13.006 | Sim (malha principal) | `teufelsberg_inner_4k.exr` externa | `BAIXO` | Contém 7 widgets de rig e referência de world EXR externo |
