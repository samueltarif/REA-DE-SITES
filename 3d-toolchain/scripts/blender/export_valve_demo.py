"""Builds multi-part valve-demo, assigns calibrated PBR metals/seal, renders & exports GLB."""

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
from mathutils import Vector
from import_cad_meshes import reset_clean_scene
from pbr_metals import create_and_export_material_specs
from studio_render import _add_area_light, _aim_object, _build_studio_world
from valve_parts_builder import build_valve_assembly

import sys as _sys; _sys.path.insert(0, RAIZ + "/3d-toolchain/scripts"); from workspace_config import load_workspace  # noqa: E402
DEFAULT_WS_CONFIG = Path(RAIZ + "/workspace.config.json")


def _make_solid_pbr(name: str, rgba: tuple[float, float, float, float], metallic: float, roughness: float) -> bpy.types.Material:
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    return mat


def _render_valve_stills(evidences_dir: Path, parts: dict[str, bpy.types.Object], part_specs: dict[str, Any]) -> None:
    evidences_dir.mkdir(parents=True, exist_ok=True)
    scene = bpy.context.scene
    scene.world = _build_studio_world()

    bpy.ops.mesh.primitive_plane_add(size=1.8, location=(0.0, 0.0, -0.051))
    floor = bpy.data.objects[bpy.context.view_layer.objects.active.name]
    floor.data.materials.append(_make_solid_pbr("Mat_Valve_Floor", (0.012, 0.013, 0.016, 1.0), 0.02, 0.78))

    target = (0.0, 0.0, 0.025)
    _add_area_light("Valve_Key", (0.42, -0.40, 0.48), target, energy=8.5, size=0.65, color=(1.0, 0.97, 0.92))
    _add_area_light("Valve_Rim", (-0.42, 0.36, 0.34), target, energy=6.5, size=0.45, color=(0.86, 0.92, 1.0))
    _add_area_light("Valve_Fill", (-0.36, -0.34, 0.20), target, energy=3.5, size=0.70, color=(0.92, 0.95, 1.0))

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
    scene.view_settings.exposure = 0.1

    cam.location = (0.34, -0.36, 0.22)
    _aim_object(cam, (0.01, 0.0, 0.022))
    scene.render.filepath = str(evidences_dir / "blender-valve-hero.png")
    bpy.ops.render.render(write_still=True)

    for name, obj in parts.items():
        ex, ey, ez = part_specs[name]["explode"]
        obj.location = (ex, -ez, ey)
    bpy.context.view_layer.update()
    cam.location = (0.46, -0.50, 0.34)
    _aim_object(cam, (0.0, 0.0, 0.055))
    scene.render.filepath = str(evidences_dir / "blender-valve-exploded.png")
    bpy.ops.render.render(write_still=True)

    for obj in parts.values():
        obj.location = Vector((0, 0, 0))
    bpy.context.view_layer.update()


def main() -> None:
    ws_cfg: dict[str, Any] = load_workspace(DEFAULT_WS_CONFIG)
    toolchain = Path(ws_cfg["paths"]["toolchain3d"])
    valve_cfg = json.loads((toolchain / "configs" / "valve-demo.json").read_text(encoding="utf-8"))

    lib = ws_cfg["paths"]["library3d"]
    model_root = Path(lib["models"]) / "valve-demo"
    source_dir, web_dir = model_root / "source", model_root / "web"
    source_dir.mkdir(parents=True, exist_ok=True)
    web_dir.mkdir(parents=True, exist_ok=True)

    reset_clean_scene()
    root, parts = build_valve_assembly()
    metals = create_and_export_material_specs(Path(lib["textures"]) / "valve-demo", Path(lib["materials"]) / "metais")
    materials: dict[str, bpy.types.Material] = {
        "Mat_Inox_Usinado": metals["Mat_Inox_Usinado"],
        "Mat_Inox_Escovado": metals["Mat_Inox_Escovado"],
        "Mat_Inox_Polido": _make_solid_pbr("Mat_Inox_Polido", (0.76, 0.78, 0.82, 1.0), 1.0, 0.16),
        "Mat_Valve_CastBronze": _make_solid_pbr("Mat_Valve_CastBronze", (0.46, 0.34, 0.20, 1.0), 0.92, 0.42),
        "Mat_Valve_MachinedBrass": _make_solid_pbr("Mat_Valve_MachinedBrass", (0.74, 0.56, 0.28, 1.0), 1.0, 0.28),
        "Mat_Valve_Elastomer": _make_solid_pbr("Mat_Valve_Elastomer", (0.04, 0.045, 0.055, 1.0), 0.0, 0.88),
        "Mat_Valve_GripRubber": _make_solid_pbr("Mat_Valve_GripRubber", (0.14, 0.04, 0.03, 1.0), 0.0, 0.72),
    }

    part_specs = {p["name"]: p for p in valve_cfg["parts"]}
    for name, obj in parts.items():
        obj.data.materials.clear()
        obj.data.materials.append(materials[part_specs[name]["material"]])

    blend_path = source_dir / "valve-demo.blend"
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_path))

    evidences_dir = Path(ws_cfg["paths"]["docs"]) / "missao-03-assembly-vfx" / "evidencias"
    _render_valve_stills(evidences_dir, parts, part_specs)

    bpy.ops.object.select_all(action="DESELECT")
    root.select_set(True)
    for obj in parts.values():
        obj.select_set(True)

    glb_path = web_dir / "valve-demo.glb"
    bpy.ops.export_scene.gltf(
        filepath=str(glb_path), export_format="GLB", use_selection=True,
        export_yup=True, export_apply=True, export_normals=True,
        export_tangents=True, export_texcoords=True, export_materials="EXPORT",
    )
    public_glb = Path(ws_cfg["paths"]["lab"]) / "public" / "models" / "valve-demo.glb"
    shutil.copy2(glb_path, public_glb)

    manifest = {
        "modelId": "valve-demo", "demonstrativeOnly": True, "certifiedStandard": None,
        "disclaimer": valve_cfg["disclaimer"], "partCount": len(parts), "parts": list(parts.keys()),
        "glbBytes": glb_path.stat().st_size, "blendPath": str(blend_path),
        "glbPath": str(glb_path), "publicGlbPath": str(public_glb),
    }
    (source_dir / "valve-demo.manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"VALVE_EXPORT_OK {glb_path} ({manifest['glbBytes']} bytes)")


if __name__ == "__main__":
    main()
