"""Procedural 1024x1024 PBR texture maps and materials for the conceptual Series V-08 valve."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import bpy
import numpy as np
from pbr_metals import (
    _gray_to_rgba,
    _height_to_normal_rgba,
    _save_array_png,
    build_stainless_material,
    create_and_export_material_specs,
)


def _build_pbr_mat(
    name: str,
    rgba: tuple[float, float, float, float],
    metallic: float,
    anisotropic: float,
    uv_scale: float,
    rough_img: bpy.types.Image,
    normal_img: bpy.types.Image,
    normal_strength: float,
) -> bpy.types.Material:
    mat = build_stainless_material(name, rgba, anisotropic, rough_img, normal_img, normal_strength)
    for node in mat.node_tree.nodes:
        if node.type == "BSDF_PRINCIPLED":
            node.inputs["Metallic"].default_value = metallic
            if metallic < 0.2:
                node.inputs["Specular IOR Level"].default_value = 0.24
        elif node.type == "MAPPING":
            node.inputs["Scale"].default_value = (uv_scale, uv_scale, uv_scale)
    return mat


def _save_pair(
    prefix: str,
    tex_dir: Path,
    rough_01: np.ndarray,
    height_01: np.ndarray,
    normal_strength: float,
) -> tuple[bpy.types.Image, bpy.types.Image]:
    r_img = _save_array_png(_gray_to_rgba(rough_01), tex_dir / f"{prefix}_roughness.png", "Non-Color")
    n_img = _save_array_png(_height_to_normal_rgba(height_01, normal_strength), tex_dir / f"{prefix}_normal.png", "Non-Color")
    return r_img, n_img


def create_valve_materials(tex_dir: Path, lib_mat_dir: Path) -> dict[str, bpy.types.Material]:
    tex_dir.mkdir(parents=True, exist_ok=True)
    lib_mat_dir.mkdir(parents=True, exist_ok=True)
    base_metals = create_and_export_material_specs(tex_dir, lib_mat_dir)

    size = 1024
    rng = np.random.default_rng(108)
    coords = np.linspace(-1.0, 1.0, size, dtype=np.float32)
    xx, yy = np.meshgrid(coords, coords)
    rr = np.sqrt(xx * xx + yy * yy)

    cast_grain = rng.normal(0.0, 0.35, size=(size, size)).astype(np.float32)
    cast_pitting = np.sin(xx * 90.0 * np.pi) * np.cos(yy * 90.0 * np.pi) * 0.25 + cast_grain * 0.75
    cast_rough = np.clip(0.41 + cast_pitting * 0.05, 0.35, 0.47)
    cast_r, cast_n = _save_pair("cast_bronze", tex_dir, cast_rough, cast_pitting * 0.5 + 0.5, 2.2)

    brass_wave = np.sin(rr * 220.0 * np.pi) * 0.42 + rng.normal(0.0, 0.14, size=(size, size)).astype(np.float32)
    brass_rough = np.clip(0.28 + brass_wave * 0.04, 0.23, 0.34)
    brass_r, brass_n = _save_pair("machined_brass", tex_dir, brass_rough, brass_wave * 0.5 + 0.5, 1.6)

    pol_streaks = rng.normal(0.0, 0.22, size=(1, size)).astype(np.float32) + rng.normal(0.0, 0.08, size=(size, size)).astype(np.float32)
    pol_rough = np.clip(0.18 + pol_streaks * 0.025, 0.14, 0.22)
    pol_r, pol_n = _save_pair("inox_polido", tex_dir, pol_rough, pol_streaks * 0.5 + 0.5, 0.9)

    epdm_grain = rng.normal(0.0, 0.30, size=(size, size)).astype(np.float32)
    epdm_rough = np.clip(0.88 + epdm_grain * 0.035, 0.83, 0.93)
    epdm_r, epdm_n = _save_pair("epdm_seal", tex_dir, epdm_rough, epdm_grain * 0.5 + 0.5, 1.4)

    grip_grain = np.sin(xx * 60.0) * 0.18 + rng.normal(0.0, 0.22, size=(size, size)).astype(np.float32)
    grip_rough = np.clip(0.70 + grip_grain * 0.04, 0.64, 0.76)
    grip_r, grip_n = _save_pair("grip_rubber", tex_dir, grip_rough, grip_grain * 0.5 + 0.5, 1.5)

    materials: dict[str, bpy.types.Material] = {
        "Mat_Inox_Usinado": base_metals["Mat_Inox_Usinado"],
        "Mat_Inox_Escovado": base_metals["Mat_Inox_Escovado"],
        "Mat_Inox_Polido": _build_pbr_mat("Mat_Inox_Polido", (0.76, 0.78, 0.82, 1.0), 1.0, 0.22, 8.0, pol_r, pol_n, 0.10),
        "Mat_Valve_CastBronze": _build_pbr_mat("Mat_Valve_CastBronze", (0.48, 0.35, 0.21, 1.0), 0.92, 0.08, 10.0, cast_r, cast_n, 0.24),
        "Mat_Valve_MachinedBrass": _build_pbr_mat("Mat_Valve_MachinedBrass", (0.74, 0.56, 0.27, 1.0), 1.0, 0.35, 10.0, brass_r, brass_n, 0.18),
        "Mat_Valve_Elastomer": _build_pbr_mat("Mat_Valve_Elastomer", (0.04, 0.045, 0.055, 1.0), 0.0, 0.0, 8.0, epdm_r, epdm_n, 0.16),
        "Mat_Valve_GripRubber": _build_pbr_mat("Mat_Valve_GripRubber", (0.13, 0.024, 0.02, 1.0), 0.0, 0.0, 8.0, grip_r, grip_n, 0.16),
    }

    catalog: dict[str, Any] = {
        "pipeline": "freecad-blender-pbr-1024",
        "materials": [
            {"id": "Mat_Valve_CastBronze", "metallic": 0.92, "roughnessRange": [0.35, 0.47], "anisotropy": 0.08},
            {"id": "Mat_Valve_MachinedBrass", "metallic": 1.0, "roughnessRange": [0.23, 0.34], "anisotropy": 0.35},
            {"id": "Mat_Inox_Polido", "metallic": 1.0, "roughnessRange": [0.14, 0.22], "anisotropy": 0.22},
            {"id": "Mat_Valve_Elastomer", "metallic": 0.0, "roughnessRange": [0.83, 0.93], "anisotropy": 0.0},
            {"id": "Mat_Valve_GripRubber", "metallic": 0.0, "roughnessRange": [0.64, 0.76], "anisotropy": 0.0},
        ],
    }
    (lib_mat_dir / "valve-materials.json").write_text(json.dumps(catalog, indent=2, ensure_ascii=False), encoding="utf-8")
    return materials
