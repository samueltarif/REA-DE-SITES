"""Blender 5.3 pipeline: assemble FreeCAD DN25 H370 meshes, apply CC0 PBR + S. Tarif plate, export GLBs & Cycles renders."""

from __future__ import annotations
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))

import json
import math
import os
import sys
from pathlib import Path

import bpy
import bmesh
from mathutils import Euler, Vector

ROOT = Path(RAIZ)
CAD_DIR = ROOT / "experimentos-3d/f4-criogenico/cad"
OUT_BLEND = ROOT / "experimentos-3d/f4-criogenico/s-tarif-criogenico-master.blend"
TEX_DIR = ROOT / "premium-react-engine/public/models/s-tarif-criogenico/textures"
GLB_DIR = ROOT / "premium-react-engine/public/models/s-tarif-criogenico"
RENDER_DIR = ROOT / "docs/missao-f4-site-02-criogenico/renders"
HDRI_PATH = ROOT / "premium-react-engine/public/hdr/studio_small_09_1k.hdr"

GLB_DIR.mkdir(parents=True, exist_ok=True)
RENDER_DIR.mkdir(parents=True, exist_ok=True)

# 1 mm in FreeCAD -> 0.0045 m display unit (H=370mm -> 1.665m, FF=115mm -> 0.5175m)
MM_TO_DISPLAY = 0.0045

MAT_SPECS = {
    "Mat_Inox_CF8_Fundido": ("cf8_albedo.png", "cf8_normal.png", "cf8_orm.png", 1.0, 0.35),
    "Mat_Inox_Usinado": ("inox_usinado_albedo.png", "inox_usinado_normal.png", "inox_usinado_orm.png", 1.0, 0.25),
    "Mat_Inox_TP321": ("inox_usinado_albedo.png", "inox_usinado_normal.png", "inox_usinado_orm.png", 0.92, 0.28),
    "Mat_Inox_Polido": ("inox_usinado_albedo.png", "inox_usinado_normal.png", "inox_usinado_orm.png", 0.85, 0.18),
    "Mat_Bronze_Castelo": ("bronze_castelo_albedo.png", "bronze_castelo_normal.png", "bronze_castelo_orm.png", 1.0, 0.32),
    "Mat_Bronze_Usinado": ("bronze_castelo_albedo.png", "bronze_castelo_normal.png", "bronze_castelo_orm.png", 0.92, 0.22),
    "Mat_Bronze_Mola": ("bronze_castelo_albedo.png", "bronze_castelo_normal.png", "bronze_castelo_orm.png", 0.88, 0.18),
    "Mat_Aluminio_Criogenico": ("aluminio_albedo.png", "aluminio_normal.png", "aluminio_orm.png", 1.0, 0.20),
    "Mat_PTFE_Carbono": ("ptfe_carbon_albedo.png", "ptfe_carbon_normal.png", "ptfe_carbon_orm.png", 1.0, 0.25),
    "Mat_Grafite_PTFE": ("ptfe_carbon_albedo.png", "ptfe_carbon_normal.png", "ptfe_carbon_orm.png", 0.90, 0.35),
    "Mat_PTFE_Natural": ("ptfe_natural_albedo.png", "cf8_normal.png", "ptfe_natural_orm.png", 1.0, 0.05),
    "Mat_Placa_STarif": ("placa_starif_albedo.png", "placa_starif_normal.png", "placa_starif_orm.png", 1.0, 0.85),
}


def reset_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = 1.0
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"


def load_image(fname: str, colorspace: str) -> bpy.types.Image:
    key = f"{fname}__{colorspace}"
    if key in bpy.data.images:
        return bpy.data.images[key]
    img = bpy.data.images.load(str(TEX_DIR / fname))
    img.name = key
    img.colorspace_settings.name = colorspace
    return img


def build_pbr_material(name: str, spec: tuple[str, str, str, float, float]) -> bpy.types.Material:
    alb_f, nor_f, orm_f, uv_scale, nor_str = spec
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    # Simple UV -> Mapping(Scale) -> ImageTexture -> BSDF (100% native glTF exportable)
    uv = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    if name != "Mat_Placa_STarif":
        mp.inputs["Scale"].default_value = (4.5 * uv_scale, 4.5 * uv_scale, 4.5 * uv_scale)
    nt.links.new(uv.outputs["UV"], mp.inputs["Vector"])

    t_alb = nt.nodes.new("ShaderNodeTexImage")
    t_alb.image = load_image(alb_f, "sRGB")
    nt.links.new(mp.outputs["Vector"], t_alb.inputs["Vector"])
    nt.links.new(t_alb.outputs["Color"], bsdf.inputs["Base Color"])

    t_orm = nt.nodes.new("ShaderNodeTexImage")
    t_orm.image = load_image(orm_f, "Non-Color")
    nt.links.new(mp.outputs["Vector"], t_orm.inputs["Vector"])
    sep = nt.nodes.new("ShaderNodeSeparateColor")
    nt.links.new(t_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    t_nor = nt.nodes.new("ShaderNodeTexImage")
    t_nor.image = load_image(nor_f, "Non-Color")
    nt.links.new(mp.outputs["Vector"], t_nor.inputs["Vector"])
    nmap = nt.nodes.new("ShaderNodeNormalMap")
    nmap.inputs["Strength"].default_value = nor_str
    nt.links.new(t_nor.outputs["Color"], nmap.inputs["Color"])
    nt.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])

    return mat


def clean_mesh_and_uv(obj: bpy.types.Object) -> None:
    mesh = obj.data
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)

    if getattr(mesh, "has_custom_normals", False):
        bpy.ops.mesh.customdata_custom_splitnormals_clear()
    for attr_name in ("sharp_edge", "sharp_face"):
        if attr_name in mesh.attributes:
            mesh.attributes.remove(mesh.attributes[attr_name])

    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for face in bm.faces:
        face.smooth = True
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()
    bpy.ops.object.shade_smooth()


def finalize_sharp_edges_and_uv(obj: bpy.types.Object) -> None:
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    edge_split = obj.modifiers.new("SharpChamferSplit", "EDGE_SPLIT")
    edge_split.split_angle = math.radians(38.0)
    edge_split.use_edge_angle = True
    bpy.ops.object.modifier_apply(modifier=edge_split.name)
    if not obj.data.uv_layers:
        obj.data.uv_layers.new(name="UVMap")
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(55.0), island_margin=0.015)
    bpy.ops.object.mode_set(mode="OBJECT")
    obj.select_set(False)


def make_curved_plate(name: str, sign_y: float, parent: bpy.types.Object, mat: bpy.types.Material) -> bpy.types.Object:
    """Creates sleek curved front/back engraved S. Tarif badge flush on the cast body bulb."""
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.parent = parent

    bm = bmesh.new()
    nx, nz = 12, 6
    w = 27.0 * MM_TO_DISPLAY
    h = 12.2 * MM_TO_DISPLAY
    r_sph = 32.85 * MM_TO_DISPLAY
    z_off = -3.0 * MM_TO_DISPLAY

    grid = []
    for j in range(nz + 1):
        v = j / nz
        z = (v - 0.5) * h + z_off
        row = []
        for i in range(nx + 1):
            u = i / nx
            x = (u - 0.5) * w
            y_abs = math.sqrt(max(1e-5, r_sph * r_sph - x * x - (z - z_off) * (z - z_off)))
            y = sign_y * (y_abs + 0.0022)
            row.append(bm.verts.new((x, y, z)))
        grid.append(row)

    uv_layer = bm.loops.layers.uv.new("UVMap")
    for j in range(nz):
        for i in range(nx):
            if sign_y < 0:
                verts = [grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]]
                uvs = [(i / nx, j / nz), ((i + 1) / nx, j / nz), ((i + 1) / nx, (j + 1) / nz), (i / nx, (j + 1) / nz)]
            else:
                verts = [grid[j][i + 1], grid[j][i], grid[j + 1][i], grid[j + 1][i + 1]]
                uvs = [(1.0 - (i + 1) / nx, j / nz), (1.0 - i / nx, j / nz), (1.0 - i / nx, (j + 1) / nz), (1.0 - (i + 1) / nx, (j + 1) / nz)]
            f = bm.faces.new(verts)
            for loop, uv in zip(f.loops, uvs):
                loop[uv_layer].uv = uv

    # Ensure plate normals explicitly point OUTWARD from bulb center (+sign_y radial)
    center = Vector((0.0, 0.0, z_off))
    for f in bm.faces:
        out_dir = (f.calc_center_median() - center).normalized()
        if f.normal.dot(out_dir) < 0:
            f.normal_flip()
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()

    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.shade_smooth()
    obj.select_set(False)
    obj.data.materials.append(mat)
    return obj


def assemble_valve() -> tuple[bpy.types.Object, dict[str, bpy.types.Object]]:
    manifest = json.loads((CAD_DIR / "cad_manifest.json").read_text(encoding="utf-8"))
    mats = {k: build_pbr_material(k, v) for k, v in MAT_SPECS.items()}

    root = bpy.data.objects.new("Valvula_STarif_Criogenica_Root", None)
    root.empty_display_type = "PLAIN_AXES"
    bpy.context.scene.collection.objects.link(root)

    # Shift up slightly so bottom of cast bulb rests at Y_gltf = 0 (Z_blender = +36mm * scale)
    z_floor_shift = 36.0 * MM_TO_DISPLAY
    root.location = (0.0, 0.0, z_floor_shift)

    parts_map: dict[str, bpy.types.Object] = {}
    for p in manifest["parts"]:
        obj_file = CAD_DIR / p["objFile"]
        bpy.ops.wm.obj_import(filepath=str(obj_file), forward_axis="Y", up_axis="Z")
        obj = bpy.context.selected_objects[0]
        obj.name = p["name"]
        obj.scale = (MM_TO_DISPLAY, MM_TO_DISPLAY, MM_TO_DISPLAY)
        clean_mesh_and_uv(obj)
        obj.data.materials.clear()
        obj.data.materials.append(mats[p["materialId"]])
        obj["explodeM"] = [round(v * MM_TO_DISPLAY, 5) for v in p["explodeMm"]]
        obj["cadPart"] = p["name"]
        obj.parent = root
        parts_map[p["name"]] = obj

    # Engraved S. Tarif plates attached to Back Nucleo and Front Cutaway Cap
    make_curved_plate("Placa_STarif_Frente", -1.0, parts_map["Corpo_Tampa_Corte"], mats["Mat_Placa_STarif"])
    make_curved_plate("Placa_STarif_Verso", 1.0, parts_map["Corpo_Fundido_Nucleo"], mats["Mat_Placa_STarif"])

    return root, parts_map


def decimate_coils(parts_map: dict[str, bpy.types.Object], coil_ratio: float, handwheel_ratio: float = 1.0) -> None:
    targets = [("Mola_Check_Bronze", coil_ratio), ("Mola_Prensa_Gaxeta", coil_ratio)]
    if handwheel_ratio < 0.99:
        targets.append(("Volante_Aluminio", handwheel_ratio))
    for name, ratio in targets:
        obj = parts_map[name]
        mod = obj.modifiers.new("DecimateMesh", "DECIMATE")
        mod.ratio = ratio
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier=mod.name)


def setup_studio_lighting() -> None:
    scene = bpy.context.scene
    world = bpy.data.worlds.new("CryoStudioWorld")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    bg = nt.nodes.new("ShaderNodeBackground")
    out = nt.nodes.new("ShaderNodeOutputWorld")
    env = nt.nodes.new("ShaderNodeTexEnvironment")
    env.image = bpy.data.images.load(str(HDRI_PATH))
    bg.inputs["Strength"].default_value = 0.85
    nt.links.new(env.outputs["Color"], bg.inputs["Color"])
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])

    # Clean matte pearl floor + key/rim studio area lights
    bpy.ops.mesh.primitive_plane_add(size=10.0, location=(0.0, 0.0, 0.0))
    floor = bpy.context.active_object
    floor.name = "_RenderStudioFloor"
    floor.is_shadow_catcher = True

    def add_area(name: str, loc: tuple[float, float, float], rot_deg: tuple[float, float, float], power: float, size: float, col: tuple[float, float, float]):
        ld = bpy.data.lights.new(name, type="AREA")
        ld.energy = power
        ld.size = size
        ld.color = col
        lo = bpy.data.objects.new(name, ld)
        bpy.context.scene.collection.objects.link(lo)
        lo.location = loc
        lo.rotation_euler = Euler([math.radians(a) for a in rot_deg], "XYZ")
        return lo

    add_area("_KeySoftbox", (1.8, -2.2, 2.4), (54, 0, 38), 115.0, 1.8, (1.0, 0.99, 0.98))
    add_area("_CryoRim", (-2.1, 1.6, 1.8), (64, 0, -135), 95.0, 1.5, (0.86, 0.94, 1.0))
    add_area("_BronzeFill", (-1.5, -1.7, 0.9), (75, 0, -40), 40.0, 1.2, (1.0, 0.96, 0.92))


def render_shots(parts_map: dict[str, bpy.types.Object]) -> None:
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 24
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 1280
    scene.render.resolution_y = 900
    scene.render.image_settings.file_format = "PNG"

    cam_d = bpy.data.cameras.new("_RenderCam")
    cam_d.lens = 46.0
    cam_o = bpy.data.objects.new("_RenderCam", cam_d)
    scene.collection.objects.link(cam_o)
    scene.camera = cam_o

    def aim(loc: tuple[float, float, float], target: tuple[float, float, float], lens: float = 46.0):
        cam_d.lens = lens
        cam_o.location = Vector(loc)
        direction = Vector(target) - cam_o.location
        cam_o.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()

    # 1. Full Hero 3/4 view (entire H370 valve from cast bulb to handwheel)
    aim((1.35, -3.35, 1.28), (0.0, 0.0, 0.92), 45.0)
    scene.render.filepath = str(RENDER_DIR / "blender-hero-01.png")
    bpy.ops.render.render(write_still=True)

    # 2. Macro Bronze Headpiece + Cast Body S. Tarif Plate
    aim((0.26, -0.95, 0.34), (0.0, 0.0, 0.28), 62.0)
    scene.render.filepath = str(RENDER_DIR / "blender-macro-castelo.png")
    bpy.ops.render.render(write_still=True)

    # 3. Longitudinal Cutaway view (retract front body cap + lift disc & stem slightly to reveal seat + PTFE + spring)
    parts_map["Corpo_Tampa_Corte"].hide_render = True
    parts_map["Placa_STarif_Frente"].hide_render = True
    for k in ("Obturador_Bronze", "Vedacao_Obturador_PTFE", "Haste_Inox", "Volante_Aluminio", "Porca_Volante_Inox"):
        parts_map[k].location.z += 0.036
    aim((0.18, -1.18, 0.30), (0.0, 0.0, 0.24), 58.0)
    scene.render.filepath = str(RENDER_DIR / "blender-corte-longitudinal.png")
    bpy.ops.render.render(write_still=True)
    for k in ("Obturador_Bronze", "Vedacao_Obturador_PTFE", "Haste_Inox", "Volante_Aluminio", "Porca_Volante_Inox"):
        parts_map[k].location.z -= 0.036

    # Restore before GLB export and remove render helpers
    parts_map["Corpo_Tampa_Corte"].location = (0.0, 0.0, 0.0)
    parts_map["Corpo_Tampa_Corte"].hide_render = False
    parts_map["Placa_STarif_Frente"].hide_render = False
    for obj in list(bpy.data.objects):
        if obj.name.startswith("_"):
            bpy.data.objects.remove(obj, do_unlink=True)


def export_glb(path: Path) -> None:
    bpy.ops.export_scene.gltf(
        filepath=str(path),
        export_format="GLB",
        export_yup=True,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_tangents=True,
        export_materials="EXPORT",
        export_image_format="WEBP",
        export_image_quality=80,
        export_draco_mesh_compression_enable=False,
        export_extras=True,
    )
    print("EXPORTED GLB:", path, "bytes=", path.stat().st_size)


def main() -> None:
    glbs_only = "--glbs-only" in sys.argv
    reset_scene()
    _, parts_map = assemble_valve()
    for obj in parts_map.values():
        finalize_sharp_edges_and_uv(obj)
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT_BLEND))

    export_glb(GLB_DIR / "s-tarif-criogenico-desktop.glb")

    # Mobile variant: reload clean pre-split blend, decimate, then edge-split & UV
    bpy.ops.wm.open_mainfile(filepath=str(OUT_BLEND))
    mob_map = {o.name: o for o in bpy.data.objects if o.type == "MESH" and not o.name.startswith("Placa_")}
    decimate_coils(mob_map, coil_ratio=0.45, handwheel_ratio=0.50)
    for o in mob_map.values():
        clean_mesh_and_uv(o)
        finalize_sharp_edges_and_uv(o)
    export_glb(GLB_DIR / "s-tarif-criogenico-mobile.glb")

    if glbs_only:
        return

    bpy.ops.wm.open_mainfile(filepath=str(OUT_BLEND))
    reloaded = {o.name: o for o in bpy.data.objects if o.type == "MESH"}
    setup_studio_lighting()
    render_shots(reloaded)


if __name__ == "__main__":
    main()
