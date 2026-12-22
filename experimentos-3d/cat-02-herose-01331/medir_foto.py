"""Alinha uma camera a vista.jpg do item 02 (615x887 px) e mede a HEROSE 01331.2533.000 em mm.

Escala: so cotas da ficha (RA 33,7 por hipotese ISO e FF 115). S2 = 30 e H = 140 ficam para conferencia.
Leitura na imagem ampliada, erro estimado em +-1 px (+-0,25 mm). Metodo igual ao da M-F5.1.
"""
import json
import math
from pathlib import Path

import numpy as np
from scipy.optimize import least_squares

RA, FF = 33.7, 115.0


def camera(p):
    az, el, dist, f, cx, cy = p
    fwd = -np.array([math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)])
    right = np.cross(fwd, [0, 0, 1.0]); right /= np.linalg.norm(right)
    return -fwd * dist, right, np.cross(right, fwd), fwd, f, cx, cy


def project(p, pts):
    pos, r, u, w, f, cx, cy = camera(p)
    d = np.atleast_2d(pts) - pos
    z = d @ w
    return np.stack([cx + f * (d @ r) / z, cy - f * (d @ u) / z], 1)


def ring(x):
    a = np.linspace(0, 2 * math.pi, 361)
    return np.stack([np.full_like(a, x), RA / 2 * np.cos(a), RA / 2 * np.sin(a)], 1)


# Extremos das bocas (px): proxima (esq, dir, topo, base) e distante (esq, topo, base).
NEAR, FAR = (451.8, 568.1, 650.2, 818.3), (55.1, 576.6, 737.7)


def residual(p):
    n, q = project(p, ring(FF / 2)), project(p, ring(-FF / 2))
    ax = project(p, [[0, 0, 40], [0, 0, 110]])
    return [n[:, 0].min() - NEAR[0], n[:, 0].max() - NEAR[1], n[:, 1].min() - NEAR[2], n[:, 1].max() - NEAR[3],
            q[:, 0].min() - FAR[0], q[:, 1].min() - FAR[1], q[:, 1].max() - FAR[2], ax[0, 0] - 308.1, ax[1, 0] - 308.0]


best = min((least_squares(residual, [math.radians(a), math.radians(12), d, 5.0 * d, 308, 700], x_scale=[.01, .01, 100, 1000, 5, 5])
            for a in (40, 50) for d in (900, 2500)), key=lambda s: s.cost)
P = best.x


def height(y):  # ponto do eixo que aparece na linha y
    lo, hi = -60.0, 420.0
    for _ in range(60):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if project(P, [[0, 0, m]])[0, 1] > y else (lo, m)
    return lo


def scale(z):
    a = project(P, [[0, 0, z]])[0]
    pos, r, *_ = camera(P)
    return abs(project(P, [r + np.array([0, 0, z])])[0, 0] - a[0])


# Linhas (px) no plano do eixo e larguras (px). T: recorte do topo (4x, origem 40,30). B: recorte da base (3,509x, origem 30,380).
def T(v): return 30 + v / 4
def B(v): return 380 + v / 3.509


Y = {"haste_topo": T(207), "cubo_base": T(672), "porca_topo": T(776), "porca_base": T(1192), "degrau_anel": T(1372), "bronze_topo": T(1548),
     "bronze_base": B(355), "inox_topo": B(372), "inox_base": B(618), "parafuso_topo": T(1348)}
W = {"cubo_base": (355 / 4, T(672)), "cubo_topo": (484 / 4, T(500)), "haste": (214 / 4, T(730)), "ponta_haste": (100 / 4, T(230)), "porca": (658 / 4, T(980)),
     "colar": (468 / 4, T(1280)), "anel": (508 / 4, T(1450)), "bronze": (1370 / 4, T(1700)), "inox": (1222 / 3.509, B(480)), "parafusos_centros": (1003 / 4, T(1450)),
     "cabeca": (312 / 4, T(1450))}
Z = {k: round(height(v), 1) for k, v in Y.items()}
D = {k: round(w / scale(height(y)), 1) for k, (w, y) in W.items()}
az, el = P[0], P[1]
s = abs(math.sin(az)) + abs(math.cos(az))
out = {"camera": {"azimute": round(math.degrees(az), 2), "elevacao": round(math.degrees(el), 2), "distMm": round(P[2], 1), "f": round(P[3], 1), "cx": round(P[4], 1), "cy": round(P[5], 1)},
       "residuoPx": [round(float(r), 2) for r in best.fun], "alturasMm": Z, "largurasMm": D,
       "meioEntreParafusos": round(D["parafusos_centros"] / 2 / s, 2), "somaMeioLadoBronze": round(D["bronze"] / 2, 2), "senMaisCos": round(s, 4)}
Path(__file__).with_name("medicao_foto.json").write_text(json.dumps(out, indent=1, ensure_ascii=False), encoding="utf8")
print(json.dumps(out, indent=1, ensure_ascii=False))
