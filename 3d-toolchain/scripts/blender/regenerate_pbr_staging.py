"""Isolated PBR regeneration in staging (does NOT overwrite library or public models)."""

from __future__ import annotations
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))

import json
import sys
from pathlib import Path
from typing import Any

SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

import bpy
from import_cad_meshes import import_manifest_parts, measure_world_bounds_m, reset_clean_scene
from pbr_metals import create_and_export_material_specs
from valve_materials import create_valve_materials
from valve_parts_builder import build_valve_assembly

LIB_MODELS = Path(RAIZ + "/biblioteca-3d/modelos")
VALVE_CFG = Path(RAIZ + "/3d-toolchain/configs/valve-demo.json")
STAGING_ROOT = Path(RAIZ + "/docs/missao-03-1b-2-pbr-fix/staging")


def _export_glb(root_obj: bpy.types.Object, parts: list[bpy.types.Object], glb_path: Path) -> None:
    bpy.ops.object.select_all(action="DESELECT")
    root_obj.select_set(True)
    for obj in parts:
        obj.select_set(True)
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


def _make_solid_pbr(name: str, rgba: tuple[float, float, float, float], metallic: float, roughness: float) -> bpy.types.Material:
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    return mat


def _regen_flange_staging() -> dict[str, Any]:
    out = STAGING_ROOT / "flange-demo"
    out.mkdir(parents=True, exist_ok=True)
    src = LIB_MODELS / "flange-demo" / "source"
    manifest = json.loads((src / "flange-demo.manifest.json").read_text(encoding="utf-8"))
    reset_clean_scene()
    assembly, parts = import_manifest_parts(manifest, src)
    materials = create_and_export_material_specs(out / "textures", out / "materials")
    for obj in parts:
        mat_id = str(obj.get("cadMaterialId", "Mat_Inox_Escovado"))
        obj.data.materials.clear()
        obj.data.materials.append(materials.get(mat_id, materials["Mat_Inox_Escovado"]))
    blend_path = out / "flange-demo.blend"
    glb_path = out / "flange-demo.glb"
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_path))
    _export_glb(assembly, parts, glb_path)
    return {"model": "flange-demo", "bounds": measure_world_bounds_m(parts), "glb": str(glb_path), "bytes": glb_path.stat().st_size}


def _regen_valve_ref_staging() -> dict[str, Any]:
    out = STAGING_ROOT / "valve-demo-blender-ref"
    out.mkdir(parents=True, exist_ok=True)
    valve_cfg = json.loads(VALVE_CFG.read_text(encoding="utf-8"))
    reset_clean_scene()
    root, parts_dict = build_valve_assembly()
    metals = create_and_export_material_specs(out / "textures", out / "materials")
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
    for name, obj in parts_dict.items():
        obj.data.materials.clear()
        obj.data.materials.append(materials[part_specs[name]["material"]])
    parts = list(parts_dict.values())
    blend_path = out / "valve-demo-blender-ref.blend"
    glb_path = out / "valve-demo-blender-ref.glb"
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_path))
    _export_glb(root, parts, glb_path)
    return {"model": "valve-demo-blender-ref", "bounds": measure_world_bounds_m(parts), "glb": str(glb_path), "bytes": glb_path.stat().st_size}


def _regen_valve_staging() -> dict[str, Any]:
    out = STAGING_ROOT / "valve-demo"
    out.mkdir(parents=True, exist_ok=True)
    src = LIB_MODELS / "valve-demo" / "source"
    manifest = json.loads((src / "valve-demo.manifest.json").read_text(encoding="utf-8"))
    reset_clean_scene()
    assembly, parts = import_manifest_parts(manifest, src, assembly_name="Valve_Demo_Assembly")
    materials = create_valve_materials(out / "textures", out / "materials")
    for obj in parts:
        mat_id = str(obj.get("cadMaterialId", "Mat_Valve_CastBronze"))
        obj.data.materials.clear()
        obj.data.materials.append(materials[mat_id])
    blend_path = out / "valve-demo.blend"
    glb_path = out / "valve-demo.glb"
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_path))
    _export_glb(assembly, parts, glb_path)
    return {"model": "valve-demo", "bounds": measure_world_bounds_m(parts), "glb": str(glb_path), "bytes": glb_path.stat().st_size}


def main() -> None:
    summary = [_regen_flange_staging(), _regen_valve_ref_staging(), _regen_valve_staging()]
    (STAGING_ROOT / "staging-summary.json").write_text(json.dumps(summary, indent=2, ensure_ascii=False), encoding="utf-8")
    print("STAGING_REGEN_OK", json.dumps(summary))


if __name__ == "__main__":
    main()
