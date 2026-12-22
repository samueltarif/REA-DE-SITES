"""M-F3.2: Ajustes prioritarios + Identidades A e B aplicadas + 8 entregas visuais."""
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))
import os
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

import bpy
from config_render import BLEND_DIR, create_camera, render_to, reset_scene, setup_cycles
from model_agua import build_agua_estudio
from model_frasco import build_frasco
from model_frutas import build_natural_leaf, build_raspberry, build_strawberry
from model_gomas import pack_gummies_in_jar
from model_rotulo import build_rotulo, create_label_material
from model_tampa import build_tampa
from rig_hierarquia import setup_animation_hierarchy
from studio_luz import setup_studio

OUT_RENDERS = RAIZ + "/docs/missao-f3-2-identidade-embalagem/renders"
OUT_COMP = RAIZ + "/docs/missao-f3-2-identidade-embalagem/comparativos"


def _add_hero_fruits():
    """Adiciona frutas naturais preservando pivos independentes."""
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
    return [m1, m2, m3, r1, r2, lf1, lf2]


def _set_col_render(name, visible):
    col = bpy.data.collections.get(name)
    if col:
        for obj in col.objects:
            obj.hide_render = not visible


def run():
    fast_check = "--fast-check" in sys.argv
    only_finals = "--only-finals" in sys.argv

    scene = reset_scene()
    setup_cycles(scene, width=760, height=760, samples=22, preview=True)
    setup_studio(scene, preset="B", with_cyclorama=True)

    jar, _ = build_frasco()
    cap, _ = build_tampa(satin=False)
    lbl = build_rotulo(jar, variant="A")
    g_objs, _, _ = pack_gummies_in_jar()
    agua_tuple = build_agua_estudio()
    fruits = _add_hero_fruits()
    setup_animation_hierarchy(jar, cap, lbl, g_objs, agua_tuple, fruits)

    # Salva mestre Identidade B antes da troca para A
    mat_b = create_label_material(variant="B")
    mat_a = lbl.data.materials[0]
    lbl.data.materials[0] = mat_b
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(BLEND_DIR, "f3_2_identidade_B_mestre.blend"))
    lbl.data.materials[0] = mat_a
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(BLEND_DIR, "f3_2_identidade_A_mestre.blend"))

    if not only_finals:
        # 02 e 03: Frascos frontais limpos sem frutas nem arco (com agua piso suave)
        _set_col_render("Frutas_Organicas", False)
        for obj_name in ("Arco_Respingo_Direito", "Arco_Respingo_Esquerdo", "Agua_Gotas_Suspensas"):
            o = bpy.data.objects.get(obj_name)
            if o:
                o.hide_render = True

        create_camera("Cam_F32_Frontal", (0.0, -4.35, 0.72), (0.0, 0.0, 0.70), lens_mm=85.0)
        lbl.data.materials[0] = mat_a
        render_to(scene, os.path.join(OUT_RENDERS, "02-frasco-frontal-identidade-A.png"))
        lbl.data.materials[0] = mat_b
        render_to(scene, os.path.join(OUT_RENDERS, "03-frasco-frontal-identidade-B.png"))
        lbl.data.materials[0] = mat_a

        # 04: Macro gomas refinadas + 05: Macro novo rotulo A
        create_camera("Cam_F32_Macro_Gomas", (0.28, -1.42, 0.88), (0.0, 0.0, 0.84), lens_mm=105.0, fstop=5.6, dof=True)
        render_to(scene, os.path.join(OUT_RENDERS, "04-macro-gomas-refinadas.png"))
        create_camera("Cam_F32_Macro_Rotulo", (0.22, -1.52, 0.56), (0.0, -0.20, 0.54), lens_mm=105.0, fstop=5.6, dof=True)
        render_to(scene, os.path.join(OUT_RENDERS, "05-macro-novo-rotulo.png"))

        for obj_name in ("Arco_Respingo_Direito", "Arco_Respingo_Esquerdo", "Agua_Gotas_Suspensas"):
            o = bpy.data.objects.get(obj_name)
            if o:
                o.hide_render = False
        _set_col_render("Frutas_Organicas", True)

    if not fast_check:
        setup_cycles(scene, width=1920, height=1080, samples=42, preview=False)
        # 06: Composicao publicitaria sem frutas (Desktop 1920x1080)
        _set_col_render("Frutas_Organicas", False)
        create_camera("Cam_F32_SemFrutas", (0.22, -6.20, 0.92), (-0.48, 0.0, 0.68), lens_mm=50.0, fstop=6.3, dof=True)
        render_to(scene, os.path.join(OUT_RENDERS, "06-composicao-publicitaria-sem-frutas.png"))

        # 07: Composicao publicitaria com frutas e agua (Desktop 1920x1080)
        _set_col_render("Frutas_Organicas", True)
        render_to(scene, os.path.join(OUT_RENDERS, "07-composicao-publicitaria-completa.png"))

        # 08: Composicao vertical para celular (1080x1920)
        scene.render.resolution_x, scene.render.resolution_y = 1080, 1920
        create_camera("Cam_F32_Mobile", (0.0, -5.50, 0.86), (0.0, 0.0, 0.66), lens_mm=68.0, fstop=6.3, dof=True)
        render_to(scene, os.path.join(OUT_RENDERS, "08-composicao-vertical-celular.png"))

    print("F3_2_DONE")


if __name__ == "__main__":
    run()
