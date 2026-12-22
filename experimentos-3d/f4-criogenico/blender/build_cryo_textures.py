"""Generate WebP/PNG PBR textures (CC0 + procedural) and engraved S. Tarif plate for Cryogenic Valve."""

from __future__ import annotations
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))

import os
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

LIB = Path(RAIZ + "/biblioteca-3d")
OUT_VALVE = Path(RAIZ + "/premium-react-engine/public/models/s-tarif-criogenico/textures")
OUT_CRYO = Path(RAIZ + "/premium-react-engine/public/textures/cryo")
OUT_VALVE.mkdir(parents=True, exist_ok=True)
OUT_CRYO.mkdir(parents=True, exist_ok=True)


def save_rgb(arr: np.ndarray, path: Path) -> None:
    Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGB").save(path)


def save_norm_from_height(h: np.ndarray, strength: float, path: Path) -> None:
    gx = (np.roll(h, -1, axis=1) - np.roll(h, 1, axis=1)) * 0.5 * strength
    gy = (np.roll(h, -1, axis=0) - np.roll(h, 1, axis=0)) * 0.5 * strength
    nx, ny, nz = -gx, -gy, np.ones_like(h, dtype=np.float32)
    inv = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz)
    rgb = np.stack([(nx * inv * 0.5 + 0.5), (ny * inv * 0.5 + 0.5), (nz * inv * 0.5 + 0.5)], axis=-1) * 255.0
    save_rgb(rgb, path)


def load_gray(path: Path, size: int = 512) -> np.ndarray:
    im = Image.open(path).convert("L").resize((size, size), Image.Resampling.LANCZOS)
    return np.asarray(im, dtype=np.float32) / 255.0


def load_rgb(path: Path, size: int = 512) -> np.ndarray:
    im = Image.open(path).convert("RGB").resize((size, size), Image.Resampling.LANCZOS)
    return np.asarray(im, dtype=np.float32)


def pack_orm(ao: np.ndarray, rough: np.ndarray, metal: np.ndarray, path: Path) -> None:
    rgb = np.stack([ao, rough, metal], axis=-1) * 255.0
    save_rgb(rgb, path)


def blend_normal_detail(base_rgb: np.ndarray, detail_h: np.ndarray, strength: float) -> np.ndarray:
    b = (base_rgb / 255.0) * 2.0 - 1.0
    gx = (np.roll(detail_h, -1, axis=1) - np.roll(detail_h, 1, axis=1)) * 0.5 * strength
    gy = (np.roll(detail_h, -1, axis=0) - np.roll(detail_h, 1, axis=0)) * 0.5 * strength
    nx = b[..., 0] - gx
    ny = b[..., 1] - gy
    nz = np.maximum(0.25, b[..., 2])
    inv = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz)
    out = np.stack([(nx * inv * 0.5 + 0.5), (ny * inv * 0.5 + 0.5), (nz * inv * 0.5 + 0.5)], axis=-1) * 255.0
    return out


def build_metals() -> None:
    rng = np.random.default_rng(104)
    sz = 512

    # CC0 Metal007 brushed & directional steel/aluminum + CC0 Metal008 + cast_bronze
    m7_nor = load_rgb(LIB / "texturas/originais/metal007/Metal007_2K-JPG_NormalGL.jpg", sz)
    m7_rgh = load_gray(LIB / "texturas/originais/metal007/Metal007_2K-JPG_Roughness.jpg", sz)
    cast_r = load_gray(LIB / "texturas/valve-demo/cast_bronze_roughness.png", sz)
    cast_n = load_rgb(LIB / "texturas/valve-demo/cast_bronze_normal.png", sz)

    # Fine isotropic cast-grain + subtle porosity height for CF8 cast stainless body (zero UV seam bias)
    grain = (rng.normal(0.0, 0.25, (sz, sz)) + 0.5).astype(np.float32)
    coarse = np.asarray(Image.fromarray(np.clip(grain * 255, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3)), dtype=np.float32) / 255.0
    iso_h = 0.65 * grain + 0.35 * coarse
    cf8_rgh = np.clip(0.32 + cast_r * 0.20 + (grain - 0.5) * 0.06, 0.26, 0.54)
    cf8_alb = np.zeros((sz, sz, 3), dtype=np.float32)
    cf8_alb[..., 0] = 198 + (cast_r - 0.5) * 18
    cf8_alb[..., 1] = 205 + (cast_r - 0.5) * 18
    cf8_alb[..., 2] = 213 + (cast_r - 0.5) * 16
    save_rgb(cf8_alb, OUT_VALVE / "cf8_albedo.png")
    save_norm_from_height(iso_h, 0.55, OUT_VALVE / "cf8_normal.png")
    pack_orm(np.clip(0.92 + cast_r * 0.08, 0.85, 1.0), cf8_rgh, np.full((sz, sz), 0.94, np.float32), OUT_VALVE / "cf8_orm.png")

    # Machined stainless steel / TP321 extension tube & polished stem
    lathe = np.sin(np.linspace(0.0, 110.0 * np.pi, sz, dtype=np.float32))[:, None] * 0.5 + 0.5
    mach_alb = np.zeros((sz, sz, 3), dtype=np.float32)
    mach_alb[..., 0] = 218 + (m7_rgh - 0.5) * 12
    mach_alb[..., 1] = 224 + (m7_rgh - 0.5) * 12
    mach_alb[..., 2] = 232 + (m7_rgh - 0.5) * 10
    mach_rgh = np.clip(0.16 + m7_rgh * 0.14 + (lathe - 0.5) * 0.03, 0.12, 0.34)
    save_rgb(mach_alb, OUT_VALVE / "inox_usinado_albedo.png")
    save_norm_from_height(lathe * 0.75 + grain * 0.25, 0.45, OUT_VALVE / "inox_usinado_normal.png")
    pack_orm(np.full((sz, sz), 0.97, np.float32), mach_rgh, np.full((sz, sz), 0.98, np.float32), OUT_VALVE / "inox_usinado_orm.png")

    # Cast Bronze CC493K (Headpiece) & Machined Brass CW614N (Gland Nut / Disc)
    br_alb = np.zeros((sz, sz, 3), dtype=np.float32)
    br_alb[..., 0] = 192 + (cast_r - 0.5) * 18
    br_alb[..., 1] = 144 + (cast_r - 0.5) * 14
    br_alb[..., 2] = 104 + (cast_r - 0.5) * 10
    br_rgh = np.clip(0.32 + cast_r * 0.16, 0.28, 0.48)
    save_rgb(br_alb, OUT_VALVE / "bronze_castelo_albedo.png")
    save_norm_from_height(iso_h, 0.45, OUT_VALVE / "bronze_castelo_normal.png")
    pack_orm(np.clip(0.90 + cast_r * 0.10, 0.85, 1.0), br_rgh, np.full((sz, sz), 0.93, np.float32), OUT_VALVE / "bronze_castelo_orm.png")

    # Cryogenic Satin Aluminum Handwheel (pearl titanium-silver anodized look)
    alu_alb = np.zeros((sz, sz, 3), dtype=np.float32)
    alu_alb[..., 0] = 224 + (m7_rgh - 0.5) * 10
    alu_alb[..., 1] = 230 + (m7_rgh - 0.5) * 10
    alu_alb[..., 2] = 238 + (m7_rgh - 0.5) * 10
    save_rgb(alu_alb, OUT_VALVE / "aluminio_albedo.png")
    save_rgb(blend_normal_detail(m7_nor, grain, 0.20), OUT_VALVE / "aluminio_normal.png")
    pack_orm(np.full((sz, sz), 0.96, np.float32), np.clip(0.30 + m7_rgh * 0.14, 0.26, 0.46), np.full((sz, sz), 0.90, np.float32), OUT_VALVE / "aluminio_orm.png")

    # PTFE + 25% Carbon ring & Graphite Packing + Natural PTFE gasket
    ptfe_h = rng.normal(0.5, 0.08, (sz, sz)).astype(np.float32)
    save_rgb(np.full((sz, sz, 3), [42, 46, 52], np.float32), OUT_VALVE / "ptfe_carbon_albedo.png")
    save_norm_from_height(ptfe_h, 0.35, OUT_VALVE / "ptfe_carbon_normal.png")
    pack_orm(np.full((sz, sz), 0.94, np.float32), np.full((sz, sz), 0.56, np.float32), np.zeros((sz, sz), np.float32), OUT_VALVE / "ptfe_carbon_orm.png")

    save_rgb(np.full((sz, sz, 3), [232, 236, 242], np.float32), OUT_VALVE / "ptfe_natural_albedo.png")
    pack_orm(np.full((sz, sz), 0.96, np.float32), np.full((sz, sz), 0.46, np.float32), np.zeros((sz, sz), np.float32), OUT_VALVE / "ptfe_natural_orm.png")


def build_engraved_plate() -> None:
    """Renders crisp S. Tarif · DN25 PN50 -196 C flow arrow cast/etched nameplate texture."""
    w, h = 1024, 512
    alb = Image.new("RGB", (w, h), (194, 202, 211))
    bump = Image.new("L", (w, h), 140)
    da = ImageDraw.Draw(alb)
    db = ImageDraw.Draw(bump)

    try:
        f_brand = ImageFont.truetype(r"C:\Windows\Fonts\georgiai.ttf", 104)
        f_spec = ImageFont.truetype(r"C:\Windows\Fonts\segoeui.ttf", 44)
        f_sub = ImageFont.truetype(r"C:\Windows\Fonts\segoeuib.ttf", 36)
    except Exception:
        f_brand = f_spec = f_sub = ImageFont.load_default()

    # Recessed border bevel + recessed etched dark metal lettering
    da.rounded_rectangle((28, 28, w - 28, h - 28), radius=34, outline=(120, 130, 144), width=8)
    db.rounded_rectangle((28, 28, w - 28, h - 28), radius=34, outline=70, width=8)

    # Brand mark S. Tarif
    da.text((w // 2, 138), "S. Tarif", fill=(42, 52, 66), font=f_brand, anchor="mm")
    db.text((w // 2, 138), "S. Tarif", fill=48, font=f_brand, anchor="mm")

    # Technical spec line (demonstrative, no vendor certs)
    da.text((w // 2, 276), "CRIOGENIA  ·  DN25  ·  PN50", fill=(68, 78, 92), font=f_sub, anchor="mm")
    db.text((w // 2, 276), "CRIOGENIA  ·  DN25  ·  PN50", fill=65, font=f_sub, anchor="mm")

    # Flow arrow + temperature badge (vector arrow avoids missing Unicode glyphs)
    da.line((230, 370, 560, 370), fill=(54, 88, 128), width=10)
    db.line((230, 370, 560, 370), fill=60, width=10)
    arrow_pts = [(560, 352), (602, 370), (560, 388)]
    da.polygon(arrow_pts, fill=(54, 88, 128))
    db.polygon(arrow_pts, fill=60)
    da.text((735, 368), "-196 °C", fill=(54, 88, 128), font=f_spec, anchor="mm")
    db.text((735, 368), "-196 °C", fill=60, font=f_spec, anchor="mm")

    bump_blur = bump.filter(ImageFilter.GaussianBlur(1.1))
    h_arr = np.asarray(bump_blur, dtype=np.float32) / 255.0
    alb.save(OUT_VALVE / "placa_starif_albedo.png")
    save_norm_from_height(h_arr, 2.2, OUT_VALVE / "placa_starif_normal.png")
    rgh = np.where(h_arr < 0.45, 0.54, 0.34).astype(np.float32)
    mtl = np.where(h_arr < 0.45, 0.65, 0.94).astype(np.float32)
    pack_orm(np.clip(0.85 + h_arr * 0.15, 0.8, 1.0), rgh, mtl, OUT_VALVE / "placa_starif_orm.png")


def build_cryo_maps() -> None:
    """Packs CC0 Ice002 & Snow014 into 512px web-ready albedo/normal/orm textures for GLSL frost."""
    sz = 512
    ice_c = load_rgb(LIB / "vfx/gelo/ice002/Ice002_2K-JPG_Color.jpg", sz)
    ice_n = load_rgb(LIB / "vfx/gelo/ice002/Ice002_2K-JPG_NormalGL.jpg", sz)
    ice_r = load_gray(LIB / "vfx/gelo/ice002/Ice002_2K-JPG_Roughness.jpg", sz)
    ice_d = load_gray(LIB / "vfx/gelo/ice002/Ice002_2K-JPG_Displacement.jpg", sz)

    snow_n = load_rgb(LIB / "vfx/vapor/snow014/Snow014_2K-JPG_NormalGL.jpg", sz)
    snow_r = load_gray(LIB / "vfx/vapor/snow014/Snow014_2K-JPG_Roughness.jpg", sz)
    snow_ao = load_gray(LIB / "vfx/vapor/snow014/Snow014_2K-JPG_AmbientOcclusion.jpg", sz)

    save_rgb(ice_c, OUT_CRYO / "ice002_albedo.jpg")
    save_rgb(ice_n, OUT_CRYO / "ice002_normal.jpg")
    pack_orm(ice_d, ice_r, np.zeros((sz, sz), np.float32), OUT_CRYO / "ice002_orm.jpg")

    save_rgb(snow_n, OUT_CRYO / "snow014_normal.jpg")
    pack_orm(snow_ao, snow_r, np.zeros((sz, sz), np.float32), OUT_CRYO / "snow014_orm.jpg")


if __name__ == "__main__":
    build_metals()
    build_engraved_plate()
    build_cryo_maps()
    print("OK cryo textures:", sorted(p.name for p in OUT_VALVE.glob("*")), sorted(p.name for p in OUT_CRYO.glob("*")))
