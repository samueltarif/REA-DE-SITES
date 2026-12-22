"""Imports FreeCAD tessellated meshes into Blender, scales mm->m, fixes normals and UVs."""

from __future__ import annotations

import math
from pathlib import Path
from typing import Any

import bmesh
import bpy
from mathutils import Vector


def reset_clean_scene() -> None:
    bpy.ops.wm.read_homefile(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = 1.0


def _clean_mesh_normals_and_uv(obj: bpy.types.Object) -> None:
    mesh = obj.data
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)

    if getattr(mesh, "has_custom_normals", False):
        bpy.ops.mesh.customdata_custom_splitnormals_clear()

    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for face in bm.faces:
        face.smooth = True
    bm.to_mesh(mesh)
    bm.free()

    for attr_name in ("sharp_edge", "sharp_face"):
        if attr_name in mesh.attributes:
            mesh.attributes.remove(mesh.attributes[attr_name])
    mesh.update()
    bpy.ops.object.shade_smooth()

    edge_split = obj.modifiers.new(name="SharpChamferSplit", type="EDGE_SPLIT")
    edge_split.split_angle = math.radians(38.0)
    edge_split.use_edge_angle = True
    bpy.ops.object.modifier_apply(modifier=edge_split.name)

    tri = obj.modifiers.new(name="TriangulateBeauty", type="TRIANGULATE")
    tri.quad_method = "BEAUTY"
    tri.ngon_method = "BEAUTY"
    bpy.ops.object.modifier_apply(modifier=tri.name)

    if not mesh.uv_layers:
        mesh.uv_layers.new(name="UVMap")
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(55.0), island_margin=0.015)
    bpy.ops.object.mode_set(mode="OBJECT")


def import_manifest_parts(
    manifest: dict[str, Any],
    source_dir: Path,
    assembly_name: str = "Flange_Demo_Assembly",
) -> tuple[bpy.types.Object, list[bpy.types.Object]]:
    scale_factor = float(manifest.get("mmToMetersFactor", 0.001))
    assembly = bpy.data.objects.new(assembly_name, None)
    assembly.empty_display_type = "PLAIN_AXES"
    assembly.empty_display_size = 0.04
    bpy.context.scene.collection.objects.link(assembly)

    imported_objs: list[bpy.types.Object] = []
    for part in manifest["parts"]:
        part_name = part["name"]
        mesh_path = source_dir / part["meshFile"]
        before_names = set(bpy.data.objects.keys())
        bpy.ops.wm.obj_import(filepath=str(mesh_path), forward_axis="Y", up_axis="Z")
        created = [bpy.data.objects[k] for k in bpy.data.objects.keys() if k not in before_names]
        if not created:
            raise RuntimeError(f"OBJ import produced no object for {mesh_path}")
        obj = created[0]
        obj.name = part_name
        obj.data.name = f"{part_name}_Mesh"
        obj.scale = (scale_factor, scale_factor, scale_factor)

        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.select_all(action="DESELECT")
        obj.select_set(True)
        bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)

        _clean_mesh_normals_and_uv(obj)
        obj.parent = assembly
        obj["cadMaterialId"] = part["materialId"]
        obj["cadLabel"] = part.get("label", part_name)
        obj["cadVolumeMm3"] = part["volumeMm3"]
        imported_objs.append(obj)

    bpy.context.view_layer.update()
    return assembly, imported_objs


def measure_world_bounds_m(objects: list[bpy.types.Object]) -> dict[str, float]:
    mins = Vector((float("inf"), float("inf"), float("inf")))
    maxs = Vector((float("-inf"), float("-inf"), float("-inf")))
    for obj in objects:
        for corner in obj.bound_box:
            wc = obj.matrix_world @ Vector(corner)
            mins.x = min(mins.x, wc.x)
            mins.y = min(mins.y, wc.y)
            mins.z = min(mins.z, wc.z)
            maxs.x = max(maxs.x, wc.x)
            maxs.y = max(maxs.y, wc.y)
            maxs.z = max(maxs.z, wc.z)
    return {
        "widthM": round(maxs.x - mins.x, 6),
        "depthM": round(maxs.y - mins.y, 6),
        "heightM": round(maxs.z - mins.z, 6),
        "widthMm": round((maxs.x - mins.x) * 1000.0, 3),
        "depthMm": round((maxs.y - mins.y) * 1000.0, 3),
        "heightMm": round((maxs.z - mins.z) * 1000.0, 3),
    }
