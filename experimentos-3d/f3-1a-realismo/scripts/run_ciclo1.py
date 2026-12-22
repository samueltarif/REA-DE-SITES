"""Ciclo 01: Construcao geometrica do frasco, rosca, tampa e rotulo + render clay neutro."""
import os
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

import bpy
from config_render import (
    BLEND_DIR,
    PREVIEW_DIR,
    RENDERS_DIR,
    add_clay_override,
    clear_override,
    create_camera,
    render_to,
    reset_scene,
    setup_cycles,
)
from model_frasco import build_frasco
from model_rotulo import build_rotulo
from model_tampa import build_tampa
from studio_luz import setup_studio


def run():
    scene = reset_scene()
    setup_cycles(scene, width=720, height=720, samples=24, preview=True)
    setup_studio(scene, preset="B", with_cyclorama=True)

    jar, _ = build_frasco()
    cap, _ = build_tampa(satin=False)
    build_rotulo(jar)

    # Salva mestre geometrico inicial
    blend_path = os.path.join(BLEND_DIR, "ciclo01_geometria_mestre.blend")
    bpy.ops.wm.save_as_mainfile(filepath=blend_path)

    # Render 01: Frasco em geometria neutra (clay frontal equilibrado)
    add_clay_override(scene, (0.36, 0.34, 0.42, 1.0))
    create_camera("Cam_01_Clay_Front", (0.0, -4.45, 0.72), (0.0, 0.0, 0.70), lens_mm=85.0)
    render_to(scene, os.path.join(RENDERS_DIR, "01-frasco-geometria-neutra.png"))

    # Render extra Ciclo 01: Perspectiva 3/4 com tampa erguida revelando rosca helicoidal
    cap.location = (0.0, 0.0, 0.42)
    cap.rotation_euler = (0.0, 0.0, 0.45)
    create_camera("Cam_01_Rosca_3Q", (2.35, -2.95, 1.65), (0.0, 0.0, 1.05), lens_mm=85.0)
    render_to(scene, os.path.join(PREVIEW_DIR, "ciclo01-inspecao-rosca-tampa.png"))

    clear_override(scene)
    print("CICLO_01_DONE")


if __name__ == "__main__":
    run()
