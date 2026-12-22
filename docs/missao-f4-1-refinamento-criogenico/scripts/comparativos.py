"""Monta pranchas antes/depois (M-F4.1) a partir de capturas/antes e capturas/depois."""
import os, sys
from PIL import Image, ImageDraw, ImageFont
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A, D, O = (os.path.join(R, "capturas", x) for x in ("antes", "depois", "")) 
OUT = os.path.join(R, "comparativos")
try:
    F = ImageFont.truetype("C:/Windows/Fonts/segoeui.ttf", 26)
except OSError:
    F = ImageFont.load_default()
def card(a, b, title, out):
    ia, ib = Image.open(a).convert("RGB"), Image.open(b).convert("RGB")
    w = 960; h = int(ia.height * w / ia.width); hb = int(ib.height * w / ib.width)
    H = max(h, hb)
    s = Image.new("RGB", (w * 2 + 30, H + 70), "#f4f6f9")
    s.paste(ia.resize((w, h)), (10, 60)); s.paste(ib.resize((w, hb)), (w + 20, 60))
    d = ImageDraw.Draw(s)
    d.text((14, 16), f"ANTES (F4) · {title}", fill="#5b6472", font=F)
    d.text((w + 24, 16), f"DEPOIS (M-F4.1) · {title}", fill="#0b4f8a", font=F)
    s.save(out, quality=88)
names = sorted(f for f in os.listdir(D) if f.endswith(".png"))
for n in names:
    a = os.path.join(A, n)
    if os.path.exists(a):
        card(a, os.path.join(D, n), n[3:-4].replace("-", " "), os.path.join(OUT, n.replace(".png", ".jpg")))
        print("ok", n)
ref = os.path.join(R, "renders")
if os.path.exists(os.path.join(ref, "referencia-v1.png")):
    card(os.path.join(ref, "referencia-v1.png"), os.path.join(ref, "referencia-v2.png"), "modelo no angulo da foto oficial", os.path.join(OUT, "00-referencia-vs-modelo.jpg"))
    print("ok referencia")
