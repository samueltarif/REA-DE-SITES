"""Monta as pranchas do comparativo. Uso: python pranchas.py <pasta dos renders>"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

R, H = Path(sys.argv[1]), Path(__file__).resolve().parent.parent
FT = "C:/Windows/Fonts/segoeui.ttf"
REF = Image.open(H / "referencias/vista.jpg").convert("RGB")


def im(nome):
    return Image.open(R / f"{nome}.png").convert("RGB")


def prancha(saida, titulo, itens, alt, nota):
    fotos = []
    for leg, i in itens:
        i = i.resize((round(i.width * alt / i.height), alt), Image.LANCZOS)
        fotos.append((leg, i))
    larg = sum(i.width for _, i in fotos) + 40 * (len(fotos) + 1)
    P = Image.new("RGB", (larg, alt + 210), "white")
    d = ImageDraw.Draw(P)
    d.text((40, 24), titulo, font=ImageFont.truetype(FT, 38), fill="#1b2430")
    x = 40
    for leg, i in fotos:
        d.text((x, 90), leg, font=ImageFont.truetype(FT, 25), fill="#4a5563")
        P.paste(i, (x, 132))
        x += i.width + 40
    d.text((40, alt + 155), nota, font=ImageFont.truetype(FT, 22), fill="#4a5563")
    P.save(H / "comparacao" / saida, quality=92)


def sobreposicao():
    a, b = REF.convert("L"), im("mascara-desktop").convert("L")
    return Image.merge("RGB", (a, b, b))


prancha("01-referencia-x-resultado.jpg", "01331.2533.000: referência e resultado no mesmo ângulo", [("Referência (vista.jpg)", REF), ("Resultado, computador", im("foto-desktop")), ("Resultado, celular", im("foto-mobile")), ("Sobreposição: vermelho só modelo, ciano só foto", sobreposicao())], 1000, "Câmera calibrada pela foto. Plaqueta oculta. A direção da luz é aproximada.")
prancha("02-detalhe-do-topo.jpg", "01331.2533.000: detalhe do topo", [("Referência", REF.crop((60, 30, 520, 450))), ("Resultado", im("topo-desktop")), ("Vista de cima", im("cima"))], 800, "Contorno do volante, curvas do aro e braços ajustados sobre cópia da malha fornecida na M-F5.1.")
prancha("03-perfil-e-abertura.jpg", "01331.2533.000: perfil", [("Fechada", im("perfil-desktop")), ("Aberta, curso estimado", im("perfil-aberta")), ("Pela boca", im("lado")), ("01321.2533.002 aprovada (escala reduzida)", im("irma-perfil"))], 1000, "Topo do aro a 127,9 mm fechada e 140,0 mm aberta, a partir do eixo das bocas. Curso de 12,1 mm é hipótese.")
prancha("04-plaqueta-e-pecas.jpg", "01331.2533.000: plaqueta removível e peças separadas", [("Plaqueta, computador", im("plaqueta-desktop")), ("Plaqueta, celular", im("plaqueta-mobile")), ("Peças separadas", im("explodida"))], 1050, "Peças internas ilustrativas, estimadas pelo desenho em corte.")
