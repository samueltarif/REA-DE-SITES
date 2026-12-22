"""Modelagem do frasco de vidro em ampulheta com cavidade real, base espessa e rosca helicoidal."""
import math
import bpy
import bmesh
from mathutils import Vector

from config_render import get_or_create_collection, link_to_collection


def _outer_profile():
    """Perfil externo fechado (r, z) do frasco S. Tarif (1 unidade = 10 cm)."""
    return [
        (0.000, 0.018),  # centro concavo do fundo (punt)
        (0.110, 0.016),
        (0.220, 0.004),  # anel de apoio no chao
        (0.305, 0.002),
        (0.355, 0.012),
        (0.392, 0.042),
        (0.415, 0.095),  # bojo inferior largo
        (0.416, 0.165),
        (0.394, 0.245),
        (0.350, 0.340),
        (0.308, 0.440),
        (0.292, 0.535),  # cintura ampulheta estreita
        (0.305, 0.630),
        (0.342, 0.725),
        (0.376, 0.825),
        (0.390, 0.915),  # bojo superior
        (0.382, 0.985),
        (0.348, 1.032),  # ombro arredondado
        (0.308, 1.056),  # base do gargalo
        (0.302, 1.080),
        (0.302, 1.210),  # parede externa do gargalo (recebe rosca)
        (0.292, 1.224),  # chanfro da boca
        (0.268, 1.224),  # topo da boca
    ]


def _inner_profile():
    """Perfil interno descendo do topo da boca ate a cavidade com base espessa."""
    return [
        (0.256, 1.212),
        (0.256, 1.060),
        (0.298, 1.015),
        (0.338, 0.955),
        (0.352, 0.885),
        (0.338, 0.805),
        (0.304, 0.715),
        (0.268, 0.625),
        (0.254, 0.535),  # cintura interna (parede ~3.8 mm)
        (0.270, 0.440),
        (0.312, 0.340),
        (0.354, 0.245),
        (0.374, 0.175),
        (0.362, 0.125),  # canto interno sobre base espessa
        (0.290, 0.104),  # fundo interno espesso (~9-10 mm vidro solido)
        (0.160, 0.098),
        (0.000, 0.096),
    ]


def _build_lathe_mesh(name, profile_pts, segs=72):
    """Constrói malha de revolucao limpa a partir de perfil completo fechado."""
    bm = bmesh.new()
    rings = []
    for idx, (r, z) in enumerate(profile_pts):
        if r <= 1e-5:
            v = bm.verts.new((0.0, 0.0, z))
            rings.append([v])
        else:
            ring = []
            for s in range(segs):
                ang = (2.0 * math.pi * s) / segs
                ring.append(bm.verts.new((r * math.cos(ang), r * math.sin(ang), z)))
            rings.append(ring)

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


def _build_helical_thread(name, radius=0.301, z0=1.088, pitch=0.044, turns=2.25):
    """Gera filete helicoidal 3D verdadeiro acoplado ao gargalo do frasco."""
    bm = bmesh.new()
    steps = int(turns * 56)
    prof = [
        (0.000, -0.015),
        (0.012, -0.012),
        (0.022, -0.004),
        (0.023, 0.004),
        (0.012, 0.012),
        (0.000, 0.015),
    ]
    rings = []
    for i in range(steps + 1):
        t = i / steps
        ang = t * turns * 2.0 * math.pi
        z_center = z0 + t * turns * pitch
        taper = min(1.0, min(t * 9.0, (1.0 - t) * 9.0))
        ca, sa = math.cos(ang), math.sin(ang)
        ring = []
        for dr, dz in prof:
            rr = radius + dr * taper
            zz = z_center + dz * (0.35 + 0.65 * taper)
            ring.append(bm.verts.new((rr * ca, rr * sa, zz)))
        rings.append(ring)

    n = len(prof)
    for i in range(steps):
        for j in range(n):
            jn = (j + 1) % n
            bm.faces.new((rings[i][j], rings[i + 1][j], rings[i + 1][jn], rings[i][jn]))
    bm.faces.new(rings[0][::-1])
    bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    return mesh


def create_glass_material(name="Vidro_Frasco_Crystal"):
    """Cria material de vidro cristalino com alta visibilidade interna e reflexos controlados."""
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (0.992, 0.992, 0.998, 1.0)
    bsdf.inputs["Metallic"].default_value = 0.0
    bsdf.inputs["Roughness"].default_value = 0.008
    bsdf.inputs["IOR"].default_value = 1.47
    bsdf.inputs["Transmission Weight"].default_value = 1.0
    bsdf.inputs["Coat Weight"].default_value = 0.0
    bsdf.inputs["Specular IOR Level"].default_value = 0.24

    # Micro-variacao quase imperceptivel de vidro moldado
    texcoord = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 28.0
    noise.inputs["Detail"].default_value = 3.0
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (0.008, 0.008, 0.008, 1.0)
    ramp.color_ramp.elements[1].color = (0.022, 0.022, 0.022, 1.0)
    nt.links.new(texcoord.outputs["Object"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Roughness"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def build_frasco(col_name="Produto_Frasco"):
    """Cria o frasco ampulheta e a rosca helicoidal verdadeira na colecao alvo."""
    col = get_or_create_collection(col_name)
    full_prof = _outer_profile() + _inner_profile()
    mesh = _build_lathe_mesh("Frasco_Ampulheta_Mesh", full_prof, segs=72)
    obj = bpy.data.objects.new("Frasco_Vidro", mesh)
    link_to_collection(obj, col)

    for p in obj.data.polygons:
        p.use_smooth = True

    sub = obj.modifiers.new("Subsurf", "SUBSURF")
    sub.levels = 1
    sub.render_levels = 2
    wn = obj.modifiers.new("WeightedNormal", "WEIGHTED_NORMAL")
    wn.keep_sharp = True

    t_mesh = _build_helical_thread("Frasco_Rosca_Mesh")
    t_obj = bpy.data.objects.new("Frasco_Rosca", t_mesh)
    link_to_collection(t_obj, col)
    t_obj.parent = obj
    for p in t_obj.data.polygons:
        p.use_smooth = True

    mat = create_glass_material()
    obj.data.materials.append(mat)
    t_obj.data.materials.append(mat)
    return obj, t_obj
