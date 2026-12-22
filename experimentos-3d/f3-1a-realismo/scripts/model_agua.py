"""Superficie de agua continua, arco de respingo 3D, gotas suspensas e condensacao no vidro."""
import math
import random
import bpy
import bmesh
from mathutils import Vector

from config_render import get_or_create_collection, link_to_collection


def create_water_material(name="Agua_Cristalina_3D"):
    """Material fisico de agua pura cristalina (IOR 1.333, transmissao total)."""
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (0.985, 0.992, 1.0, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.008
    bsdf.inputs["IOR"].default_value = 1.333
    bsdf.inputs["Transmission Weight"].default_value = 1.0
    bsdf.inputs["Coat Weight"].default_value = 0.14
    bsdf.inputs["Coat Roughness"].default_value = 0.005
    bsdf.inputs["Specular IOR Level"].default_value = 0.50
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def _build_ripple_floor(col, mat):
    """Piso liquido suave que se dissolve sem emenda no ciclorama do estudio."""
    bm = bmesh.new()
    dense_r = [0.22] + [0.34 + i * 0.052 for i in range(42)] + [2.9, 3.6, 4.6, 6.2]
    segs = 96
    rings = []
    for r in dense_r:
        row = []
        fade = math.exp(-max(0.0, r - 0.36) * 1.45)
        edge_dip = max(0.0, (r - 2.3) / 3.9)
        for s in range(segs):
            a = (2.0 * math.pi * s) / segs
            wob = 1.0 + 0.18 * math.sin(3.0 * a + 0.4) + 0.12 * math.cos(5.0 * a - 1.1)
            z = 0.003 * (1.0 - edge_dip) - 0.004 * edge_dip + fade * (
                0.0038 * math.sin(19.0 * (r - 0.36) * wob + 1.4 * math.sin(2.0 * a))
                + 0.0018 * math.cos(31.0 * r - 3.0 * a)
            )
            row.append(bm.verts.new((r * math.cos(a), r * math.sin(a), z)))
        rings.append(row)

    for i in range(len(rings) - 1):
        for s in range(segs):
            sn = (s + 1) % segs
            bm.faces.new((rings[i][s], rings[i][sn], rings[i + 1][sn], rings[i + 1][s]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Agua_Ondas_Piso_Mesh")
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons:
        p.use_smooth = True
    obj = bpy.data.objects.new("Agua_Superficie_Ondas", mesh)
    link_to_collection(obj, col)
    obj.data.materials.append(mat)
    return obj


def _build_splash_ribbon(col, mat, name="Arco_Respingo_Principal", mirror_left=False):
    """Constrói arco fluido 3D espesso com tensao superficial envolvendo o frasco."""
    bm = bmesh.new()
    steps, prof_n = 54, 14
    rings = []
    pts_curve = []
    for i in range(steps + 1):
        t = i / steps
        if not mirror_left:
            ang = -0.35 + t * 2.55
            rad = 0.48 + 0.34 * math.sin(math.pi * (t ** 0.78)) - 0.06 * (t ** 2)
            z = -0.014 + 1.59 * math.sin(math.pi * 0.56 * (t ** 0.85))
            pos = Vector((rad * math.cos(ang), 0.14 * math.sin(ang * 1.4), z))
            w = 0.088 * math.sin(math.pi * (0.06 + 0.88 * t)) * (1.0 + 0.25 * math.sin(t * 14.0))
            th = 0.020 * (0.35 + 0.65 * math.sin(math.pi * t))
        else:
            ang = math.pi - 0.18 + t * 1.35
            rad = 0.44 + 0.19 * math.sin(math.pi * t)
            z = -0.012 + 0.85 * (t ** 0.82)
            pos = Vector((rad * math.cos(ang), 0.10 * math.sin(ang), z))
            w = 0.056 * math.sin(math.pi * (0.08 + 0.86 * t)) * (1.0 - 0.45 * t)
            th = 0.015 * (0.3 + 0.7 * (1.0 - t))
        pts_curve.append((pos, max(0.008, w), max(0.005, th)))

    for i, (pos, w, th) in enumerate(pts_curve):
        t_prev = pts_curve[max(0, i - 1)][0]
        t_next = pts_curve[min(steps, i + 1)][0]
        tan = (t_next - t_prev).normalized()
        normal = Vector((pos.x, pos.y, 0.2)).normalized()
        binorm = tan.cross(normal).normalized()
        normal = binorm.cross(tan).normalized()
        ring = []
        for j in range(prof_n):
            a = (2.0 * math.pi * j) / prof_n
            ca, sa = math.cos(a), math.sin(a)
            crest = 1.0 + 0.38 * math.sin(i * 0.65 + j * 1.7) * (ca ** 2)
            edge_swell = (1.0 + 0.65 * (ca ** 4)) * crest
            off = normal * (th * sa * edge_swell) + binorm * (w * ca * (1.0 + 0.22 * math.sin(i * 0.8 + a * 3.0)))
            ring.append(bm.verts.new(pos + off))
        rings.append(ring)

    for i in range(steps):
        for j in range(prof_n):
            jn = (j + 1) % prof_n
            bm.faces.new((rings[i][j], rings[i + 1][j], rings[i + 1][jn], rings[i][jn]))
    bm.faces.new(rings[0][::-1])
    bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name + "_Mesh")
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons:
        p.use_smooth = True
    obj = bpy.data.objects.new(name, mesh)
    link_to_collection(obj, col)
    sub = obj.modifiers.new("Subsurf", "SUBSURF")
    sub.levels, sub.render_levels = 1, 2
    obj.data.materials.append(mat)
    return obj


def _finalize_bm_obj(bm, name, col, mat):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name + "_Mesh")
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons:
        p.use_smooth = True
    obj = bpy.data.objects.new(name, mesh)
    link_to_collection(obj, col)
    obj.data.materials.append(mat)
    return obj


def _build_droplets_and_condensation(col, mat, seed=77):
    """Cria gotas suspensas e microgotas de condensacao como objetos independentes."""
    bm_susp, rng = bmesh.new(), random.Random(seed)
    for k in range(44):
        t, side = rng.uniform(0.10, 1.06), (1.0 if k < 31 else -1.0)
        if side > 0:
            ang = -0.35 + t * 2.55 + rng.uniform(-0.18, 0.18)
            r = 0.50 + 0.38 * math.sin(math.pi * min(1.0, t)) + rng.uniform(0.02, 0.22)
            z = 0.08 + 1.54 * min(1.05, t) + rng.uniform(-0.14, 0.16)
        else:
            ang = math.pi - 0.18 + t * 1.15
            r = 0.48 + 0.22 * math.sin(math.pi * min(1.0, t)) + rng.uniform(0.02, 0.14)
            z = 0.05 + 0.88 * t + rng.uniform(-0.08, 0.10)
        pos = Vector((r * math.cos(ang), 0.14 * math.sin(ang) + rng.uniform(-0.10, 0.10), z))
        ret = bmesh.ops.create_icosphere(bm_susp, subdivisions=2, radius=rng.uniform(0.011, 0.030))
        for v in ret["verts"]:
            v.co.z *= rng.uniform(1.08, 1.32)
            v.co += pos
    susp = _finalize_bm_obj(bm_susp, "Agua_Gotas_Suspensas", col, mat)

    bm_cond = bmesh.new()
    jar_prof = [(0.16, 0.415), (0.24, 0.394), (0.32, 0.358), (0.76, 0.356), (0.86, 0.382), (0.96, 0.386)]
    for _ in range(70):
        z, rad = rng.choice(jar_prof)
        z += rng.uniform(-0.035, 0.035)
        ang = rng.uniform(-2.6, -0.5)
        pos = Vector((rad * math.cos(ang), rad * math.sin(ang), z))
        ret = bmesh.ops.create_icosphere(bm_cond, subdivisions=1, radius=rng.uniform(0.0055, 0.013))
        nrm = Vector((math.cos(ang), math.sin(ang), 0.0))
        for v in ret["verts"]:
            if v.co.dot(nrm) < 0:
                v.co -= nrm * (v.co.dot(nrm) * 0.72)
            v.co += pos
    cond = _finalize_bm_obj(bm_cond, "Agua_Gotas_Condensacao", col, mat)
    return susp, cond


def build_agua_estudio(col_name="Agua_Liquidos"):
    """Monta conjunto completo de agua 3D com componentes separados para animacao."""
    col = get_or_create_collection(col_name)
    mat = create_water_material()
    floor = _build_ripple_floor(col, mat)
    arc1 = _build_splash_ribbon(col, mat, "Arco_Respingo_Direito", mirror_left=False)
    arc2 = _build_splash_ribbon(col, mat, "Arco_Respingo_Esquerdo", mirror_left=True)
    susp, cond = _build_droplets_and_condensation(col, mat)
    return floor, arc1, arc2, susp, cond
