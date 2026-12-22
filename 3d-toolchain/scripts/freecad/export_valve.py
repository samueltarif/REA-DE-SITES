"""Exports 9-part parametric valve FCStd, STEP, OBJ meshes and JSON manifest via FreeCAD."""

from __future__ import annotations

import json
import os
import sys
from pathlib import Path
from typing import Any

SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

import FreeCAD
import MeshPart
import Part
from config_loader import load_model_config, load_workspace_config
from valve_builder import build_valve_parts


def _bbox_dict(bb: FreeCAD.BoundBox) -> dict[str, float]:
    return {
        "xMinMm": round(bb.XMin, 4),
        "xMaxMm": round(bb.XMax, 4),
        "yMinMm": round(bb.YMin, 4),
        "yMaxMm": round(bb.YMax, 4),
        "zMinMm": round(bb.ZMin, 4),
        "zMaxMm": round(bb.ZMax, 4),
        "widthMm": round(bb.XLength, 4),
        "depthMm": round(bb.YLength, 4),
        "heightMm": round(bb.ZLength, 4),
    }


def run_export(model_name: str = "valve-demo") -> Path:
    ws_cfg = load_workspace_config()
    model_cfg = load_model_config(model_name, ws_cfg)
    source_dir = Path(ws_cfg["paths"]["library3d"]["models"]) / model_name / "source"
    meshes_dir = source_dir / "meshes"
    meshes_dir.mkdir(parents=True, exist_ok=True)

    doc = FreeCAD.newDocument("ValveDemo")
    parts = build_valve_parts(model_cfg)
    spec_map = {item["name"]: item for item in model_cfg["parts"]}
    tess = model_cfg["tessellation"]

    doc_objs = []
    manifest_parts: list[dict[str, Any]] = []
    global_bb = FreeCAD.BoundBox()

    for name, shape, material_id in parts:
        feat = doc.addObject("Part::Feature", name)
        feat.Shape = shape
        doc_objs.append(feat)
        global_bb.add(shape.BoundBox)

        mesh = MeshPart.meshFromShape(
            Shape=shape,
            LinearDeflection=float(tess["linearDeflectionMm"]),
            AngularDeflection=float(tess["angularDeflectionRad"]),
            Relative=bool(tess["relative"]),
        )
        mesh_path = meshes_dir / f"{name}.obj"
        mesh.write(str(mesh_path))

        spec = spec_map[name]
        manifest_parts.append(
            {
                "name": name,
                "label": spec["label"],
                "materialId": material_id,
                "meshFile": f"meshes/{name}.obj",
                "explode": spec["explode"],
                "stage": spec["stage"],
                "volumeMm3": round(float(shape.Volume), 3),
                "isValid": bool(shape.isValid()),
                "points": int(mesh.CountPoints),
                "facets": int(mesh.CountFacets),
                "boundsMm": _bbox_dict(shape.BoundBox),
                "solidBoundsMm": [_bbox_dict(s.BoundBox) for s in shape.Solids] or [_bbox_dict(shape.BoundBox)],
            }
        )

    doc.recompute()
    fcstd_path = source_dir / f"{model_name}.FCStd"
    step_path = source_dir / f"{model_name}.step"
    doc.saveAs(str(fcstd_path))
    Part.export(doc_objs, str(step_path))

    manifest = {
        "modelId": model_cfg["modelId"],
        "displayName": model_cfg["displayName"],
        "sourcePipeline": "freecad-parametric",
        "demonstrativeOnly": bool(model_cfg["demonstrativeOnly"]),
        "certifiedStandard": model_cfg["certifiedStandard"],
        "disclaimer": model_cfg["disclaimer"],
        "freecadVersion": ".".join(str(x) for x in FreeCAD.Version()[:3]),
        "units": model_cfg["units"],
        "mmToMetersFactor": model_cfg["mmToMetersFactor"],
        "paramsMm": model_cfg["paramsMm"],
        "tessellation": tess,
        "globalBoundsMm": _bbox_dict(global_bb),
        "artifacts": {
            "fcstd": str(fcstd_path),
            "step": str(step_path),
        },
        "parts": manifest_parts,
    }
    manifest_path = source_dir / f"{model_name}.manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    FreeCAD.closeDocument(doc.Name)
    print(f"FREECAD_VALVE_EXPORT_OK {manifest_path}")
    return manifest_path


if __name__ == "__main__":
    target_model = os.environ.get("TOOLCHAIN_MODEL_ID", "valve-demo")
    run_export(target_model)
