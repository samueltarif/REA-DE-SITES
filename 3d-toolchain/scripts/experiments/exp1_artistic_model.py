"""Experimento 1: Modelo Artístico Profissional CC0 (Camera_01) com 3 ciclos em Cycles AgX."""

from __future__ import annotations
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))

import json
import shutil
import sys
from pathlib import Path

EXP_DIR = Path(__file__).resolve().parent
if str(EXP_DIR) not in sys.path:
    sys.path.insert(0, str(EXP_DIR))

import bpy
from mathutils import Vector
from studio_lighting_pro import (
    add_area_light,
    add_infinity_backdrop,
    compute_scene_bounds,
    configure_cycles_agx,
    set_hdri_world,
    setup_camera,
)

SRC_BLEND = Path(RAIZ + "/biblioteca-3d/modelos/artisticos/camera_01/Camera_01_2k.blend")
OUT_MODEL_DIR = Path(RAIZ + "/biblioteca-3d/modelos/experimentais")
EV_ROOT = Path(RAIZ + "/docs/missao-03-1a-asset-research/evidencias")
HDRI_DARK = Path(RAIZ + "/biblioteca-3d/iluminacao/hdri/studio_small_09_2k.hdr")
HDRI_LIGHT = Path(RAIZ + "/biblioteca-3d/iluminacao/hdri/photo_studio_01_2k.hdr")


def _clear_lights_and_studio() -> None:
    for obj in list(bpy.data.objects):
        if obj.type in ("LIGHT", "CAMERA") or obj.name.startswith("Studio_"):
            bpy.data.objects.remove(obj, do_unlink=True)


def run_experiment_1() -> None:
    OUT_MODEL_DIR.mkdir(parents=True, exist_ok=True)
    iso_blend = OUT_MODEL_DIR / "exp1-camera-01.blend"

    bpy.ops.wm.open_mainfile(filepath=str(SRC_BLEND), load_ui=False)
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(iso_blend))
    meshes = [o for o in bpy.data.objects if o.type == "MESH"]
    mins, maxs, center = compute_scene_bounds(meshes)
    span = (maxs - mins).length

    # Ciclo 0: Render original neutro (960x540)
    _clear_lights_and_studio()
    configure_cycles_agx(samples=32, res_x=960, res_y=540, exposure=0.0)
    world = bpy.data.worlds.new("Neutral_Orig")
    world.use_nodes = True
    bg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs["Color"].default_value = (0.18, 0.18, 0.20, 1.0)
    bg.inputs["Strength"].default_value = 1.0
    bpy.context.scene.world = world
    add_area_light("Orig_Key", (center.x + span * 1.6, center.y - span * 1.8, center.z + span * 1.4), tuple(center), 14.0, span * 1.5)
    setup_camera((center.x + span * 1.35, center.y - span * 1.45, center.z + span * 0.65), tuple(center), lens_mm=50.0)
    bpy.context.scene.render.filepath = str(EV_ROOT / "renders-originais" / "exp1-ciclo0-original.png")
    bpy.ops.render.render(write_still=True)

    # Ciclo 1: HDRI escuro + exposição AgX + lente 85mm
    _clear_lights_and_studio()
    configure_cycles_agx(samples=40, res_x=960, res_y=540, exposure=0.15)
    set_hdri_world(HDRI_DARK, strength=0.95, rot_z_deg=35.0)
    setup_camera((center.x + span * 1.45, center.y - span * 1.65, center.z + span * 0.55), tuple(center), lens_mm=85.0)
    bpy.context.scene.render.filepath = str(EV_ROOT / "refinamento-01" / "exp1-ciclo1-hdri.png")
    bpy.ops.render.render(write_still=True)

    # Ciclo 2: Ciclorama escuro sem bordas + softboxes Key/Rim/Fill
    add_infinity_backdrop(mins.z - 0.001, size_xy=span * 14.0, dark=True)
    add_area_light("Exp1_Key", (center.x + span * 1.4, center.y - span * 1.3, center.z + span * 1.3), tuple(center), 16.0, span * 1.8, (1.0, 0.96, 0.90))
    add_area_light("Exp1_Rim", (center.x - span * 1.3, center.y + span * 1.4, center.z + span * 0.9), tuple(center), 18.0, span * 1.2, (0.82, 0.90, 1.0))
    add_area_light("Exp1_Fill", (center.x - span * 1.5, center.y - span * 1.1, center.z + span * 0.5), tuple(center), 5.5, span * 2.2, (0.94, 0.96, 1.0))
    bpy.context.scene.render.filepath = str(EV_ROOT / "refinamento-02" / "exp1-ciclo2-studio.png")
    bpy.ops.render.render(write_still=True)

    # Ciclo 3: Renders finais 1920x1080 (Hero Escuro, Macro 105mm, Hero Claro)
    configure_cycles_agx(samples=72, res_x=1920, res_y=1080, exposure=0.15)
    bpy.context.scene.render.filepath = str(EV_ROOT / "refinamento-03" / "exp1-ciclo3-final-1080p.png")
    bpy.ops.render.render(write_still=True)

    hero_final = EV_ROOT / "renders-finais" / "exp1-final-hero-escuro.png"
    shutil.copy2(EV_ROOT / "refinamento-03" / "exp1-ciclo3-final-1080p.png", hero_final)

    setup_camera((center.x + span * 0.62, center.y - span * 0.85, center.z + span * 0.24), (center.x, center.y - 0.015, center.z + 0.008), lens_mm=105.0, use_dof=True, fstop=4.5)
    bpy.context.scene.render.filepath = str(EV_ROOT / "renders-finais" / "exp1-final-macro.png")
    bpy.ops.render.render(write_still=True)

    # Hero claro
    for obj in list(bpy.data.objects):
        if obj.name == "Studio_Cyclorama":
            bpy.data.objects.remove(obj, do_unlink=True)
    add_infinity_backdrop(mins.z - 0.001, size_xy=span * 14.0, dark=False)
    set_hdri_world(HDRI_LIGHT, strength=0.82, rot_z_deg=15.0)
    configure_cycles_agx(samples=72, res_x=1920, res_y=1080, exposure=-0.15)
    setup_camera((center.x + span * 1.45, center.y - span * 1.65, center.z + span * 0.55), tuple(center), lens_mm=85.0)
    bpy.context.scene.render.filepath = str(EV_ROOT / "renders-finais" / "exp1-final-hero-claro.png")
    bpy.ops.render.render(write_still=True)

    # Restaurar setup escuro no .blend e exportar GLB otimizado para WebGL
    for obj in list(bpy.data.objects):
        if obj.name == "Studio_Cyclorama":
            bpy.data.objects.remove(obj, do_unlink=True)
    add_infinity_backdrop(mins.z - 0.001, size_xy=span * 14.0, dark=True)
    set_hdri_world(HDRI_DARK, strength=0.95, rot_z_deg=35.0)
    configure_cycles_agx(samples=72, res_x=1920, res_y=1080, exposure=0.15)
    bpy.ops.wm.save_as_mainfile(filepath=str(iso_blend))

    bpy.ops.object.select_all(action="DESELECT")
    for o in meshes:
        o.select_set(True)
    glb_out = OUT_MODEL_DIR / "exp1-camera-01.glb"
    bpy.ops.export_scene.gltf(filepath=str(glb_out), export_format="GLB", use_selection=True, export_yup=True, export_normals=True, export_tangents=True, export_texcoords=True, export_materials="EXPORT")

    summary = {"blend": str(iso_blend), "glb": str(glb_out), "glbBytes": glb_out.stat().st_size}
    (EV_ROOT / "metricas" / "exp1-summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print("EXP1_OK", summary)


if __name__ == "__main__":
    run_experiment_1()
