"""M-F2: mesma cena no Blender Cycles (EXR linear). Uso: blender -b --factory-startup --python cycles.py [-- esferas]"""
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))
import json, sys
from pathlib import Path
import bpy
from mathutils import Vector
ROOT = Path(RAIZ); OUT = ROOT / "docs/missao-f2-valvula-v3"
cfg = json.loads((OUT / "cena/cena.json").read_text())
yup = lambda p: Vector((p[0], -p[2], p[1]))
bpy.ops.wm.read_factory_settings(use_empty=True)
if "esferas" in sys.argv:
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=1.0)
    bpy.ops.object.shade_smooth()
    bpy.ops.export_scene.gltf(filepath=str(ROOT / cfg["esferas"]), export_format="GLB", export_yup=True)
    sys.exit(0)
sc = bpy.context.scene
bpy.ops.import_scene.gltf(filepath=str(ROOT / cfg["glb"]))
valve = [o for o in bpy.data.objects if o.type == "MESH"]
mats = {o.active_material.name: o.active_material for o in valve}
bpy.ops.import_scene.gltf(filepath=str(ROOT / cfg["esferas"]))
base = [o for o in bpy.data.objects if o.type == "MESH" and o not in valve][0]
def simple(name, col, metal, rough, spec):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*col, 1); b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rough; b.inputs["Specular IOR Level"].default_value = spec; return m
def sphere(mat):
    o = bpy.data.objects.new("esf", base.data.copy()); sc.collection.objects.link(o)
    o.data.materials.clear(); o.data.materials.append(mat); return o
base.hide_render = True
chrome, gray = sphere(simple("Cromo", (.9,) * 3, 1, 0, .5)), sphere(simple("Cinza", (.18,) * 3, 0, 1, 0))
sw = []
for i, n in enumerate(cfg["amostras"]):
    o = sphere(mats[n]); o.location = yup(((i % 5 - 2) * .62, .62 if i < 5 else -.1, 0)); o.scale = (.27,) * 3; sw.append(o)
w = bpy.data.worlds.new("W"); sc.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear()
env = nt.nodes.new("ShaderNodeTexEnvironment"); env.image = bpy.data.images.load(str(ROOT / cfg["hdri"]))
bg = nt.nodes.new("ShaderNodeBackground"); bg.inputs["Strength"].default_value = cfg["intensidadeAmbiente"]; ow = nt.nodes.new("ShaderNodeOutputWorld")
nt.links.new(env.outputs[0], bg.inputs[0]); nt.links.new(bg.outputs[0], ow.inputs[0])
cd = bpy.data.cameras.new("C"); cam = bpy.data.objects.new("C", cd); sc.collection.objects.link(cam); sc.camera = cam
r = sc.render; r.engine = "CYCLES"; r.resolution_x, r.resolution_y = cfg["resolucao"]; r.film_transparent = True
sc.cycles.device = "CPU"; sc.cycles.samples = 128; sc.cycles.use_denoising = True
sc.view_settings.view_transform = "Standard"; r.image_settings.file_format = "OPEN_EXR"; r.image_settings.color_depth = "32"
import math
def pose(nome):
    q = cfg["quadros"][nome]; cam.location = yup(q["pos"]); cam.rotation_euler = (yup(q["alvo"]) - cam.location).to_track_quat("-Z", "Y").to_euler()
    cd.sensor_fit = "VERTICAL"; cd.angle = math.radians(q["fov"]); cd.clip_start = .01
    for o in valve: o.hide_render = nome == "amostras" or (q["corte"] and o.name == "Corpo_Tampa_Corte")
    for o in sw: o.hide_render = nome != "amostras"
    for o, k in ((chrome, "cromo"), (gray, "cinza")):
        d = q.get(k); o.hide_render = not d
        if d: o.location = yup(d[:3]); o.scale = (d[3],) * 3
def emit(kind):
    for m in bpy.data.materials:
        if not m.use_nodes: continue
        nt = m.node_tree; b = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
        out = next((n for n in nt.nodes if n.type == "OUTPUT_MATERIAL" and n.is_active_output), None)
        if not b or not out: continue
        e = nt.nodes.new("ShaderNodeEmission"); s = b.inputs["Roughness" if kind == "rough" else "Base Color"]
        if s.is_linked: nt.links.new(s.links[0].from_socket, e.inputs[0])
        else:
            v = s.default_value; e.inputs[0].default_value = (v,) * 3 + (1,) if kind == "rough" else tuple(v)
        nt.links.new(e.outputs[0], out.inputs["Surface"])
ISO = "isolado" in sys.argv  # pecas e esferas visiveis so para a camera: mesmo modelo de luz do WebGL (ambiente direto, sem oclusao/inter-reflexao)
if ISO:
    for o in bpy.data.objects:
        if o.type == "MESH": o.visible_diffuse = o.visible_glossy = o.visible_shadow = o.visible_transmission = False
for n in cfg["quadros"]:
    pose(n); r.filepath = str(OUT / f"bruto/cycles_{n}_luz{'_iso' if ISO else ''}.exr"); bpy.ops.render.render(write_still=True)
if ISO: sys.exit(0)
sc.cycles.samples = 16; sc.cycles.use_denoising = False; bg.inputs["Strength"].default_value = 0
for kind in ("rough", "albedo"):
    emit(kind)
    for n in cfg["quadros"]:
        pose(n); r.filepath = str(OUT / f"bruto/cycles_{n}_{kind}.exr"); bpy.ops.render.render(write_still=True)
print("CYCLES OK")
