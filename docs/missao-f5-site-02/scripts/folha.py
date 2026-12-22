# Prancha rapida. uso: python folha.py saida.jpg colunas larguraCelula img1 img2 ...
import sys
from PIL import Image, ImageDraw
import os
out, cols, cw = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
ims = [(os.path.basename(p)[:-4], Image.open(p).convert("RGB")) for p in sys.argv[4:]]
ch = int(cw * ims[0][1].height / ims[0][1].width)
rows = -(-len(ims) // cols)
S = Image.new("RGB", (cols * (cw + 6), rows * (ch + 20)), (128, 40, 90))
d = ImageDraw.Draw(S)
for i, (n, im) in enumerate(ims):
    x, y = (i % cols) * (cw + 6), (i // cols) * (ch + 20)
    S.paste(im.resize((cw, ch), Image.LANCZOS), (x, y + 16))
    d.text((x + 4, y + 2), n, fill=(255, 255, 255))
S.save(out, quality=88)
