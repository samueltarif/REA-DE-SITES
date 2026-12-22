"""Cinematic dark-studio lighting setup and macro/hero reference renderer in Blender."""

from __future__ import annotations

import json
import math
from pathlib import Path

import bpy
from mathutils import Vector


def _build_studio_world() -> bpy.types.World:
    world = bpy.data.worlds.new("Flange_Studio_World")
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()

    tex_coord = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tex_coord.outputs["Generated"], sep.inputs["Vector"])

    # Smooth studio softbox gradient (high-key overhead + horizon key for bright machined steel)
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.interpolation = "EASE"
    elems = ramp.color_ramp.elements
    elems[0].position = 0.08
    elems[0].color = (0.09, 0.10, 0.12, 1.0)
    elems[1].position = 0.42
    elems[1].color = (0.38, 0.41, 0.46, 1.0)
    e2 = ramp.color_ramp.elements.new(0.55)
    e2.color = (1.15, 1.20, 1.28, 1.0)
    e3 = ramp.color_ramp.elements.new(0.72)
    e3.color = (0.92, 0.96, 1.02, 1.0)
    e4 = ramp.color_ramp.elements.new(0.90)
    e4.color = (1.65, 1.63, 1.58, 1.0)
    nt.links.new(sep.outputs["Z"], ramp.inputs["Fac"])

    bg_refl = nt.nodes.new("ShaderNodeBackground")
    bg_refl.inputs["Strength"].default_value = 1.25
    nt.links.new(ramp.outputs["Color"], bg_refl.inputs["Color"])

    bg_cam = nt.nodes.new("ShaderNodeBackground")
    bg_cam.inputs["Color"].default_value = (0.014, 0.016, 0.020, 1.0)
    bg_cam.inputs["Strength"].default_value = 1.0

    lp = nt.nodes.new("ShaderNodeLightPath")
    mix = nt.nodes.new("ShaderNodeMixShader")
    out = nt.nodes.new("ShaderNodeOutputWorld")
    nt.links.new(lp.outputs["Is Camera Ray"], mix.inputs["Fac"])
    nt.links.new(bg_refl.outputs["Background"], mix.inputs[1])
    nt.links.new(bg_cam.outputs["Background"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])
    return world


def _aim_object(obj: bpy.types.Object, target: tuple[float, float, float]) -> None:
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def _add_area_light(
    name: str,
    location: tuple[float, float, float],
    target: tuple[float, float, float],
    energy: float,
    size: float,
    color: tuple[float, float, float],
) -> bpy.types.Object:
    ldata = bpy.data.lights.new(name, type="AREA")
    ldata.energy = energy
    ldata.size = size
    ldata.color = color
    lobj = bpy.data.objects.new(name, ldata)
    bpy.context.scene.collection.objects.link(lobj)
    lobj.location = location
    _aim_object(lobj, target)
    return lobj


def setup_studio_and_render(evidences_dir: Path, lighting_dir: Path) -> dict[str, str]:
    evidences_dir.mkdir(parents=True, exist_ok=True)
    lighting_dir.mkdir(parents=True, exist_ok=True)
    scene = bpy.context.scene
    scene.world = _build_studio_world()

    # Matte dark studio plinth under Z = 0
    bpy.ops.mesh.primitive_plane_add(size=1.4, location=(0.0, 0.0, -0.0004))
    floor = bpy.data.objects[bpy.context.view_layer.objects.active.name]
    floor.name = "Studio_Floor"
    fmat = bpy.data.materials.new("Mat_Studio_Floor")
    fmat.use_nodes = True
    fbsdf = next(n for n in fmat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    fbsdf.inputs["Base Color"].default_value = (0.012, 0.013, 0.016, 1.0)
    fbsdf.inputs["Metallic"].default_value = 0.02
    fbsdf.inputs["Roughness"].default_value = 0.78
    floor.data.materials.append(fmat)

    target = (0.0, 0.0, 0.022)
    _add_area_light("Key_Softbox", (0.34, -0.32, 0.42), target, energy=6.5, size=0.55, color=(1.0, 0.98, 0.95))
    _add_area_light("Rim_Cool", (-0.34, 0.28, 0.26), target, energy=5.5, size=0.35, color=(0.86, 0.92, 1.0))
    _add_area_light("Fill_Left", (-0.30, -0.26, 0.18), target, energy=2.8, size=0.60, color=(0.92, 0.95, 1.0))

    cam_data = bpy.data.cameras.new("Studio_Cam")
    cam_data.lens = 55.0
    cam_data.clip_start = 0.005
    cam = bpy.data.objects.new("Studio_Cam", cam_data)
    scene.collection.objects.link(cam)
    scene.camera = cam

    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x = 1280
    scene.render.resolution_y = 720
    scene.render.resolution_percentage = 100
    try:
        scene.view_settings.view_transform = "AgX"
        scene.view_settings.look = "AgX - Medium High Contrast"
    except Exception:
        scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = 0.15

    # Hero 3/4 view
    cam.location = (0.23, -0.24, 0.17)
    _aim_object(cam, (0.0, 0.0, 0.022))
    hero_png = evidences_dir / "blender-render-flange-hero.png"
    scene.render.filepath = str(hero_png)
    bpy.ops.render.render(write_still=True)

    # Macro chamfer & raised-face close-up
    cam_data.lens = 75.0
    cam.location = (0.115, -0.115, 0.085)
    _aim_object(cam, (0.038, -0.025, 0.036))
    macro_png = evidences_dir / "blender-render-flange-macro.png"
    scene.render.filepath = str(macro_png)
    bpy.ops.render.render(write_still=True)

    studio_meta = {
        "id": "estudio-flange-cinematografico",
        "engine": scene.render.engine,
        "viewTransform": scene.view_settings.view_transform,
        "exposure": scene.view_settings.exposure,
        "lights": [
            {"name": "Key_Softbox", "energy": 14.0, "sizeM": 0.35},
            {"name": "Rim_Cool", "energy": 11.0, "sizeM": 0.22},
            {"name": "Fill_Left", "energy": 4.5, "sizeM": 0.45},
        ],
    }
    (lighting_dir / "estudio-flange-cinematografico.json").write_text(
        json.dumps(studio_meta, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    return {"hero": str(hero_png), "macro": str(macro_png)}
