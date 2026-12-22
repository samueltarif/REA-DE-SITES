"""M-F5.1 - monta a valvula revisada (cad/ + cad-v2) com o volante HEROSE fornecido e exporta os GLBs do Site 02.

A malha do volante entra sem decimacao nem deformacao: so escala uniforme de unidade, giro de 270 graus
(inscricoes viradas como na foto, quadrado alinhado) e translacao no eixo da haste.
Uso: blender.exe -b --factory-startup --python montar_glbs.py
"""
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", ".."))
import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Matrix

BASE = Path(RAIZ)
HERE = BASE / "experimentos-3d/f5-1-volante-herose"
sys.path.insert(0, str(BASE / "experimentos-3d/f4-criogenico/blender"))
import build_cryo_glbs as v1  # noqa: E402
import build_cryo_glbs_v2 as v2  # noqa: E402

v2.CAD = HERE / "cad"
v1.MAT_SPECS.pop("Mat_Placa_STarif")  # gravacao antiga do corpo: nao usada, corpo sem inscricoes
OUT = BASE / "premium-react-engine/public/models/s-tarif-industrial"
BLEND = HERE / "valvula-site02.blend"
S = v1.MM_TO_DISPLAY
DESK = {"Haste_Inox": 0.55, "Castelo_Bronze": 0.55, "Mola_Prensa_Gaxeta": 0.5}
MOB = {"Mola_Prensa_Gaxeta": 0.35, "Haste_Inox": 0.35, "Corpo_Fundido_Nucleo": 0.55,
       "Corpo_Tampa_Corte": 0.55, "Castelo_Bronze": 0.42}


def add_wheel(root, man):
    bpy.ops.import_scene.gltf(filepath=str(HERE / "origem/Volante-HEROSE-Aluminio.glb"))
    wheel = next(o for o in bpy.context.selected_objects if o.type == "MESH")
    mat = wheel.data.materials[0]
    n0 = len(wheel.data.polygons)
    wheel.data.transform(Matrix.Translation((0, 0, man["faceApoioFixadorMm"] * S)) @ Matrix.Rotation(math.radians(270), 4, "Z") @ Matrix.Scale(1000 * S, 4) @ wheel.matrix_world)
    wheel.matrix_world = Matrix.Identity(4)
    bpy.ops.wm.obj_import(filepath=str(HERE / "cad" / man["saiaCubo"]["objFile"]), forward_axis="Y", up_axis="Z")
    skirt = bpy.context.selected_objects[0]
    skirt.scale = (S, S, S)
    v1.clean_mesh_and_uv(skirt)
    v2.decimate({"saia": skirt}, {"saia": 0.16})
    v1.finalize_sharp_edges_and_uv(skirt)
    skirt.data.materials.clear()
    skirt.data.materials.append(mat)
    src = wheel.data.color_attributes[0]
    for uv in skirt.data.uv_layers:
        uv.name = wheel.data.uv_layers[0].name
    col = skirt.data.color_attributes.new(name=src.name, type=src.data_type, domain=src.domain)
    print("COR", src.name, src.data_type, src.domain, "max", max(tuple(c.color)[0] for c in src.data), "min", min(tuple(c.color)[0] for c in src.data))
    for c in col.data:
        c.color = (1, 1, 1, 1)
    bpy.ops.object.select_all(action="DESELECT")
    skirt.select_set(True)
    wheel.select_set(True)
    bpy.context.view_layer.objects.active = wheel
    bpy.ops.object.join()
    wheel.name = wheel.data.name = "Volante_Aluminio"
    wheel["cadPart"] = "Volante_Aluminio"
    wheel.data.color_attributes.active_color_index = 0
    wheel.parent = root
    print("VOLANTE faces", n0, "+ saia =", len(wheel.data.polygons), "custom normals", wheel.data.has_custom_normals)


def export(path):
    bpy.ops.export_scene.gltf(filepath=str(path), export_format="GLB", export_yup=True, export_apply=True,
                              export_texcoords=True, export_normals=True, export_tangents=False, export_materials="EXPORT",
                              export_image_format="WEBP", export_image_quality=80, export_vertex_color="ACTIVE",
                              export_draco_mesh_compression_enable=False, export_extras=True)
    print("EXPORTADO", path, path.stat().st_size)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    man = json.loads((v2.CAD / "cad_manifest.json").read_text(encoding="utf-8"))
    v1.reset_scene()
    parts = v2.assemble()
    for o in parts.values():
        v1.finalize_sharp_edges_and_uv(o)
    add_wheel(bpy.data.objects["Valvula_STarif_Criogenica_Root"], man)
    for o in list(bpy.data.objects):
        if o.type != "MESH" and not o.children and o.parent is None:
            bpy.data.objects.remove(o)
    bpy.ops.wm.save_as_mainfile(filepath=str(BLEND))
    for ratios, name in ((DESK, "desktop"), (MOB, "mobile")):
        bpy.ops.wm.open_mainfile(filepath=str(BLEND))
        meshes = {o.name: o for o in bpy.data.objects if o.type == "MESH"}
        v2.decimate(meshes, ratios)
        export(OUT / f"s-tarif-industrial-{name}.glb")
        print(name, {k: len(o.data.polygons) for k, o in meshes.items()})


main()
