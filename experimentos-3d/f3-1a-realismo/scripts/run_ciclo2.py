"""Ciclo 02: Materiais PBR, comparativo das gomas (4x3), macros e fruta isolada."""
import os
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

import bpy
from mathutils import Vector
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
from model_frasco import build_frasco
from model_frutas import build_natural_leaf, build_strawberry
from model_gomas import create_gummy_materials, create_gummy_meshes, pack_gummies_in_jar
from model_rotulo import build_rotulo
from model_tampa import build_tampa, create_chrome_material, create_satin_silver_material
from studio_luz import setup_studio


def _hide_collection(name, hide=True):
    """Alterna visibilidade no render de uma colecao inteira."""
    col = bpy.data.collections.get(name)
    if col:
        for obj in col.objects:
            obj.hide_render = hide


def run():
    scene = reset_scene()
    setup_cycles(scene, width=680, height=680, samples=26, preview=True)
    setup_studio(scene, preset="B", with_cyclorama=True)

    jar, _ = build_frasco()
    cap, _ = build_tampa(satin=False)
    lbl = build_rotulo(jar)
    g_objs, g_meshes, g_mats = pack_gummies_in_jar()

    only_fixes = "--only-fixes" in sys.argv
    if not only_fixes:
        # 02: Frasco transparente vazio (esconde gomas e rotulo e tampa rapidamente)
        _hide_collection("Gomas_Internas", True)
        lbl.hide_render = True
        create_camera("Cam_02_Vazio", (0.0, -4.40, 0.72), (0.0, 0.0, 0.70), lens_mm=85.0)
        render_to(scene, os.path.join(RENDERS_DIR, "02-frasco-transparente-vazio.png"))

        # 03: Tampa cromada isolada + 04: Tampa acetinada isolada
        lbl.hide_render = True
        jar.hide_render = True
        for ch in jar.children:
            ch.hide_render = True
        create_camera("Cam_03_Tampa", (0.95, -1.85, 1.48), (0.0, 0.0, 1.22), lens_mm=85.0)
        render_to(scene, os.path.join(RENDERS_DIR, "03-tampa-cromada-isolada.png"))

        sat_mat = create_satin_silver_material()
        cap.data.materials[0] = sat_mat
        render_to(scene, os.path.join(RENDERS_DIR, "04-tampa-acetinada-isolada.png"))
        cap.data.materials[0] = create_chrome_material()

        jar.hide_render = False
        for ch in jar.children:
            ch.hide_render = False
        _hide_collection("Gomas_Internas", False)
        lbl.hide_render = False

    # 07: Macro das gomas atraves do vidro curvo (acima do rotulo)
    create_camera("Cam_07_Macro_Gomas_Frasco", (0.32, -1.45, 0.88), (0.0, 0.0, 0.84), lens_mm=105.0, fstop=5.6, dof=True)
    render_to(scene, os.path.join(RENDERS_DIR, "07-macro-gomas-no-frasco.png"))

    if not only_fixes:
        # 08: Macro do rotulo S. Tarif lavanda metalico com hot stamping
        create_camera("Cam_08_Macro_Rotulo", (0.28, -1.45, 0.56), (0.0, -0.20, 0.54), lens_mm=105.0, fstop=5.6, dof=True)
        render_to(scene, os.path.join(RENDERS_DIR, "08-macro-rotulo.png"))

    # Esconde produto principal para montar 05 (Comparativo 4x3 gomas), 06 (Macro goma) e Teste Fruta Isolada
    _hide_collection("Produto_Frasco", True)
    _hide_collection("Gomas_Internas", True)

    if not only_fixes:
        col_comp = get_or_create_collection("Estudo_Gomas_Comparativo")
        for r, mat in enumerate(g_mats):
            for c, (m_name, mesh) in enumerate(g_meshes):
                go = bpy.data.objects.new(f"Comp_{r}_{c}", mesh)
                link_to_collection(go, col_comp)
                go.location = ((c - 1.5) * 0.28, 0.0, 0.11 + (2 - r) * 0.23)
                go.rotation_euler = (0.38, -0.15, 0.35 * c)
                go.material_slots[0].link = "OBJECT"
                go.material_slots[0].material = mat

        scene.render.resolution_x, scene.render.resolution_y = 840, 620
        create_camera("Cam_05_Comp_Gomas", (0.0, -2.55, 0.42), (0.0, 0.0, 0.32), lens_mm=75.0)
        render_to(scene, os.path.join(RENDERS_DIR, "05-comparativo-gomas.png"))

        # 06: Macro de uma goma isolada sobre piso reflexivo
        _hide_collection("Estudo_Gomas_Comparativo", True)
        hero_g = bpy.data.objects.new("Hero_Goma_Macro", g_meshes[0][1])
        col_hg = get_or_create_collection("Estudo_Goma_Macro")
        link_to_collection(hero_g, col_hg)
        hero_g.location = (0.0, 0.0, 0.064)
        hero_g.rotation_euler = (0.04, 0.0, 0.45)
        hero_g.material_slots[0].link = "OBJECT"
        hero_g.material_slots[0].material = g_mats[0]
        scene.render.resolution_x, scene.render.resolution_y = 680, 680
        create_camera("Cam_06_Macro_Goma", (0.20, -0.64, 0.28), (0.0, 0.0, 0.065), lens_mm=95.0, fstop=4.5, dof=True)
        render_to(scene, os.path.join(RENDERS_DIR, "06-macro-goma-isolada.png"))
        _hide_collection("Estudo_Goma_Macro", True)
    berry = build_strawberry("Morango_Teste_Isolado", (0.0, 0.0, 0.16), half=False)
    berry.rotation_euler = (0.14, -0.18, 0.35)
    leaf = build_natural_leaf("Folha_Teste_Isolada", (0.14, 0.04, 0.025))
    leaf.rotation_euler = (0.05, 0.0, -0.5)
    create_camera("Cam_Fruta_Teste", (0.28, -1.25, 0.38), (0.02, 0.0, 0.14), lens_mm=95.0, fstop=5.6, dof=True)
    render_to(scene, os.path.join(PREVIEW_DIR, "ciclo02-validacao-fruta-isolada.png"))

    # Restaura visibilidade do produto e limpa estudos temporarios antes de salvar .blend Ciclo 02
    _hide_collection("Produto_Frasco", False)
    _hide_collection("Gomas_Internas", False)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(BLEND_DIR, "ciclo02_materiais_mestre.blend"))
    print("CICLO_02_DONE")


if __name__ == "__main__":
    run()
