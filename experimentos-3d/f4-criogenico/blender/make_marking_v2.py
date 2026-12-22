"""M-F4.1 — gravação industrial S. Tarif (máscara alfa, altura, normal e ORM) para o decalque conformado ao corpo.

Substitui a "placa adesiva" da F4: só as letras são desenhadas (alphaMode MASK), rebaixadas no fundido.
Uso: python make_marking_v2.py
"""
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT = Path(RAIZ + "/premium-react-engine/public/models/s-tarif-criogenico/textures")
W, H = 1024, 448


def font(name: str, size: int) -> ImageFont.FreeTypeFont:
    for cand in (name, "C:/Windows/Fonts/segoeuib.ttf", "C:/Windows/Fonts/arialbd.ttf"):
        try:
            return ImageFont.truetype(cand, size)
        except OSError:
            continue
    return ImageFont.load_default()


def main() -> None:
    mask = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(mask)
    big = font("C:/Windows/Fonts/georgiai.ttf", 178)
    small = font("C:/Windows/Fonts/segoeuib.ttf", 74)
    d.text((W / 2, 170), "S. Tarif", font=big, fill=255, anchor="mm")
    d.text((W / 2, 350), "DN25  PN50  CF8", font=small, fill=255, anchor="mm")
    m = np.asarray(mask.filter(ImageFilter.GaussianBlur(1.2)), dtype=np.float32) / 255.0

    # Altura: letras rebaixadas 0,3 mm com flanco suave (gravação por estampagem no molde).
    h = 1.0 - np.asarray(mask.filter(ImageFilter.GaussianBlur(3.0)), dtype=np.float32) / 255.0
    gy, gx = np.gradient(h)
    k = 7.0
    n = np.dstack([-gx * k, -gy * k, np.ones_like(h)])
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    Image.fromarray(((n * 0.5 + 0.5) * 255).astype(np.uint8)).save(OUT / "gravacao_starif_normal.png")

    rng = np.random.default_rng(7)
    grain = rng.normal(0.0, 0.035, (H, W)).astype(np.float32)
    base = np.clip(0.36 + grain, 0, 1)  # fundo da gravação mais escuro (sombra + óxido leve)
    alb = np.dstack([base * 0.97, base * 0.99, base * 1.02])
    rgba = np.dstack([alb, m]) * 255
    Image.fromarray(rgba.astype(np.uint8), "RGBA").save(OUT / "gravacao_starif_albedo.png")

    ao = np.clip(0.55 + 0.45 * h, 0, 1)
    rough = np.clip(0.62 + grain * 2.0, 0, 1)
    metal = np.full_like(h, 0.85)
    orm = np.dstack([ao, rough, metal]) * 255
    Image.fromarray(orm.astype(np.uint8)).save(OUT / "gravacao_starif_orm.png")
    print("gravacao ok", OUT)


if __name__ == "__main__":
    main()
