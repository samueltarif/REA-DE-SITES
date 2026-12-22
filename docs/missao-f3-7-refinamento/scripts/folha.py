# Folha de contato: python folha.py <pasta> <prefixo> <saida> [colunas] [largura]
import sys, glob, os
from PIL import Image
pasta, pref, saida = sys.argv[1:4]
cols = int(sys.argv[4]) if len(sys.argv) > 4 else 12
w = int(sys.argv[5]) if len(sys.argv) > 5 else 195
fs = sorted(glob.glob(os.path.join(pasta, pref + "*.png")))
ims = [Image.open(f) for f in fs]
h = int(ims[0].height * w / ims[0].width)
rows = (len(ims) + cols - 1) // cols
sheet = Image.new("RGB", (cols * w, rows * h), "white")
for i, im in enumerate(ims):
    sheet.paste(im.convert("RGB").resize((w, h)), ((i % cols) * w, (i // cols) * h))
sheet.save(saida, quality=85)
print(saida, len(ims))
