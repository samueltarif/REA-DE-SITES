"""Prepara e exporta as 3 variantes GLB (Master Web, Desktop, Mobile) da M-F3.3."""
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))
import os
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

import bpy
import bmesh
from bake_and_prepare import (
    bake_fruit_vertex_colors,
    generate_rotulo_pbr_maps,
    rebuild_rotulo_gltf_material,
)

MASTER_BLEND = RAIZ + "/experimentos-3d/f3-1a-realismo/blend/f3_2_identidade_A_mestre.blend"
PREP_BLEND = RAIZ + "/experimentos-3d/f3-3-webgl/blend/s-tarif-webgl-prep.blend"
GLB_DIR = RAIZ + "/experimentos-3d/f3-3-webgl/glb"


def _strip_studio_objects():
    """Remove luzes, ciclorama, paineis negativos e cameras para exportar apenas o produto."""
    for obj in list(bpy.data.objects):
        is_studio = (
            obj.type in ("LIGHT", "CAMERA")
            or obj.name.startswith("Ciclorama_")
            or obj.name.startswith("Neg_Edge_")
        )
        if is_studio:
            bpy.data.objects.remove(obj, do_unlink=True)


def _simplify_pbr_materials(base_img, orm_img, nrm_img):
    """Substitui nos procedurais nao suportados por glTF 2.0 mantendo fidelidade visual."""
    for mat in bpy.data.materials:
        if not mat.use_nodes:
            continue
        if mat.name.startswith("Rotulo_"):
            rebuild_rotulo_gltf_material(mat, base_img, orm_img, nrm_img)
            continue
        nt = mat.node_tree
        if mat.name.startswith("Vidro_"):
            nt.nodes.clear()
            out, bsdf = nt.nodes.new("ShaderNodeOutputMaterial"), nt.nodes.new("ShaderNodeBsdfPrincipled")
            bsdf.inputs["Base Color"].default_value = (0.985, 0.988, 0.996, 1.0)
            bsdf.inputs["Roughness"].default_value = 0.015
            bsdf.inputs["IOR"].default_value = 1.48
            bsdf.inputs["Transmission Weight"].default_value = 1.0
            nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
        elif mat.name.startswith("Tampa_"):
            nt.nodes.clear()
            out, bsdf = nt.nodes.new("ShaderNodeOutputMaterial"), nt.nodes.new("ShaderNodeBsdfPrincipled")
            bsdf.inputs["Base Color"].default_value = (0.76, 0.77, 0.80, 1.0)
            bsdf.inputs["Metallic"].default_value = 1.0
            bsdf.inputs["Roughness"].default_value = 0.032
            nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
        elif mat.name.startswith("Goma_Mat"):
            nt.nodes.clear()
            out, bsdf = nt.nodes.new("ShaderNodeOutputMaterial"), nt.nodes.new("ShaderNodeBsdfPrincipled")
            bsdf.inputs["Base Color"].default_value = (0.86, 0.018, 0.045, 1.0)
            bsdf.inputs["Roughness"].default_value = 0.06 if "Gel" in mat.name else 0.14
            bsdf.inputs["IOR"].default_value = 1.44
            bsdf.inputs["Transmission Weight"].default_value = 0.85
            nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])


def _apply_modifiers_to_mesh_users():
    """Aplica modificadores com seguranca respeitando meshes compartilhadas."""
    bpy.ops.object.select_all(action="DESELECT")
    for obj in list(bpy.data.objects):
        if obj.type != "MESH" or not obj.modifiers:
            continue
        if obj.data.users > 1:
            obj.data = obj.data.copy()
        bpy.context.view_layer.objects.active = obj
        for mod in list(obj.modifiers):
            try:
                if mod.type == "SUBSURF":
                    mod.levels = 1
                    mod.render_levels = 1
                bpy.ops.object.modifier_apply(modifier=mod.name)
            except Exception:
                obj.modifiers.remove(mod)


def _decimate_mesh(mesh, ratio):
    """Aplica decimacao controlada apenas em malhas adequadas mantendo normais validas."""
    users = [o for o in bpy.data.objects if o.type == "MESH" and o.data == mesh]
    if not users or len(mesh.polygons) < 250 or ratio >= 0.99:
        return
    if "Gotas" in mesh.name or "Sementes" in mesh.name:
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


def _clean_degenerate(mesh):
    """Remove vertices duplicados e triangulos degenerados sem perder formato."""
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0008)
    bmesh.ops.dissolve_degenerate(bm, dist=0.0004, edges=bm.edges)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    mesh.validate(clean_customdata=False)


def _prune_mobile_gummies():
    """Mantem ~46 gomas distribuidas por toda a altura do frasco para Mobile sem vazio no topo."""
    gummies = sorted([o for o in bpy.data.objects if o.name.startswith("Goma_")], key=lambda o: o.location.z)
    keep = set(gummies[::2]) | set(gummies[-10:])
    for g in gummies:
        if g not in keep:
            bpy.data.objects.remove(g, do_unlink=True)
    for g in keep:
        g.scale = (g.scale.x * 1.12, g.scale.y * 1.12, g.scale.z * 1.12)


def _export_glb(filepath):
    """Exporta GLB padrao WebGL mantendo pivos, UVs, normais, tangentes e vertex colors."""
    bpy.ops.export_scene.gltf(
        filepath=filepath,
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
    )


def run():
    bpy.ops.wm.open_mainfile(filepath=MASTER_BLEND)
    _strip_studio_objects()
    base_img, orm_img, nrm_img = generate_rotulo_pbr_maps()
    _simplify_pbr_materials(base_img, orm_img, nrm_img)
    bake_fruit_vertex_colors()
    _apply_modifiers_to_mesh_users()

    bpy.ops.wm.save_as_mainfile(filepath=PREP_BLEND)

    # 1. MASTER WEB (fidelidade maxima com reducao leve nas gomas compartilhadas)
    for me in list(bpy.data.meshes):
        if "Cortado" in me.name:
            _clean_degenerate(me)
        if me.name.startswith("Goma_"):
            _decimate_mesh(me, 0.35)
    _export_glb(os.path.join(GLB_DIR, "s-tarif-master-web.glb"))

    # 2. DESKTOP (otimizacao controlada antes do WebP)
    for me in list(bpy.data.meshes):
        if me.name.startswith("Goma_"):
            _decimate_mesh(me, 0.65)
        elif any(me.name.startswith(p) for p in ("Morango_", "Framboesa_", "Agua_")):
            _decimate_mesh(me, 0.50)
            if "Cortado" in me.name:
                _clean_degenerate(me)
        elif any(me.name.startswith(p) for p in ("Frasco_", "Tampa_", "Rotulo_")):
            _decimate_mesh(me, 0.55)
    _export_glb(os.path.join(GLB_DIR, "s-tarif-desktop-raw.glb"))

    # 3. MOBILE (40 gomas compartilhadas + reducao controlada para < 1.5 MB)
    _prune_mobile_gummies()
    for me in list(bpy.data.meshes):
        if me.name.startswith("Morango_") or me.name.startswith("Framboesa_") or me.name.startswith("Agua_"):
            _decimate_mesh(me, 0.55)
            if "Cortado" in me.name:
                _clean_degenerate(me)
        elif me.name.startswith("Frasco_") or me.name.startswith("Tampa_") or me.name.startswith("Rotulo_"):
            _decimate_mesh(me, 0.62)
    _export_glb(os.path.join(GLB_DIR, "s-tarif-mobile-raw.glb"))
    print("EXPORT_VARIANTS_OK")


if __name__ == "__main__":
    run()
