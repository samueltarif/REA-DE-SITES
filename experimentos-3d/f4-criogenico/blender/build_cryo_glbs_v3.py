"""M-F4.2 — mesma montagem da v2 (cad-v2, H370), SEM gravação no corpo (pedido de Samuel, 2026-12-21).

Remove "S. Tarif" e "DN25 PN50 CF8" do fundido: os objetos Placa_STarif_* não são mais criados.
Reaproveita assemble/decimate/export_glb do build_cryo_glbs_v2.py (geometria e materiais idênticos).
Uso: blender.exe -b --factory-startup --python build_cryo_glbs_v3.py
"""
from __future__ import annotations

import sys
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_cryo_glbs as v1  # noqa: E402
import build_cryo_glbs_v2 as v2  # noqa: E402

BLEND = v2.ROOT / "experimentos-3d/f4-criogenico/s-tarif-criogenico-master-v3.blend"
DESKTOP_DEC = {"Tubo_Extensao_Inox": 0.45, "Haste_Inox": 0.55, "Castelo_Bronze": 0.75, "Volante_Aluminio": 0.8,
               "Mola_Prensa_Gaxeta": 0.6}
MOBILE_DEC = {"Mola_Prensa_Gaxeta": 0.4, "Volante_Aluminio": 0.5, "Haste_Inox": 0.35, "Tubo_Extensao_Inox": 0.3,
              "Corpo_Fundido_Nucleo": 0.55, "Corpo_Tampa_Corte": 0.55, "Castelo_Bronze": 0.6}


def main() -> None:
    v1.reset_scene()
    parts = v2.assemble()
    for o in parts.values():
        v1.finalize_sharp_edges_and_uv(o)
    bpy.ops.wm.save_as_mainfile(filepath=str(BLEND))
    v2.decimate(parts, DESKTOP_DEC)
    v2.export_glb(v1.GLB_DIR / "s-tarif-criogenico-desktop.glb")

    bpy.ops.wm.open_mainfile(filepath=str(BLEND))
    v2.decimate({o.name: o for o in bpy.data.objects if o.type == "MESH"}, MOBILE_DEC)
    v2.export_glb(v1.GLB_DIR / "s-tarif-criogenico-mobile.glb")
    names = sorted(o.name for o in bpy.data.objects if o.type == "MESH")
    print("MALHAS:", names)
    assert not any(n.startswith("Placa_") for n in names), "gravação ainda presente"


if __name__ == "__main__":
    main()
