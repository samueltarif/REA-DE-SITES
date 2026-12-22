"""Estudio fotografico virtual, ciclorama continuo e tres iluminacoes (A, B, C)."""
import math
import os
import bpy
from mathutils import Vector

from config_render import HDRI_DIR, get_or_create_collection, link_to_collection, look_at


def _build_cyclorama(col, color=(0.86, 0.82, 0.94, 1.0), rough=0.38):
    """Cria fundo infinito amplo sem quinas ou bordas visiveis na camera."""
    bpy.ops.mesh.primitive_plane_add(size=32.0, location=(0.0, 5.5, 0.0))
    cyc = bpy.context.active_object
    cyc.name = "Ciclorama_Estudio"
    link_to_collection(cyc, col)
    me = cyc.data
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.subdivide(number_cuts=32)
    bpy.ops.object.mode_set(mode="OBJECT")
    for v in me.vertices:
        if v.co.y > 2.0:
            dy = v.co.y - 2.0
            if dy < 3.5:
                ang = (dy / 3.5) * (math.pi * 0.5)
                v.co.y = 2.0 + 3.5 * math.sin(ang)
                v.co.z = 3.5 * (1.0 - math.cos(ang))
            else:
                v.co.y = 5.5
                v.co.z = 3.5 + (dy - 3.5)
    for p in me.polygons:
        p.use_smooth = True

    mat = bpy.data.materials.new("Ciclorama_Mat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = color
    bsdf.inputs["Roughness"].default_value = max(0.58, rough)
    bsdf.inputs["Specular IOR Level"].default_value = 0.15
    cyc.data.materials.append(mat)
    return cyc


def _add_area_light(col, name, loc, target, energy, sx, sy, color=(1.0, 1.0, 1.0), spread=1.5, hide_trans=False):
    """Adiciona softbox fotografico direcionado ao produto."""
    ldata = bpy.data.lights.new(name, type="AREA")
    ldata.shape = "RECTANGLE"
    ldata.size = sx
    ldata.size_y = sy
    ldata.energy = energy
    ldata.color = color
    ldata.spread = spread
    lobj = bpy.data.objects.new(name, ldata)
    link_to_collection(lobj, col)
    lobj.location = Vector(loc)
    look_at(lobj, target)
    if hide_trans:
        lobj.visible_camera = False
        lobj.visible_transmission = False
        lobj.visible_glossy = False
    return lobj


def _add_negative_fill(col, name, loc, target, sx=1.4, sy=3.2):
    """Adiciona painel de contraste roxo-lavanda acetinado suave (sem reflexo preto agressivo)."""
    bpy.ops.mesh.primitive_plane_add(size=1.0, location=loc)
    card = bpy.context.active_object
    card.name = name
    card.scale = (sx, sy, 1.0)
    link_to_collection(card, col)
    look_at(card, target)
    card.visible_camera = False

    mat = bpy.data.materials.new(f"{name}_Mat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (0.24, 0.19, 0.36, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.72
    bsdf.inputs["Specular IOR Level"].default_value = 0.10
    card.data.materials.append(mat)
    return card


def _setup_world(scene, hdri_name, strength=0.65, bg_color=(0.82, 0.78, 0.92, 1.0), rot_z=0.4):
    """Configura World com HDRI CC0 para reflexos e fundo limpo na camera."""
    world = bpy.data.worlds.new("Studio_World")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputWorld")
    mix = nt.nodes.new("ShaderNodeMixShader")
    lp = nt.nodes.new("ShaderNodeLightPath")
    bg_cam = nt.nodes.new("ShaderNodeBackground")
    bg_cam.inputs["Color"].default_value = bg_color
    bg_cam.inputs["Strength"].default_value = 1.0

    bg_env = nt.nodes.new("ShaderNodeBackground")
    bg_env.inputs["Strength"].default_value = strength

    hdri_path = os.path.join(HDRI_DIR, hdri_name)
    if os.path.exists(hdri_path):
        tc = nt.nodes.new("ShaderNodeTexCoord")
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Rotation"].default_value = (0.0, 0.0, rot_z)
        env = nt.nodes.new("ShaderNodeTexEnvironment")
        env.image = bpy.data.images.load(hdri_path, check_existing=True)
        nt.links.new(tc.outputs["Generated"], mp.inputs["Vector"])
        nt.links.new(mp.outputs["Vector"], env.inputs["Vector"])
        nt.links.new(env.outputs["Color"], bg_env.inputs["Color"])
    else:
        bg_env.inputs["Color"].default_value = (0.9, 0.88, 0.95, 1.0)

    nt.links.new(lp.outputs["Is Camera Ray"], mix.inputs["Fac"])
    nt.links.new(bg_env.outputs["Background"], mix.inputs[1])
    nt.links.new(bg_cam.outputs["Background"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])


def setup_studio(scene, preset="B", with_cyclorama=True):
    """Monta iluminacao A (Porcelana), B (Lavanda) ou C (Violeta Escuro) com HDRI CC0."""
    col = get_or_create_collection("Estudio_Iluminacao")
    for obj in list(col.objects):
        bpy.data.objects.remove(obj, do_unlink=True)

    target = (0.0, 0.0, 0.68)
    if preset == "A":  # Branco porcelana e lavanda suave
        _setup_world(scene, "studio_small_09_2k.hdr", 0.45, (0.86, 0.82, 0.94, 1.0), 0.3)
        if with_cyclorama:
            _build_cyclorama(col, (0.84, 0.80, 0.92, 1.0), 0.45)
        _add_area_light(col, "Softbox_Key_L", (-2.8, -2.2, 2.0), target, 115.0, 2.2, 3.4, (1.0, 0.98, 1.0))
        _add_area_light(col, "Softbox_Fill_R", (2.9, -1.6, 1.6), target, 72.0, 2.2, 3.2, (0.94, 0.92, 1.0))
        _add_area_light(col, "Top_Crown", (0.0, -0.4, 3.2), (0.0, 0.0, 1.15), 55.0, 2.4, 2.4, (1.0, 0.99, 1.0))
        _add_area_light(col, "Back_Gummy_Glow", (0.0, 1.45, 0.72), target, 65.0, 0.9, 1.4, (1.0, 0.92, 0.95), 1.0, True)
        _add_negative_fill(col, "Neg_Strip_L", (-1.85, -0.25, 0.9), target, 0.65, 2.6)
        _add_negative_fill(col, "Neg_Strip_R", (1.85, -0.20, 0.9), target, 0.65, 2.6)
    elif preset == "C":  # Violeta escuro dramatico com reflexos cromados
        _setup_world(scene, "photo_studio_01_2k.hdr", 0.34, (0.08, 0.04, 0.16, 1.0), 1.2)
        if with_cyclorama:
            _build_cyclorama(col, (0.09, 0.05, 0.18, 1.0), 0.28)
        _add_area_light(col, "Strip_Rim_L", (-2.3, 0.3, 1.5), target, 125.0, 0.65, 3.4, (0.92, 0.86, 1.0), 1.1)
        _add_area_light(col, "Strip_Rim_R", (2.3, 0.2, 1.4), target, 118.0, 0.65, 3.4, (1.0, 0.92, 0.98), 1.1)
        _add_area_light(col, "Softbox_Front", (-0.9, -2.8, 2.1), target, 65.0, 1.8, 2.6, (0.96, 0.94, 1.0))
        _add_area_light(col, "Back_Gummy_Glow", (0.0, 1.35, 0.65), target, 95.0, 0.85, 1.35, (1.0, 0.68, 0.74), 0.85, True)
        _add_negative_fill(col, "Neg_Center", (1.65, -0.8, 0.95), target, 0.65, 2.6)
    else:  # B: Lavanda perolada luminosa (M-F3.2 ajustada sem brilho retangular no vidro)
        _setup_world(scene, "studio_small_03_2k.hdr", 0.56, (0.86, 0.74, 0.98, 1.0), 2.15)
        if with_cyclorama:
            _build_cyclorama(col, (0.64, 0.44, 0.96, 1.0), 0.58)
        _add_area_light(col, "Softbox_Bg_Lavanda", (0.0, 0.6, 2.7), (0.0, 4.8, 1.2), 230.0, 5.4, 3.4, (0.92, 0.78, 1.0), 1.9, True)
        _add_area_light(col, "Softbox_Key_L", (-3.1, -1.6, 2.3), target, 135.0, 2.8, 3.8, (1.0, 0.98, 1.0), 1.6, True)
        _add_area_light(col, "Softbox_Rim_R", (3.0, 0.6, 2.1), target, 105.0, 2.4, 3.6, (0.96, 0.92, 1.0), 1.5, True)
        _add_area_light(col, "Softbox_Chrome_Front", (-0.6, -2.2, 3.1), (0.0, 0.0, 1.25), 62.0, 2.8, 2.0, (0.98, 0.96, 1.0), 1.9, True)
        _add_area_light(col, "Top_Dome_Strip", (0.2, -0.4, 3.4), (0.0, 0.0, 1.25), 76.0, 2.8, 2.4, (1.0, 0.99, 1.0), 1.8, True)
        # Backlight estreito visivel a transmissao para acender gomas rubi de dentro para fora
        bg_glow = _add_area_light(col, "Back_Gummy_Glow", (0.0, 0.62, 0.56), target, 195.0, 0.42, 0.76, (1.0, 0.34, 0.38), 0.75, False)
        bg_glow.visible_camera = False
        bg_glow.visible_glossy = False
        _add_negative_fill(col, "Neg_Edge_L", (-1.35, 0.25, 1.36), (0.0, 0.0, 1.18), 0.36, 0.82)
        _add_negative_fill(col, "Neg_Edge_R", (1.35, 0.25, 1.36), (0.0, 0.0, 1.18), 0.36, 0.82)
