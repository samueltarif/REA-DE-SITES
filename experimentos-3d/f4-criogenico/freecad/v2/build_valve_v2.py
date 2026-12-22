"""M-F4.1 — exporta a válvula S. Tarif DN25 H370 v2 (FCStd, STEP, OBJ por peça e manifesto).

Uso: "<raiz>/FreeCAD 26.3/bin/freecadcmd.exe" build_valve_v2.py
"""
from __future__ import annotations
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", "..", ".."))

import json
import os
import sys
from pathlib import Path

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) if "__file__" in globals() else
                RAIZ + "/experimentos-3d/f4-criogenico/freecad/v2")

import FreeCAD  # noqa: E402
import MeshPart  # noqa: E402
import Part  # noqa: E402

from cad_castelo import build_bonnet_and_fasteners  # noqa: E402
from cad_corpo import build_body_parts  # noqa: E402
from cad_manobra import build_moving_trim  # noqa: E402
from cad_util import DIMS_CONFIRMED, DIMS_ESTIMATED  # noqa: E402

OUT = Path(RAIZ + "/experimentos-3d/f4-criogenico/cad-v2")

PARTS = [
    ("Corpo_Fundido_Nucleo", "Mat_Inox_CF8_Fundido"), ("Corpo_Tampa_Corte", "Mat_Inox_CF8_Fundido"),
    ("Sede_Inox", "Mat_Inox_Usinado"), ("Vedacao_Obturador_PTFE", "Mat_PTFE_Carbono"),
    ("Obturador_Bronze", "Mat_Latao_Usinado"), ("Junta_Castelo_PTFE", "Mat_PTFE_Natural"),
    ("Castelo_Bronze", "Mat_Bronze_Castelo"), ("Parafusos_Castelo", "Mat_Inox_Polido"),
    ("Tubo_Extensao_Inox", "Mat_Inox_TP321"), ("Mola_Prensa_Gaxeta", "Mat_Bronze_Mola"),
    ("Gaxeta_Grafite_PTFE", "Mat_Grafite_PTFE"), ("Porca_Prensa_Gaxeta", "Mat_Latao_Usinado"),
    ("Haste_Inox", "Mat_Inox_Polido"), ("Volante_Aluminio", "Mat_Aluminio_Criogenico"),
    ("Porca_Volante_Inox", "Mat_Inox_Polido"),
]


def main() -> None:
    (OUT / "meshes").mkdir(parents=True, exist_ok=True)
    core, cap, seat = build_body_parts()
    shapes = {"Corpo_Fundido_Nucleo": core, "Corpo_Tampa_Corte": cap, "Sede_Inox": seat}
    shapes.update(build_bonnet_and_fasteners())
    shapes.update(build_moving_trim())

    doc = FreeCAD.newDocument("STarif_Valvula_Criogenica_DN25_v2")
    objs, parts, gbb = [], [], FreeCAD.BoundBox()
    for name, mat in PARTS:
        shape = shapes[name]
        feat = doc.addObject("Part::Feature", name)
        feat.Shape = shape
        objs.append(feat)
        gbb.add(shape.BoundBox)
        coil = name.startswith("Mola_") or name in ("Parafusos_Castelo", "Haste_Inox", "Tubo_Extensao_Inox")
        lin, ang = (0.05, 0.12) if name.startswith("Corpo_") else ((0.12, 0.45) if coil else (0.05, 0.14))
        mesh = MeshPart.meshFromShape(Shape=shape, LinearDeflection=lin, AngularDeflection=ang, Relative=False)
        mesh.write(str(OUT / "meshes" / f"{name}.obj"))
        bb = shape.BoundBox
        parts.append({
            "name": name, "materialId": mat, "objFile": f"meshes/{name}.obj", "explodeMm": [0, 0, 0],
            "isValid": bool(shape.isValid()), "volumeMm3": round(float(shape.Volume), 2),
            "facets": int(mesh.CountFacets),
            "boundsMm": {"x": [round(bb.XMin, 2), round(bb.XMax, 2)], "y": [round(bb.YMin, 2), round(bb.YMax, 2)],
                         "z": [round(bb.ZMin, 2), round(bb.ZMax, 2)]},
        })
        print(f"PECA {name}: valida={shape.isValid()} faces={mesh.CountFacets} z=[{bb.ZMin:.1f},{bb.ZMax:.1f}]")

    doc.recompute()
    doc.saveAs(str(OUT / "s-tarif-valvula-criogenica-dn25-v2.FCStd"))
    Part.export(objs, str(OUT / "s-tarif-valvula-criogenica-dn25-v2.step"))
    manifest = {
        "brand": "S. Tarif", "modelName": "Valvula Globo Criogenica DN25 PN50 H370 (v2, M-F4.1)",
        "technicalReference": "HEROSE Type 01321.2533.002 (H = 370 mm, globo convencional sem retenção, solda de topo ISO 1127)",
        "variantNote": "Mola 12 omitida: exclusiva da variante globo/retenção (.501/.502).",
        "units": "mm", "confirmedDimensions": DIMS_CONFIRMED, "estimatedDimensions": DIMS_ESTIMATED,
        "measuredBoundsMm": {"faceToFaceXMm": round(gbb.XLength, 2), "widthYMm": round(gbb.YLength, 2),
                             "heightZMm": round(gbb.ZLength, 2), "axisToTopZMm": round(gbb.ZMax, 2),
                             "bottomZMm": round(gbb.ZMin, 2)},
        "parts": parts,
    }
    (OUT / "cad_manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    print("CONCLUIDO", json.dumps(manifest["measuredBoundsMm"]))


main()
