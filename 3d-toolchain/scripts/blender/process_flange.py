"""Headless Blender processor: imports FreeCAD meshes, assigns PBR materials, renders & exports GLB."""

from __future__ import annotations
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))

import json
import os
import shutil
import sys
from pathlib import Path
from typing import Any

SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

import bpy
from import_cad_meshes import import_manifest_parts, measure_world_bounds_m, reset_clean_scene
from pbr_metals import create_and_export_material_specs
from studio_render import setup_studio_and_render

import sys as _sys; _sys.path.insert(0, RAIZ + "/3d-toolchain/scripts"); from workspace_config import load_workspace  # noqa: E402
DEFAULT_WS_CONFIG = Path(RAIZ + "/workspace.config.json")


def _mesh_stats(objects: list[bpy.types.Object]) -> tuple[int, int]:
    verts = 0
    tris = 0
    deps = bpy.context.evaluated_depsgraph_get()
    for obj in objects:
        eval_obj = obj.evaluated_get(deps)
        mesh = eval_obj.to_mesh()
        verts += len(mesh.vertices)
        mesh.calc_loop_triangles()
        tris += len(mesh.loop_triangles)
        eval_obj.to_mesh_clear()
    return verts, tris


def run_blender_pipeline(model_name: str = "flange-demo") -> None:
    ws_cfg: dict[str, Any] = load_workspace(DEFAULT_WS_CONFIG)
    lib = ws_cfg["paths"]["library3d"]
    model_root = Path(lib["models"]) / model_name
    source_dir = model_root / "source"
    web_dir = model_root / "web"
    web_dir.mkdir(parents=True, exist_ok=True)

    manifest_path = source_dir / f"{model_name}.manifest.json"
    manifest: dict[str, Any] = json.loads(manifest_path.read_text(encoding="utf-8"))

    reset_clean_scene()
    assembly, parts = import_manifest_parts(manifest, source_dir)

    tex_dir = Path(lib["textures"]) / model_name
    lib_mat_dir = Path(lib["materials"]) / "metais"
    materials = create_and_export_material_specs(tex_dir, lib_mat_dir)

    for obj in parts:
        mat_id = str(obj.get("cadMaterialId", "Mat_Inox_Escovado"))
        mat = materials.get(mat_id, materials["Mat_Inox_Escovado"])
        obj.data.materials.clear()
        obj.data.materials.append(mat)

    bounds = measure_world_bounds_m(parts)
    verts, tris = _mesh_stats(parts)

    blend_path = source_dir / f"{model_name}.blend"
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_path))

    evidences_dir = Path(ws_cfg["paths"]["docs"]) / "missao-02-5" / "evidencias"
    lighting_dir = Path(lib["lighting"]) / "estudios"
    renders = setup_studio_and_render(evidences_dir, lighting_dir)

    bpy.ops.object.select_all(action="DESELECT")
    assembly.select_set(True)
    for obj in parts:
        obj.select_set(True)

    glb_path = web_dir / f"{model_name}.glb"
    bpy.ops.export_scene.gltf(
        filepath=str(glb_path),
        export_format="GLB",
        use_selection=True,
        export_yup=True,
        export_apply=True,
        export_normals=True,
        export_tangents=True,
        export_texcoords=True,
        export_materials="EXPORT",
    )

    public_models = Path(ws_cfg["paths"]["lab"]) / "public" / "models"
    public_models.mkdir(parents=True, exist_ok=True)
    public_glb = public_models / f"{model_name}.glb"
    shutil.copy2(glb_path, public_glb)

    report = {
        "modelId": model_name,
        "blenderVersion": bpy.app.version_string,
        "bounds": bounds,
        "vertexCount": verts,
        "triangleCount": tris,
        "objectCount": len(parts),
        "materialNames": list(materials.keys()),
        "blendPath": str(blend_path),
        "glbPath": str(glb_path),
        "publicGlbPath": str(public_glb),
        "glbBytes": glb_path.stat().st_size,
        "renders": renders,
    }
    report_path = web_dir / f"{model_name}.blender-report.json"
    report_path.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"BLENDER_PIPELINE_OK {glb_path} ({report['glbBytes']} bytes)")


if __name__ == "__main__":
    target = os.environ.get("TOOLCHAIN_MODEL_ID", "flange-demo")
    run_blender_pipeline(target)
