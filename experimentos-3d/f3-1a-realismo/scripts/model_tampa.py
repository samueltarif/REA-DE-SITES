"""Modelagem da tampa metalica arredondada com rosca interna e materiais Cromo/Prata Acetinada."""
import math
import os
import bpy
import bmesh

from config_render import LIB_TEX_DIR, get_or_create_collection, link_to_collection


def _cap_profile():
    """Perfil fechado da tampa arredondada com borda chanfrada e cavidade interna."""
    return [
        (0.358, 1.044), (0.376, 1.050), (0.381, 1.064), (0.370, 1.076),
        (0.374, 1.095), (0.385, 1.165), (0.386, 1.225), (0.368, 1.285),
        (0.326, 1.335), (0.256, 1.370), (0.155, 1.388), (0.000, 1.394),
        (0.000, 1.318), (0.165, 1.314), (0.275, 1.286), (0.326, 1.240),
        (0.330, 1.064), (0.340, 1.044),
    ]


def _build_cap_lathe(name, segs=72):
    """Constrói malha de revolucao da tampa."""
    pts = _cap_profile()
    bm = bmesh.new()
    rings = []
    for r, z in pts:
        if r <= 1e-5:
            rings.append([bm.verts.new((0.0, 0.0, z))])
        else:
            ring = [bm.verts.new((r * math.cos(2 * math.pi * s / segs), r * math.sin(2 * math.pi * s / segs), z)) for s in range(segs)]
            rings.append(ring)
    rings.append(rings[0])
    for i in range(len(rings) - 1):
        a, b = rings[i], rings[i + 1]
        if len(a) == 1 and len(b) > 1:
            for s in range(segs):
                bm.faces.new((a[0], b[(s + 1) % segs], b[s]))
        elif len(a) > 1 and len(b) == 1:
            for s in range(segs):
                bm.faces.new((a[s], a[(s + 1) % segs], b[0]))
        elif len(a) > 1 and len(b) > 1:
            for s in range(segs):
                sn = (s + 1) % segs
                bm.faces.new((a[s], a[sn], b[sn], b[s]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    return mesh


def _build_inner_thread(name, radius=0.330, z0=1.095, pitch=0.044, turns=2.1):
    """Rosca helicoidal interna da tampa compativel com o gargalo."""
    bm = bmesh.new()
    steps = int(turns * 48)
    prof = [(0.000, -0.014), (-0.019, -0.004), (-0.019, 0.004), (0.000, 0.014)]
    rings = []
    for i in range(steps + 1):
        t = i / steps
        ang = t * turns * 2.0 * math.pi
        zc = z0 + t * turns * pitch
        taper = min(1.0, min(t * 8.0, (1.0 - t) * 8.0))
        ca, sa = math.cos(ang), math.sin(ang)
        rings.append([bm.verts.new(((radius + dr * taper) * ca, (radius + dr * taper) * sa, zc + dz * (0.4 + 0.6 * taper))) for dr, dz in prof])
    for i in range(steps):
        for j in range(len(prof)):
            jn = (j + 1) % len(prof)
            bm.faces.new((rings[i][j], rings[i + 1][j], rings[i + 1][jn], rings[i][jn]))
    bm.faces.new(rings[0][::-1])
    bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    return mesh


def create_chrome_material(name="Tampa_Cromo_Espelhado"):
    """Material A: Cromo espelhado com micro-polimento e alta nitidez."""
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (0.945, 0.948, 0.968, 1.0)
    bsdf.inputs["Metallic"].default_value = 1.0
    bsdf.inputs["Coat Weight"].default_value = 0.08
    bsdf.inputs["Coat Roughness"].default_value = 0.01

    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (12.0, 12.0, 140.0)
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 4.0
    noise.inputs["Detail"].default_value = 6.0
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (0.022, 0.022, 0.022, 1.0)
    ramp.color_ramp.elements[1].color = (0.046, 0.046, 0.046, 1.0)
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.012
    bump.inputs["Distance"].default_value = 0.002

    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    nt.links.new(mp.outputs["Vector"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Roughness"])
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def create_satin_silver_material(name="Tampa_Prata_Acetinada"):
    """Material B: Prata acetinada escovada usando mapa CC0 Metal032."""
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (0.875, 0.870, 0.915, 1.0)
    bsdf.inputs["Metallic"].default_value = 1.0
    bsdf.inputs["Anisotropic"].default_value = 0.45

    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (3.5, 3.5, 3.5)
    nt.links.new(tc.outputs["Generated"], mp.inputs["Vector"])

    r_path = os.path.join(LIB_TEX_DIR, "metal032", "Metal032_2K-JPG_Roughness.jpg")
    n_path = os.path.join(LIB_TEX_DIR, "metal032", "Metal032_2K-JPG_NormalGL.jpg")
    if os.path.exists(r_path):
        img_r = bpy.data.images.load(r_path, check_existing=True)
        img_r.colorspace_settings.name = "Non-Color"
        tex_r = nt.nodes.new("ShaderNodeTexImage")
        tex_r.image = img_r
        tex_r.projection = "BOX"
        tex_r.projection_blend = 0.25
        map_r = nt.nodes.new("ShaderNodeMapRange")
        map_r.inputs["To Min"].default_value = 0.14
        map_r.inputs["To Max"].default_value = 0.28
        nt.links.new(mp.outputs["Vector"], tex_r.inputs["Vector"])
        nt.links.new(tex_r.outputs["Color"], map_r.inputs["Value"])
        nt.links.new(map_r.outputs["Result"], bsdf.inputs["Roughness"])
    else:
        bsdf.inputs["Roughness"].default_value = 0.20

    if os.path.exists(n_path):
        img_n = bpy.data.images.load(n_path, check_existing=True)
        img_n.colorspace_settings.name = "Non-Color"
        tex_n = nt.nodes.new("ShaderNodeTexImage")
        tex_n.image = img_n
        tex_n.projection = "BOX"
        tex_n.projection_blend = 0.25
        nrm = nt.nodes.new("ShaderNodeNormalMap")
        nrm.inputs["Strength"].default_value = 0.18
        nt.links.new(mp.outputs["Vector"], tex_n.inputs["Vector"])
        nt.links.new(tex_n.outputs["Color"], nrm.inputs["Color"])
        nt.links.new(nrm.outputs["Normal"], bsdf.inputs["Normal"])

    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def build_tampa(col_name="Produto_Frasco", satin=False):
    """Cria tampa arredondada e rosca interna com material espelhado ou acetinado."""
    col = get_or_create_collection(col_name)
    mesh = _build_cap_lathe("Tampa_Metal_Mesh", segs=72)
    cap = bpy.data.objects.new("Tampa_Frasco", mesh)
    link_to_collection(cap, col)
    for p in cap.data.polygons:
        p.use_smooth = True
    sub = cap.modifiers.new("Subsurf", "SUBSURF")
    sub.levels, sub.render_levels = 1, 2
    wn = cap.modifiers.new("WeightedNormal", "WEIGHTED_NORMAL")
    wn.keep_sharp = True

    t_mesh = _build_inner_thread("Tampa_Rosca_Interna_Mesh")
    t_obj = bpy.data.objects.new("Tampa_Rosca_Interna", t_mesh)
    link_to_collection(t_obj, col)
    t_obj.parent = cap
    for p in t_obj.data.polygons:
        p.use_smooth = True

    mat = create_satin_silver_material() if satin else create_chrome_material()
    cap.data.materials.append(mat)
    t_obj.data.materials.append(mat)
    return cap, t_obj
