"""Geracao de texturas fotorrealistas para a M-F3.8 + F3.9 (gomas acucaradas, tampa, vidro, frutas, rotulo)."""
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))
import os
import numpy as np
from PIL import Image, ImageFilter

OUT_TEX = RAIZ + "/experimentos-3d/f3-8-realismo/textures"
LIB_M07 = RAIZ + "/biblioteca-3d/texturas/originais/metal007"
LIB_M32 = RAIZ + "/biblioteca-3d/texturas/originais/metal032"
ROT_SRC = RAIZ + "/experimentos-3d/f3-3-webgl/textures"
os.makedirs(OUT_TEX, exist_ok=True)


def save_normal(height: np.ndarray, strength: float, path: str, wrap: bool = True):
    h = height.astype(np.float32)
    if wrap:
        gx = 0.5 * (np.roll(h, -1, axis=1) - np.roll(h, 1, axis=1))
        gy = 0.5 * (np.roll(h, -1, axis=0) - np.roll(h, 1, axis=0))
    else:
        gy, gx = np.gradient(h)
    nx, ny = -gx * strength, -gy * strength
    nz = np.ones_like(h)
    inv = 1.0 / (np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-6)
    rgb = np.stack([(nx * inv * 0.5 + 0.5), (ny * inv * 0.5 + 0.5), (nz * inv * 0.5 + 0.5)], axis=-1)
    Image.fromarray((rgb * 255.0).clip(0, 255).astype(np.uint8), "RGB").save(path)


def fast_crystal_layer(size: int, cells: int, seed: int):
    """Voronoi em grade vetorizada: milhares de cristais angulares tileable em < 0.3 s."""
    rng = np.random.default_rng(seed)
    px = rng.uniform(0.12, 0.88, (cells, cells)).astype(np.float32)
    py = rng.uniform(0.12, 0.88, (cells, cells)).astype(np.float32)
    ang = rng.uniform(0.0, np.pi, (cells, cells)).astype(np.float32)
    sx = rng.uniform(-1.0, 1.0, (cells, cells)).astype(np.float32)
    sy = rng.uniform(-1.0, 1.0, (cells, cells)).astype(np.float32)
    ht = rng.uniform(0.55, 1.0, (cells, cells)).astype(np.float32)

    gy, gx = np.mgrid[0:size, 0:size].astype(np.float32) * (cells / size)
    ix = np.floor(gx).astype(np.int32)
    iy = np.floor(gy).astype(np.int32)
    best_d = np.full((size, size), 1e9, dtype=np.float32)
    best_f = np.zeros((size, size), dtype=np.float32)
    best_h = np.zeros((size, size), dtype=np.float32)

    for ox in (-1, 0, 1):
        for oy in (-1, 0, 1):
            cx = (ix + ox) % cells
            cy = (iy + oy) % cells
            dx = gx - (ix + ox + px[cy, cx])
            dy = gy - (iy + oy + py[cy, cx])
            ca, sa = np.cos(ang[cy, cx]), np.sin(ang[cy, cx])
            rx, ry = dx * ca + dy * sa, -dx * sa + dy * ca
            # Distancia poliédrica angular (diamante/cubo de acucar)
            d = np.maximum(np.abs(rx) * 0.95 + np.abs(ry) * 0.35, np.abs(ry) * 0.95 + np.abs(rx) * 0.35)
            m = d < best_d
            best_d[m] = d[m]
            tilt = 0.5 + 0.5 * np.clip(dx * sx[cy, cx] + dy * sy[cy, cx], -0.9, 0.9)
            best_f[m] = tilt[m]
            best_h[m] = ht[cy, cx][m]
    grain = np.clip(1.0 - best_d * 1.65, 0.0, 1.0) * best_h
    return grain, best_f


def build_gummy_sugar_maps(size: int = 512):
    """Texturas tileable de cristais medios e nitidos de acucar sobre goma morango-rubi."""
    g1, f1 = fast_crystal_layer(size, 30, 101)    # ~900 cristais principais bem legiveis no navegador
    g2, f2 = fast_crystal_layer(size, 54, 202)    # ~2.900 micro-cristais intersticiais
    yy, xx = np.mgrid[0:size, 0:size].astype(np.float32) / size
    gel_wave = 0.06 * np.sin(2 * np.pi * (3 * xx + 2 * yy)) + 0.05 * np.cos(2 * np.pi * (4 * xx - 3 * yy))

    crystal = np.maximum(g1, g2 * 0.72)
    frost = np.clip((crystal - 0.30) / 0.56, 0.0, 1.0) ** 1.15
    glint = np.clip((f1 * g1 + f2 * g2 * 0.72) * 1.05 - 0.48, 0.0, 1.0) ** 1.35

    base = np.array([0.70, 0.015, 0.055], dtype=np.float32)   # morango rubi profundo
    dust = np.array([0.99, 0.52, 0.60], dtype=np.float32)     # crista acucarada nitida
    spark = np.array([1.0, 0.94, 0.95], dtype=np.float32)     # faisca cristalina branca-rosada
    alb = base[None, None, :] * (1.0 - 0.62 * frost[:, :, None]) + dust[None, None, :] * (0.62 * frost[:, :, None])
    alb = np.clip(alb + spark[None, None, :] * (glint[:, :, None] * 0.78), 0.0, 1.0)
    Image.fromarray((alb * 255.0).astype(np.uint8)).save(os.path.join(OUT_TEX, "goma_sugar_albedo.png"))

    height = crystal * 0.78 + f1 * g1 * 0.25 + gel_wave
    height = np.array(Image.fromarray((height * 180.0).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.35))).astype(np.float32) / 180.0
    save_normal(height, 3.0, os.path.join(OUT_TEX, "goma_sugar_normal.png"), wrap=True)

    ao = np.clip(0.74 + 0.26 * crystal, 0.70, 1.0)
    rough = np.clip(0.78 - 0.26 * frost - 0.40 * glint, 0.20, 0.82)
    orm = np.stack([ao, rough, np.zeros_like(ao)], axis=-1)
    Image.fromarray((orm * 255.0).clip(0, 255).astype(np.uint8)).save(os.path.join(OUT_TEX, "goma_sugar_orm.png"))


def build_cap_and_glass_maps(size: int = 256):
    """Tampa cromo micro-escovado CC0 (Metal007) e micro-ondulacao sutil de vidro moldado."""
    n_src = Image.open(os.path.join(LIB_M07, "Metal007_2K-JPG_NormalGL.jpg")).convert("RGB").resize((size, size), Image.Resampling.LANCZOS)
    n_arr = np.asarray(n_src, dtype=np.float32)
    nx = ((n_arr[:, :, 0] - 128.0) / 128.0) * 0.25
    ny = ((n_arr[:, :, 1] - 128.0) / 128.0) * 0.25
    nz = np.ones_like(nx, dtype=np.float32)
    inv = 1.0 / (np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-6)
    n_soft = np.stack([(nx * inv * 0.5 + 0.5), (ny * inv * 0.5 + 0.5), (nz * inv * 0.5 + 0.5)], axis=-1) * 255.0
    Image.fromarray(n_soft.clip(0, 255).astype(np.uint8)).save(os.path.join(OUT_TEX, "tampa_metal_normal.png"))

    r_src = Image.open(os.path.join(LIB_M07, "Metal007_2K-JPG_Roughness.jpg")).convert("L").resize((size, size), Image.Resampling.LANCZOS)
    r_arr = np.asarray(r_src, dtype=np.float32) / 255.0
    orm = np.zeros((size, size, 3), dtype=np.uint8)
    orm[:, :, 0] = 255
    orm[:, :, 1] = (np.clip(0.045 + r_arr * 0.065, 0.04, 0.12) * 255.0).astype(np.uint8)
    orm[:, :, 2] = 255
    Image.fromarray(orm, "RGB").save(os.path.join(OUT_TEX, "tampa_metal_orm.png"))

    yy, xx = np.mgrid[0:size, 0:size].astype(np.float32) / size
    glass_h = 0.04 * np.sin(2 * np.pi * (4 * yy + xx)) + 0.025 * np.cos(2 * np.pi * (7 * yy - 2 * xx))
    save_normal(glass_h, 1.4, os.path.join(OUT_TEX, "vidro_micro_normal.png"), wrap=True)


def build_fruit_and_leaf_maps(size: int = 512):
    """Casca de morango, polpa cortada umida e folha botanica detalhada."""
    # Casca externa do morango com micro-poros organicos
    c1, _ = fast_crystal_layer(size, 22, 303)
    rng = np.random.default_rng(304)
    grain = rng.normal(0.0, 0.025, (size, size)).astype(np.float32)
    alb_s = np.stack([
        np.clip(0.76 - 0.16 * (1.0 - c1) + grain, 0.45, 0.92),
        np.clip(0.03 + 0.04 * c1 + grain * 0.3, 0.01, 0.12),
        np.clip(0.04 + 0.03 * c1, 0.01, 0.10),
    ], axis=-1)
    Image.fromarray((alb_s * 255.0).astype(np.uint8), "RGB").save(os.path.join(OUT_TEX, "morango_casca_albedo.png"))
    save_normal(c1 * 0.35 + grain, 2.2, os.path.join(OUT_TEX, "morango_casca_normal.png"), wrap=True)
    orm_s = np.stack([0.82 + 0.18 * c1, np.clip(0.20 + 0.18 * (1.0 - c1), 0.14, 0.42), np.zeros_like(c1)], axis=-1)
    Image.fromarray((orm_s * 255.0).clip(0, 255).astype(np.uint8), "RGB").save(os.path.join(OUT_TEX, "morango_casca_orm.png"))

    # Polpa radial cortada umida e fibrosa (sem centro branco)
    y, x = np.mgrid[0:size, 0:size].astype(np.float32)
    nx, ny = (x - size * 0.5) / (size * 0.45), (y - size * 0.52) / (size * 0.48)
    ang = np.arctan2(ny, nx)
    r = np.sqrt(nx * nx + ny * ny) * (1.0 - 0.08 * np.sin(ang * 2.0))
    rays = 0.5 + 0.5 * np.cos(ang * 16.0 + 0.5 * np.sin(r * 11.0))
    micro = np.array(Image.fromarray(((rng.normal(0.0, 0.035, (size, size)) + 0.15) * 800).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32) / 255.0 - 0.5
    core_t = np.clip((r - 0.05) / 0.28, 0.0, 1.0) ** 0.72
    edge_t = np.clip((r - 0.66) / 0.26, 0.0, 1.0)
    center, flesh, rim = (0.91, 0.48, 0.52), (0.79, 0.06, 0.13), (0.45, 0.015, 0.06)
    streak = (rays * 0.16 - 0.05) * np.exp(-((r - 0.28) ** 2) / 0.09)
    rc = (center[0] * (1 - core_t) + flesh[0] * core_t) * (1 - edge_t) + rim[0] * edge_t + streak * 0.7 + micro * 0.07
    gc = (center[1] * (1 - core_t) + flesh[1] * core_t) * (1 - edge_t) + rim[1] * edge_t + streak * 0.45 + micro * 0.04
    bc = (center[2] * (1 - core_t) + flesh[2] * core_t) * (1 - edge_t) + rim[2] * edge_t + streak * 0.45 + micro * 0.04
    Image.fromarray((np.stack([rc, gc, bc], axis=-1).clip(0, 1) * 255).astype(np.uint8), "RGB").save(os.path.join(OUT_TEX, "morango_polpa_albedo.png"))
    save_normal(rays * 0.18 * np.exp(-r * 1.3) + micro * 0.45, 3.4, os.path.join(OUT_TEX, "morango_polpa_normal.png"), wrap=False)
    orm_p = np.stack([np.ones_like(r), np.clip(0.32 * (1 - core_t) + 0.12 * core_t + micro * 0.06, 0.08, 0.42), np.zeros_like(r)], axis=-1)
    Image.fromarray((orm_p * 255).clip(0, 255).astype(np.uint8), "RGB").save(os.path.join(OUT_TEX, "morango_polpa_orm.png"))

    # Folha botanica com nervuras vivas e gradiente de borda
    yy, xx = np.mgrid[0:size, 0:size].astype(np.float32)
    u, v = xx / size, (yy / size) - 0.5
    midrib = np.exp(-((v * 28.0) ** 2))
    veins = ((0.5 + 0.5 * np.cos((u * 15.0 - np.abs(v) * 19.0) * np.pi)) ** 6) * np.exp(-np.abs(v) * 2.0)
    pat = np.clip(midrib * 0.9 + veins * 0.7, 0.0, 1.0)
    leaf = np.stack([0.13 + pat * 0.13, 0.40 + pat * 0.18 + u * 0.06, 0.09 + pat * 0.05], axis=-1).clip(0, 1)
    Image.fromarray((leaf * 255).astype(np.uint8), "RGB").save(os.path.join(OUT_TEX, "folha_nervuras_albedo.png"))
    save_normal(pat * 0.7, 3.8, os.path.join(OUT_TEX, "folha_nervuras_normal.png"), wrap=False)


def build_rotulo_maps():
    """Refina textura acetinada metalica e relevo tipografico nitido do rotulo."""
    alb = Image.open(os.path.join(ROT_SRC, "rotulo_AB_albedo.png")).convert("RGB").resize((2048, 406), Image.Resampling.LANCZOS)
    alb.save(os.path.join(OUT_TEX, "rotulo_AB_basecolor.png"))

    msk = Image.open(os.path.join(ROT_SRC, "rotulo_AB_mask.png")).convert("L").resize((2048, 406), Image.Resampling.LANCZOS)
    msk_arr = np.asarray(msk, dtype=np.float32) / 255.0

    r_m = Image.open(os.path.join(LIB_M32, "Metal032_2K-JPG_Roughness.jpg")).convert("L").resize((2048, 406), Image.Resampling.BILINEAR)
    r_arr = np.asarray(r_m, dtype=np.float32) / 255.0
    orm = np.ones((406, 2048, 3), dtype=np.float32)
    orm[:, :, 1] = np.clip((0.18 + 0.14 * r_arr) * (1.0 - msk_arr) + 0.30 * msk_arr, 0.08, 0.92)
    orm[:, :, 2] = np.clip(0.84 * (1.0 - msk_arr) + 0.04 * msk_arr, 0.0, 1.0)
    Image.fromarray((orm * 255).astype(np.uint8), "RGB").save(os.path.join(OUT_TEX, "rotulo_AB_orm.png"))

    # Combina textura escovada metalica com micro-relevo suave normalizado na tipografia (mask)
    n_m = Image.open(os.path.join(LIB_M32, "Metal032_2K-JPG_NormalGL.jpg")).convert("RGB").resize((2048, 406), Image.Resampling.BILINEAR)
    n_arr = np.asarray(n_m, dtype=np.float32)
    gy, gx = np.gradient(np.asarray(msk.filter(ImageFilter.GaussianBlur(1.2)), dtype=np.float32) / 255.0)
    nx = ((n_arr[:, :, 0] - 128.0) / 128.0) * 0.25 - gx * 1.6
    ny = ((n_arr[:, :, 1] - 128.0) / 128.0) * 0.25 - gy * 1.6
    nz = np.ones_like(nx, dtype=np.float32)
    inv = 1.0 / (np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-6)
    nrm_out = (np.stack([(nx * inv * 0.5 + 0.5), (ny * inv * 0.5 + 0.5), (nz * inv * 0.5 + 0.5)], axis=-1) * 255.0).clip(0, 255).astype(np.uint8)
    Image.fromarray(nrm_out).save(os.path.join(OUT_TEX, "rotulo_AB_normal.png"))


if __name__ == "__main__":
    build_gummy_sugar_maps(512)
    build_cap_and_glass_maps(512)
    build_fruit_and_leaf_maps(512)
    build_rotulo_maps()
    print("F38_TEXTURES_OK")
