"""Procedural PBR stainless steel texture generator and Blender Principled BSDF builder."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import bpy
import numpy as np


def _save_array_png(arr_rgba_u8: np.ndarray, filepath: Path, colorspace: str) -> bpy.types.Image:
    """Create a Blender image, configure colorspace/alpha BEFORE writing pixels, save PNG, verify and pack."""
    h, w, c = arr_rgba_u8.shape
    if c == 3:
        rgba = np.ones((h, w, 4), dtype=np.uint8) * 255
        rgba[..., :3] = arr_rgba_u8
        arr_rgba_u8 = rgba
    has_transparency = bool(np.any(arr_rgba_u8[..., 3] < 255))
    img = bpy.data.images.new(filepath.stem, width=w, height=h, alpha=has_transparency, float_buffer=False)
    # Must set colorspace BEFORE foreach_set; changing it afterwards resets the Blender 5.3 pixel buffer to black.
    img.colorspace_settings.name = colorspace
    img.alpha_mode = "STRAIGHT" if has_transparency else "NONE"
    img.filepath_raw = str(filepath)
    img.file_format = "PNG"

    flat = (arr_rgba_u8.astype(np.float32) / 255.0).ravel()
    img.pixels.foreach_set(flat)
    img.update()
    img.save()

    if float(arr_rgba_u8[..., :3].mean()) > 0.0:
        check = np.empty(h * w * 4, dtype=np.float32)
        img.pixels.foreach_get(check)
        if float(check.reshape((h, w, 4))[..., :3].mean()) <= 0.0:
            raise RuntimeError(f"Saved PBR image buffer became black unexpectedly: {filepath}")

    img.pack()
    return img


def _height_to_normal_rgba(height: np.ndarray, strength: float) -> np.ndarray:
    gx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * 0.5 * strength
    gy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * 0.5 * strength
    nx, ny, nz = -gx, -gy, np.ones_like(height)
    inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz)
    rgb = np.stack([(nx * inv_len * 0.5 + 0.5), (ny * inv_len * 0.5 + 0.5), (nz * inv_len * 0.5 + 0.5)], axis=-1)
    rgba = np.ones((height.shape[0], height.shape[1], 4), dtype=np.uint8) * 255
    rgba[..., :3] = np.clip(rgb * 255.0, 0, 255).astype(np.uint8)
    return rgba


def _gray_to_rgba(gray_01: np.ndarray) -> np.ndarray:
    v = np.clip(gray_01 * 255.0, 0, 255).astype(np.uint8)
    rgba = np.ones((gray_01.shape[0], gray_01.shape[1], 4), dtype=np.uint8) * 255
    rgba[..., 0] = v
    rgba[..., 1] = v
    rgba[..., 2] = v
    return rgba


def generate_stainless_textures(tex_dir: Path, size: int = 1024) -> dict[str, tuple[bpy.types.Image, bpy.types.Image]]:
    tex_dir.mkdir(parents=True, exist_ok=True)
    rng = np.random.default_rng(42)

    # 1. Machined concentric lathe grooves
    coords = np.linspace(-1.0, 1.0, size, dtype=np.float32)
    xx, yy = np.meshgrid(coords, coords)
    rr = np.sqrt(xx * xx + yy * yy)
    radial_noise = rng.normal(0.0, 0.08, size=(size,)).astype(np.float32)
    r_idx = np.clip((rr * (size * 0.5)).astype(np.int32), 0, size - 1)
    lathe_wave = np.sin(rr * 240.0 * np.pi) * 0.35 + radial_noise[r_idx]
    lathe_rough = np.clip(0.21 + lathe_wave * 0.055, 0.14, 0.30)
    lathe_height = lathe_wave * 0.5 + 0.5

    # 2. Linear brushed stainless micro-grooves
    row_streaks = rng.normal(0.0, 0.5, size=(size, 1)).astype(np.float32)
    fine_grain = rng.normal(0.0, 0.14, size=(size, size)).astype(np.float32)
    brushed_pattern = np.sin(yy * 180.0 * np.pi) * 0.22 + row_streaks * 0.55 + fine_grain * 0.25
    brushed_rough = np.clip(0.29 + brushed_pattern * 0.07, 0.20, 0.42)
    brushed_height = brushed_pattern * 0.5 + 0.5

    return {
        "Mat_Inox_Usinado": (
            _save_array_png(_gray_to_rgba(lathe_rough), tex_dir / "inox_usinado_roughness.png", "Non-Color"),
            _save_array_png(_height_to_normal_rgba(lathe_height, 1.8), tex_dir / "inox_usinado_normal.png", "Non-Color"),
        ),
        "Mat_Inox_Escovado": (
            _save_array_png(_gray_to_rgba(brushed_rough), tex_dir / "inox_escovado_roughness.png", "Non-Color"),
            _save_array_png(_height_to_normal_rgba(brushed_height, 2.4), tex_dir / "inox_escovado_normal.png", "Non-Color"),
        ),
    }


def build_stainless_material(
    name: str,
    base_color_linear: tuple[float, float, float, float],
    anisotropic: float,
    rough_img: bpy.types.Image,
    normal_img: bpy.types.Image,
    normal_strength: float,
) -> bpy.types.Material:
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = base_color_linear
    bsdf.inputs["Metallic"].default_value = 1.0
    bsdf.inputs["Specular IOR Level"].default_value = 0.55
    bsdf.inputs["Anisotropic"].default_value = anisotropic

    uv = nt.nodes.new("ShaderNodeTexCoord")
    mapping = nt.nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (12.0, 12.0, 12.0)
    nt.links.new(uv.outputs["UV"], mapping.inputs["Vector"])

    tex_rough = nt.nodes.new("ShaderNodeTexImage")
    tex_rough.image = rough_img
    nt.links.new(mapping.outputs["Vector"], tex_rough.inputs["Vector"])
    nt.links.new(tex_rough.outputs["Color"], bsdf.inputs["Roughness"])

    tex_norm = nt.nodes.new("ShaderNodeTexImage")
    tex_norm.image = normal_img
    norm_node = nt.nodes.new("ShaderNodeNormalMap")
    norm_node.inputs["Strength"].default_value = normal_strength
    nt.links.new(mapping.outputs["Vector"], tex_norm.inputs["Vector"])
    nt.links.new(tex_norm.outputs["Color"], norm_node.inputs["Color"])
    nt.links.new(norm_node.outputs["Normal"], bsdf.inputs["Normal"])

    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def create_and_export_material_specs(tex_dir: Path, lib_mat_dir: Path) -> dict[str, bpy.types.Material]:
    tex_dir.mkdir(parents=True, exist_ok=True)
    lib_mat_dir.mkdir(parents=True, exist_ok=True)
    textures = generate_stainless_textures(tex_dir)

    mat_machined = build_stainless_material(
        "Mat_Inox_Usinado",
        (0.72, 0.74, 0.78, 1.0),
        0.30,
        textures["Mat_Inox_Usinado"][0],
        textures["Mat_Inox_Usinado"][1],
        0.20,
    )
    mat_brushed = build_stainless_material(
        "Mat_Inox_Escovado",
        (0.62, 0.65, 0.69, 1.0),
        0.55,
        textures["Mat_Inox_Escovado"][0],
        textures["Mat_Inox_Escovado"][1],
        0.26,
    )

    specs: list[tuple[str, dict[str, Any]]] = [
        ("inox-usinado.json", {
            "id": "Mat_Inox_Usinado", "label": "Aço Inox Usinado", "baseColorLinear": [0.66, 0.69, 0.73],
            "metallic": 1.0, "roughnessRange": [0.14, 0.30], "anisotropicBlender": 0.35,
            "normalStrength": 0.32, "gltfDirectProperties": ["baseColorFactor", "metallicFactor", "roughnessTexture", "normalTexture"],
            "webReproduction": ["anisotropy", "envMapIntensity", "PMREM"],
        }),
        ("inox-escovado.json", {
            "id": "Mat_Inox_Escovado", "label": "Aço Inox Escovado", "baseColorLinear": [0.56, 0.59, 0.64],
            "metallic": 1.0, "roughnessRange": [0.20, 0.42], "anisotropicBlender": 0.65,
            "normalStrength": 0.42, "gltfDirectProperties": ["baseColorFactor", "metallicFactor", "roughnessTexture", "normalTexture"],
            "webReproduction": ["anisotropy", "envMapIntensity", "PMREM"],
        }),
    ]
    for fname, payload in specs:
        (lib_mat_dir / fname).write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")

    return {"Mat_Inox_Usinado": mat_machined, "Mat_Inox_Escovado": mat_brushed}
