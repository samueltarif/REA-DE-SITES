"""Plaqueta removivel com o codigo em relevo, um unico no independente do regulador."""
import math

import bpy
from mathutils import Matrix


def criar(codigo, material, S, largura=66, altura=14, y=-62):
    no = bpy.data.objects.new("Plaqueta_Codigo", None)
    bpy.context.scene.collection.objects.link(no)
    no.location = (0, y * S, 0)
    no["removivel"] = True
    bpy.ops.mesh.primitive_cube_add(size=1)
    base = bpy.context.active_object
    base.data.transform(Matrix.Diagonal((largura * S, 3 * S, altura * S, 1)))
    mod = base.modifiers.new("Chanfro", "BEVEL")
    mod.width, mod.segments = 0.7 * S, 3
    bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.ops.object.text_add()
    txt = bpy.context.active_object
    c = txt.data
    c.body, c.font = codigo, bpy.data.fonts.load(r"C:\Windows\Fonts\arialbd.ttf")
    # a fonte do Blender perde precisao em escala de milimetro: gera grande e reduz a malha
    c.size, c.extrude, c.bevel_depth, c.bevel_resolution, c.resolution_u = 8.0, 0.45, 0.05, 1, 5
    c.align_x = c.align_y = "CENTER"
    bpy.ops.object.convert(target="MESH")
    txt = bpy.context.active_object
    txt.data.transform(Matrix.Scale(S, 4) @ Matrix.Translation((0, -1.85, 0)) @ Matrix.Rotation(math.radians(90), 4, "X"))
    giro = Matrix.Translation((0, 0, 5.6 * S)) @ Matrix.Rotation(math.radians(-55), 4, "X")  # deitada: nao cobre a base na vista frontal
    for o, nome in ((base, "Plaqueta_Base"), (txt, "Plaqueta_Texto")):
        o.data.transform(giro)
        o.name = o.data.name = nome
        o.data.materials.clear()
        o.data.materials.append(material(nome))
        o.parent = no
        bpy.ops.object.select_all(action="DESELECT")
        o.select_set(True)
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35))
    return no
