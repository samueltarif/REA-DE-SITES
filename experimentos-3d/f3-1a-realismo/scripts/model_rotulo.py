"""Modelagem da faixa metalica lavanda (rotulo S. Tarif) com UV cilindrico e hot-stamping."""
import math
import os
import bpy
import bmesh

from config_render import LIB_TEX_DIR, TEX_DIR, get_or_create_collection, link_to_collection


def _label_radius(z):
    """Raio da faixa acompanhando a curvatura externa da cintura com folga de 2.5 dec-mm."""
    pts = [
        (0.340, 0.3528),
        (0.380, 0.3335),
        (0.440, 0.3106),
        (0.500, 0.2966),
        (0.535, 0.2946),
        (0.580, 0.2988),
        (0.630, 0.3076),
        (0.680, 0.3248),
        (0.730, 0.3446),
    ]
    if z <= pts[0][0]:
        return pts[0][1]
    if z >= pts[-1][0]:
        return pts[-1][1]
    for i in range(len(pts) - 1):
        z0, r0 = pts[i]
        z1, r1 = pts[i + 1]
        if z0 <= z <= z1:
            t = (z - z0) / (z1 - z0)
            return r0 + t * (r1 - r0)
    return 0.30


def _build_label_mesh(name="Rotulo_Lavanda_Mesh", z_min=0.372, z_max=0.718, segs=96, rings_n=28):
    """Cria malha cilindrica ajustada a cintura com UV exato centrado em -Y (frente)."""
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    grid = []
    # angulo vai de -1.5*pi ate +0.5*pi => u=0.5 exatamente em ang = -pi/2 (-Y)
    ang_start = -1.5 * math.pi
    for rz in range(rings_n + 1):
        v_coord = rz / rings_n
        z = z_min + v_coord * (z_max - z_min)
        r = _label_radius(z)
        row = []
        for s in range(segs + 1):
            u_coord = s / segs
            ang = ang_start + u_coord * 2.0 * math.pi
            v = bm.verts.new((r * math.cos(ang), r * math.sin(ang), z))
            row.append((v, u_coord, v_coord))
        grid.append(row)

    for rz in range(rings_n):
        for s in range(segs):
            v00, u0, v0 = grid[rz][s]
            v10, u1, _ = grid[rz][s + 1]
            v11, _, v1 = grid[rz + 1][s + 1]
            v01, _, _ = grid[rz + 1][s]
            f = bm.faces.new((v00, v10, v11, v01))
            f.smooth = True
            uvs = [(u0, v0), (u1, v0), (u1, v1), (u0, v1)]
            for loop, uv in zip(f.loops, uvs):
                loop[uv_layer].uv = uv

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    return mesh


def create_label_material(name="Rotulo_Lavanda_Metalico", variant="A"):
    """Shader metalico lavanda escovado com impressao violeta e verniz localizado."""
    mat = bpy.data.materials.new(f"{name}_{variant}")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Anisotropic"].default_value = 0.65
    bsdf.inputs["Anisotropic Rotation"].default_value = 0.25

    tc = nt.nodes.new("ShaderNodeTexCoord")

    # Mask PNG gerada (A ou B) com versos e impressao frontal ampliada
    mask_path = os.path.join(TEX_DIR, f"rotulo_{variant}_foil_mask.png")
    alb_path = os.path.join(TEX_DIR, f"rotulo_{variant}_albedo.png")

    img_alb = bpy.data.images.load(alb_path, check_existing=True)
    img_alb.colorspace_settings.name = "sRGB"
    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.image = img_alb
    tex_alb.extension = "REPEAT"
    nt.links.new(tc.outputs["UV"], tex_alb.inputs["Vector"])
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    img_mask = bpy.data.images.load(mask_path, check_existing=True)
    img_mask.colorspace_settings.name = "Non-Color"
    tex_mask = nt.nodes.new("ShaderNodeTexImage")
    tex_mask.image = img_mask
    tex_mask.extension = "REPEAT"
    nt.links.new(tc.outputs["UV"], tex_mask.inputs["Vector"])

    # Fundo: metal lavanda (Metallic=0.88); Letras: tinta violeta acetinada (Metallic=0.04)
    mix_met = nt.nodes.new("ShaderNodeMix")
    mix_met.data_type = "FLOAT"
    mix_met.inputs["A"].default_value = 0.88
    mix_met.inputs["B"].default_value = 0.04
    nt.links.new(tex_mask.outputs["Color"], mix_met.inputs["Factor"])
    nt.links.new(mix_met.outputs["Result"], bsdf.inputs["Metallic"])

    # Coat suave sobre impressao evita estourar leitura sob softbox
    mix_coat = nt.nodes.new("ShaderNodeMix")
    mix_coat.data_type = "FLOAT"
    mix_coat.inputs["A"].default_value = 0.0
    mix_coat.inputs["B"].default_value = 0.32
    nt.links.new(tex_mask.outputs["Color"], mix_coat.inputs["Factor"])
    nt.links.new(mix_coat.outputs["Result"], bsdf.inputs["Coat Weight"])
    bsdf.inputs["Coat Roughness"].default_value = 0.12

    # Roughness + Normal escovada do Metal032 no sentido horizontal da faixa
    mp_br = nt.nodes.new("ShaderNodeMapping")
    mp_br.inputs["Scale"].default_value = (1.6, 5.5, 1.0)
    nt.links.new(tc.outputs["UV"], mp_br.inputs["Vector"])

    r_path = os.path.join(LIB_TEX_DIR, "metal032", "Metal032_2K-JPG_Roughness.jpg")
    n_path = os.path.join(LIB_TEX_DIR, "metal032", "Metal032_2K-JPG_NormalGL.jpg")
    if os.path.exists(r_path):
        img_r = bpy.data.images.load(r_path, check_existing=True)
        img_r.colorspace_settings.name = "Non-Color"
        tex_r = nt.nodes.new("ShaderNodeTexImage")
        tex_r.image = img_r
        map_r = nt.nodes.new("ShaderNodeMapRange")
        map_r.inputs["To Min"].default_value = 0.18
        map_r.inputs["To Max"].default_value = 0.34
        nt.links.new(mp_br.outputs["Vector"], tex_r.inputs["Vector"])
        nt.links.new(tex_r.outputs["Color"], map_r.inputs["Value"])

        mix_r = nt.nodes.new("ShaderNodeMix")
        mix_r.data_type = "FLOAT"
        mix_r.inputs["B"].default_value = 0.28
        nt.links.new(tex_mask.outputs["Color"], mix_r.inputs["Factor"])
        nt.links.new(map_r.outputs["Result"], mix_r.inputs["A"])
        nt.links.new(mix_r.outputs["Result"], bsdf.inputs["Roughness"])
    else:
        bsdf.inputs["Roughness"].default_value = 0.24

    bump_txt = nt.nodes.new("ShaderNodeBump")
    bump_txt.inputs["Strength"].default_value = 0.08
    bump_txt.inputs["Distance"].default_value = 0.002
    nt.links.new(tex_mask.outputs["Color"], bump_txt.inputs["Height"])

    if os.path.exists(n_path):
        img_n = bpy.data.images.load(n_path, check_existing=True)
        img_n.colorspace_settings.name = "Non-Color"
        tex_n = nt.nodes.new("ShaderNodeTexImage")
        tex_n.image = img_n
        nrm = nt.nodes.new("ShaderNodeNormalMap")
        nrm.inputs["Strength"].default_value = 0.14
        nt.links.new(mp_br.outputs["Vector"], tex_n.inputs["Vector"])
        nt.links.new(tex_n.outputs["Color"], nrm.inputs["Color"])
        nt.links.new(nrm.outputs["Normal"], bump_txt.inputs["Normal"])

    nt.links.new(bump_txt.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def build_rotulo(parent_jar, col_name="Produto_Frasco", variant="A"):
    """Cria a faixa metalica lavanda acoplada ao frasco na identidade A ou B."""
    col = get_or_create_collection(col_name)
    mesh = _build_label_mesh()
    obj = bpy.data.objects.new("Rotulo_S_Tarif", mesh)
    link_to_collection(obj, col)
    obj.parent = parent_jar

    sol = obj.modifiers.new("Solidify", "SOLIDIFY")
    sol.thickness = 0.0045
    sol.offset = 1.0
    sol.use_rim = True

    obj.data.materials.append(create_label_material(variant=variant))
    return obj
