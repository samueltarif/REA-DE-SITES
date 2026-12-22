"""Controlled Blender 5.3 reproduction of the PBR colorspace_settings / foreach_set bug."""

from __future__ import annotations
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))

import hashlib
import json
import struct
import sys
from pathlib import Path
from typing import Any

import bpy
import numpy as np

BLENDER_SCRIPTS = Path(RAIZ + "/3d-toolchain/scripts/blender")
if str(BLENDER_SCRIPTS) not in sys.path:
    sys.path.insert(0, str(BLENDER_SCRIPTS))

from pbr_metals import _gray_to_rgba, _height_to_normal_rgba, _save_array_png  # noqa: E402

OUT_DIR = Path(RAIZ + "/docs/missao-03-1b-2-pbr-fix/testes")
TMP_DIR = OUT_DIR / "repro_tmp"


def _stats_rgba(arr: np.ndarray) -> dict[str, Any]:
    f = arr.astype(np.float64) / 255.0
    rgb_flat = arr[..., :3].reshape(-1, 3)
    black_pct = float(np.mean(np.all(rgb_flat == 0, axis=1)) * 100.0)
    distinct = int(len(np.unique(rgb_flat.view(np.dtype((np.void, 3))))))
    return {
        "mean": [round(float(f[..., i].mean()), 4) for i in range(4)],
        "std": [round(float(f[..., i].std()), 4) for i in range(4)],
        "min": [int(arr[..., i].min()) for i in range(4)],
        "max": [int(arr[..., i].max()) for i in range(4)],
        "blackRgbPct": round(black_pct, 2),
        "distinctRgb": distinct,
    }


def _img_to_u8(img: bpy.types.Image) -> np.ndarray:
    w, h = img.size[0], img.size[1]
    buf = np.empty(w * h * 4, dtype=np.float32)
    img.pixels.foreach_get(buf)
    return np.clip(buf.reshape((h, w, 4)) * 255.0 + 0.5, 0, 255).astype(np.uint8)


def _extract_glb_png_bytes(glb_path: Path) -> bytes:
    raw = glb_path.read_bytes()
    json_len = struct.unpack_from("<I", raw, 12)[0]
    gltf = json.loads(raw[20 : 20 + json_len].decode("utf-8"))
    bin_off = 20 + json_len
    bin_len = struct.unpack_from("<I", raw, bin_off)[0]
    bin_data = raw[bin_off + 8 : bin_off + 8 + bin_len]
    bv = gltf["bufferViews"][gltf["images"][0]["bufferView"]]
    off = bv.get("byteOffset", 0)
    return bin_data[off : off + bv["byteLength"]]


def _export_single_image_glb(png_path: Path, colorspace: str, glb_path: Path) -> bytes:
    bpy.ops.wm.read_homefile(use_empty=True)
    img = bpy.data.images.load(str(png_path))
    img.colorspace_settings.name = colorspace
    bpy.ops.mesh.primitive_cube_add(size=0.1)
    obj = bpy.context.active_object
    mat = bpy.data.materials.new("ReproMat")
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    norm = nt.nodes.new("ShaderNodeNormalMap")
    nt.links.new(tex.outputs["Color"], norm.inputs["Color"])
    nt.links.new(norm.outputs["Normal"], bsdf.inputs["Normal"])
    obj.data.materials.append(mat)
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(glb_path), export_format="GLB", use_selection=True, export_materials="EXPORT")
    return _extract_glb_png_bytes(glb_path)


def _run_case(name: str, arr: np.ndarray, colorspace: str, order: str, alpha: bool) -> dict[str, Any]:
    bpy.ops.wm.read_homefile(use_empty=True)
    h, w, _ = arr.shape
    img = bpy.data.images.new(name, width=w, height=h, alpha=alpha, float_buffer=False)
    flat = (arr.astype(np.float32) / 255.0).ravel()
    if order == "before_colorspace":
        img.pixels.foreach_set(flat)
        after_write = _stats_rgba(_img_to_u8(img))
        img.colorspace_settings.name = colorspace
        after_cs = _stats_rgba(_img_to_u8(img))
    else:
        img.colorspace_settings.name = colorspace
        after_cs = _stats_rgba(_img_to_u8(img))
        img.pixels.foreach_set(flat)
        after_write = _stats_rgba(_img_to_u8(img))
    png_path = TMP_DIR / f"{name}.png"
    img.filepath_raw = str(png_path)
    img.file_format = "PNG"
    img.save()
    bpy.data.images.remove(img)
    reloaded = bpy.data.images.load(str(png_path))
    reloaded_stats = _stats_rgba(_img_to_u8(reloaded))
    glb_bytes = _export_single_image_glb(png_path, colorspace, TMP_DIR / f"{name}.glb")
    glb_png = TMP_DIR / f"{name}_from_glb.png"
    glb_png.write_bytes(glb_bytes)
    glb_img = bpy.data.images.load(str(glb_png))
    glb_arr = _img_to_u8(glb_img)
    return {
        "case": name, "colorspace": colorspace, "order": order, "alpha": alpha,
        "afterWrite": after_write, "afterColorspaceChange": after_cs,
        "reloadedFromPng": reloaded_stats,
        "pngSha256": hashlib.sha256(png_path.read_bytes()).hexdigest(),
        "glbExtracted": _stats_rgba(glb_arr),
        "glbImageSha256": hashlib.sha256(glb_bytes).hexdigest(),
    }


def main() -> None:
    TMP_DIR.mkdir(parents=True, exist_ok=True)
    coords = np.linspace(-1.0, 1.0, 128, dtype=np.float32)
    xx, yy = np.meshgrid(coords, coords)
    height = 0.5 + 0.35 * np.sin(xx * 18.0) * np.cos(yy * 18.0)
    normal_rgba = _height_to_normal_rgba(height, 2.0)
    rough_rgba = _gray_to_rgba(np.clip(0.30 + height * 0.15, 0.15, 0.45))

    bpy.ops.wm.read_homefile(use_empty=True)
    cur_png = TMP_DIR / "current_save_array_png_normal.png"
    _save_array_png(normal_rgba, cur_png, "Non-Color")
    bpy.data.images.remove(bpy.data.images.get("current_save_array_png_normal") or bpy.data.images[-1])
    cur_disk = _img_to_u8(bpy.data.images.load(str(cur_png)))

    cases = [
        _run_case("noncolor_write_before_cs_alphaT", normal_rgba, "Non-Color", "before_colorspace", True),
        _run_case("noncolor_write_after_cs_alphaT", normal_rgba, "Non-Color", "after_colorspace", True),
        _run_case("noncolor_write_after_cs_alphaF", normal_rgba, "Non-Color", "after_colorspace", False),
        _run_case("srgb_write_before_cs_alphaT", rough_rgba, "sRGB", "before_colorspace", True),
        _run_case("srgb_write_after_cs_alphaT", rough_rgba, "sRGB", "after_colorspace", True),
        _run_case("roughness_noncolor_after_cs_alphaF", rough_rgba, "Non-Color", "after_colorspace", False),
    ]
    payload = {
        "blenderVersion": bpy.app.version_string,
        "sourceNormalStats": _stats_rgba(normal_rgba),
        "sourceRoughStats": _stats_rgba(rough_rgba),
        "current_pbr_metals_save_array_png_disk": _stats_rgba(cur_disk),
        "current_pbr_metals_sha256": hashlib.sha256(cur_png.read_bytes()).hexdigest(),
        "cases": cases,
    }
    (OUT_DIR / "reproducao-bug.json").write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")
    print("REPRO_OK", cases[0]["afterColorspaceChange"]["mean"], "->", cases[1]["glbExtracted"]["mean"])


if __name__ == "__main__":
    main()
