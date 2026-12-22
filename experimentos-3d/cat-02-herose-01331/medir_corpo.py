"""Ajusta o corpo (ressalto das bocas e bojo) ao contorno da vista.jpg, com a camera ja calibrada em medir_foto.py."""
import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.optimize import least_squares

import medir_foto as mf

AQUI = Path(__file__).parent
g = np.asarray(Image.open(AQUI / "referencias/vista.jpg").convert("RGB")).min(2).astype(int)
mask = g < 238


def anel(x, r):
    a = np.linspace(0, 2 * np.pi, 361)
    return mf.project(mf.P, np.stack([np.full_like(a, x), r * np.cos(a), r * np.sin(a)], 1))


# Ressalto proximo lido na imagem ampliada: esquerda, topo e base da elipse (px).
RP = (30 + 1240 / 3.509, 380 + 848 / 3.509, 380 + 1570 / 3.509)
s = least_squares(lambda p: [anel(*p)[:, 0].min() - RP[0], anel(*p)[:, 1].min() - RP[1], anel(*p)[:, 1].max() - RP[2]], [40, 20])
XR, RR = s.x
print("ressalto x", round(XR, 2), "raio", round(RR, 2), "residuo px", np.round(s.fun, 2))

cols = np.arange(150, 440, 6)
alvo = np.array([np.where(mask[:, c])[0].max() for c in cols])


def secoes(p, n=61):
    """Meia-largura, topo e fundo do bojo ao longo de x; expoentes livres dao a curvatura."""
    wy, zb, ex, m, xb = p
    x = np.linspace(-xb, xb, n)
    t = (1 - np.abs(x / xb) ** ex) ** m
    return x, RR + (wy - RR) * t, RR + 6.0 * t, -(RR + (zb - RR) * t)


def fundo(p):
    x, ry, zt, zb = secoes(p)
    a = np.linspace(np.pi, 2 * np.pi, 60)
    P3 = np.stack([np.repeat(x, 60), np.outer(ry, np.cos(a)).ravel(), (((zt + zb) / 2)[:, None] + np.outer((zt - zb) / 2, np.sin(a))).ravel()], 1)
    q = mf.project(mf.P, P3)
    return np.array([q[np.abs(q[:, 0] - c) < 5, 1].max() for c in cols])


r = least_squares(lambda p: np.r_[fundo(p) - alvo, (p[1] - 29.9) * 2], [30, 30, 2.0, 1.4, 41], diff_step=1e-2, bounds=([22, 22, 1.2, 1.0, 36], [36, 38, 4, 3, 42.5]))
print("bojo: meia-largura %.2f fundo %.2f expoente %.2f concordancia %.2f meio-comprimento %.2f" % tuple(r.x))
e = fundo(r.x) - alvo
print("erro contorno px medio", round(float(np.abs(e).mean()), 2), "max", round(float(np.abs(e).max()), 2), np.round(e, 1))
(AQUI / "medicao_corpo.json").write_text(json.dumps({"ressaltoX": round(XR, 2), "ressaltoRaio": round(RR, 2), "bojo": dict(zip(("meiaLargura", "fundo", "expoente", "concordancia", "meioComprimento"), [round(float(v), 2) for v in r.x])),
    "erroContornoPx": {"medio": round(float(np.abs(e).mean()), 2), "max": round(float(np.abs(e).max()), 2)}}, indent=1), encoding="utf8")
