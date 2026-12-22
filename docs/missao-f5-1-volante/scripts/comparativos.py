"""Monta os tres comparativos referencia x antes x depois. uso: python comparativos.py <refs> <foto> <antes-site> <depois-site> <volante-prateado.png> <saida>"""
import sys
from PIL import Image, ImageDraw, ImageFont
ref, f, a, d, vol, out = sys.argv[1:]
T, N = (ImageFont.truetype(rf"C:\Windows\Fonts\{n}.ttf", s) for n, s in (("segoeuib", 30), ("segoeui", 22)))
o = lambda p: Image.open(p).convert("RGB")
photo = o(ref)
W, PAD, INK, SUB, BG = 760, 28, "#16202a", "#5b6875", "#f4f6f8"


def board(name, title, note, rows):
    rs = [[(c, i.resize((W, round(i.height * W / i.width)), Image.LANCZOS)) if i else (c, None) for c, i in r] for r in rows]
    hs = [max(i.height for _, i in r if i) for r in rs]
    im = Image.new("RGB", (3 * W + 4 * PAD, 130 + sum(h + 62 for h in hs)), BG)
    g = ImageDraw.Draw(im)
    g.text((PAD, 24), title, font=T, fill=INK)
    g.text((PAD, 68), note, font=N, fill=SUB)
    y = 116
    for r, h in zip(rs, hs):
        for k, (c, i) in enumerate(r):
            x = PAD + k * (W + PAD)
            g.text((x, y), c, font=N, fill=INK)
            if i:
                im.paste(i, (x, y + 36))
        y += h + 62
    im.save(f"{out}/{name}.jpg", quality=90)


site = "Site, 1440×900, mesma rolagem"
box = (250, 100, 1010, 760)
s1 = (760, 0, 1300, 469)
board("comparativo-1-regiao-superior", "Região superior: volante, haste, porca e colar",
      "Primeira linha: câmera calculada pela foto da ficha 01321 (RA 33,7 e FF 115), mesma luz. A foto é da versão H 270; o modelo é H 370.",
      [[("Referência (ficha HEROSE 01321)", photo.crop(box)), ("Antes", o(f"{f}/topo-antes.png")), ("Depois", o(f"{f}/topo-depois.png"))],
       [("", None), (f"Antes · {site}", o(f"{a}/pc-0.55.png").crop(s1)), (f"Depois · {site}", o(f"{d}/pc-0.55.png").crop(s1))]])
s2 = (640, 0, 1380, 800)
board("comparativo-2-base", "Base: anel de bronze, placas e pescoço",
      "Primeira linha: câmera calculada pela foto da ficha 01321, mesma luz nos dois modelos.",
      [[("Referência (ficha HEROSE 01321)", photo.crop((200, 1640, 1100, 2500))), ("Antes", o(f"{f}/base-antes.png")), ("Depois", o(f"{f}/base-depois.png"))],
       [("", None), (f"Antes · {site}", o(f"{a}/pc-3.60.png").crop(s2)), (f"Depois · {site}", o(f"{d}/pc-3.60.png").crop(s2))]])
s3 = (60, 0, 760, 622)
v = o(vol).crop((0, 150, 560, 707))
b = Image.new("RGB", (627, 557), "#ffffff"); b.paste(v, (33, 0))
board("comparativo-3-volante", "Volante de frente",
      "Referência: foto do volante prateado (outro código, só desenho e encaixe). Câmera aproximada a olho, sem calibração.",
      [[("Referência (volante prateado)", b), ("Antes", o(f"{f}/volante-antes.png")), ("Depois", o(f"{f}/volante-depois.png"))],
       [("", None), (f"Antes · {site}", o(f"{a}/pc-2.50.png").crop(s3)), (f"Depois · {site}", o(f"{d}/pc-2.50.png").crop(s3))]])
