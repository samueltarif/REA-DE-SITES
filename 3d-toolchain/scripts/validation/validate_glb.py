"""Validates exported GLB binary structure, mesh counts, materials and FreeCAD dimensional parity."""

from __future__ import annotations
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))

import json
import struct
import sys
from pathlib import Path
from typing import Any

import sys as _sys; _sys.path.insert(0, RAIZ + "/3d-toolchain/scripts"); from workspace_config import load_workspace  # noqa: E402
DEFAULT_WS_CONFIG = Path(RAIZ + "/workspace.config.json")

REQUIRED_MATERIALS: dict[str, set[str]] = {
    "flange-demo": {"Mat_Inox_Usinado", "Mat_Inox_Escovado"},
    "valve-demo": {
        "Mat_Inox_Escovado",
        "Mat_Inox_Polido",
        "Mat_Valve_CastBronze",
        "Mat_Valve_MachinedBrass",
        "Mat_Valve_Elastomer",
        "Mat_Valve_GripRubber",
    },
}


def parse_glb_json(glb_path: Path) -> dict[str, Any]:
    raw = glb_path.read_bytes()
    if len(raw) < 20:
        raise ValueError(f"GLB too small: {len(raw)} bytes")
    magic, version, total_len = struct.unpack("<III", raw[:12])
    if magic != 0x46546C67 or version != 2:
        raise ValueError(f"Invalid GLB header: magic={hex(magic)} version={version}")
    if total_len != len(raw):
        raise ValueError(f"GLB length mismatch: header={total_len}, file={len(raw)}")
    chunk_len, chunk_type = struct.unpack("<II", raw[12:20])
    if chunk_type != 0x4E4F534A:
        raise ValueError("First GLB chunk is not JSON")
    return json.loads(raw[20 : 20 + chunk_len].decode("utf-8"))


def compute_glb_stats(gltf: dict[str, Any]) -> dict[str, Any]:
    accessors = gltf.get("accessors", [])
    meshes = gltf.get("meshes", [])
    mins = [float("inf"), float("inf"), float("inf")]
    maxs = [float("-inf"), float("-inf"), float("-inf")]
    vertex_count = 0
    triangle_count = 0
    primitive_count = 0

    for mesh in meshes:
        for prim in mesh.get("primitives", []):
            primitive_count += 1
            pos_idx = prim.get("attributes", {}).get("POSITION")
            if pos_idx is not None:
                acc = accessors[pos_idx]
                vertex_count += int(acc.get("count", 0))
                if "min" in acc and "max" in acc:
                    for i in range(3):
                        mins[i] = min(mins[i], float(acc["min"][i]))
                        maxs[i] = max(maxs[i], float(acc["max"][i]))
            if "indices" in prim:
                idx_acc = accessors[prim["indices"]]
                triangle_count += int(idx_acc.get("count", 0)) // 3
            elif pos_idx is not None:
                triangle_count += int(accessors[pos_idx].get("count", 0)) // 3

    width_m = maxs[0] - mins[0]
    height_m = maxs[1] - mins[1]
    depth_m = maxs[2] - mins[2]
    return {
        "meshCount": len(meshes),
        "primitiveCount": primitive_count,
        "vertexCount": vertex_count,
        "triangleCount": triangle_count,
        "materialNames": [m.get("name", "") for m in gltf.get("materials", [])],
        "nodeNames": [n.get("name", "") for n in gltf.get("nodes", [])],
        "imageCount": len(gltf.get("images", [])),
        "boundsM": {"widthM": round(width_m, 6), "heightM": round(height_m, 6), "depthM": round(depth_m, 6)},
        "boundsMm": {
            "widthMm": round(width_m * 1000.0, 3),
            "heightMm": round(height_m * 1000.0, 3),
            "depthMm": round(depth_m * 1000.0, 3),
        },
    }


def validate_model(model_name: str = "flange-demo", tolerance_mm: float = 0.5) -> dict[str, Any]:
    ws_cfg = load_workspace(DEFAULT_WS_CONFIG)
    model_root = Path(ws_cfg["paths"]["library3d"]["models"]) / model_name
    manifest = json.loads((model_root / "source" / f"{model_name}.manifest.json").read_text(encoding="utf-8"))
    blender_rep = json.loads((model_root / "web" / f"{model_name}.blender-report.json").read_text(encoding="utf-8"))
    glb_path = model_root / "web" / f"{model_name}.glb"
    public_glb = Path(ws_cfg["paths"]["lab"]) / "public" / "models" / f"{model_name}.glb"

    gltf = parse_glb_json(glb_path)
    stats = compute_glb_stats(gltf)
    fc_bb = manifest["globalBoundsMm"]
    # FreeCAD is Z-up (depthMm=Y, heightMm=Z); glTF is Y-up (heightMm=Z_fc, depthMm=Y_fc)
    diffs_mm = {
        "widthDiffMm": round(abs(stats["boundsMm"]["widthMm"] - fc_bb["widthMm"]), 4),
        "heightDiffMm": round(abs(stats["boundsMm"]["heightMm"] - fc_bb["heightMm"]), 4),
        "depthDiffMm": round(abs(stats["boundsMm"]["depthMm"] - fc_bb["depthMm"]), 4),
    }
    parity_ok = all(v <= tolerance_mm for v in diffs_mm.values())
    req_mats = REQUIRED_MATERIALS.get(model_name, {"Mat_Inox_Usinado", "Mat_Inox_Escovado"})
    materials_ok = req_mats.issubset(set(stats["materialNames"]))
    req_parts = {p["name"] for p in manifest["parts"]}
    nodes_ok = req_parts.issubset(set(stats["nodeNames"]))
    public_sync_ok = public_glb.exists() and public_glb.stat().st_size == glb_path.stat().st_size

    report = {
        "modelId": model_name,
        "glbBytes": glb_path.stat().st_size,
        "freecadBoundsMm": {"widthMm": fc_bb["widthMm"], "heightMm": fc_bb["heightMm"], "depthMm": fc_bb["depthMm"]},
        "blenderBoundsMm": blender_rep["bounds"],
        "glbStats": stats,
        "diffsMm": diffs_mm,
        "toleranceMm": tolerance_mm,
        "checks": {
            "dimensionalParityOk": parity_ok,
            "materialsOk": materials_ok,
            "nodesOk": nodes_ok,
            "hasEmbeddedTextures": stats["imageCount"] >= 2,
            "publicGlbSyncedOk": public_sync_ok,
        },
        "passed": bool(parity_ok and materials_ok and nodes_ok and stats["imageCount"] >= 2 and public_sync_ok),
    }
    out_path = model_root / "web" / f"{model_name}.validation-report.json"
    out_path.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    print(json.dumps(report, indent=2, ensure_ascii=False))
    if not report["passed"]:
        raise SystemExit(1)
    return report


if __name__ == "__main__":
    name = sys.argv[1] if len(sys.argv) > 1 else "flange-demo"
    validate_model(name)
