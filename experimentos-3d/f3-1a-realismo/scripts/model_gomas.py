"""Quatro geometrias organicas de gomas, tres materiais rubi com Volume Absorption e empacotamento."""
import math
import random
import bpy
import bmesh
from mathutils import Euler, Vector

from config_render import get_or_create_collection, link_to_collection


def _create_gummy_base_bmesh(shape_kind="dome"):
    """Cria malha bmesh organica suave e nao-esferica para cada um dos 4 tipos."""
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=3, radius=0.088)
    for v in bm.verts:
        x, y, z = v.co.x, v.co.y, v.co.z
        r_xy, ang = math.hypot(x, y), math.atan2(y, x)
        if shape_kind == "dome":
            lobe = 1.0 + 0.068 * math.cos(5.0 * ang) * min(1.0, r_xy / 0.065)
            taper = 1.06 - 0.18 * max(0.0, (z + 0.02) / 0.11)
            v.co.x, v.co.y = x * lobe * taper, y * lobe * taper
            v.co.z = max(-0.056, z * 1.12 + 0.012) - 0.008 * math.exp(-((z + 0.06) * 28.0) ** 2)
        elif shape_kind == "drop":
            pinch = 1.0 - 0.28 * max(0.0, (z + 0.01) / 0.10)
            wob = 1.0 + 0.08 * math.sin(3.0 * ang + 0.6) + 0.035 * math.cos(4.0 * ang)
            v.co.x, v.co.y = x * pinch * wob * 1.06, y * pinch * wob * 0.94
            v.co.z = max(-0.054, z * 1.14 + 0.008 * math.sin(x * 24.0))
        elif shape_kind == "tarif":
            waist = 1.0 - 0.20 * math.exp(-((y * 15.0) ** 2))
            v.co.x, v.co.y = x * 1.22 * waist, y * 0.88
            v.co.z = max(-0.044, z * 0.74) + 0.009 * math.cos(x * 18.0)
        else:
            bulge = 1.15 - 0.28 * max(0.0, z / 0.09)
            v.co.x = x * bulge * (1.0 + 0.05 * math.sin(ang * 3.0))
            v.co.y = y * bulge * 1.04
            v.co.z = max(-0.048, z * 0.96) + 0.012 * (x / 0.09)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


def _add_internal_bubbles(bm, count=7, seed=42):
    """Insere microbolhas de ar internas (normais invertidas) na goma."""
    rng = random.Random(seed)
    for _ in range(count):
        off = Vector((rng.uniform(-0.032, 0.032), rng.uniform(-0.032, 0.032), rng.uniform(-0.020, 0.034)))
        ret = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=rng.uniform(0.0045, 0.011))
        for v in ret["verts"]:
            v.co += off
        bmesh.ops.reverse_faces(bm, faces=list({f for v in ret["verts"] for f in v.link_faces}))


def create_gummy_meshes():
    """Cria as 4 variacoes geometricas suaves (Subsurf) com microbolhas internas."""
    specs = [("Goma_A_Domo", "dome", 11), ("Goma_B_Organica", "drop", 22), ("Goma_C_Autoral", "tarif", 33), ("Goma_D_Contato", "settled", 44)]
    meshes = []
    for name, kind, seed in specs:
        bm = _create_gummy_base_bmesh(kind)
        bmesh.ops.subdivide_edges(bm, edges=bm.edges, cuts=1, use_grid_fill=True, smooth=0.8)
        _add_internal_bubbles(bm, count=7, seed=seed)
        mesh = bpy.data.meshes.new(name + "_Mesh")
        bm.to_mesh(mesh)
        bm.free()
        for p in mesh.polygons:
            p.use_smooth = True
        meshes.append((name, mesh))
    return meshes


def create_gummy_materials():
    """Cria 3 materiais rubi luminosos gelatinosos (Volume Absorption calibrada)."""
    mats = []
    configs = [
        ("Goma_Mat1_Acucar_Rubi", (0.98, 0.032, 0.058, 1.0), 0.24, 0.80, 0.07, 0.16, 0.55, 0.04, 0.24, (0.98, 0.055, 0.082, 1.0), 4.2),
        ("Goma_Mat2_Gel_Umido", (0.99, 0.038, 0.064, 1.0), 0.16, 0.88, 0.02, 0.06, 0.68, 0.018, 0.04, (0.99, 0.065, 0.090, 1.0), 3.4),
        ("Goma_Mat3_Aveludada", (0.94, 0.024, 0.054, 1.0), 0.30, 0.74, 0.12, 0.24, 0.34, 0.10, 0.22, (0.94, 0.045, 0.074, 1.0), 5.0),
    ]
    for name, col, sss, trans, rmin, rmax, coat, coat_r, bump_str, abs_col, abs_dens in configs:
        mat = bpy.data.materials.new(name)
        mat.use_nodes = True
        nt = mat.node_tree
        nt.nodes.clear()
        out = nt.nodes.new("ShaderNodeOutputMaterial")
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        bsdf.inputs["Base Color"].default_value = col
        bsdf.inputs["IOR"].default_value = 1.44
        bsdf.inputs["Subsurface Weight"].default_value = sss
        bsdf.inputs["Subsurface Radius"].default_value = (1.0, 0.08, 0.05)
        bsdf.inputs["Subsurface Scale"].default_value = 0.016
        bsdf.inputs["Subsurface Anisotropy"].default_value = 0.55
        bsdf.inputs["Transmission Weight"].default_value = trans
        bsdf.inputs["Coat Weight"].default_value = coat
        bsdf.inputs["Coat Roughness"].default_value = coat_r
        if "Aveludada" in name:
            bsdf.inputs["Sheen Weight"].default_value = 0.18
            bsdf.inputs["Sheen Roughness"].default_value = 0.45

        tc = nt.nodes.new("ShaderNodeTexCoord")
        vor = nt.nodes.new("ShaderNodeTexVoronoi")
        vor.inputs["Scale"].default_value = 240.0 if "Acucar" in name else 95.0
        mp = nt.nodes.new("ShaderNodeMapRange")
        mp.inputs["To Min"].default_value, mp.inputs["To Max"].default_value = rmin, rmax
        bump = nt.nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value, bump.inputs["Distance"].default_value = bump_str, 0.003

        vol = nt.nodes.new("ShaderNodeVolumeAbsorption")
        vol.inputs["Color"].default_value = abs_col
        vol.inputs["Density"].default_value = abs_dens

        nt.links.new(tc.outputs["Object"], vor.inputs["Vector"])
        nt.links.new(vor.outputs["Distance"], mp.inputs["Value"])
        nt.links.new(mp.outputs["Result"], bsdf.inputs["Roughness"])
        nt.links.new(vor.outputs["Distance"], bump.inputs["Height"])
        nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
        nt.links.new(bump.outputs["Normal"], bsdf.inputs["Coat Normal"])
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
        nt.links.new(vol.outputs["Volume"], out.inputs["Volume"])
        mats.append(mat)
    return mats


def _inner_jar_r(z):
    """Raio interno seguro da cavidade do frasco em funcao de Z."""
    pts = [(0.10, 0.26), (0.145, 0.345), (0.20, 0.352), (0.31, 0.312), (0.43, 0.258), (0.535, 0.242), (0.65, 0.262), (0.79, 0.320), (0.895, 0.336), (0.975, 0.318), (1.03, 0.270)]
    if z <= pts[0][0]:
        return pts[0][1]
    for i in range(len(pts) - 1):
        z0, r0 = pts[i]
        z1, r1 = pts[i + 1]
        if z0 <= z <= z1:
            return r0 + ((z - z0) / (z1 - z0)) * (r1 - r0)
    return pts[-1][1]


def pack_gummies_in_jar(col_name="Gomas_Internas", seed=2026):
    """Preenche a cavidade do frasco (inclusive topo) sem interpenetracoes visiveis."""
    col = get_or_create_collection(col_name)
    meshes = create_gummy_meshes()
    mats = create_gummy_materials()
    for _, m in meshes:
        m.materials.append(mats[0])

    rng, g_rad, centers = random.Random(seed), 0.084, []
    for layer in range(15):
        zb = 0.145 + layer * 0.062
        if zb > 1.032:
            break
        mr = max(0.05, _inner_jar_r(zb) - g_rad * 0.80)
        for _ in range(55 if mr > 0.18 else 28):
            ang = rng.uniform(0.0, 2.0 * math.pi)
            rad = mr * math.sqrt(rng.uniform(0.01, 0.99))
            cand = Vector((rad * math.cos(ang), rad * math.sin(ang), zb + rng.uniform(-0.010, 0.014)))
            if all((cand - c).length >= g_rad * 1.38 for c in centers):
                centers.append(cand)

    for _ in range(140):
        for i in range(len(centers)):
            for j in range(i + 1, len(centers)):
                delta = centers[i] - centers[j]
                dist, md = delta.length, g_rad * 1.48
                if 1e-5 < dist < md:
                    push = delta.normalized() * ((md - dist) * 0.45)
                    centers[i] += push
                    centers[j] -= push
            centers[i].z = max(0.142, min(1.032, centers[i].z - 0.0004))
            lim_r = max(0.04, _inner_jar_r(centers[i].z) - g_rad * 0.84)
            xy = math.hypot(centers[i].x, centers[i].y)
            if xy > lim_r:
                centers[i].x *= lim_r / xy
                centers[i].y *= lim_r / xy

    objs = []
    for idx, pos in enumerate(centers):
        m_name, mesh = meshes[idx % len(meshes)]
        obj = bpy.data.objects.new(f"Goma_{idx:03d}_{m_name}", mesh)
        link_to_collection(obj, col)
        obj.location = pos
        obj.rotation_euler = Euler((rng.uniform(-0.9, 0.9), rng.uniform(-0.9, 0.9), rng.uniform(0, 6.28)))
        sc = rng.uniform(0.96, 1.09)
        obj.scale = (sc, sc, sc)
        obj.material_slots[0].link = "OBJECT"
        obj.material_slots[0].material = mats[idx % 2 if (idx % 5 != 4) else 2]
        objs.append(obj)
    return objs, meshes, mats
