"""Ciclo 04: Composicao publicitaria final 1920x1080 e vertical mobile 1080x1920."""
import os
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

import bpy
from config_render import (
    BLEND_DIR,
    RENDERS_DIR,
    create_camera,
    render_to,
    reset_scene,
    setup_cycles,
)
from model_agua import build_agua_estudio
from model_frasco import build_frasco
from model_frutas import build_natural_leaf, build_raspberry, build_strawberry
from model_gomas import pack_gummies_in_jar
from model_rotulo import build_rotulo
from model_tampa import build_tampa
from studio_luz import setup_studio


def _populate_hero_fruits():
    """Posiciona morangos, corte, framboesas e folhas ao redor da base liquida."""
    m1 = build_strawberry("Morango_Hero_D1", (0.64, -0.26, 0.165), half=False)
    m1.rotation_euler = (0.14, -0.28, -0.45)

    m2 = build_strawberry("Morango_Hero_Cortado", (-0.64, -0.32, 0.135), half=True)
    m2.rotation_euler = (-0.35, -0.35, -1.65)

    m3 = build_strawberry("Morango_Hero_Fundo", (-0.78, 0.22, 0.18), half=False)
    m3.rotation_euler = (-0.18, 0.22, 1.1)

    r1 = build_raspberry("Framboesa_Hero_E1", (-0.43, -0.46, 0.088))
    r1.rotation_euler = (0.25, -0.18, 0.4)

    r2 = build_raspberry("Framboesa_Hero_D2", (0.45, -0.46, 0.088))
    r2.rotation_euler = (-0.15, 0.35, 1.2)

    lf1 = build_natural_leaf("Folha_Hero_Esq", (-0.74, -0.18, 0.028))
    lf1.rotation_euler = (0.12, 0.16, -2.55)

    lf2 = build_natural_leaf("Folha_Hero_Dir", (0.76, -0.14, 0.032))
    lf2.rotation_euler = (0.14, -0.14, 0.42)


def run(samples=48):
    scene = reset_scene()
    setup_cycles(scene, width=1920, height=1080, samples=samples, preview=False)
    setup_studio(scene, preset="B", with_cyclorama=True)

    jar, _ = build_frasco()
    build_tampa(satin=False)
    build_rotulo(jar)
    pack_gummies_in_jar()
    build_agua_estudio()
    _populate_hero_fruits()

    # Salva mestre definitivo Ciclo 04
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(BLEND_DIR, "ciclo04_composicao_publicitaria_mestre.blend"))

    # 15: Composicao publicitaria completa Desktop 1920x1080 (quadro inteiro sem cortes)
    scene.render.resolution_x, scene.render.resolution_y = 1920, 1080
    create_camera("Cam_15_Desktop_1920", (0.22, -6.20, 0.92), (-0.48, 0.0, 0.68), lens_mm=50.0, fstop=6.3, dof=True)
    render_to(scene, os.path.join(RENDERS_DIR, "15-composicao-publicitaria-completa.png"))

    if "--only-15" not in sys.argv:
        # 16: Composicao vertical para celular 1080x1920 (margem lateral limpa para frutas e respingo)
        scene.render.resolution_x, scene.render.resolution_y = 1080, 1920
        create_camera("Cam_16_Mobile_1080x1920", (0.0, -5.50, 0.86), (0.0, 0.0, 0.66), lens_mm=68.0, fstop=6.3, dof=True)
        render_to(scene, os.path.join(RENDERS_DIR, "16-composicao-vertical-celular.png"))

    print("CICLO_04_DONE")


if __name__ == "__main__":
    run()
