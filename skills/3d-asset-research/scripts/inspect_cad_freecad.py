"""Inspects CAD STEP/IGES solids in FreeCADCmd, detects multi-part vs envelope and exports isolated OBJs."""

from __future__ import annotations
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))

import json
import sys
from pathlib import Path
from typing import Any

import FreeCAD
import MeshPart
import Part

FABRICANTES_DIR = Path(RAIZ + "/biblioteca-3d/modelos/fabricantes")
VALIDATION_DIR = Path(RAIZ + "/biblioteca-3d/validacao")
EXP_DIR = Path(RAIZ + "/biblioteca-3d/modelos/experimentais")


def inspect_step_file(step_path: Path) -> dict[str, Any]:
    shape = Part.read(str(step_path))
    solids = list(shape.Solids)
    bb = shape.BoundBox
    model_id = step_path.stem.lower()

    export_dir = EXP_DIR / f"cad-{model_id}" / "meshes"
    export_dir.mkdir(parents=True, exist_ok=True)

    solid_reports: list[dict[str, Any]] = []
    for idx, sol in enumerate(solids, start=1):
        sbb = sol.BoundBox
        mesh = MeshPart.meshFromShape(Shape=sol, LinearDeflection=0.05, AngularDeflection=0.08, Relative=False)
        obj_path = export_dir / f"{model_id}_solid_{idx:02d}.obj"
        mesh.write(str(obj_path))
        solid_reports.append({
            "index": idx,
            "volumeMm3": round(float(sol.Volume), 3),
            "faces": len(sol.Faces),
            "edges": len(sol.Edges),
            "isValid": bool(sol.isValid()),
            "boundsMm": {
                "width": round(sbb.XLength, 3),
                "depth": round(sbb.YLength, 3),
                "height": round(sbb.ZLength, 3),
            },
            "meshObj": str(obj_path),
            "facets": int(mesh.CountFacets),
        })

    multi_solid = len(solids) > 1
    report = {
        "sourceStep": str(step_path),
        "freecadVersion": ".".join(str(x) for x in FreeCAD.Version()[:3]),
        "solidCount": len(solids),
        "shellCount": len(shape.Shells),
        "faceCount": len(shape.Faces),
        "isValid": bool(shape.isValid()),
        "hasSeparateSolids": multi_solid,
        "internalPartsNote": (
            f"Multi-sólido ({len(solids)} corpos independentes no STEP)"
            if multi_solid
            else "Envelope único / subconjunto fundido (1 sólido no STEP; sem peças internas separadas)"
        ),
        "globalBoundsMm": {
            "width": round(bb.XLength, 3),
            "depth": round(bb.YLength, 3),
            "height": round(bb.ZLength, 3),
        },
        "totalVolumeMm3": round(float(shape.Volume), 3),
        "solids": solid_reports,
    }

    VALIDATION_DIR.mkdir(parents=True, exist_ok=True)
    out_json = VALIDATION_DIR / f"freecad-{model_id}.json"
    out_json.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    return report


def main() -> None:
    steps = sorted(FABRICANTES_DIR.rglob("*.step")) + sorted(FABRICANTES_DIR.rglob("*.stp"))
    seen: set[Path] = set()
    for sp in steps:
        resolved = sp.resolve()
        if resolved in seen:
            continue
        seen.add(resolved)
        rep = inspect_step_file(resolved)
        print(f"FREECAD_INSPECT_OK {sp.name} solids={rep['solidCount']} bounds={rep['globalBoundsMm']}")


if __name__ == "__main__":
    main()
