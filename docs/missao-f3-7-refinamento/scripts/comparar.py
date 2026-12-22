# Antes (F3.6) × depois (F3.7) lado a lado, mesmas posições de rolagem. Uso: python comparar.py
import os
from PIL import Image, ImageDraw, ImageFont
MAP = {"frasco": "sabor", "composicao": "ingredientes", "sensorial": "experiencia", "adquirir": "kits"}
PARES = [("390x844", "t390x844", 300), ("1440x900", "t1440x900", 720)]
POS = ["00-inicio-0", "02-inicio-50", "04-frasco-0", "06-frasco-50", "10-ritual-50", "12-composicao-0", "14-composicao-50",
       "18-sensorial-50", "20-gomas-0", "22-gomas-50", "24-adquirir-0", "26-adquirir-50", "30-duvidas-50", "32-final-0"]
try:
    fonte = ImageFont.truetype("C:/Windows/Fonts/segoeui.ttf", 22)
except OSError:
    fonte = ImageFont.load_default()
for antes, depois, w in PARES:
    out = f"comparacao/{antes}"
    os.makedirs(out, exist_ok=True)
    for p in POS:
        a = f"antes/transicoes-{antes}/desce-{p}.png"
        num, sec, frac = p.split("-")
        b = f"final/{depois}/desce-{num}-{MAP.get(sec, sec)}-{frac}.png"
        if not (os.path.exists(a) and os.path.exists(b)):
            print("faltando", a, b); continue
        A, B = Image.open(a).convert("RGB"), Image.open(b).convert("RGB")
        h = int(A.height * w / A.width)
        img = Image.new("RGB", (w * 2 + 12, h + 40), "white")
        img.paste(A.resize((w, h)), (0, 40)); img.paste(B.resize((w, h)), (w + 12, 40))
        d = ImageDraw.Draw(img)
        d.text((8, 8), f"ANTES (F3.6) · {sec} {frac}%", fill="black", font=fonte)
        d.text((w + 20, 8), f"DEPOIS (F3.7) · {MAP.get(sec, sec)} {frac}%", fill="black", font=fonte)
        img.save(f"{out}/{num}-{MAP.get(sec, sec)}-{frac}.jpg", quality=86)
print("ok")
