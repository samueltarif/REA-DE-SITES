"""Converte textura rotulo A+B em mapas PBR glTF nativos e bake Vertex Color nas frutas."""
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))
import math
import os
import bpy
import numpy as np

TEX_SRC = RAIZ + "/experimentos-3d/f3-3-webgl/textures"
LIB_TEX = RAIZ + "/biblioteca-3d/texturas/originais/metal032"


def generate_rotulo_pbr_maps():
    """Gera BaseColor (sRGB), ORM e Normal (Non-Color) 100% compativeis com glTF 2.0."""
    alb_img = bpy.data.images.load(os.path.join(TEX_SRC, "rotulo_AB_albedo.png"), check_existing=True)
    msk_img = bpy.data.images.load(os.path.join(TEX_SRC, "rotulo_AB_mask.png"), check_existing=True)
    w, h = alb_img.size

    # Albedo direto como BaseColor sRGB limpo em 1024x256 para desktop/mobile
    alb_copy = alb_img.copy()
    alb_copy.name = "Rotulo_AB_BaseColor"
    alb_copy.colorspace_settings.name = "sRGB"
    alb_copy.scale(2048, 406)
    alb_copy.filepath_raw = os.path.join(TEX_SRC, "rotulo_AB_basecolor.png")
    alb_copy.file_format = "PNG"
    alb_copy.save()

    # MetallicRoughness glTF: G = Roughness, B = Metallic (Metal032 + rotulo_AB_mask)
    msk_px = np.array(msk_img.pixels[:], dtype=np.float32).reshape((h, w, 4))[:, :, 0]
    r_src = bpy.data.images.load(os.path.join(LIB_TEX, "Metal032_2K-JPG_Roughness.jpg"), check_existing=True)
    rw, rh = r_src.size
    r_arr = np.array(r_src.pixels[:], dtype=np.float32).reshape((rh, rw, 4))[:h, :w, 0]
    if r_arr.shape != msk_px.shape:
        r_arr = np.full_like(msk_px, 0.24)

    rough = (0.16 + 0.16 * r_arr) * (1.0 - msk_px) + 0.28 * msk_px
    metal = 0.86 * (1.0 - msk_px) + 0.04 * msk_px
    orm = np.ones((h, w, 4), dtype=np.float32)
    orm[:, :, 1] = np.clip(rough, 0.05, 0.95)
    orm[:, :, 2] = np.clip(metal, 0.0, 1.0)

    orm_img = bpy.data.images.new("Rotulo_AB_ORM", width=w, height=h, alpha=False)
    orm_img.colorspace_settings.name = "Non-Color"  # ERR-0001 antes de foreach_set
    orm_img.pixels.foreach_set(orm.ravel())
    orm_img.scale(2048, 406)
    orm_img.filepath_raw = os.path.join(TEX_SRC, "rotulo_AB_orm.png")
    orm_img.file_format = "PNG"
    orm_img.save()

    # NormalGL leve a partir de Metal032 reduzida a 2048x406 (Non-Color)
    n_src = bpy.data.images.load(os.path.join(LIB_TEX, "Metal032_2K-JPG_NormalGL.jpg"), check_existing=True)
    n_copy = n_src.copy()
    n_copy.name = "Rotulo_AB_Normal"
    n_copy.colorspace_settings.name = "Non-Color"
    n_copy.scale(1024, 1024)
    n_copy.filepath_raw = os.path.join(TEX_SRC, "rotulo_AB_normal.png")
    n_copy.file_format = "PNG"
    n_copy.save()
    return alb_copy, orm_img, n_copy


def rebuild_rotulo_gltf_material(mat, base_img, orm_img, nrm_img):
    """Reconstroi shader PBR do rotulo usando apenas nós padrao suportados por glTF 2.0."""
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")

    tex_b = nt.nodes.new("ShaderNodeTexImage")
    tex_b.image = base_img
    tex_b.extension = "REPEAT"

    tex_orm = nt.nodes.new("ShaderNodeTexImage")
    tex_orm.image = orm_img
    tex_orm.extension = "REPEAT"
    sep = nt.nodes.new("ShaderNodeSeparateColor")

    tex_n = nt.nodes.new("ShaderNodeTexImage")
    tex_n.image = nrm_img
    tex_n.extension = "REPEAT"
    nrm = nt.nodes.new("ShaderNodeNormalMap")
    nrm.inputs["Strength"].default_value = 0.22

    nt.links.new(tex_b.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(tex_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])
    nt.links.new(tex_n.outputs["Color"], nrm.inputs["Color"])
    nt.links.new(nrm.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])


def bake_fruit_vertex_colors():
    """Grava cores de maturacao e polpa nas malhas das frutas para exportacao glTF."""
    for obj in bpy.data.objects:
        if obj.type != "MESH" or not (obj.name.startswith("Morango_") or obj.name.startswith("Framboesa_") or obj.name.startswith("Folha_")):
            continue
        me = obj.data
        if "Col" not in me.color_attributes:
            me.color_attributes.new(name="Col", type="BYTE_COLOR", domain="CORNER")
        ca = me.color_attributes["Col"]
        is_half = "Cortado" in obj.name and "Sementes" not in obj.name and "Calice" not in obj.name
        is_seed = "Sementes" in obj.name
        is_leaf = "Calice" in obj.name or obj.name.startswith("Folha_")
        is_rasp = obj.name.startswith("Framboesa_")

        for poly in me.polygons:
            for li in poly.loop_indices:
                co = me.vertices[me.loops[li].vertex_index].co
                if is_seed:
                    col = (0.78, 0.54, 0.14, 1.0)
                elif is_leaf:
                    col = (0.04, 0.22, 0.03, 1.0)
                elif is_rasp:
                    col = (0.48, 0.015, 0.06, 1.0)
                elif is_half and co.x > -0.004:
                    d = min(1.0, math.hypot(co.y, co.z * 0.85) / 0.13)
                    col = (0.84 - 0.52 * d, 0.34 - 0.32 * d, 0.34 - 0.32 * d, 1.0)
                else:
                    t = max(0.0, min(1.0, (co.z + 0.155) / 0.30))
                    col = (0.34 + 0.24 * t, 0.012 + 0.025 * (t ** 2), 0.014, 1.0)
                ca.data[li].color = col

        for mat in obj.data.materials:
            if not mat or not mat.use_nodes:
                continue
            nt = mat.node_tree
            nt.nodes.clear()
            out = nt.nodes.new("ShaderNodeOutputMaterial")
            bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
            attr = nt.nodes.new("ShaderNodeAttribute")
            attr.attribute_name = "Col"
            bsdf.inputs["Roughness"].default_value = 0.40 if is_leaf else 0.20
            nt.links.new(attr.outputs["Color"], bsdf.inputs["Base Color"])
            nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
