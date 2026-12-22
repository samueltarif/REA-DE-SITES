import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))
import os
from PIL import Image, ImageDraw, ImageFont

ROOT = RAIZ + "/docs/missao-f3-7a-transicoes-auditoria"
ANTES = os.path.join(ROOT, "antes")
DEPOIS = os.path.join(ROOT, "depois")
COMP = os.path.join(ROOT, "comparativos")
os.makedirs(COMP, exist_ok=True)

PAIRS = [
    ("desktop-1440-final-rodape.png", "Desktop 1440x900 - Transicao Final -> Rodape e Trilho Lateral"),
    ("desktop-1440-sabor-mid.png", "Desktop 1440x900 - Sabor + Trilho Lateral Minimalista"),
    ("mobile-390-sabor-mid.png", "Mobile 390x844 - Veu Bilateral Sabor (Antes x Depois)"),
    ("mobile-390-ingredientes-bottom.png", "Mobile 390x844 - Veu Ingredientes / Frutas"),
    ("mobile-390-gomas-top-bottom.png", "Mobile 390x844 - Veu Gomas"),
    ("mobile-390-final-rodape.png", "Mobile 390x844 - Final, Tampa e Transicao para Rodape"),
]

HEADER_H = 56
GAP = 20

for fname, title in PAIRS:
    pa = os.path.join(ANTES, fname)
    pb = os.path.join(DEPOIS, fname)
    if not (os.path.exists(pa) and os.path.exists(pb)):
        print(f"SKIP {fname}")
        continue
    ia = Image.open(pa).convert("RGB")
    ib = Image.open(pb).convert("RGB")
    w = ia.width + ib.width + GAP * 3
    h = max(ia.height, ib.height) + HEADER_H + GAP
    canvas = Image.new("RGB", (w, h), (28, 17, 48))
    draw = ImageDraw.Draw(canvas)
    font = ImageFont.load_default()
    draw.text((GAP, 10), title, fill=(247, 242, 255), font=font)
    draw.text((GAP, 32), "ANTES (M-F3.7)", fill=(243, 181, 198), font=font)
    draw.text((GAP * 2 + ia.width, 32), "DEPOIS (M-F3.7A)", fill=(183, 245, 200), font=font)
    canvas.paste(ia, (GAP, HEADER_H))
    canvas.paste(ib, (GAP * 2 + ia.width, HEADER_H))
    out_path = os.path.join(COMP, f"comp-{fname}")
    canvas.save(out_path)
    print(f"SAVED {out_path}")
