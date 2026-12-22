"""Headless Blender processor for FreeCAD valve: PBR textures, renders and GLB export."""

from __future__ import annotations
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))

import json
import shutil
import sys
from pathlib import Path
from typing import Any

SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

import bpy
from import_cad_meshes import import_manifest_parts, measure_world_bounds_m, reset_clean_scene
from studio_render import _add_area_light, _aim_object, _build_studio_world
from valve_materials import create_valve_materials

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


def _make_floor_mat() -> bpy.types.Material:
    mat = bpy.data.materials.new("Mat_Valve_Floor")
    mat.use_nodes = True
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (0.012, 0.013, 0.016, 1.0)
    bsdf.inputs["Metallic"].default_value = 0.02
    bsdf.inputs["Roughness"].default_value = 0.78
    return mat


def _render_valve_stills(
    evidences_dir: Path,
    parts_map: dict[str, bpy.types.Object],
    part_specs: dict[str, Any],
) -> dict[str, str]:
    evidences_dir.mkdir(parents=True, exist_ok=True)
    scene = bpy.context.scene
    scene.world = _build_studio_world()

    bpy.ops.mesh.primitive_plane_add(size=1.8, location=(0.0, 0.0, -0.052))
    floor = bpy.context.view_layer.objects.active
    floor.data.materials.append(_make_floor_mat())

    target = (0.0, 0.0, 0.024)
    _add_area_light("Valve_Key", (0.44, -0.42, 0.50), target, energy=9.0, size=0.65, color=(1.0, 0.97, 0.92))
    _add_area_light("Valve_Rim", (-0.42, 0.36, 0.34), target, energy=6.8, size=0.45, color=(0.86, 0.92, 1.0))
    _add_area_light("Valve_Fill", (-0.36, -0.34, 0.22), target, energy=3.8, size=0.70, color=(0.92, 0.95, 1.0))

    cam_data = bpy.data.cameras.new("Valve_Cam")
    cam_data.lens = 48.0
    cam_data.clip_start = 0.005
    cam = bpy.data.objects.new("Valve_Cam", cam_data)
    scene.collection.objects.link(cam)
    scene.camera = cam
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x = 1280
    scene.render.resolution_y = 720
    try:
        scene.view_settings.view_transform = "AgX"
    except Exception:
        scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = 0.12

    rest_locs = {n: o.location.copy() for n, o in parts_map.items()}
    outputs: dict[str, str] = {}

    cam.location = (0.34, -0.36, 0.22)
    _aim_object(cam, (0.01, 0.0, 0.022))
    hero_path = evidences_dir / "blender-fc-valve-hero.png"
    scene.render.filepath = str(hero_path)
    bpy.ops.render.render(write_still=True)
    outputs["hero"] = str(hero_path)

    cap = parts_map["Valve_CutawayCap"]
    cap.location = rest_locs["Valve_CutawayCap"] + bpy.Vector((0.0, -0.155, 0.0)) if hasattr(bpy, "Vector") else (rest_locs["Valve_CutawayCap"][0], rest_locs["Valve_CutawayCap"][1] - 0.155, rest_locs["Valve_CutawayCap"][2])
    bpy.context.view_layer.update()
    cam.location = (0.30, -0.44, 0.16)
    _aim_object(cam, (0.0, 0.0, 0.015))
    cutaway_path = evidences_dir / "blender-fc-valve-cutaway.png"
    scene.render.filepath = str(cutaway_path)
    bpy.ops.render.render(write_still=True)
    outputs["cutaway"] = str(cutaway_path)

    for name, obj in parts_map.items():
        ex, ey, ez = part_specs[name]["explode"]
        rl = rest_locs[name]
        obj.location = (rl[0] + ex, rl[1] - ez, rl[2] + ey)
    bpy.context.view_layer.update()
    cam.location = (0.64, -0.74, 0.42)
    _aim_object(cam, (0.0, 0.0, 0.125))
    exploded_path = evidences_dir / "blender-fc-valve-exploded.png"
    scene.render.filepath = str(exploded_path)
    bpy.ops.render.render(write_still=True)
    outputs["exploded"] = str(exploded_path)

    for name, obj in parts_map.items():
        obj.location = rest_locs[name]
    bpy.context.view_layer.update()
    return outputs


def run_valve_blender(model_name: str = "valve-demo") -> None:
    ws_cfg: dict[str, Any] = load_workspace(DEFAULT_WS_CONFIG)
    lib = ws_cfg["paths"]["library3d"]
    model_root = Path(lib["models"]) / model_name
    source_dir, web_dir = model_root / "source", model_root / "web"
    web_dir.mkdir(parents=True, exist_ok=True)

    manifest = json.loads((source_dir / f"{model_name}.manifest.json").read_text(encoding="utf-8"))
    reset_clean_scene()
    assembly, parts = import_manifest_parts(manifest, source_dir, assembly_name="Valve_Demo_Assembly")
    materials = create_valve_materials(Path(lib["textures"]) / model_name, Path(lib["materials"]) / "metais")

    parts_map = {obj.name: obj for obj in parts}
    for obj in parts:
        mat_id = str(obj.get("cadMaterialId", "Mat_Valve_CastBronze"))
        obj.data.materials.clear()
        obj.data.materials.append(materials[mat_id])

    bounds = measure_world_bounds_m(parts)
    verts, tris = _mesh_stats(parts)
    blend_path = source_dir / f"{model_name}.blend"
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_path))

    part_specs = {p["name"]: p for p in manifest["parts"]}
    evidences_dir = Path(ws_cfg["paths"]["docs"]) / "missao-03-assembly-vfx" / "evidencias"
    renders = _render_valve_stills(evidences_dir, parts_map, part_specs)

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
    public_glb = Path(ws_cfg["paths"]["lab"]) / "public" / "models" / f"{model_name}.glb"
    shutil.copy2(glb_path, public_glb)

    report = {
        "modelId": model_name,
        "sourcePipeline": "freecad-to-blender",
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
    (web_dir / f"{model_name}.blender-report.json").write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"BLENDER_VALVE_OK {glb_path} ({report['glbBytes']} bytes)")


if __name__ == "__main__":
    run_valve_blender()
