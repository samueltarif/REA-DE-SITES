"""M-F4.1 — monta a válvula v2 (cad-v2), gravação conformada S. Tarif, materiais por acabamento e exporta GLBs.

Reaproveita as funções do pipeline da F4 (build_cryo_glbs.py) sem duplicá-las.
Uso: blender.exe -b --factory-startup --python build_cryo_glbs_v2.py [-- --renders]
"""
from __future__ import annotations
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))

import json
import sys
from pathlib import Path

import bmesh
import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_cryo_glbs as v1  # noqa: E402

ROOT = Path(RAIZ)
CAD = ROOT / "experimentos-3d/f4-criogenico/cad-v2"
BLEND = ROOT / "experimentos-3d/f4-criogenico/s-tarif-criogenico-master-v2.blend"
S = v1.MM_TO_DISPLAY

v1.MAT_SPECS.update({
    "Mat_Latao_Usinado": ("bronze_castelo_albedo.png", "bronze_castelo_normal.png", "bronze_castelo_orm.png", 1.3, 0.18),
})


def marking_material() -> bpy.types.Material:
    mat = bpy.data.materials.new("Mat_Gravacao_STarif")
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    alb = nt.nodes.new("ShaderNodeTexImage")
    alb.image = v1.load_image("gravacao_starif_albedo.png", "sRGB")
    nt.links.new(alb.outputs["Color"], bsdf.inputs["Base Color"])
    clip = nt.nodes.new("ShaderNodeMath")
    clip.operation = "ROUND"  # exportador glTF -> alphaMode MASK (corte 0,5)
    nt.links.new(alb.outputs["Alpha"], clip.inputs[0])
    nt.links.new(clip.outputs[0], bsdf.inputs["Alpha"])
    orm = nt.nodes.new("ShaderNodeTexImage")
    orm.image = v1.load_image("gravacao_starif_orm.png", "Non-Color")
    sep = nt.nodes.new("ShaderNodeSeparateColor")
    nt.links.new(orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])
    nor = nt.nodes.new("ShaderNodeTexImage")
    nor.image = v1.load_image("gravacao_starif_normal.png", "Non-Color")
    nmap = nt.nodes.new("ShaderNodeNormalMap")
    nt.links.new(nor.outputs["Color"], nmap.inputs["Color"])
    nt.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


def conformal_marking(name: str, sign_y: float, body: bpy.types.Object, mat: bpy.types.Material) -> None:
    """Malha da gravação projetada por raio sobre o bojo real (0,08 mm acima), sem moldura nem placa."""
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.parent = body
    bm = bmesh.new()
    uvl = bm.loops.layers.uv.new("UVMap")
    nx, nz, w, h, zc = 24, 10, 34.0 * S, 14.9 * S, -6.0 * S
    grid = []
    for j in range(nz + 1):
        row = []
        for i in range(nx + 1):
            x, z = (i / nx - 0.5) * w, (j / nz - 0.5) * h + zc
            ok, loc, nrm, _ = body.ray_cast(Vector((x, sign_y * 0.5, z)), Vector((0, -sign_y, 0)))
            p = (loc + nrm * 0.08 * S) if ok else Vector((x, sign_y * 33.0 * S, z))
            row.append(bm.verts.new(p))
        grid.append(row)
    for j in range(nz):
        for i in range(nx):
            q = [grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]]
            u = [(i / nx, j / nz), ((i + 1) / nx, j / nz), ((i + 1) / nx, (j + 1) / nz), (i / nx, (j + 1) / nz)]
            if sign_y > 0:
                q, u = q[::-1], [(1 - a, b) for a, b in u[::-1]]
            f = bm.faces.new(q)
            for loop, uv in zip(f.loops, u):
                loop[uvl].uv = uv
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons:
        p.use_smooth = True
    mesh.materials.append(mat)


def assemble() -> dict[str, bpy.types.Object]:
    man = json.loads((CAD / "cad_manifest.json").read_text(encoding="utf-8"))
    mats = {k: v1.build_pbr_material(k, spec) for k, spec in v1.MAT_SPECS.items()}
    root = bpy.data.objects.new("Valvula_STarif_Criogenica_Root", None)
    bpy.context.scene.collection.objects.link(root)
    root.location = (0.0, 0.0, -man["measuredBoundsMm"]["bottomZMm"] * S)
    parts: dict[str, bpy.types.Object] = {}
    for p in man["parts"]:
        bpy.ops.wm.obj_import(filepath=str(CAD / p["objFile"]), forward_axis="Y", up_axis="Z")
        obj = bpy.context.selected_objects[0]
        obj.name = p["name"]
        obj.scale = (S, S, S)
        v1.clean_mesh_and_uv(obj)
        obj.data.materials.clear()
        obj.data.materials.append(mats[p["materialId"]])
        obj["cadPart"] = p["name"]
        obj.parent = root
        parts[p["name"]] = obj
    return parts


def decimate(parts: dict[str, bpy.types.Object], ratios: dict[str, float]) -> None:
    for name, r in ratios.items():
        obj = parts.get(name)
        if not obj:
            continue
        mod = obj.modifiers.new("Dec", "DECIMATE")
        mod.ratio = r
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier=mod.name)


def export_glb(path: Path) -> None:
    """Sem TANGENT: o three.js deriva o espaço tangente por derivadas de tela (-33% de bytes por vértice)."""
    bpy.ops.export_scene.gltf(filepath=str(path), export_format="GLB", export_yup=True, export_apply=True,
                              export_texcoords=True, export_normals=True, export_tangents=False,
                              export_materials="EXPORT", export_image_format="WEBP", export_image_quality=80,
                              export_draco_mesh_compression_enable=False, export_extras=True)
    print("EXPORTED GLB:", path, "bytes=", path.stat().st_size)


def main() -> None:
    v1.reset_scene()
    parts = assemble()
    for o in parts.values():
        v1.finalize_sharp_edges_and_uv(o)
    mark = marking_material()
    conformal_marking("Placa_STarif_Frente", -1.0, parts["Corpo_Tampa_Corte"], mark)
    conformal_marking("Placa_STarif_Verso", 1.0, parts["Corpo_Fundido_Nucleo"], mark)
    bpy.ops.wm.save_as_mainfile(filepath=str(BLEND))
    decimate(parts, {"Tubo_Extensao_Inox": 0.45, "Haste_Inox": 0.55, "Castelo_Bronze": 0.75, "Volante_Aluminio": 0.8,
                     "Mola_Prensa_Gaxeta": 0.6})
    export_glb(v1.GLB_DIR / "s-tarif-criogenico-desktop.glb")

    bpy.ops.wm.open_mainfile(filepath=str(BLEND))
    mob = {o.name: o for o in bpy.data.objects if o.type == "MESH" and not o.name.startswith("Placa_")}
    decimate(mob, {"Mola_Prensa_Gaxeta": 0.4, "Volante_Aluminio": 0.5, "Haste_Inox": 0.35,
                   "Tubo_Extensao_Inox": 0.3, "Corpo_Fundido_Nucleo": 0.55, "Corpo_Tampa_Corte": 0.55,
                   "Castelo_Bronze": 0.6})
    export_glb(v1.GLB_DIR / "s-tarif-criogenico-mobile.glb")

    if "--renders" in sys.argv:
        bpy.ops.wm.open_mainfile(filepath=str(BLEND))
        v1.RENDER_DIR = ROOT / "docs/missao-f4-1-refinamento-criogenico/renders"
        v1.RENDER_DIR.mkdir(parents=True, exist_ok=True)
        v1.setup_studio_lighting()
        v1.render_shots({o.name: o for o in bpy.data.objects if o.type == "MESH"})


if __name__ == "__main__":
    main()
