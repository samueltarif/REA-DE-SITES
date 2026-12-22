import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))
import os
import numpy as np
from PIL import Image, ImageFilter

TEX_DIR = RAIZ + "/experimentos-3d/f3-4-organicos/textures"


def _save_normal_from_height(height: np.ndarray, strength: float, out_path: str):
    gy, gx = np.gradient(height.astype(np.float32))
    nx = -gx * strength
    ny = -gy * strength
    nz = np.ones_like(height, dtype=np.float32)
    norm = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-6
    rgb = np.stack([
        ((nx / norm) * 0.5 + 0.5) * 255.0,
        ((ny / norm) * 0.5 + 0.5) * 255.0,
        ((nz / norm) * 0.5 + 0.5) * 255.0,
    ], axis=-1).clip(0, 255).astype(np.uint8)
    Image.fromarray(rgb, mode="RGB").save(out_path)


def generate_strawberry_pulp(size=512):
    y, x = np.mgrid[0:size, 0:size].astype(np.float32)
    cx, cy = size * 0.5, size * 0.52
    nx = (x - cx) / (size * 0.45)
    ny = (y - cy) / (size * 0.48)
    ang = np.arctan2(ny, nx)
    # Heart-like radial distance modulation for strawberry silhouette
    r = np.sqrt(nx * nx + ny * ny) * (1.0 - 0.08 * np.sin(ang * 2.0))

    rays = 0.5 + 0.5 * np.cos(ang * 14.0 + 0.4 * np.sin(r * 10.0))
    rng = np.random.default_rng(42)
    grain = rng.normal(0.0, 0.035, (size, size)).astype(np.float32)
    micro = np.array(
        Image.fromarray(((grain + 0.15) * 800).clip(0, 255).astype(np.uint8)).filter(
            ImageFilter.GaussianBlur(1.4)
        )
    ).astype(np.float32) / 255.0 - 0.5

    # Palette stops: dark crimson skin edge -> juicy red flesh -> coral inner ring -> soft rose center
    r_ch = np.zeros((size, size), dtype=np.float32)
    g_ch = np.zeros((size, size), dtype=np.float32)
    b_ch = np.zeros((size, size), dtype=np.float32)

    core_t = np.clip((r - 0.06) / 0.28, 0.0, 1.0)  # 0 at center, 1 at mid flesh
    edge_t = np.clip((r - 0.68) / 0.26, 0.0, 1.0)  # 0 at flesh, 1 at outer dark rim

    # Rose-coral fibrous center (NOT flat white!) -> (#e37a84) blending to juicy crimson (#c41226)
    center_rgb = (0.89, 0.46, 0.50)
    flesh_rgb = (0.78, 0.08, 0.15)
    rim_rgb = (0.48, 0.02, 0.07)

    mix1 = core_t ** 0.72
    r_ch = center_rgb[0] * (1 - mix1) + flesh_rgb[0] * mix1
    g_ch = center_rgb[1] * (1 - mix1) + flesh_rgb[1] * mix1
    b_ch = center_rgb[2] * (1 - mix1) + flesh_rgb[2] * mix1

    # Add fibrous radial streaks
    streak = (rays * 0.14 - 0.05) * np.exp(-((r - 0.28) ** 2) / 0.09)
    r_ch = np.clip(r_ch + streak * 0.7 + micro * 0.08, 0, 1)
    g_ch = np.clip(g_ch + streak * 0.45 + micro * 0.04, 0, 1)
    b_ch = np.clip(b_ch + streak * 0.45 + micro * 0.04, 0, 1)

    # Outer dark crimson edge
    r_ch = r_ch * (1 - edge_t) + rim_rgb[0] * edge_t
    g_ch = g_ch * (1 - edge_t) + rim_rgb[1] * edge_t
    b_ch = b_ch * (1 - edge_t) + rim_rgb[2] * edge_t

    albedo = np.stack([r_ch * 255, g_ch * 255, b_ch * 255], axis=-1).clip(0, 255).astype(np.uint8)
    Image.fromarray(albedo, "RGB").save(os.path.join(TEX_DIR, "morango_polpa_albedo.png"))

    # Wet glossy pulp vs slightly drier fibrous core
    rough = np.clip(0.36 * (1 - mix1) + 0.15 * mix1 + micro * 0.08, 0.10, 0.48)
    orm = np.zeros((size, size, 3), dtype=np.uint8)
    orm[:, :, 0] = 255
    orm[:, :, 1] = (rough * 255).clip(0, 255).astype(np.uint8)
    orm[:, :, 2] = 0
    Image.fromarray(orm, "RGB").save(os.path.join(TEX_DIR, "morango_polpa_orm.png"))

    height = (rays * 0.15 * np.exp(-r * 1.4) + micro * 0.45 + (1 - r) * 0.1).astype(np.float32)
    _save_normal_from_height(height, 3.2, os.path.join(TEX_DIR, "morango_polpa_normal.png"))


def generate_gummy_micro(size=256):
    rng = np.random.default_rng(7)
    y, x = np.mgrid[0:size, 0:size].astype(np.float32)
    cell = np.zeros((size, size), dtype=np.float32)
    # Soft tiled sugar-gelatin undulations + fine matte crystals
    for fx, fy, amp in [(3, 5, 0.35), (7, 4, 0.25), (11, 13, 0.2), (19, 17, 0.15)]:
        ph = rng.uniform(0, 6.28)
        cell += amp * np.sin(2 * np.pi * (fx * x + fy * y) / size + ph)
    grit = rng.uniform(-0.35, 0.35, (size, size)).astype(np.float32)
    h = np.array(
        Image.fromarray(((cell * 0.25 + grit * 0.4 + 0.5) * 255).clip(0, 255).astype(np.uint8)).filter(
            ImageFilter.GaussianBlur(0.8)
        )
    ).astype(np.float32) / 255.0
    _save_normal_from_height(h, 2.4, os.path.join(TEX_DIR, "goma_micro_normal.png"))

    rough = (0.30 + (h - 0.5) * 0.28).clip(0.18, 0.55)
    orm = np.zeros((size, size, 3), dtype=np.uint8)
    orm[:, :, 0] = 255
    orm[:, :, 1] = (rough * 255).clip(0, 255).astype(np.uint8)
    Image.fromarray(orm, "RGB").save(os.path.join(TEX_DIR, "goma_micro_orm.png"))


def generate_leaf_textures(size=256):
    y, x = np.mgrid[0:size, 0:size].astype(np.float32)
    u = x / size
    v = (y / size) - 0.5
    # Central rib + angled lateral veins
    midrib = np.exp(-((v * 26.0) ** 2))
    veins = 0.5 + 0.5 * np.cos((u * 14.0 - np.abs(v) * 18.0) * np.pi)
    veins = (veins ** 6) * np.exp(-np.abs(v) * 2.2)
    pattern = np.clip(midrib * 0.9 + veins * 0.65, 0.0, 1.0)

    r_ch = 0.14 + pattern * 0.12
    g_ch = 0.38 + pattern * 0.16 + u * 0.06
    b_ch = 0.11 + pattern * 0.05
    albedo = np.stack([r_ch * 255, g_ch * 255, b_ch * 255], axis=-1).clip(0, 255).astype(np.uint8)
    Image.fromarray(albedo, "RGB").save(os.path.join(TEX_DIR, "folha_nervuras_albedo.png"))
    _save_normal_from_height(pattern, 3.8, os.path.join(TEX_DIR, "folha_nervuras_normal.png"))


if __name__ == "__main__":
    os.makedirs(TEX_DIR, exist_ok=True)
    generate_strawberry_pulp(512)
    generate_gummy_micro(256)
    generate_leaf_textures(256)
    print("ORGANIC_TEXTURES_OK")
