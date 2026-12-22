"""M-F5.1 - exporta as pecas revisadas (FCStd, STEP, OBJ) e um manifesto que reaproveita o cad-v2 no restante.

Uso: "<raiz>/FreeCAD 26.3/bin/freecadcmd.exe" gerar_cad.py
"""
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", ".."))
import json
import sys
from pathlib import Path

BASE = Path(RAIZ + "/experimentos-3d")
HERE, V2 = BASE / "f5-1-volante-herose", BASE / "f4-criogenico"
sys.path[:0] = [str(HERE), str(V2 / "freecad" / "v2")]

import FreeCAD  # noqa: E402
import MeshPart  # noqa: E402
import Part  # noqa: E402

import pecas_v31 as p31  # noqa: E402

OUT = HERE / "cad"


def main():
    (OUT / "meshes").mkdir(parents=True, exist_ok=True)
    core, cap = p31.build_body()
    shapes = {"Corpo_Fundido_Nucleo": core, "Corpo_Tampa_Corte": cap}
    for fn in (p31.build_bonnet, p31.build_extension, p31.build_wheel_mount):
        shapes.update(fn())
    man = json.loads((V2 / "cad-v2" / "cad_manifest.json").read_text(encoding="utf-8"))
    doc, objs, seen = FreeCAD.newDocument("STarif_01321_v31"), [], {}
    for name, shape in shapes.items():
        feat = doc.addObject("Part::Feature", name)
        feat.Shape = shape
        objs.append(feat)
        coil = name.startswith("Mola_") or name == "Parafusos_Castelo"
        lin, ang = (0.05, 0.12) if name.startswith("Corpo_") else ((0.12, 0.45) if coil else ((0.05, 0.14) if name == "Castelo_Bronze" else (0.04, 0.12)))
        mesh = MeshPart.meshFromShape(Shape=shape, LinearDeflection=lin, AngularDeflection=ang, Relative=False)
        path = OUT / "meshes" / f"{name}.obj"
        mesh.write(str(path))
        bb = shape.BoundBox
        seen[name] = {"objFile": f"meshes/{name}.obj", "isValid": bool(shape.isValid()), "volumeMm3": round(shape.Volume, 2),
                      "facets": int(mesh.CountFacets), "revisada": True,
                      "boundsMm": {a: [round(getattr(bb, a.upper() + "Min"), 2), round(getattr(bb, a.upper() + "Max"), 2)] for a in "xyz"}}
        print(f"PECA {name}: valida={shape.isValid()} faces={mesh.CountFacets} z=[{bb.ZMin:.2f},{bb.ZMax:.2f}]")
    parts = []
    for p in man["parts"]:
        if p["name"] == "Volante_Aluminio":
            continue  # malha fornecida por Samuel, montada no Blender
        parts.append({**p, "objFile": "../../f4-criogenico/cad-v2/" + p["objFile"], "revisada": False, **seen.get(p["name"], {})})
    man.update({"modelName": "Valvula 01321.2533.002, revisao do Site 02 (M-F5.1)", "parts": parts,
                "saiaCubo": seen["Saia_Cubo"], "medidasFoto": p31.FOTO, "medidasEstimadas": p31.ESTIMADO,
                "faceApoioFixadorMm": p31.HUB_FACE})
    (OUT / "cad_manifest.json").write_text(json.dumps(man, indent=2, ensure_ascii=False), encoding="utf-8")
    # Interferencia entre pecas vizinhas com a valvula fechada e aberta (12,5 mm).
    v2 = Part.Shape()
    v2.read(str(V2 / "cad-v2" / "s-tarif-valvula-criogenica-dn25-v2.step"))
    solids = sorted(v2.Solids, key=lambda s: -s.BoundBox.ZLength)
    stem = next(s for s in solids if s.BoundBox.ZLength > 300 and s.BoundBox.XLength < 16)
    disc = next(s for s in v2.Solids if abs(s.BoundBox.ZMax - 24.3) < 0.2 and s.BoundBox.ZMin < -4)
    for lift in (0.0, 6.25, 12.5):
        mv = {"haste": stem.copy(), "obturador": disc.copy(), "saia": shapes["Saia_Cubo"].copy()}
        for s in mv.values():
            s.translate(FreeCAD.Vector(0, 0, lift))
        for a, sa in mv.items():
            for b in ("Castelo_Bronze", "Tubo_Extensao_Inox", "Porca_Prensa_Gaxeta", "Junta_Castelo_PTFE"):
                vol = sa.common(shapes[b]).Volume
                if vol > 0.01:
                    print(f"INTERFERENCIA curso={lift} {a} x {b}: {vol:.2f} mm3")
    for a, b in (("Castelo_Bronze", "Corpo_Fundido_Nucleo"), ("Castelo_Bronze", "Tubo_Extensao_Inox"), ("Porca_Prensa_Gaxeta", "Tubo_Extensao_Inox"),
                 ("Junta_Castelo_PTFE", "Corpo_Fundido_Nucleo"), ("Junta_Castelo_PTFE", "Castelo_Bronze"), ("Parafusos_Castelo", "Castelo_Bronze")):
        print(f"MONTADO {a} x {b}: {shapes[a].common(shapes[b]).Volume:.2f} mm3")
    doc.recompute()
    doc.saveAs(str(OUT / "valvula-01321-revisao-site02.FCStd"))
    Part.export(objs, str(OUT / "pecas-revisadas.step"))
    print("CONCLUIDO")


main()
