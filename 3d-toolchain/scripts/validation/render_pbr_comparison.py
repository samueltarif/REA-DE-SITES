"""Renders identical Cycles AgX Hero + Macro views of original vs staging GLBs and builds side-by-side PNGs."""

from __future__ import annotations
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))

import sys
from pathlib import Path

EXP_DIR = Path(RAIZ + "/3d-toolchain/scripts/experiments")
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

ROOT = Path(RAIZ + "/docs/missao-03-1b-2-pbr-fix")
EV_BLENDER = ROOT / "evidencias" / "blender"
HDRI_STUDIO = Path(RAIZ + "/biblioteca-3d/iluminacao/hdri/studio_small_09_2k.hdr")


def _render_glb_pair(model_id: str, variant: str, glb_path: Path, cam_cfg: dict) -> None:
    bpy.ops.wm.read_homefile(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    meshes = [o for o in bpy.data.objects if o.type == "MESH"]
    mins, maxs, center = compute_scene_bounds(meshes)
    span = max((maxs - mins).length, 0.05)

    configure_cycles_agx(samples=28, res_x=960, res_y=540, exposure=-0.10)
    set_hdri_world(HDRI_STUDIO, strength=0.92, rot_z_deg=42.0)
    add_infinity_backdrop(mins.z - 0.001, size_xy=span * 14.0, dark=True)
    add_area_light("Cmp_Key", (center.x + span * 1.4, center.y - span * 1.3, center.z + span * 1.4), tuple(center), 5.5, span * 1.8, (1.0, 0.96, 0.90))
    add_area_light("Cmp_Rim", (center.x - span * 1.3, center.y + span * 1.3, center.z + span * 1.0), tuple(center), 7.5, span * 1.2, (0.84, 0.92, 1.0))
    add_area_light("Cmp_Fill", (center.x - span * 1.4, center.y - span * 1.1, center.z + span * 0.4), tuple(center), 2.5, span * 2.1, (0.94, 0.96, 1.0))

    h_off = Vector(cam_cfg["heroOffset"]) * span
    setup_camera(tuple(center + h_off), tuple(center + Vector(cam_cfg["heroTarget"]) * span), lens_mm=cam_cfg["heroLens"])
    bpy.context.scene.render.filepath = str(EV_BLENDER / f"{model_id}-{variant}-hero.png")
    bpy.ops.render.render(write_still=True)

    m_off = Vector(cam_cfg["macroOffset"]) * span
    setup_camera(tuple(center + m_off), tuple(center + Vector(cam_cfg["macroTarget"]) * span), lens_mm=cam_cfg["macroLens"])
    bpy.context.scene.render.filepath = str(EV_BLENDER / f"{model_id}-{variant}-macro.png")
    bpy.ops.render.render(write_still=True)


def main() -> None:
    EV_BLENDER.mkdir(parents=True, exist_ok=True)
    cfgs = {
        "flange-demo": {
            "before": ROOT / "backups" / "library-glb" / "flange-demo.glb",
            "after": ROOT / "staging" / "flange-demo" / "flange-demo.glb",
            "heroOffset": (1.15, -1.25, 0.92), "heroTarget": (0.0, 0.0, 0.0), "heroLens": 65.0,
            "macroOffset": (0.45, -0.52, 0.48), "macroTarget": (0.08, -0.05, 0.04), "macroLens": 95.0,
        },
        "valve-demo-blender-ref": {
            "before": ROOT / "backups" / "library-glb" / "valve-demo-blender-ref.glb",
            "after": ROOT / "staging" / "valve-demo-blender-ref" / "valve-demo-blender-ref.glb",
            "heroOffset": (1.45, -1.55, 0.72), "heroTarget": (0.05, 0.0, 0.06), "heroLens": 75.0,
            "macroOffset": (0.58, -0.68, 0.28), "macroTarget": (0.06, -0.04, 0.03), "macroLens": 100.0,
        },
        "valve-demo": {
            "before": ROOT / "backups" / "library-glb" / "valve-demo.glb",
            "after": ROOT / "staging" / "valve-demo" / "valve-demo.glb",
            "heroOffset": (1.45, -1.55, 0.72), "heroTarget": (0.05, 0.0, 0.06), "heroLens": 75.0,
            "macroOffset": (0.58, -0.68, 0.28), "macroTarget": (0.06, -0.04, 0.03), "macroLens": 100.0,
        },
    }
    for model_id, cfg in cfgs.items():
        _render_glb_pair(model_id, "antes", cfg["before"], cfg)
        _render_glb_pair(model_id, "depois", cfg["after"], cfg)
    print("BLENDER_COMPARE_RENDERS_OK")


if __name__ == "__main__":
    main()
