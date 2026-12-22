"""M-F4.1 — render Cycles no ângulo equivalente à foto oficial (CR_01321_foto.jpg) para comparar silhuetas.

Uso: blender.exe -b --python render_referencia_v2.py -- <blend> <saida.png> [rotacaoZgraus]
"""
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))
import math
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, RAIZ + "/experimentos-3d/f4-criogenico/blender")
import build_cryo_glbs as v1  # noqa: E402

args = sys.argv[sys.argv.index("--") + 1:]
bpy.ops.wm.open_mainfile(filepath=args[0])
v1.setup_studio_lighting()
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = int(args[3]) if len(args) > 3 else 32
scene.cycles.use_denoising = True
scene.render.resolution_x = scene.render.resolution_y = 900
scene.render.film_transparent = False
cam_d = bpy.data.cameras.new("_RefCam")
cam_d.lens = 85.0
cam = bpy.data.objects.new("_RefCam", cam_d)
scene.collection.objects.link(cam)
scene.camera = cam
# Foto oficial: vista 3/4 pela frente-direita, elevação ~14°, teleobjetiva (pouca perspectiva).
rot = math.radians(float(args[2]) if len(args) > 2 else -28.0)
target = Vector((0.0, 0.0, 0.92))
dist = 5.3
el = math.radians(14.0)
cam.location = target + Vector((math.sin(rot) * math.cos(el), -math.cos(rot) * math.cos(el), math.sin(el))) * dist
cam.rotation_euler = (target - cam.location).to_track_quat("-Z", "Y").to_euler()
scene.render.filepath = args[1]
bpy.ops.render.render(write_still=True)
print("RENDER", args[1])
