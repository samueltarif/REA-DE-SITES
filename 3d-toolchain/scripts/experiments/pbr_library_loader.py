"""Builds Blender Principled BSDF materials from downloaded CC0 PBR texture packs."""

from __future__ import annotations
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))

from pathlib import Path
from typing import Any

import bpy

TEX_ORIG_ROOT = Path(RAIZ + "/biblioteca-3d/texturas/originais")


def _find_map(folder: Path, suffixes: tuple[str, ...]) -> Path | None:
    if not folder.exists():
        return None
    for p in sorted(folder.iterdir()):
        if not p.is_file():
            continue
        low = p.name.lower()
        if any(low.endswith(s) for s in suffixes):
            return p
    return None


def build_cc0_pbr_material(
    name: str,
    pack_dir_name: str,
    uv_scale: float = 3.5,
    use_box_mapping: bool = True,
    tint_rgba: tuple[float, float, float, float] | None = None,
    tint_mix: float = 0.0,
    metallic_override: float | None = None,
    rough_min: float = 0.12,
    rough_max: float = 0.45,
    normal_strength: float = 0.45,
    anisotropy: float = 0.0,
    specular_ior: float = 0.5,
) -> bpy.types.Material:
    folder = TEX_ORIG_ROOT / pack_dir_name
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Anisotropic"].default_value = anisotropy
    bsdf.inputs["Specular IOR Level"].default_value = specular_ior
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (uv_scale, uv_scale, uv_scale)
    nt.links.new(tc.outputs["Object" if use_box_mapping else "UV"], mp.inputs["Vector"])

    def _load_tex(path: Path, colorspace: str) -> Any:
        node = nt.nodes.new("ShaderNodeTexImage")
        img = bpy.data.images.load(str(path), check_existing=True)
        img.colorspace_settings.name = colorspace
        node.image = img
        if use_box_mapping:
            node.projection = "BOX"
            node.projection_blend = 0.25
        nt.links.new(mp.outputs["Vector"], node.inputs["Vector"])
        return node

    c_path = _find_map(folder, ("_color.jpg", "_color.png", "_diff_2k.jpg"))
    r_path = _find_map(folder, ("_roughness.jpg", "_roughness.png", "_rough_2k.jpg"))
    m_path = _find_map(folder, ("_metalness.jpg", "_metalness.png", "_metal_2k.jpg"))
    n_path = _find_map(folder, ("_normalgl.jpg", "_normalgl.png", "_nor_gl_2k.jpg"))

    if c_path and tint_rgba and tint_mix > 0.0:
        c_node = _load_tex(c_path, "sRGB")
        mix = nt.nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        in_a = next(s for s in mix.inputs if s.name == "A" and s.type == "RGBA")
        in_b = next(s for s in mix.inputs if s.name == "B" and s.type == "RGBA")
        out_r = next(s for s in mix.outputs if s.type == "RGBA")
        mix.inputs[0].default_value = tint_mix
        in_b.default_value = tint_rgba
        nt.links.new(c_node.outputs["Color"], in_a)
        nt.links.new(out_r, bsdf.inputs["Base Color"])
    elif c_path:
        c_node = _load_tex(c_path, "sRGB")
        nt.links.new(c_node.outputs["Color"], bsdf.inputs["Base Color"])
    elif tint_rgba:
        bsdf.inputs["Base Color"].default_value = tint_rgba

    if metallic_override is not None:
        bsdf.inputs["Metallic"].default_value = metallic_override
    elif m_path:
        m_node = _load_tex(m_path, "Non-Color")
        nt.links.new(m_node.outputs["Color"], bsdf.inputs["Metallic"])

    if r_path:
        r_node = _load_tex(r_path, "Non-Color")
        mr = nt.nodes.new("ShaderNodeMapRange")
        mr.inputs["From Min"].default_value = 0.0
        mr.inputs["From Max"].default_value = 1.0
        mr.inputs["To Min"].default_value = rough_min
        mr.inputs["To Max"].default_value = rough_max
        nt.links.new(r_node.outputs["Color"], mr.inputs["Value"])
        nt.links.new(mr.outputs["Result"], bsdf.inputs["Roughness"])
    else:
        bsdf.inputs["Roughness"].default_value = (rough_min + rough_max) * 0.5

    if n_path and normal_strength > 0.0:
        n_node = _load_tex(n_path, "Non-Color")
        nmap = nt.nodes.new("ShaderNodeNormalMap")
        nmap.inputs["Strength"].default_value = normal_strength
        nt.links.new(n_node.outputs["Color"], nmap.inputs["Color"])
        nt.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])

    return mat
