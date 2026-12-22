import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))
import math
import os
import bpy
from mathutils import Vector

BLEND_PATH = RAIZ + "/experimentos-3d/f3-3-webgl/blend/s-tarif-webgl-prep.blend"
OUT_DIR = RAIZ + "/docs/missao-f3-3-webgl/comparativos"
HDR_LAVANDA = RAIZ + "/premium-react-engine/public/hdr/studio_small_09_2k.hdr"
HDR_PORCELANA = RAIZ + "/premium-react-engine/public/hdr/studio_small_03_2k.hdr"

# Camera coordinates mapped from Three.js (x, y, z) -> Blender (x, -z, y)
VIEWS = [
    ("01-frontal", (0.0, -3.35, 0.74), (0.0, 0.0, 0.70), 28, (540, 400), False, False),
    ("02-perspectiva", (1.55, -2.55, 1.12), (0.0, 0.0, 0.68), 35, (540, 400), False, False),
    ("03-tampa", (0.75, -1.65, 1.52), (0.0, 0.0, 1.20), 28, (540, 400), False, False),
    ("04-gomas", (0.24, -1.38, 0.90), (0.0, 0.0, 0.85), 24, (540, 400), False, False),
    ("05-rotulo", (0.16, -1.44, 0.56), (0.0, 0.0, 0.54), 25, (540, 400), False, False),
    ("06-transparencia", (0.0, -3.35, 0.74), (0.0, 0.0, 0.70), 28, (540, 400), True, False),
    ("07-aberto", (0.78, -3.15, 1.28), (0.0, 0.0, 0.94), 30, (540, 400), False, True),
    ("08-completa", (-0.25, -4.35, 0.96), (0.0, 0.0, 0.70), 32, (540, 400), False, False),
    ("09-mobile", (0.0, -4.95, 0.88), (0.0, 0.0, 0.66), 34, (360, 640), False, False),
]


def aim_camera(cam_obj, pos, target, fov_deg):
    cam_obj.location = Vector(pos)
    direction = Vector(target) - Vector(pos)
    cam_obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    cam_obj.data.lens_unit = "FOV"
    cam_obj.data.angle = math.radians(fov_deg)


def set_world_hdr(scene, hdr_path, bg_rgb):
    world = scene.world
    if not world or not world.use_nodes:
        return
    for n in world.node_tree.nodes:
        if n.type == "TEX_ENVIRONMENT":
            n.image = bpy.data.images.load(hdr_path, check_existing=True)
        elif n.type == "BACKGROUND":
            if not n.inputs["Color"].is_linked:
                n.inputs["Color"].default_value = (*bg_rgb, 1.0)


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    bpy.ops.wm.open_mainfile(filepath=BLEND_PATH)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 16
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 8
    scene.cycles.transmission_bounces = 6
    scene.cycles.transparent_max_bounces = 6

    cam_obj = scene.camera or bpy.data.objects.get("Camera")
    if cam_obj is None:
        cam_data = bpy.data.cameras.new("RefCam")
        cam_obj = bpy.data.objects.new("RefCam", cam_data)
        scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    lid = bpy.data.objects.get("Pivot_Tampa_Rosca")
    lid_z0 = lid.location.z if lid else 0.0

    for name, pos, tgt, fov, res, is_porcelana, is_open in VIEWS:
        set_world_hdr(
            scene,
            HDR_PORCELANA if is_porcelana else HDR_LAVANDA,
            (0.957, 0.937, 0.984) if is_porcelana else (0.902, 0.863, 0.969),
        )
        if lid:
            lid.location.z = lid_z0 + (0.44 if is_open else 0.0)
            lid.rotation_euler.z = math.pi * 3.2 if is_open else 0.0

        aim_camera(cam_obj, pos, tgt, fov)
        scene.render.resolution_x = res[0]
        scene.render.resolution_y = res[1]
        scene.render.resolution_percentage = 100
        scene.render.filepath = os.path.join(OUT_DIR, f"ref-blender-{name}.png")
        bpy.ops.render.render(write_still=True)

    print("BLENDER_REFS_OK")


if __name__ == "__main__":
    main()
