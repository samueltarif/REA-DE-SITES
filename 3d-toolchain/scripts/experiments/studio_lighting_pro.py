"""Cycles/EEVEE studio rig with real Poly Haven HDRIs, infinity cyclorama, AgX and area softboxes."""

from __future__ import annotations

import math
from pathlib import Path
from typing import Any

import bmesh
import bpy
from mathutils import Vector


def configure_cycles_agx(samples: int = 96, res_x: int = 1920, res_y: int = 1080, exposure: float = 0.0) -> None:
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.025
    scene.cycles.use_denoising = True
    try:
        scene.cycles.denoiser = "OPENIMAGEDENOID"
    except Exception:
        pass
    scene.cycles.max_bounces = 8
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 4
    scene.cycles.transmission_bounces = 6

    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"

    try:
        scene.view_settings.view_transform = "AgX"
        scene.view_settings.look = "AgX - Medium High Contrast"
    except Exception:
        try:
            scene.view_settings.view_transform = "AgX"
        except Exception:
            scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = exposure


def set_hdri_world(hdri_path: Path, strength: float = 1.0, rot_z_deg: float = 0.0) -> bpy.types.World:
    scene = bpy.context.scene
    world = bpy.data.worlds.new(f"World_{hdri_path.stem}")
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()

    tex_coord = nt.nodes.new("ShaderNodeTexCoord")
    mapping = nt.nodes.new("ShaderNodeMapping")
    mapping.inputs["Rotation"].default_value = (0.0, 0.0, math.radians(rot_z_deg))
    env = nt.nodes.new("ShaderNodeTexEnvironment")
    env.image = bpy.data.images.load(str(hdri_path), check_existing=True)
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Strength"].default_value = strength
    out = nt.nodes.new("ShaderNodeOutputWorld")

    nt.links.new(tex_coord.outputs["Generated"], mapping.inputs["Vector"])
    nt.links.new(mapping.outputs["Vector"], env.inputs["Vector"])
    nt.links.new(env.outputs["Color"], bg.inputs["Color"])
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])
    scene.world = world
    return world


def add_infinity_backdrop(z_floor: float, size_xy: float = 4.0, dark: bool = True) -> bpy.types.Object:
    bm = bmesh.new()
    # Curved cyclorama sweep: flat floor up to Y = +0.55*size, then smooth arc upward
    cols = 12
    prof_pts: list[tuple[float, float]] = [
        (-size_xy * 0.65, 0.0),
        (0.0, 0.0),
        (size_xy * 0.28, 0.0),
    ]
    r_curve = size_xy * 0.28
    for i in range(1, 10):
        ang = (math.pi * 0.5) * (i / 9.0)
        prof_pts.append((size_xy * 0.28 + math.sin(ang) * r_curve, r_curve - math.cos(ang) * r_curve))
    prof_pts.append((size_xy * 0.56, r_curve + size_xy * 0.35))

    rows: list[list[bmesh.types.BMVert]] = []
    for py, pz in prof_pts:
        row = []
        for c in range(cols + 1):
            px = (-0.5 + c / cols) * size_xy * 1.4
            row.append(bm.verts.new((px, py, z_floor + pz)))
        rows.append(row)
    for r_idx in range(len(rows) - 1):
        for c_idx in range(cols):
            bm.faces.new((rows[r_idx][c_idx], rows[r_idx][c_idx + 1], rows[r_idx + 1][c_idx + 1], rows[r_idx + 1][c_idx]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for f in bm.faces:
        f.smooth = True

    mesh = bpy.data.meshes.new("Cyclorama_Mesh")
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new("Studio_Cyclorama", mesh)
    bpy.context.scene.collection.objects.link(obj)

    mat = bpy.data.materials.new("Mat_Cyclorama")
    mat.use_nodes = True
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (0.012, 0.014, 0.018, 1.0) if dark else (0.76, 0.77, 0.79, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.72 if dark else 0.88
    bsdf.inputs["Specular IOR Level"].default_value = 0.18 if dark else 0.25
    obj.data.materials.append(mat)
    return obj


def aim_at(obj: bpy.types.Object, target: tuple[float, float, float]) -> None:
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def add_area_light(
    name: str,
    loc: tuple[float, float, float],
    target: tuple[float, float, float],
    energy: float,
    size: float,
    color: tuple[float, float, float] = (1.0, 1.0, 1.0),
) -> bpy.types.Object:
    ldata = bpy.data.lights.new(name=name, type="AREA")
    ldata.energy = energy
    ldata.size = size
    ldata.shape = "RECTANGLE"
    ldata.size_y = size * 0.65
    ldata.color = color
    lobj = bpy.data.objects.new(name, ldata)
    bpy.context.scene.collection.objects.link(lobj)
    lobj.location = loc
    aim_at(lobj, target)
    return lobj


def setup_camera(
    loc: tuple[float, float, float],
    target: tuple[float, float, float],
    lens_mm: float = 85.0,
    use_dof: bool = False,
    fstop: float = 5.6,
) -> bpy.types.Object:
    cdata = bpy.data.cameras.new("ProductCam")
    cdata.lens = lens_mm
    cdata.clip_start = 0.002
    cdata.clip_end = 100.0
    if use_dof:
        cdata.dof.use_dof = True
        cdata.dof.focus_distance = (Vector(target) - Vector(loc)).length
        cdata.dof.aperture_fstop = fstop
    cam = bpy.data.objects.new("ProductCam", cdata)
    bpy.context.scene.collection.objects.link(cam)
    cam.location = loc
    aim_at(cam, target)
    bpy.context.scene.camera = cam
    return cam


def compute_scene_bounds(meshes: list[bpy.types.Object]) -> tuple[Vector, Vector, Vector]:
    mins = Vector((float("inf"), float("inf"), float("inf")))
    maxs = Vector((float("-inf"), float("-inf"), float("-inf")))
    for obj in meshes:
        for c in obj.bound_box:
            wc = obj.matrix_world @ Vector(c)
            mins.x, mins.y, mins.z = min(mins.x, wc.x), min(mins.y, wc.y), min(mins.z, wc.z)
            maxs.x, maxs.y, maxs.z = max(maxs.x, wc.x), max(maxs.y, wc.y), max(maxs.z, wc.z)
    center = (mins + maxs) * 0.5
    return mins, maxs, center
