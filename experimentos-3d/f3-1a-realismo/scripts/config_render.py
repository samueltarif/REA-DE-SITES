"""Configuracoes de renderizacao Cycles CPU/OIDN, AgX e cameras de estudio."""
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))
import math
import bpy
from mathutils import Vector

HDRI_DIR = RAIZ + "/biblioteca-3d/iluminacao/hdri"
TEX_DIR = RAIZ + "/experimentos-3d/f3-1a-realismo/textures"
BLEND_DIR = RAIZ + "/experimentos-3d/f3-1a-realismo/blend"
PREVIEW_DIR = RAIZ + "/experimentos-3d/f3-1a-realismo/previews"
RENDERS_DIR = RAIZ + "/docs/missao-f3-1a-realismo-3d/renders"
COMP_DIR = RAIZ + "/docs/missao-f3-1a-realismo-3d/comparativos"
LIB_TEX_DIR = RAIZ + "/biblioteca-3d/texturas/originais"
LIB_VFX_DIR = RAIZ + "/biblioteca-3d/vfx"


def reset_scene():
    """Limpa a cena atual para construcao deterministica."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = 0.1
    return scene


def setup_cycles(scene, width=720, height=720, samples=28, preview=True):
    """Configura Cycles CPU com OIDN, AgX e saltos de transparencia."""
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.04 if preview else 0.02
    scene.cycles.use_denoising = True
    scene.cycles.denoiser = "OPENIMAGEDENOISE"
    scene.cycles.denoising_input_passes = "RGB_ALBEDO_NORMAL"
    scene.cycles.max_bounces = 12 if preview else 16
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 6 if preview else 8
    scene.cycles.transmission_bounces = 12 if preview else 16
    scene.cycles.transparent_max_bounces = 14 if preview else 16
    scene.cycles.volume_bounces = 2
    scene.cycles.caustics_reflective = False
    scene.cycles.caustics_refractive = False
    scene.cycles.sample_clamp_indirect = 6.0
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.view_settings.exposure = 0.0


def get_or_create_collection(name, parent=None):
    """Cria ou retorna uma colecao na cena."""
    if name in bpy.data.collections:
        return bpy.data.collections[name]
    col = bpy.data.collections.new(name)
    root = parent if parent else bpy.context.scene.collection
    root.children.link(col)
    return col


def link_to_collection(obj, col):
    """Move um objeto exclusivamente para a colecao alvo."""
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)


def look_at(obj, target_vec):
    """Orienta objeto ou camera para um ponto alvo no espaco 3D."""
    direction = Vector(target_vec) - obj.location
    rot_quat = direction.to_track_quat("-Z", "Y")
    obj.rotation_euler = rot_quat.to_euler()


def create_camera(name, location, target, lens_mm=85.0, fstop=5.6, dof=False):
    """Cria camera fotografica com lente fisica e opcional DOF."""
    cam_data = bpy.data.cameras.new(name)
    cam_data.lens = lens_mm
    cam_data.sensor_width = 36.0
    cam_data.clip_start = 0.05
    cam_data.clip_end = 100.0
    if dof:
        cam_data.dof.use_dof = True
        cam_data.dof.focus_distance = (Vector(target) - Vector(location)).length
        cam_data.dof.aperture_fstop = fstop
    cam_obj = bpy.data.objects.new(name, cam_data)
    bpy.context.scene.collection.objects.link(cam_obj)
    cam_obj.location = Vector(location)
    look_at(cam_obj, target)
    bpy.context.scene.camera = cam_obj
    return cam_obj


def add_clay_override(scene, hex_color=(0.38, 0.36, 0.43, 1.0)):
    """Cria material neutro de argila equilibrado para inspecao geometrica pura."""
    mat = bpy.data.materials.new("Clay_Neutro")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = hex_color
    bsdf.inputs["Roughness"].default_value = 0.46
    bsdf.inputs["Specular IOR Level"].default_value = 0.30
    scene.view_layers[0].material_override = mat
    scene.view_settings.exposure = -0.65
    return mat


def clear_override(scene):
    """Remove material override de argila."""
    scene.view_layers[0].material_override = None
    scene.view_settings.exposure = 0.15


def render_to(scene, filepath):
    """Renderiza a cena para o caminho informado."""
    scene.render.filepath = filepath
    bpy.ops.render.render(write_still=True)
