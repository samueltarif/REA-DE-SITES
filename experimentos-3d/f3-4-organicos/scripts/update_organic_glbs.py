import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))
import math
import os
import bmesh
import bpy
from mathutils import Vector

PREP_BLEND = RAIZ + "/experimentos-3d/f3-3-webgl/blend/s-tarif-webgl-prep.blend"
OUT_BLEND = RAIZ + "/experimentos-3d/f3-4-organicos/s-tarif-f3-4-organicos.blend"
TEX_DIR = RAIZ + "/experimentos-3d/f3-4-organicos/textures"
GLB_DIR = RAIZ + "/experimentos-3d/f3-4-organicos/glb"


def _add_triplanar_uv(mesh, scale=4.0):
    bm = bmesh.new()
    bm.from_mesh(mesh)
    uv_layer = bm.loops.layers.uv.verify()
    for f in bm.faces:
        n = f.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for loop in f.loops:
            co = loop.vert.co
            if ax >= ay and ax >= az:
                u, v = co.y * scale + 0.5, co.z * scale + 0.5
            elif ay >= ax and ay >= az:
                u, v = co.x * scale + 0.5, co.z * scale + 0.5
            else:
                u, v = co.x * scale + 0.5, co.y * scale + 0.5
            loop[uv_layer].uv = (u, v)
    bm.to_mesh(mesh)
    bm.free()


def _add_cut_strawberry_uv(mesh):
    bm = bmesh.new()
    bm.from_mesh(mesh)
    uv_layer = bm.loops.layers.uv.verify()
    ys = [v.co.y for v in bm.verts]
    zs = [v.co.z for v in bm.verts]
    cy = 0.5 * (min(ys) + max(ys))
    cz = 0.5 * (min(zs) + max(zs))
    ry = max(1e-4, 0.5 * (max(ys) - min(ys)))
    rz = max(1e-4, 0.5 * (max(zs) - min(zs)))

    for f in bm.faces:
        for loop in f.loops:
            co = loop.vert.co
            ny = (co.y - cy) / ry
            nz = (co.z - cz) / rz
            # Push curved outer skin vertices (x < -0.004) smoothly toward crimson perimeter ring
            back = max(0.0, (-co.x - 0.004) * 5.0)
            rad = math.hypot(ny, nz)
            if back > 0.0 and rad > 1e-4:
                scale_out = max(1.0, (0.94 + min(0.25, back * 0.25)) / rad)
                ny *= scale_out
                nz *= scale_out
            u = max(0.02, min(0.98, 0.5 + ny * 0.44))
            v = max(0.02, min(0.98, 0.5 + nz * 0.44))
            loop[uv_layer].uv = (u, v)
    bm.to_mesh(mesh)
    bm.free()


def _add_leaf_uv(mesh):
    bm = bmesh.new()
    bm.from_mesh(mesh)
    uv_layer = bm.loops.layers.uv.verify()
    xs = [v.co.x for v in bm.verts]
    ys = [v.co.y for v in bm.verts]
    zs = [v.co.z for v in bm.verts]
    spans = [(max(xs) - min(xs), min(xs), 0), (max(ys) - min(ys), min(ys), 1), (max(zs) - min(zs), min(zs), 2)]
    spans.sort(reverse=True)
    s0, m0, i0 = spans[0]
    s1, m1, i1 = spans[1]
    for f in bm.faces:
        for loop in f.loops:
            c = loop.vert.co
            u = (c[i0] - m0) / max(1e-4, s0)
            v = (c[i1] - m1) / max(1e-4, s1)
            loop[uv_layer].uv = (max(0.01, min(0.99, u)), max(0.01, min(0.99, v)))
    bm.to_mesh(mesh)
    bm.free()


def _enhance_raspberry_ao(obj, tint_mult):
    mesh = obj.data
    bm = bmesh.new()
    bm.from_mesh(mesh)
    col_layer = bm.loops.layers.color.verify()
    center = sum((v.co for v in bm.verts), Vector()) / max(1, len(bm.verts))
    dists = [(v.co - center).length for v in bm.verts]
    d_min, d_max = min(dists), max(dists)
    span = max(1e-4, d_max - d_min)

    for f in bm.faces:
        for loop in f.loops:
            d = ((loop.vert.co - center).length - d_min) / span
            # Dark ruby AO in crevices between drupelets, vibrant berry magenta on peaks
            crevice = max(0.0, min(1.0, (d - 0.15) / 0.85))
            ao = 0.22 + 0.78 * (crevice ** 1.35)
            r = min(1.0, 0.68 * ao * tint_mult[0])
            g = min(1.0, 0.03 * ao * tint_mult[1])
            b = min(1.0, 0.14 * ao * tint_mult[2])
            loop[col_layer] = (r, g, b, 1.0)
    bm.to_mesh(mesh)
    bm.free()


def _wire_pulp_material():
    alb = bpy.data.images.load(os.path.join(TEX_DIR, "morango_polpa_albedo.png"), check_existing=True)
    alb.colorspace_settings.name = "sRGB"
    orm = bpy.data.images.load(os.path.join(TEX_DIR, "morango_polpa_orm.png"), check_existing=True)
    orm.colorspace_settings.name = "Non-Color"
    nrm = bpy.data.images.load(os.path.join(TEX_DIR, "morango_polpa_normal.png"), check_existing=True)
    nrm.colorspace_settings.name = "Non-Color"

    for mat in bpy.data.materials:
        if "Polpa_Cortada" not in mat.name:
            continue
        mat.use_nodes = True
        nt = mat.node_tree
        nt.nodes.clear()
        out = nt.nodes.new("ShaderNodeOutputMaterial")
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        t_a, t_o, t_n = nt.nodes.new("ShaderNodeTexImage"), nt.nodes.new("ShaderNodeTexImage"), nt.nodes.new("ShaderNodeTexImage")
        t_a.image, t_o.image, t_n.image = alb, orm, nrm
        t_a.extension = t_o.extension = t_n.extension = "EXTEND"
        sep = nt.nodes.new("ShaderNodeSeparateColor")
        nm = nt.nodes.new("ShaderNodeNormalMap")
        nm.inputs["Strength"].default_value = 0.45
        nt.links.new(t_a.outputs["Color"], bsdf.inputs["Base Color"])
        nt.links.new(t_o.outputs["Color"], sep.inputs["Color"])
        nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
        nt.links.new(t_n.outputs["Color"], nm.inputs["Color"])
        nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])


def _wire_leaf_material():
    alb = bpy.data.images.load(os.path.join(TEX_DIR, "folha_nervuras_albedo.png"), check_existing=True)
    alb.colorspace_settings.name = "sRGB"
    nrm = bpy.data.images.load(os.path.join(TEX_DIR, "folha_nervuras_normal.png"), check_existing=True)
    nrm.colorspace_settings.name = "Non-Color"
    for mat in bpy.data.materials:
        if not mat.name.startswith("Folha_"):
            continue
        mat.use_nodes = True
        nt = mat.node_tree
        nt.nodes.clear()
        out = nt.nodes.new("ShaderNodeOutputMaterial")
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        bsdf.inputs["Roughness"].default_value = 0.48
        t_a, t_n = nt.nodes.new("ShaderNodeTexImage"), nt.nodes.new("ShaderNodeTexImage")
        t_a.image, t_n.image = alb, nrm
        nm = nt.nodes.new("ShaderNodeNormalMap")
        nm.inputs["Strength"].default_value = 0.35
        nt.links.new(t_a.outputs["Color"], bsdf.inputs["Base Color"])
        nt.links.new(t_n.outputs["Color"], nm.inputs["Color"])
        nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])


def _decimate(mesh, ratio):
    users = [o for o in bpy.data.objects if o.type == "MESH" and o.data == mesh]
    if not users or len(mesh.polygons) < 250 or ratio >= 0.99 or "Gotas" in mesh.name or "Sementes" in mesh.name:
        return
    obj = users[0]
    if len(users) > 1:
        bpy.ops.object.select_all(action="DESELECT")
        temp = obj.copy()
        temp.data = mesh.copy()
        bpy.context.scene.collection.objects.link(temp)
        bpy.context.view_layer.objects.active = temp
        mod = temp.modifiers.new("Dec", "DECIMATE")
        mod.ratio = ratio
        bpy.ops.object.modifier_apply(modifier=mod.name)
        temp.data.validate(clean_customdata=False)
        for u in users:
            u.data = temp.data
        bpy.data.objects.remove(temp, do_unlink=True)
    else:
        bpy.context.view_layer.objects.active = obj
        mod = obj.modifiers.new("Dec", "DECIMATE")
        mod.ratio = ratio
        bpy.ops.object.modifier_apply(modifier=mod.name)
        obj.data.validate(clean_customdata=False)


def _clean_and_triangulate(mesh):
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0005)
    bmesh.ops.dissolve_degenerate(bm, dist=0.0004, edges=bm.edges)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    mesh.validate(clean_customdata=False)


def _export(filepath):
    for me in bpy.data.meshes:
        if any(k in me.name for k in ("Cortado", "Calice", "Folha", "Morango_", "Framboesa_")):
            _clean_and_triangulate(me)
        if "Cortado" in me.name and "Calice" not in me.name and "Sementes" not in me.name:
            _add_cut_strawberry_uv(me)
        elif "Folha" in me.name or "Calice" in me.name:
            _add_leaf_uv(me)
    bpy.ops.export_scene.gltf(
        filepath=filepath, export_format="GLB", export_apply=False,
        export_texcoords=True, export_normals=True, export_tangents=True,
        export_attributes=True, export_materials="EXPORT", export_yup=True,
        export_animations=False, export_lights=False, export_cameras=False,
    )


def main():
    os.makedirs(GLB_DIR, exist_ok=True)
    bpy.ops.wm.open_mainfile(filepath=PREP_BLEND)

    for me in bpy.data.meshes:
        if "Cortado" in me.name and "Calice" not in me.name and "Sementes" not in me.name:
            _add_cut_strawberry_uv(me)
        elif "Folha" in me.name or "Calice" in me.name:
            _add_leaf_uv(me)
        elif me.name.startswith(("Goma_", "Morango_", "Framboesa_")):
            _add_triplanar_uv(me, scale=5.0)

    if "Framboesa_Hero_D2" in bpy.data.objects:
        _enhance_raspberry_ao(bpy.data.objects["Framboesa_Hero_D2"], (1.02, 1.0, 0.92))
    if "Framboesa_Hero_E1" in bpy.data.objects:
        e1 = bpy.data.objects["Framboesa_Hero_E1"]
        e1.scale = (e1.scale.x * 1.04, e1.scale.y * 0.95, e1.scale.z * 1.03)
        _enhance_raspberry_ao(e1, (0.90, 0.85, 1.15))

    _wire_pulp_material()
    _wire_leaf_material()
    bpy.ops.wm.save_as_mainfile(filepath=OUT_BLEND)

    for me in list(bpy.data.meshes):
        if me.name.startswith("Goma_"):
            _decimate(me, 0.35)
    _export(os.path.join(GLB_DIR, "s-tarif-master-web.glb"))

    for me in list(bpy.data.meshes):
        if me.name.startswith("Goma_"):
            _decimate(me, 0.65)
        elif any(me.name.startswith(p) for p in ("Morango_", "Framboesa_", "Agua_")):
            _decimate(me, 0.52)
        elif any(me.name.startswith(p) for p in ("Frasco_", "Tampa_", "Rotulo_")):
            _decimate(me, 0.55)
    _export(os.path.join(GLB_DIR, "s-tarif-desktop-raw.glb"))

    gummies = sorted([o for o in bpy.data.objects if o.name.startswith("Goma_")], key=lambda o: o.location.z)
    keep = set(gummies[::2]) | set(gummies[-10:])
    for g in gummies:
        if g not in keep:
            bpy.data.objects.remove(g, do_unlink=True)
    for g in keep:
        g.scale = (g.scale.x * 1.12, g.scale.y * 1.12, g.scale.z * 1.12)
    for me in list(bpy.data.meshes):
        if any(me.name.startswith(p) for p in ("Morango_", "Framboesa_", "Agua_")) and "Cortado" not in me.name:
            _decimate(me, 0.58)
        elif any(me.name.startswith(p) for p in ("Frasco_", "Tampa_", "Rotulo_")):
            _decimate(me, 0.62)
    _export(os.path.join(GLB_DIR, "s-tarif-mobile-raw.glb"))
    print("F34_GLB_EXPORT_OK")


if __name__ == "__main__":
    main()
