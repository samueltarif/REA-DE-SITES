"""Prancha foto oficial HEROSE 01321 × modelo F4 × modelo v2 (mesmo ângulo, Cycles)."""
import os
from PIL import Image, ImageDraw, ImageFont
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOCS = os.path.dirname(R)
F = ImageFont.truetype("C:/Windows/Fonts/segoeui.ttf", 26)
ps = [(os.path.join(DOCS, "missao-f4-site-02-criogenico/referencias/CR_01321_foto.jpg"), "FOTO OFICIAL HEROSE 01321"),
      (os.path.join(R, "renders/referencia-v1.png"), "ANTES (modelo F4)"),
      (os.path.join(R, "renders/referencia-v2.png"), "DEPOIS (modelo v2 M-F4.1)")]
H = 820
ims = []
for p, t in ps:
    im = Image.open(p).convert("RGB")
    ims.append((im.resize((int(im.width * H / im.height), H)), t))
W = sum(i.width for i, _ in ims) + 40
s = Image.new("RGB", (W, H + 70), "#f4f6f9")
d = ImageDraw.Draw(s)
x = 10
for im, t in ims:
    s.paste(im, (x, 60)); d.text((x + 4, 16), t, fill="#0b4f8a", font=F); x += im.width + 10
s.save(os.path.join(R, "comparativos/00-referencia-vs-modelo.jpg"), quality=88)
print("ok")
