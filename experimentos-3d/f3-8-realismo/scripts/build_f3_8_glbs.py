"""Pipeline M-F3.8 + F3.9: gomas cubico-almofadadas acucaradas, texturas CC0 e exportacao WebP instanciada."""
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))
import math
import os
import random
import bmesh
import bpy
from mathutils import Euler, Vector

MASTER_IN = RAIZ + "/experimentos-3d/f3-4-organicos/s-tarif-f3-4-organicos.blend"
MASTER_OUT = RAIZ + "/experimentos-3d/f3-8-realismo/s-tarif-f3-8-master.blend"
TEX_DIR = RAIZ + "/experimentos-3d/f3-8-realismo/textures"
GLB_DIR = RAIZ + "/experimentos-3d/f3-8-realismo/glb"
HDR_IN = RAIZ + "/premium-react-engine/public/hdr/studio_small_09_1k.hdr"
HDR_OUT = RAIZ + "/premium-react-engine/public/hdr/studio_small_09_512.hdr"


def _inner_jar_r(z: float) -> float:
    pts = [(0.10, 0.26), (0.145, 0.345), (0.20, 0.352), (0.31, 0.312), (0.43, 0.258), (0.535, 0.242), (0.65, 0.262), (0.79, 0.320), (0.895, 0.336), (0.975, 0.318), (1.03, 0.270)]
    if z <= pts[0][0]:
        return pts[0][1]
    for (z0, r0), (z1, r1) in zip(pts[:-1], pts[1:]):
        if z0 <= z <= z1:
            return r0 + ((z - z0) / (z1 - z0)) * (r1 - r0)
    return pts[-1][1]


def _triplanar_uv(mesh, scale=6.5):
    bm = bmesh.new()
    bm.from_mesh(mesh)
    uv = bm.loops.layers.uv.verify()
    for f in bm.faces:
        n = f.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for lp in f.loops:
            c = lp.vert.co
            if ax >= ay and ax >= az:
                lp[uv].uv = (c.y * scale + 0.5, c.z * scale + 0.5)
            elif ay >= ax and ay >= az:
                lp[uv].uv = (c.x * scale + 0.5, c.z * scale + 0.5)
            else:
                lp[uv].uv = (c.x * scale + 0.5, c.y * scale + 0.5)
    bm.to_mesh(mesh)
    bm.free()


def _create_sugar_cushion_mesh(name: str, variant: int, subdiv: int = 2):
    """Cubo almofadado organico (como na referencia), sem esferas internas, com micro-irregularidade."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges, cuts=4 if subdiv >= 2 else 3, use_grid_fill=True)
    # Projeta cubo subdividido em superelipsoide suave com base maior e topo levemente afunilado
    p = [3.9, 3.6, 4.2, 3.8][variant % 4]
    hx, hy, hz = [(0.068, 0.066, 0.060), (0.065, 0.070, 0.062), (0.071, 0.064, 0.058), (0.069, 0.069, 0.056)][variant % 4]
    seed_off = variant * 1.7
    for v in bm.verts:
        x, y, z = v.co.x * 2.0, v.co.y * 2.0, v.co.z * 2.0
        # Mapeamento suave cubo -> esfera normalizada -> superelipsoide arredondado
        sx = x * math.sqrt(max(0.0, 1.0 - 0.5 * (y * y + z * z) + (y * y * z * z) / 3.0))
        sy = y * math.sqrt(max(0.0, 1.0 - 0.5 * (z * z + x * x) + (z * z * x * x) / 3.0))
        sz = z * math.sqrt(max(0.0, 1.0 - 0.5 * (x * x + y * y) + (x * x * y * y) / 3.0))
        denom = (abs(sx) ** p + abs(sy) ** p + abs(sz) ** p) ** (1.0 / p)
        if denom > 1e-6:
            sx, sy, sz = sx / denom, sy / denom, sz / denom
        # Afinamento conico suave em Z (cintura superior mais estreita como goma real) + leve assimetria organica
        taper = 1.0 - 0.14 * max(0.0, (sz + 0.65) * 0.6)
        wob = 1.0 + 0.035 * math.sin(sx * 4.2 + seed_off) + 0.025 * math.cos(sy * 3.7 - seed_off)
        v.co.x = sx * hx * taper * wob
        v.co.y = sy * hy * taper * wob
        v.co.z = sz * hz * (1.0 + 0.03 * math.sin((sx + sy) * 3.0 + seed_off))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    for poly in mesh.polygons:
        poly.use_smooth = True
    _triplanar_uv(mesh, scale=7.2)
    return mesh


def _load_tex(fname: str, colorspace: str):
    img = bpy.data.images.load(os.path.join(TEX_DIR, fname), check_existing=True)
    img.colorspace_settings.name = colorspace
    return img


def _wire_pbr_image_mat(mat, alb, orm, nrm, nrm_strength=0.65, rough_mul=1.0, metal_default=0.0, use_vcol=False):
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Metallic"].default_value = metal_default
    if alb is not None:
        ta = nt.nodes.new("ShaderNodeTexImage")
        ta.image = alb
        if use_vcol:
            vc = nt.nodes.new("ShaderNodeVertexColor")
            vc.layer_name = "Col"
            mx = nt.nodes.new("ShaderNodeMix")
            mx.data_type = "RGBA"
            mx.blend_type = "MULTIPLY"
            mx.inputs["Factor"].default_value = 0.65
            nt.links.new(ta.outputs["Color"], mx.inputs[6])
            nt.links.new(vc.outputs["Color"], mx.inputs[7])
            nt.links.new(mx.outputs[2], bsdf.inputs["Base Color"])
        else:
            nt.links.new(ta.outputs["Color"], bsdf.inputs["Base Color"])
    if orm is not None:
        to = nt.nodes.new("ShaderNodeTexImage")
        to.image = orm
        sep = nt.nodes.new("ShaderNodeSeparateColor")
        nt.links.new(to.outputs["Color"], sep.inputs["Color"])
        nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
        if metal_default > 0.5 or "Rotulo_" in mat.name:
            nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])
    else:
        bsdf.inputs["Roughness"].default_value = rough_mul
    if nrm is not None:
        tn = nt.nodes.new("ShaderNodeTexImage")
        tn.image = nrm
        nm = nt.nodes.new("ShaderNodeNormalMap")
        nm.inputs["Strength"].default_value = nrm_strength
        nt.links.new(tn.outputs["Color"], nm.inputs["Color"])
        nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])


def _optimize_gummies():
    alb_g = _load_tex("goma_sugar_albedo.png", "sRGB")
    orm_g = _load_tex("goma_sugar_orm.png", "Non-Color")
    nrm_g = _load_tex("goma_sugar_normal.png", "Non-Color")
    for mat in bpy.data.materials:
        if mat.name.startswith("Goma_Mat"):
            _wire_pbr_image_mat(mat, alb_g, orm_g, nrm_g, nrm_strength=0.9)

    gummy_mats = [m for m in bpy.data.materials if m.name.startswith("Goma_Mat")]
    base_meshes = [_create_sugar_cushion_mesh(f"Goma_Base_{i}", i, subdiv=2) for i in range(4)]
    for bm_mesh in base_meshes:
        if gummy_mats:
            bm_mesh.materials.append(gummy_mats[0])
    gummies = sorted([o for o in bpy.data.objects if o.name.startswith("Goma_")], key=lambda o: o.name)
    # Compartilha os 4 meshes entre todos os 76 nos mantendo pivos individuais para animacao
    rng = random.Random(2027)
    for idx, obj in enumerate(gummies):
        mat_keep = obj.material_slots[0].material if obj.material_slots else (gummy_mats[idx % len(gummy_mats)] if gummy_mats else None)
        obj.data = base_meshes[idx % 4]
        if mat_keep and obj.material_slots:
            obj.material_slots[0].link = "OBJECT"
            obj.material_slots[0].material = mat_keep
        sc = rng.uniform(0.92, 1.07)
        obj.scale = (sc, sc, sc)

    # Relaxamento leve para evitar interpenetracao entre cubos almofadados dentro do frasco
    pts = [o.location.copy() for o in gummies]
    min_d = 0.126
    for _ in range(45):
        for i in range(len(pts)):
            for j in range(i + 1, len(pts)):
                d = pts[i] - pts[j]
                dist = d.length
                if 1e-5 < dist < min_d:
                    push = d.normalized() * ((min_d - dist) * 0.42)
                    pts[i] += push
                    pts[j] -= push
            pts[i].z = max(0.145, min(1.028, pts[i].z))
            lim = max(0.04, _inner_jar_r(pts[i].z) - 0.072)
            xy = math.hypot(pts[i].x, pts[i].y)
            if xy > lim:
                pts[i].x *= lim / xy
                pts[i].y *= lim / xy
    for obj, p in zip(gummies, pts):
        obj.location = p

    # Remove meshes antigos de goma nao usados
    for me in list(bpy.data.meshes):
        if me.users == 0:
            bpy.data.meshes.remove(me)


def _cylindrical_uv(mesh, scale=1.8):
    bm = bmesh.new()
    bm.from_mesh(mesh)
    uv = bm.loops.layers.uv.verify()
    for f in bm.faces:
        for lp in f.loops:
            c = lp.vert.co
            u = (math.atan2(c.y, c.x) / (2.0 * math.pi) + 0.5) * scale
            v = c.z * scale
            lp[uv].uv = (u, v)
    bm.to_mesh(mesh)
    bm.free()


def _triangulate_clean(mesh):
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0008)
    bmesh.ops.dissolve_degenerate(bm, dist=0.0006, edges=bm.edges)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    mesh.validate(clean_customdata=False)


def _decimate(mesh, ratio):
    users = [o for o in bpy.data.objects if o.type == "MESH" and o.data == mesh]
    if not users or len(mesh.polygons) < 250 or ratio >= 0.99 or "Gotas" in mesh.name or "Sementes" in mesh.name:
        return
    obj = users[0]
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = obj
    mod = obj.modifiers.new("Dec", "DECIMATE")
    mod.ratio = ratio
    bpy.ops.object.modifier_apply(modifier=mod.name)
    mesh.validate(clean_customdata=False)


def _upgrade_other_parts():
    alb_s = _load_tex("morango_casca_albedo.png", "sRGB")
    orm_s = _load_tex("morango_casca_orm.png", "Non-Color")
    nrm_s = _load_tex("morango_casca_normal.png", "Non-Color")
    alb_p = _load_tex("morango_polpa_albedo.png", "sRGB")
    orm_p = _load_tex("morango_polpa_orm.png", "Non-Color")
    nrm_p = _load_tex("morango_polpa_normal.png", "Non-Color")
    alb_f = _load_tex("folha_nervuras_albedo.png", "sRGB")
    nrm_f = _load_tex("folha_nervuras_normal.png", "Non-Color")
    alb_r = _load_tex("rotulo_AB_basecolor.png", "sRGB")
    orm_r = _load_tex("rotulo_AB_orm.png", "Non-Color")
    nrm_r = _load_tex("rotulo_AB_normal.png", "Non-Color")
    orm_t = _load_tex("tampa_metal_orm.png", "Non-Color")
    nrm_t = _load_tex("tampa_metal_normal.png", "Non-Color")
    nrm_v = _load_tex("vidro_micro_normal.png", "Non-Color")

    for obj in bpy.data.objects:
        if obj.type != "MESH":
            continue
        if obj.name.startswith(("Tampa_", "Frasco_")):
            _cylindrical_uv(obj.data, scale=1.8)
        if any(k in obj.data.name for k in ("Calice", "Folha", "Frasco_Rosca", "Morango_", "Goma_Base")):
            _triangulate_clean(obj.data)

    for mat in bpy.data.materials:
        n = mat.name
        if n.startswith("Rotulo_"):
            _wire_pbr_image_mat(mat, alb_r, orm_r, nrm_r, nrm_strength=0.25)
        elif n.startswith("Tampa_"):
            _wire_pbr_image_mat(mat, None, orm_t, nrm_t, nrm_strength=0.14, metal_default=1.0)
            mat.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.85, 0.87, 0.92, 1.0)
        elif n.startswith("Vidro_"):
            _wire_pbr_image_mat(mat, None, None, nrm_v, nrm_strength=0.05, rough_mul=0.015)
            bs = mat.node_tree.nodes["Principled BSDF"]
            bs.inputs["Base Color"].default_value = (0.97, 0.95, 1.0, 1.0)
            bs.inputs["Transmission Weight"].default_value = 0.96
            bs.inputs["IOR"].default_value = 1.50
        elif n.startswith("Morango_Pele"):
            _wire_pbr_image_mat(mat, alb_s, orm_s, nrm_s, nrm_strength=0.45, use_vcol=True)
        elif n.startswith("Morango_Polpa"):
            _wire_pbr_image_mat(mat, alb_p, orm_p, nrm_p, nrm_strength=0.50)
        elif n.startswith("Folha_"):
            _wire_pbr_image_mat(mat, alb_f, None, nrm_f, nrm_strength=0.40, rough_mul=0.46)


def _resize_tex_for_variant(max_dim: int):
    """Redimensiona texturas em memoria antes do export (desktop nitido, mobile ultraleve)."""
    for img in bpy.data.images:
        w, h = img.size
        if w <= 0 or h <= 0 or img.source != "FILE":
            continue
        if max(w, h) > max_dim:
            scale = max_dim / max(w, h)
            img.scale(max(64, int(round(w * scale))), max(64, int(round(h * scale))))


def _export_glb(path: str):
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        export_apply=False,
        export_texcoords=True,
        export_normals=True,
        export_tangents=True,
        export_attributes=True,
        export_materials="EXPORT",
        export_yup=True,
        export_animations=False,
        export_lights=False,
        export_cameras=False,
        export_image_format="WEBP",
        export_image_quality=82,
        export_keep_originals=False,
    )


def _build_512_hdr():
    if not os.path.exists(HDR_IN):
        return
    img = bpy.data.images.load(HDR_IN, check_existing=True)
    img.scale(512, 256)
    img.filepath_raw = HDR_OUT
    img.file_format = "HDR"
    img.save()


def main():
    os.makedirs(GLB_DIR, exist_ok=True)
    bpy.ops.wm.open_mainfile(filepath=MASTER_IN)
    _optimize_gummies()
    _upgrade_other_parts()
    bpy.ops.wm.save_as_mainfile(filepath=MASTER_OUT)
    for me in list(bpy.data.meshes):
        if any(me.name.startswith(p) for p in ("Morango_", "Framboesa_", "Agua_")) and "Cortado" not in me.name:
            _decimate(me, 0.44)
        elif me.name.startswith("Rotulo_"):
            _decimate(me, 0.68)
        elif any(me.name.startswith(p) for p in ("Frasco_", "Tampa_")):
            _triangulate_clean(me)
            _decimate(me, 0.78)
        elif "Cortado" in me.name and "Sementes" not in me.name:
            _triangulate_clean(me)
    _resize_tex_for_variant(1024)
    _export_glb(os.path.join(GLB_DIR, "s-tarif-desktop.glb"))

    # Mobile: preserva nos superiores e alternados (~43 gomas) + texturas compactas (<= 384px)
    gummies = sorted([o for o in bpy.data.objects if o.name.startswith("Goma_")], key=lambda o: o.location.z)
    keep = set(gummies[::2]) | set(gummies[-10:])
    for g in gummies:
        if g not in keep:
            bpy.data.objects.remove(g, do_unlink=True)
    for g in keep:
        g.scale = (g.scale.x * 1.12, g.scale.y * 1.12, g.scale.z * 1.12)
    for me in list(bpy.data.meshes):
        if any(me.name.startswith(p) for p in ("Morango_", "Framboesa_", "Agua_")) and "Cortado" not in me.name:
            _decimate(me, 0.62)
        elif me.name.startswith("Rotulo_"):
            _decimate(me, 0.72)
    _resize_tex_for_variant(384)
    _export_glb(os.path.join(GLB_DIR, "s-tarif-mobile.glb"))
    _build_512_hdr()
    print("F38_GLBS_AND_HDR_OK")


if __name__ == "__main__":
    main()
