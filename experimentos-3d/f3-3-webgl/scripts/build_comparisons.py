import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))
import os
from PIL import Image, ImageDraw, ImageFont

BLENDER_DIR = RAIZ + "/docs/missao-f3-3-webgl/comparativos"
WEBGL_DIR = RAIZ + "/docs/missao-f3-3-webgl/capturas"

PAIRS = [
    ("01-frontal", "01. Frasco Frontal"),
    ("02-perspectiva", "02. Perspectiva"),
    ("03-tampa", "03. Tampa Cromada"),
    ("04-gomas", "04. Gomas Internas"),
    ("05-rotulo", "05. Rótulo S. Tarif (A+B)"),
    ("06-transparencia", "06. Transparência & Refração"),
    ("07-aberto", "07. Frasco Aberto (Rosca)"),
    ("08-completa", "08. Composição Completa"),
    ("09-mobile", "09. Visualização Mobile (390×844)"),
]


def load_font(size):
    for p in (r"C:\Windows\Fonts\segoeuib.ttf", r"C:\Windows\Fonts\arialbd.ttf"):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def fit_box(img, target_w, target_h):
    ratio = min(target_w / img.width, target_h / img.height)
    nw, nh = max(1, int(img.width * ratio)), max(1, int(img.height * ratio))
    resized = img.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new("RGB", (target_w, target_h), (235, 227, 248))
    canvas.paste(resized, ((target_w - nw) // 2, (target_h - nh) // 2))
    return canvas


def main():
    f_title = load_font(22)
    f_sub = load_font(16)
    for key, label in PAIRS:
        b_path = os.path.join(BLENDER_DIR, f"ref-blender-{key}.png")
        w_path = os.path.join(WEBGL_DIR, f"webgl-{key}.png")
        if not (os.path.exists(b_path) and os.path.exists(w_path)):
            print("MISSING_PAIR:", key)
            continue
        b_img = Image.open(b_path).convert("RGB")
        w_img = Image.open(w_path).convert("RGB")
        box_w, box_h = (420, 620) if key == "09-mobile" else (620, 460)
        b_fit = fit_box(b_img, box_w, box_h)
        w_fit = fit_box(w_img, box_w, box_h)

        out = Image.new("RGB", (box_w * 2 + 48, box_h + 96), (246, 242, 252))
        d = ImageDraw.Draw(out)
        d.rectangle([0, 0, out.width, 52], fill=(32, 8, 78))
        d.text((20, 14), f"S. Tarif · Comparação {label}", fill=(255, 255, 255), font=f_title)
        d.text((20, 64), "BLENDER CYCLES (Mestre A+B)", fill=(68, 40, 120), font=f_sub)
        d.text((box_w + 32, 64), "NAVEGADOR WEBGL (R3F / Three.js)", fill=(68, 40, 120), font=f_sub)
        out.paste(b_fit, (16, 88))
        out.paste(w_fit, (box_w + 32, 88))
        out.save(os.path.join(BLENDER_DIR, f"comp-{key}.png"))
    print("COMPARISONS_OK")


if __name__ == "__main__":
    main()
