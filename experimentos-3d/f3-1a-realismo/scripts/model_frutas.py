"""Modelagem organica detalhada de morango (aquenios/sementes), framboesa, corte e folha."""
import math
import random
import bpy
import bmesh
from mathutils import Matrix, Vector

from config_render import get_or_create_collection, link_to_collection
from mats_frutas import create_berry_materials


def _strawberry_surface_pt(u, ang):
    """Coordenada 3D cordiforme natural fechada nos dois polos (u=0 ponta, u=1 topo)."""
    z = -0.155 + 0.300 * u
    # Fecha exatamente para zero em u=0 e u=1 (sem buraco negro sob o calice)
    r_env = 0.152 * (max(0.0, u) ** 0.62) * (max(0.0, 1.0 - (u ** 3.2)) ** 0.46)
    lobe = 1.0 + 0.045 * math.cos(5.0 * ang) + 0.022 * math.sin(2.0 * ang + 0.5)
    asym = 0.010 * (1.0 - u) * math.sin(ang)
    r = max(0.0, r_env * lobe)
    return Vector((r * math.cos(ang) + asym, r * math.sin(ang), z))


def _build_seeds_and_calyx(berry, seeds_pts, half, mats, col):
    """Cria sementes douradas aninhadas nos aquenios e calice foliar largo com talo."""
    bm_s = bmesh.new()
    for sp in seeds_pts:
        if half and sp.x > -0.004:
            continue
        ret = bmesh.ops.create_icosphere(bm_s, subdivisions=1, radius=0.0038)
        nrm = Vector((sp.x, sp.y, 0.25 * (sp.z - 0.04))).normalized()
        for v in ret["verts"]:
            v.co.z *= 1.35
            v.co.x *= 0.85
            v.co = sp - nrm * 0.0068 + v.co
    bmesh.ops.recalc_face_normals(bm_s, faces=bm_s.faces)
    s_mesh = bpy.data.meshes.new(berry.name + "_Sementes_Mesh")
    bm_s.to_mesh(s_mesh)
    bm_s.free()
    for p in s_mesh.polygons:
        p.use_smooth = True
    seeds_obj = bpy.data.objects.new(berry.name + "_Sementes", s_mesh)
    link_to_collection(seeds_obj, col)
    seeds_obj.parent = berry
    seeds_obj.data.materials.append(mats["seed"])

    bm_c = bmesh.new()
    # Disco de base do calice + 9 petalas foliares largas em radiano proporcional
    for k in range(9):
        if half and math.cos(2.0 * math.pi * k / 9.0) > 0.25:
            continue
        a = (2.0 * math.pi * k) / 9.0 + 0.12 * (k % 2)
        prev = None
        for s_idx in range(7):
            t = s_idx / 6.0
            hw = 0.26 * math.sin(math.pi * (0.12 + 0.88 * t)) * (1.0 - 0.45 * t)
            rr = 0.008 + 0.112 * t
            zz = 0.146 + 0.018 * math.sin(t * 2.1) - 0.042 * (t ** 1.7)
            v1 = bm_c.verts.new((rr * math.cos(a - hw), rr * math.sin(a - hw), zz))
            v2 = bm_c.verts.new((rr * math.cos(a), rr * math.sin(a), zz - 0.003))
            v3 = bm_c.verts.new((rr * math.cos(a + hw), rr * math.sin(a + hw), zz))
            if prev:
                bm_c.faces.new((prev[0], prev[1], v2, v1))
                bm_c.faces.new((prev[1], prev[2], v3, v2))
            prev = (v1, v2, v3)
    # Talo curto central verde
    bmesh.ops.create_cone(bm_c, cap_ends=True, segments=10, radius1=0.014, radius2=0.010, depth=0.055, matrix=Matrix.Translation((0.0, 0.0, 0.168)))
    bmesh.ops.recalc_face_normals(bm_c, faces=bm_c.faces)
    c_mesh = bpy.data.meshes.new(berry.name + "_Calice_Mesh")
    bm_c.to_mesh(c_mesh)
    bm_c.free()
    for p in c_mesh.polygons:
        p.use_smooth = True
    calyx = bpy.data.objects.new(berry.name + "_Calice", c_mesh)
    link_to_collection(calyx, col)
    calyx.parent = berry
    calyx.modifiers.new("Solidify", "SOLIDIFY").thickness = 0.004
    calyx.data.materials.append(mats["leaf"])


def build_strawberry(name="Morango_Heroi", location=(0, 0, 0), half=False, col_name="Frutas_Organicas"):
    """Constrói morango realista com cavidades de aquenios, sementes 3D e calice foliar."""
    col = get_or_create_collection(col_name)
    mats = create_berry_materials()
    bm = bmesh.new()
    seeds_pts, n_seeds, ga = [], 135, math.pi * (3.0 - math.sqrt(5.0))
    for i in range(6, n_seeds - 4):
        p = _strawberry_surface_pt((i + 0.5) / n_seeds, i * ga)
        if not half or p.x <= 0.002:
            seeds_pts.append(p)

    u_steps, a_steps = 46, 56
    rings = []
    for iu in range(u_steps + 1):
        u, ring = iu / u_steps, []
        for ia in range(a_steps):
            p = _strawberry_surface_pt(u, (2.0 * math.pi * ia) / a_steps)
            if half and p.x > 0.0:
                p.x = 0.0
            if not (half and p.x >= -0.002):
                nrm = Vector((p.x, p.y, 0.35 * (p.z + 0.04))).normalized()
                for sp in seeds_pts:
                    d2 = (p - sp).length_squared
                    if d2 < 0.00055:
                        p -= nrm * (0.0095 * math.exp(-d2 / 0.00014))
            ring.append(bm.verts.new(p))
        rings.append(ring)

    for iu in range(u_steps):
        for ia in range(a_steps):
            ian = (ia + 1) % a_steps
            bm.faces.new((rings[iu][ia], rings[iu][ian], rings[iu + 1][ian], rings[iu + 1][ia]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name + "_Mesh")
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons:
        p.use_smooth = True
    berry = bpy.data.objects.new(name, mesh)
    link_to_collection(berry, col)
    berry.location = Vector(location)
    berry.data.materials.append(mats["pulp"] if half else mats["skin"])
    _build_seeds_and_calyx(berry, seeds_pts, half, mats, col)
    return berry


def build_raspberry(name="Framboesa_Heroi", location=(0, 0, 0), col_name="Frutas_Organicas"):
    """Constrói framboesa realista formada por drupeletas individuais em espiral."""
    col = get_or_create_collection(col_name)
    mats = create_berry_materials()
    bm, rng = bmesh.new(), random.Random(99)
    n_drup, ga = 46, math.pi * (3.0 - math.sqrt(5.0))
    for i in range(n_drup):
        u, ang = 0.08 + 0.86 * (i / n_drup), i * ga
        z, r = -0.09 + 0.19 * u, 0.068 * math.sin(math.pi * (0.2 + 0.72 * u))
        pos = Vector((r * math.cos(ang), r * math.sin(ang), z))
        ret = bmesh.ops.create_icosphere(bm, subdivisions=2, radius=rng.uniform(0.024, 0.031))
        for v in ret["verts"]:
            v.co += pos
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name + "_Mesh")
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons:
        p.use_smooth = True
    obj = bpy.data.objects.new(name, mesh)
    link_to_collection(obj, col)
    obj.location = Vector(location)
    obj.data.materials.append(mats["rasp"])
    return obj


def build_natural_leaf(name="Folha_Natural", location=(0, 0, 0), col_name="Frutas_Organicas"):
    """Constrói folha botanica ovalada com nervura central e serrilhado natural."""
    col = get_or_create_collection(col_name)
    mats = create_berry_materials()
    bm, nu, nv, grid = bmesh.new(), 22, 10, []
    for iu in range(nu + 1):
        u = iu / nu
        serr = 1.0 + 0.06 * math.sin(u * 38.0) * math.sin(math.pi * u)
        hw = 0.088 * (math.sin(math.pi * (u ** 0.78)) ** 0.85) * serr
        row = []
        for iv in range(-nv, nv + 1):
            vn = iv / nv
            vein = -0.008 * math.exp(-abs(vn) * 7.0) + 0.0025 * math.sin(abs(vn) * 14.0 - u * 16.0)
            curl = 0.024 * ((u - 0.35) ** 2) + 0.012 * (vn ** 2)
            row.append(bm.verts.new(((u - 0.5) * 0.25, vn * hw, max(0.0, curl + vein))))
        grid.append(row)
    for iu in range(nu):
        for iv in range(2 * nv):
            bm.faces.new((grid[iu][iv], grid[iu + 1][iv], grid[iu + 1][iv + 1], grid[iu][iv + 1]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name + "_Mesh")
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons:
        p.use_smooth = True
    leaf = bpy.data.objects.new(name, mesh)
    link_to_collection(leaf, col)
    leaf.location = Vector(location)
    leaf.modifiers.new("Solidify", "SOLIDIFY").thickness = 0.0035
    leaf.data.materials.append(mats["leaf"])
    return leaf
