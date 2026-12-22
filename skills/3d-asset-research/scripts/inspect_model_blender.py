"""Safe headless Blender inspector (--factory-startup --disable-autoexec) for external assets."""

from __future__ import annotations
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))

import json
import sys
from pathlib import Path
from typing import Any

import bmesh
import bpy
from mathutils import Vector

VALIDATION_DIR = Path(RAIZ + "/biblioteca-3d/validacao")


def _reset_empty() -> None:
    bpy.ops.wm.read_homefile(use_empty=True)
    bpy.context.scene.unit_settings.system = "METRIC"
    bpy.context.scene.unit_settings.scale_length = 1.0


def _import_asset(path: Path) -> None:
    ext = path.suffix.lower()
    if ext == ".blend":
        # Open safely under --disable-autoexec (never executes embedded scripts)
        bpy.ops.wm.open_mainfile(filepath=str(path), load_ui=False)
    elif ext in (".glb", ".gltf"):
        bpy.ops.import_scene.gltf(filepath=str(path))
    elif ext == ".obj":
        bpy.ops.wm.obj_import(filepath=str(path))
    elif ext == ".fbx":
        bpy.ops.import_scene.fbx(filepath=str(path))
    else:
        raise ValueError(f"Unsupported extension: {ext}")


def inspect_file(path: Path, report_name: str) -> dict[str, Any]:
    _reset_empty()
    _import_asset(path)

    meshes = [o for o in bpy.data.objects if o.type == "MESH"]
    total_verts = 0
    total_tris = 0
    non_manifold_edges = 0
    uv_layers_ok = True
    missing_images: list[str] = []
    parts: list[dict[str, Any]] = []

    mins = Vector((float("inf"), float("inf"), float("inf")))
    maxs = Vector((float("-inf"), float("-inf"), float("-inf")))
    deps = bpy.context.evaluated_depsgraph_get()

    for obj in meshes:
        ev = obj.evaluated_get(deps)
        me = ev.to_mesh()
        v_cnt = len(me.vertices)
        me.calc_loop_triangles()
        t_cnt = len(me.loop_triangles)
        total_verts += v_cnt
        total_tris += t_cnt
        has_uv = len(me.uv_layers) > 0
        uv_layers_ok = uv_layers_ok and has_uv

        bm = bmesh.new()
        bm.from_mesh(me)
        nm = sum(1 for e in bm.edges if not e.is_manifold)
        non_manifold_edges += nm
        bm.free()
        ev.to_mesh_clear()

        for corner in obj.bound_box:
            wc = obj.matrix_world @ Vector(corner)
            mins.x, mins.y, mins.z = min(mins.x, wc.x), min(mins.y, wc.y), min(mins.z, wc.z)
            maxs.x, maxs.y, maxs.z = max(maxs.x, wc.x), max(maxs.y, wc.y), max(maxs.z, wc.z)

        parts.append({
            "name": obj.name,
            "parent": obj.parent.name if obj.parent else None,
            "locationM": [round(float(x), 4) for x in obj.location],
            "vertices": v_cnt,
            "triangles": t_cnt,
            "hasUv": has_uv,
            "nonManifoldEdges": nm,
            "materials": [m.name for m in obj.data.materials if m],
        })

    for img in bpy.data.images:
        if img.source == "FILE" and not img.packed_file:
            p = Path(bpy.path.abspath(img.filepath))
            if not p.exists():
                missing_images.append(img.filepath)

    webgl_cost = "BAIXO" if total_tris < 35000 else ("MODERADO" if total_tris < 140000 else "ALTO")
    report = {
        "file": str(path),
        "blenderVersion": bpy.app.version_string,
        "meshCount": len(meshes),
        "materialCount": len(bpy.data.materials),
        "imageCount": len(bpy.data.images),
        "missingImages": missing_images,
        "totalVertices": total_verts,
        "totalTriangles": total_tris,
        "nonManifoldEdges": non_manifold_edges,
        "allMeshesHaveUv": uv_layers_ok,
        "boundsM": {
            "width": round(maxs.x - mins.x, 4) if meshes else 0.0,
            "depth": round(maxs.y - mins.y, 4) if meshes else 0.0,
            "height": round(maxs.z - mins.z, 4) if meshes else 0.0,
        },
        "webglCostEstimate": webgl_cost,
        "suitableForCutaway": len(meshes) > 1,
        "parts": parts[:40],
    }

    VALIDATION_DIR.mkdir(parents=True, exist_ok=True)
    out = VALIDATION_DIR / f"blender-{report_name}.json"
    out.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    return report


def main() -> None:
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    if len(argv) >= 2:
        rep = inspect_file(Path(argv[0]), argv[1])
        print(f"BLENDER_INSPECT_OK {argv[1]} meshes={rep['meshCount']} tris={rep['totalTriangles']} cost={rep['webglCostEstimate']}")


if __name__ == "__main__":
    main()
