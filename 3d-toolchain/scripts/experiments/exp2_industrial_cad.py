"""Experimento 2: CAD Industrial Real (Generant 4GDR-500B STEP->FreeCAD->Blender PBR/HDRI Cycles)."""

from __future__ import annotations
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))

import json
import math
import shutil
import sys
from pathlib import Path

EXP_DIR = Path(__file__).resolve().parent
if str(EXP_DIR) not in sys.path:
    sys.path.insert(0, str(EXP_DIR))

import bmesh
import bpy
from mathutils import Vector
from pbr_library_loader import build_cc0_pbr_material
from studio_lighting_pro import (
    add_area_light,
    add_infinity_backdrop,
    compute_scene_bounds,
    configure_cycles_agx,
    set_hdri_world,
    setup_camera,
)

OBJ_SRC = Path(RAIZ + "/biblioteca-3d/modelos/experimentais/cad-4gdr-500b/meshes/4gdr-500b_solid_01.obj")
OUT_MODEL_DIR = Path(RAIZ + "/biblioteca-3d/modelos/experimentais")
EV_ROOT = Path(RAIZ + "/docs/missao-03-1a-asset-research/evidencias")
HDRI_DARK = Path(RAIZ + "/biblioteca-3d/iluminacao/hdri/studio_small_08_2k.hdr")


def _prepare_cad_mesh() -> list[bpy.types.Object]:
    bpy.ops.wm.read_homefile(use_empty=True)
    bpy.context.scene.unit_settings.system = "METRIC"
    bpy.context.scene.unit_settings.scale_length = 1.0

    bpy.ops.wm.obj_import(filepath=str(OBJ_SRC), forward_axis="Y", up_axis="Z")
    base = next(o for o in bpy.data.objects if o.type == "MESH")
    base.name = "Generant_4GDR_500B_Body"
    base.scale = (0.001, 0.001, 0.001)
    bpy.context.view_layer.objects.active = base
    bpy.ops.object.select_all(action="DESELECT")
    base.select_set(True)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)

    # Decimate lightly (~0.24 ratio -> ~82k clean tris) keeping silhouette & chamfers intact
    if len(base.data.polygons) > 120000:
        dec = base.modifiers.new("CadDecimate", type="DECIMATE")
        dec.ratio = 82000.0 / float(len(base.data.polygons))
        bpy.ops.object.modifier_apply(modifier=dec.name)

    bm = bmesh.new()
    bm.from_mesh(base.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for f in bm.faces:
        f.smooth = True
    bm.to_mesh(base.data)
    bm.free()

    # Separate loose mechanical shells BEFORE EdgeSplit (avoids thousands of detached faces)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.separate(type="LOOSE")
    bpy.ops.object.mode_set(mode="OBJECT")
    parts = sorted([o for o in bpy.data.objects if o.type == "MESH"], key=lambda o: len(o.data.polygons), reverse=True)
    if len(parts) > 12:
        bpy.ops.object.select_all(action="DESELECT")
        keep = [p for p in parts[:8] if len(p.data.polygons) >= 200] or parts[:1]
        for p in parts:
            if p not in keep:
                p.select_set(True)
        bpy.context.view_layer.objects.active = keep[0]
        keep[0].select_set(True)
        bpy.ops.object.join()
        parts = [o for o in bpy.data.objects if o.type == "MESH"]

    root = bpy.data.objects.new("Generant_4GDR_500B_Assembly", None)
    bpy.context.scene.collection.objects.link(root)
    for idx, p in enumerate(parts, start=1):
        p.name = f"GDR500B_Shell_{idx:02d}"
        p.parent = root
        bpy.ops.object.select_all(action="DESELECT")
        p.select_set(True)
        bpy.context.view_layer.objects.active = p
        es = p.modifiers.new("EdgeSplit", type="EDGE_SPLIT")
        es.split_angle = math.radians(40.0)
        es.use_edge_angle = True
        bpy.ops.object.modifier_apply(modifier=es.name)
        tri = p.modifiers.new("Tri", type="TRIANGULATE")
        bpy.ops.object.modifier_apply(modifier=tri.name)
        if not p.data.uv_layers:
            p.data.uv_layers.new(name="UVMap")
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.uv.smart_project(angle_limit=math.radians(55.0), island_margin=0.015)
        bpy.ops.object.mode_set(mode="OBJECT")
    return parts


def run_experiment_2() -> None:
    OUT_MODEL_DIR.mkdir(parents=True, exist_ok=True)
    parts = _prepare_cad_mesh()
    mins, maxs, center = compute_scene_bounds(parts)
    span = (maxs - mins).length

    # Ciclo 0: CAD bruto cinza neutro
    raw_mat = bpy.data.materials.new("Mat_CAD_Raw")
    raw_mat.use_nodes = True
    for p in parts:
        p.data.materials.clear()
        p.data.materials.append(raw_mat)
    configure_cycles_agx(samples=32, res_x=960, res_y=540, exposure=0.0)
    world = bpy.data.worlds.new("CAD_Neutral")
    world.use_nodes = True
    bpy.context.scene.world = world
    add_area_light("Raw_Key", (center.x + span * 1.6, center.y - span * 1.6, center.z + span * 1.4), tuple(center), 6.0, span * 1.6)
    setup_camera((center.x + span * 1.4, center.y - span * 1.5, center.z + span * 0.6), tuple(center), lens_mm=50.0)
    bpy.context.scene.render.filepath = str(EV_ROOT / "renders-originais" / "exp2-ciclo0-cad-cru.png")
    bpy.ops.render.render(write_still=True)

    # Ciclo 1: Materiais PBR CC0 reais por shell (corpo em latão/bronze, ferragens inox, botão elastômero)
    mat_brass = build_cc0_pbr_material("Mat_CAD_BrassBody", "metal008", uv_scale=6.0, tint_rgba=(0.76, 0.54, 0.22, 1.0), tint_mix=0.72, metallic_override=1.0, rough_min=0.18, rough_max=0.34, normal_strength=0.35, anisotropy=0.28)
    mat_inox = build_cc0_pbr_material("Mat_CAD_Inox", "metal049a", uv_scale=8.0, metallic_override=1.0, rough_min=0.22, rough_max=0.38, normal_strength=0.32, anisotropy=0.55)
    mat_knob = build_cc0_pbr_material("Mat_CAD_Elastomer", "rubber001", uv_scale=8.0, tint_rgba=(0.04, 0.045, 0.05, 1.0), tint_mix=0.65, metallic_override=0.0, rough_min=0.76, rough_max=0.92, normal_strength=0.35, specular_ior=0.24)

    # Sort shells by volume/height: largest body = brass, upper knob (max Z) = elastomer, rest = brushed stainless
    sorted_parts = sorted(parts, key=lambda o: max((o.matrix_world @ Vector(c)).z for c in o.bound_box), reverse=True)
    largest = max(parts, key=lambda o: len(o.data.polygons))
    for p in parts:
        p.data.materials.clear()
        if p == largest:
            p.data.materials.append(mat_brass)
        elif len(sorted_parts) > 2 and p == sorted_parts[0] and p != largest:
            p.data.materials.append(mat_knob)
        else:
            p.data.materials.append(mat_inox)

    bpy.context.scene.render.filepath = str(EV_ROOT / "refinamento-01" / "exp2-ciclo1-pbr.png")
    bpy.ops.render.render(write_still=True)

    # Ciclo 2: HDRI escuro + ciclorama sem bordas + softboxes + lente 85mm
    for o in list(bpy.data.objects):
        if o.type in ("LIGHT", "CAMERA"):
            bpy.data.objects.remove(o, do_unlink=True)
    configure_cycles_agx(samples=40, res_x=960, res_y=540, exposure=-0.12)
    set_hdri_world(HDRI_DARK, strength=0.82, rot_z_deg=48.0)
    add_infinity_backdrop(mins.z - 0.001, size_xy=span * 14.0, dark=True)
    add_area_light("Exp2_Key", (center.x + span * 1.4, center.y - span * 1.3, center.z + span * 1.4), tuple(center), 3.8, span * 1.8, (1.0, 0.96, 0.90))
    add_area_light("Exp2_Rim", (center.x - span * 1.3, center.y + span * 1.3, center.z + span * 0.9), tuple(center), 5.2, span * 1.2, (0.84, 0.92, 1.0))
    add_area_light("Exp2_Fill", (center.x - span * 1.4, center.y - span * 1.1, center.z + span * 0.4), tuple(center), 1.8, span * 2.2, (0.94, 0.96, 1.0))
    setup_camera((center.x + span * 1.80, center.y - span * 1.92, center.z + span * 0.68), tuple(center), lens_mm=85.0)
    bpy.context.scene.render.filepath = str(EV_ROOT / "refinamento-02" / "exp2-ciclo2-iluminacao.png")
    bpy.ops.render.render(write_still=True)

    # Ciclo 3: Renders finais 1920x1080 (Cinematográfico + Macro 105mm)
    configure_cycles_agx(samples=48, res_x=1920, res_y=1080, exposure=-0.12)
    bpy.context.scene.render.filepath = str(EV_ROOT / "refinamento-03" / "exp2-ciclo3-final-1080p.png")
    bpy.ops.render.render(write_still=True)
    shutil.copy2(EV_ROOT / "refinamento-03" / "exp2-ciclo3-final-1080p.png", EV_ROOT / "renders-finais" / "exp2-final-cinematografico.png")

    setup_camera((center.x + span * 0.72, center.y - span * 0.86, center.z + span * 0.30), (center.x + span * 0.14, center.y - span * 0.22, center.z + span * 0.02), lens_mm=105.0, use_dof=True, fstop=16.0)
    bpy.context.scene.render.filepath = str(EV_ROOT / "renders-finais" / "exp2-final-macro.png")
    bpy.ops.render.render(write_still=True)

    blend_out = OUT_MODEL_DIR / "exp2-generant-4gdr500b.blend"
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_out))
    bpy.ops.object.select_all(action="DESELECT")
    if "Generant_4GDR_500B_Assembly" in bpy.data.objects:
        bpy.data.objects["Generant_4GDR_500B_Assembly"].select_set(True)
    for p in parts:
        p.select_set(True)
    glb_out = OUT_MODEL_DIR / "exp2-generant-4gdr500b.glb"
    bpy.ops.export_scene.gltf(filepath=str(glb_out), export_format="GLB", use_selection=True, export_yup=True, export_normals=True, export_tangents=True, export_texcoords=True, export_materials="EXPORT")

    summary = {"shells": len(parts), "tris": sum(len(p.data.polygons) for p in parts), "blend": str(blend_out), "glb": str(glb_out), "glbBytes": glb_out.stat().st_size}
    (EV_ROOT / "metricas" / "exp2-summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print("EXP2_OK", summary)


if __name__ == "__main__":
    run_experiment_2()
