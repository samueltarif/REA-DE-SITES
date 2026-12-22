"""Ciclo 03: Iluminacoes A/B/C, lentes 50/85/105mm, aberto, dispersao, frutas e agua 3D."""
import math
import os
import random
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

import bpy
from mathutils import Euler, Vector
from config_render import (
    BLEND_DIR,
    PREVIEW_DIR,
    RENDERS_DIR,
    create_camera,
    get_or_create_collection,
    link_to_collection,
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


def _set_col_render(name, visible):
    col = bpy.data.collections.get(name)
    if col:
        for obj in col.objects:
            obj.hide_render = not visible


def run():
    scene = reset_scene()
    setup_cycles(scene, width=720, height=720, samples=24, preview=True)
    setup_studio(scene, preset="B", with_cyclorama=True)

    jar, _ = build_frasco()
    cap, _ = build_tampa(satin=False)
    build_rotulo(jar)
    g_objs, g_meshes, g_mats = pack_gummies_in_jar()

    only_fixes = "--only-fixes" in sys.argv
    if not only_fixes:
        # Atualiza macro 07 com cristais de acucar sobre rubi translúcido
        create_camera("Cam_07_Macro_Refresh", (0.32, -1.45, 0.88), (0.0, 0.0, 0.84), lens_mm=105.0, fstop=5.6, dof=True)
        render_to(scene, os.path.join(RENDERS_DIR, "07-macro-gomas-no-frasco.png"))

        # 09: Frasco completo frontal (Luz B Lavanda, 85mm)
        create_camera("Cam_09_Frontal", (0.0, -4.35, 0.72), (0.0, 0.0, 0.70), lens_mm=85.0)
        render_to(scene, os.path.join(RENDERS_DIR, "09-frasco-completo-frontal.png"))
        render_to(scene, os.path.join(PREVIEW_DIR, "ciclo03-luz-B-lavanda.png"))

        # Comparativo rapido Luz A (Porcelana) e Luz C (Violeta Escuro)
        setup_studio(scene, preset="A", with_cyclorama=True)
        render_to(scene, os.path.join(PREVIEW_DIR, "ciclo03-luz-A-porcelana.png"))
        setup_studio(scene, preset="C", with_cyclorama=True)
        render_to(scene, os.path.join(PREVIEW_DIR, "ciclo03-luz-C-violeta.png"))

        setup_studio(scene, preset="B", with_cyclorama=True)

        # 10: Frasco completo em perspectiva (50mm dinamica 3/4)
        create_camera("Cam_10_Persp", (1.65, -2.55, 1.05), (0.0, 0.0, 0.68), lens_mm=50.0, fstop=5.6, dof=True)
        render_to(scene, os.path.join(RENDERS_DIR, "10-frasco-completo-perspectiva.png"))

        # 11: Frasco aberto com tampa suspensa revelando rosca fisica
        cap.location = (0.0, 0.0, 0.50)
        cap.rotation_euler = (0.14, -0.10, 0.85)
        create_camera("Cam_11_Aberto", (0.85, -3.95, 1.28), (0.0, 0.0, 0.96), lens_mm=85.0)
        render_to(scene, os.path.join(RENDERS_DIR, "11-frasco-aberto-tampa-suspensa.png"))

    # 12: Frasco inclinado com gomas em dispersao (tampa visivel inteira, sem cortes)
    jar.location = (-0.32, 0.0, 0.45)
    jar.rotation_euler = (0.15, 0.58, 0.12)
    cap.location = (0.48, 0.05, 1.18)
    cap.rotation_euler = (0.28, 0.72, 0.35)
    for g in g_objs:
        g.parent = jar
        g.matrix_parent_inverse = jar.matrix_world.inverted()

    col_disp = get_or_create_collection("Gomas_Dispersao")
    rng = random.Random(303)
    for k in range(16):
        t = k / 15.0
        _, m = g_meshes[k % len(g_meshes)]
        dg = bpy.data.objects.new(f"Goma_Disp_{k:02d}", m)
        link_to_collection(dg, col_disp)
        px = 0.25 + 0.88 * t + rng.uniform(-0.14, 0.14)
        py = -0.18 + 0.32 * math.sin(t * 3.1) + rng.uniform(-0.12, 0.12)
        pz = 1.22 - 0.95 * (t ** 1.15) + rng.uniform(-0.08, 0.10)
        dg.location = Vector((px, py, max(0.08, pz)))
        dg.rotation_euler = Euler((rng.uniform(0, 6.2), rng.uniform(0, 6.2), rng.uniform(0, 6.2)))
        dg.material_slots[0].link = "OBJECT"
        dg.material_slots[0].material = g_mats[k % 3]
    create_camera("Cam_12_Dispersao", (0.25, -4.75, 0.92), (0.18, 0.0, 0.72), lens_mm=70.0)
    render_to(scene, os.path.join(RENDERS_DIR, "12-frasco-gomas-dispersao.png"))

    # Restaura frasco ereto e oculta dispersao para 13 (Frutas) e 14 (Agua)
    jar.location, jar.rotation_euler = (0.0, 0.0, 0.0), (0.0, 0.0, 0.0)
    cap.location, cap.rotation_euler = (0.0, 0.0, 0.0), (0.0, 0.0, 0.0)
    _set_col_render("Gomas_Dispersao", False)

    # 13: Frasco com frutas organicas reais
    m1 = build_strawberry("Morango_Dir", (0.58, -0.22, 0.16), False)
    m1.rotation_euler = (0.15, -0.25, -0.4)
    m2 = build_strawberry("Morango_Cortado_Esq", (-0.58, -0.28, 0.13), True)
    m2.rotation_euler = (-0.35, -0.35, -1.65)
    r1 = build_raspberry("Framboesa_1", (-0.42, -0.42, 0.085))
    r2 = build_raspberry("Framboesa_2", (0.44, -0.42, 0.085))
    r2.rotation_euler = (0.4, 0.3, 0.9)
    lf1 = build_natural_leaf("Folha_Esq", (-0.68, -0.15, 0.025))
    lf1.rotation_euler = (0.15, 0.12, -2.5)
    lf2 = build_natural_leaf("Folha_Dir", (0.68, -0.12, 0.03))
    lf2.rotation_euler = (0.12, -0.14, 0.45)

    create_camera("Cam_13_Frutas", (0.0, -4.40, 0.78), (0.0, 0.0, 0.66), lens_mm=85.0)
    render_to(scene, os.path.join(RENDERS_DIR, "13-frasco-com-frutas.png"))

    # 14: Frasco com agua, ondas concentricas, respingo 3D e condensacao
    _set_col_render("Frutas_Organicas", False)
    build_agua_estudio()
    create_camera("Cam_14_Agua", (0.0, -4.50, 0.76), (0.0, 0.0, 0.70), lens_mm=85.0)
    render_to(scene, os.path.join(RENDERS_DIR, "14-frasco-agua-e-respingos.png"))

    _set_col_render("Frutas_Organicas", True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(BLEND_DIR, "ciclo03_iluminacao_e_agua_mestre.blend"))
    print("CICLO_03_DONE")


if __name__ == "__main__":
    run()
