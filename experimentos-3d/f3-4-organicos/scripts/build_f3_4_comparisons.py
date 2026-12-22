import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))
import os
from PIL import Image, ImageDraw, ImageFont

OUT_DIR = RAIZ + "/docs/missao-f3-4-organicos/comparativos"
CAP_34 = RAIZ + "/docs/missao-f3-4-organicos/capturas"
CAP_33 = RAIZ + "/docs/missao-f3-3-webgl/capturas"

PAIRS = [
    ("comp-gomas", "01. Antes × Depois — Gomas Rubi Gelatinosas", os.path.join(CAP_33, "webgl-04-gomas.png"), os.path.join(CAP_34, "depois-macro-gomas.png")),
    ("comp-frutas", "02. Antes × Depois — Frutas & Morango Cortado", os.path.join(OUT_DIR, "antes-03-frutas-e-gomas.png"), os.path.join(OUT_DIR, "depois-03-frutas-e-gomas.png")),
    ("comp-iluminacao", "03. Antes × Depois — Ambiente Violeta & Tampa Cromada", os.path.join(OUT_DIR, "antes-01-violeta-tampa-painel.png"), os.path.join(OUT_DIR, "depois-01-violeta-tampa-painel.png")),
    ("comp-agua-piso", "04. Antes × Depois — Água Isolada (Sem Mancha no Piso)", os.path.join(OUT_DIR, "antes-02-agua-mancha-piso.png"), os.path.join(OUT_DIR, "depois-02-agua-mancha-piso.png")),
    ("comp-mobile", "05. Antes × Depois — Enquadramento & Rodapé Mobile (390×844)", os.path.join(CAP_33, "vp-390x844.png"), os.path.join(CAP_34, "vp-390x844.png")),
]


def load_font(size):
    for p in (r"C:\Windows\Fonts\segoeuib.ttf", r"C:\Windows\Fonts\arialbd.ttf"):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def fit(img, w, h):
    r = min(w / img.width, h / img.height)
    nw, nh = max(1, int(img.width * r)), max(1, int(img.height * r))
    res = img.resize((nw, nh), Image.Resampling.LANCZOS)
    c = Image.new("RGB", (w, h), (235, 227, 248))
    c.paste(res, ((w - nw) // 2, (h - nh) // 2))
    return c


def main():
    f_title, f_sub = load_font(22), load_font(16)
    for out_name, title, left_p, right_p in PAIRS:
        if not (os.path.exists(left_p) and os.path.exists(right_p)):
            print("MISSING:", out_name)
            continue
        l_img = Image.open(left_p).convert("RGB")
        r_img = Image.open(right_p).convert("RGB")
        bw, bh = (400, 660) if out_name == "comp-mobile" else (640, 440)
        canvas = Image.new("RGB", (bw * 2 + 48, bh + 96), (246, 242, 252))
        d = ImageDraw.Draw(canvas)
        d.rectangle([0, 0, canvas.width, 52], fill=(32, 8, 78))
        d.text((20, 14), f"M-F3.4 · {title}", fill=(255, 255, 255), font=f_title)
        d.text((20, 64), "ANTES (M-F3.3)", fill=(120, 40, 60), font=f_sub)
        d.text((bw + 32, 64), "DEPOIS (M-F3.4 Refinado)", fill=(24, 100, 52), font=f_sub)
        canvas.paste(fit(l_img, bw, bh), (16, 88))
        canvas.paste(fit(r_img, bw, bh), (bw + 32, 88))
        canvas.save(os.path.join(OUT_DIR, f"{out_name}.png"))
    print("F34_COMPS_OK")


if __name__ == "__main__":
    main()
