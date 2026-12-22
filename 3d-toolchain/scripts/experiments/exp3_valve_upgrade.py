"""Experimento 3: Cópia isolada de valve-demo.blend com novos materiais PBR CC0 e HDRI Cycles AgX."""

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
from pbr_library_loader import build_cc0_pbr_material
from studio_lighting_pro import (
    add_area_light,
    add_infinity_backdrop,
    compute_scene_bounds,
    configure_cycles_agx,
    set_hdri_world,
    setup_camera,
)

SRC_VALVE = Path(RAIZ + "/biblioteca-3d/modelos/valve-demo/source/valve-demo.blend")
VALVE_CFG = Path(RAIZ + "/3d-toolchain/configs/valve-demo.json")
OUT_MODEL_DIR = Path(RAIZ + "/biblioteca-3d/modelos/experimentais")
EV_ROOT = Path(RAIZ + "/docs/missao-03-1a-asset-research/evidencias")
HDRI_DARK = Path(RAIZ + "/biblioteca-3d/iluminacao/hdri/studio_small_09_2k.hdr")


def _setup_lighting_rig(mins: Vector, center: Vector, span: float) -> None:
    configure_cycles_agx(samples=32, res_x=960, res_y=540, exposure=-0.10)
    set_hdri_world(HDRI_DARK, strength=0.88, rot_z_deg=40.0)
    add_infinity_backdrop(mins.z - 0.001, size_xy=span * 14.0, dark=True)
    add_area_light("Exp3_Key", (center.x + span * 1.4, center.y - span * 1.3, center.z + span * 1.4), tuple(center), 5.5, span * 1.8, (1.0, 0.96, 0.90))
    add_area_light("Exp3_Rim", (center.x - span * 1.3, center.y + span * 1.3, center.z + span * 1.0), tuple(center), 7.5, span * 1.2, (0.84, 0.92, 1.0))
    add_area_light("Exp3_Fill", (center.x - span * 1.4, center.y - span * 1.1, center.z + span * 0.4), tuple(center), 2.5, span * 2.1, (0.94, 0.96, 1.0))


def _assign_cc0_materials(parts_map: dict[str, bpy.types.Object]) -> None:
    mats = {
        "bronze": build_cc0_pbr_material("CC0_CastBronze", "metal008", uv_scale=8.0, tint_rgba=(0.48, 0.34, 0.20, 1.0), tint_mix=0.55, metallic_override=0.94, rough_min=0.30, rough_max=0.46, normal_strength=0.42),
        "inox_brushed": build_cc0_pbr_material("CC0_InoxBrushed", "metal049a", uv_scale=10.0, metallic_override=1.0, rough_min=0.22, rough_max=0.38, normal_strength=0.32, anisotropy=0.55),
        "inox_pol": build_cc0_pbr_material("CC0_InoxPolished", "metal032", uv_scale=8.0, metallic_override=1.0, rough_min=0.12, rough_max=0.22, normal_strength=0.16, anisotropy=0.22),
        "brass": build_cc0_pbr_material("CC0_MachinedBrass", "metal048a", uv_scale=10.0, tint_rgba=(0.76, 0.56, 0.26, 1.0), tint_mix=0.45, metallic_override=1.0, rough_min=0.18, rough_max=0.32, normal_strength=0.30, anisotropy=0.35),
        "epdm": build_cc0_pbr_material("CC0_EPDMSeal", "rubber001", uv_scale=12.0, tint_rgba=(0.035, 0.04, 0.045, 1.0), tint_mix=0.70, metallic_override=0.0, rough_min=0.80, rough_max=0.94, normal_strength=0.30, specular_ior=0.22),
        "grip": build_cc0_pbr_material("CC0_RedGrip", "plastic013a", uv_scale=10.0, tint_rgba=(0.24, 0.012, 0.012, 1.0), tint_mix=0.96, metallic_override=0.0, rough_min=0.38, rough_max=0.56, normal_strength=0.25, specular_ior=0.34),
    }
    assign = {
        "Valve_BodyCore": "bronze", "Valve_CutawayCap": "bronze",
        "Valve_InletFlange": "inox_brushed", "Valve_OutletFlange": "inox_brushed",
        "Valve_SeatSeal": "epdm", "Valve_ControlBall": "inox_pol",
        "Valve_BonnetGland": "brass", "Valve_ControlStem": "inox_pol",
        "Valve_ActuatorWheel": "grip",
    }
    for name, mkey in assign.items():
        if name in parts_map:
            parts_map[name].data.materials.clear()
            parts_map[name].data.materials.append(mats[mkey])


def run_experiment_3() -> None:
    OUT_MODEL_DIR.mkdir(parents=True, exist_ok=True)
    iso_blend = OUT_MODEL_DIR / "exp3-valve-upgraded.blend"
    shutil.copy2(SRC_VALVE, iso_blend)

    bpy.ops.wm.open_mainfile(filepath=str(iso_blend), load_ui=False)
    meshes = [o for o in bpy.data.objects if o.type == "MESH"]
    parts_map = {o.name: o for o in meshes}
    mins, maxs, center = compute_scene_bounds(meshes)
    span = (maxs - mins).length

    # Ciclo 0: Original da Missão 03 sob iluminação neutra
    configure_cycles_agx(samples=32, res_x=960, res_y=540, exposure=0.0)
    w0 = bpy.data.worlds.new("Exp3_Neut")
    w0.use_nodes = True
    bpy.context.scene.world = w0
    add_area_light("V_Orig_Key", (center.x + span * 1.4, center.y - span * 1.4, center.z + span * 1.2), tuple(center), 8.0, span * 1.5)
    setup_camera((center.x + span * 1.25, center.y - span * 1.35, center.z + span * 0.60), tuple(center), lens_mm=50.0)
    bpy.context.scene.render.filepath = str(EV_ROOT / "renders-originais" / "exp3-ciclo0-original.png")
    bpy.ops.render.render(write_still=True)

    # Ciclo 2 primeiro (somente nova iluminação sobre materiais originais)
    for o in list(bpy.data.objects):
        if o.type in ("LIGHT", "CAMERA"):
            bpy.data.objects.remove(o, do_unlink=True)
    _setup_lighting_rig(mins, center, span)
    setup_camera((center.x + span * 1.25, center.y - span * 1.35, center.z + span * 0.60), tuple(center), lens_mm=85.0)
    bpy.context.scene.render.filepath = str(EV_ROOT / "refinamento-02" / "exp3-ciclo2-nova-iluminacao.png")
    bpy.ops.render.render(write_still=True)

    # Ciclo 1 (somente novos materiais PBR CC0 sob iluminação neutra)
    for o in list(bpy.data.objects):
        if o.type in ("LIGHT", "CAMERA") or o.name == "Studio_Cyclorama":
            bpy.data.objects.remove(o, do_unlink=True)
    _assign_cc0_materials(parts_map)
    bpy.context.scene.world = w0
    add_area_light("V_Mat_Key", (center.x + span * 1.4, center.y - span * 1.4, center.z + span * 1.2), tuple(center), 8.0, span * 1.5)
    setup_camera((center.x + span * 1.25, center.y - span * 1.35, center.z + span * 0.60), tuple(center), lens_mm=50.0)
    bpy.context.scene.render.filepath = str(EV_ROOT / "refinamento-01" / "exp3-ciclo1-novos-materiais.png")
    bpy.ops.render.render(write_still=True)

    # Ciclo 3: Combinação completa (Novos Materiais PBR CC0 + Iluminação HDRI Cycles AgX) 1920x1080
    for o in list(bpy.data.objects):
        if o.type in ("LIGHT", "CAMERA"):
            bpy.data.objects.remove(o, do_unlink=True)
    _setup_lighting_rig(mins, center, span)
    configure_cycles_agx(samples=36, res_x=1920, res_y=1080, exposure=-0.10)
    setup_camera((center.x + span * 1.68, center.y - span * 1.80, center.z + span * 0.72), (center.x + 0.04, center.y, center.z + span * 0.06), lens_mm=80.0)
    bpy.context.scene.render.filepath = str(EV_ROOT / "refinamento-03" / "exp3-ciclo3-final-1080p.png")
    bpy.ops.render.render(write_still=True)
    shutil.copy2(EV_ROOT / "refinamento-03" / "exp3-ciclo3-final-1080p.png", EV_ROOT / "renders-finais" / "exp3-final-hero.png")

    setup_camera((center.x + span * 0.62, center.y - span * 0.72, center.z + span * 0.34), (center.x, center.y, center.z + 0.025), lens_mm=105.0, use_dof=True, fstop=11.0)
    bpy.context.scene.render.filepath = str(EV_ROOT / "renders-finais" / "exp3-final-macro.png")
    bpy.ops.render.render(write_still=True)

    # Cutaway & Exploded finais (1920x1080) e restaura repouso antes de salvar GLB
    rest = {n: o.location.copy() for n, o in parts_map.items()}
    parts_map["Valve_CutawayCap"].location = (rest["Valve_CutawayCap"][0], rest["Valve_CutawayCap"][1] - 0.165, rest["Valve_CutawayCap"][2])
    setup_camera((center.x + span * 1.05, center.y - span * 1.52, center.z + span * 0.45), tuple(center), lens_mm=85.0)
    bpy.context.scene.render.filepath = str(EV_ROOT / "renders-finais" / "exp3-final-cutaway.png")
    bpy.ops.render.render(write_still=True)

    vcfg = {p["name"]: p for p in json.loads(VALVE_CFG.read_text(encoding="utf-8"))["parts"]}
    for n, o in parts_map.items():
        ex, ey, ez = vcfg[n]["explode"]
        rl = rest[n]
        o.location = (rl[0] + ex, rl[1] - ez, rl[2] + ey)
    setup_camera((0.88, -1.08, 0.56), (0.0, 0.0, 0.14), lens_mm=70.0)
    bpy.context.scene.render.filepath = str(EV_ROOT / "renders-finais" / "exp3-final-explodida.png")
    bpy.ops.render.render(write_still=True)

    for n, o in parts_map.items():
        o.location = rest[n]
    bpy.ops.wm.save_as_mainfile(filepath=str(iso_blend))

    bpy.ops.object.select_all(action="DESELECT")
    if "Valve_Demo_Assembly" in bpy.data.objects:
        bpy.data.objects["Valve_Demo_Assembly"].select_set(True)
    for o in meshes:
        o.select_set(True)
    glb_out = OUT_MODEL_DIR / "exp3-valve-upgraded.glb"
    bpy.ops.export_scene.gltf(filepath=str(glb_out), export_format="GLB", use_selection=True, export_yup=True, export_normals=True, export_tangents=True, export_texcoords=True, export_materials="EXPORT")
    (EV_ROOT / "metricas" / "exp3-summary.json").write_text(json.dumps({"blend": str(iso_blend), "glb": str(glb_out), "glbBytes": glb_out.stat().st_size}, indent=2), encoding="utf-8")
    print("EXP3_OK", glb_out)


if __name__ == "__main__":
    run_experiment_3()
