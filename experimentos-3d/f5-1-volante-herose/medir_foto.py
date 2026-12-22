"""Alinha uma camera a foto da ficha CR_01321 (imagem 1231x2575) e mede a valvula em mm.

Escala: somente cotas documentadas do DN25 (RA 33,7 e FF 115). S2 = 30 e B = 100 servem de conferencia.
Pixels lidos na imagem ampliada, erro de leitura estimado em +-3 px (+-0,4 mm).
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
NEAR, FAR = (882, 1061, 2177, 2438), (248, 2051, 2307)


def residual(p):
    n, q = project(p, ring(FF / 2)), project(p, ring(-FF / 2))
    ax = project(p, [[0, 0, 60], [0, 0, 220]])
    return [n[:, 0].min() - NEAR[0], n[:, 0].max() - NEAR[1], n[:, 1].min() - NEAR[2], n[:, 1].max() - NEAR[3],
            q[:, 0].min() - FAR[0], q[:, 1].min() - FAR[1], q[:, 1].max() - FAR[2], ax[0, 0] - 651.5, ax[1, 0] - 650.5]


best = min((least_squares(residual, [math.radians(a), math.radians(12), d, 7.65 * d, 651, 2243], x_scale=[.01, .01, 100, 1000, 5, 5])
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


# Linhas no plano do eixo (contorno lateral ou media de cantos opostos) e larguras em px.
Y = {"cubo_base": 364, "porca_topo": 449, "porca_base": 577, "colar_risco": 645, "colar_base": 684, "tubo_topo": 713,
     "anel_topo": 1690, "bronze_topo": 1803, "bronze_base": 1900, "inox_topo": 1911, "inox_base": 2018}
W = {"cubo_largura_alta": (192, 300), "cubo_largura_baixa": (137, 372), "haste": (88, 420), "porca": (234, 520), "colar": (165, 640),
     "rebaixo": (134, 700), "tubo": (165, 740), "anel": (217, 1740), "placas_silhueta": (558, 1850), "parafusos_centros": (398, 1760)}
Z = {k: round(height(v), 1) for k, v in Y.items()}
D = {k: round(w / scale(height(y)), 1) for k, (w, y) in W.items()}
az, el = P[0], P[1]
out = {"camera": {"azimute": round(math.degrees(az), 2), "elevacao": round(math.degrees(el), 2), "distMm": round(P[2], 1), "f": round(P[3], 1), "cx": round(P[4], 1), "cy": round(P[5], 1)},
       "residuoPx": [round(float(r), 1) for r in best.fun], "alturasMm": Z, "largurasMm": D,
       "derivados": {"haste_exposta": round(Z["cubo_base"] - Z["porca_topo"], 1), "porca_altura": round(Z["porca_topo"] - Z["porca_base"], 1),
                     "colar_visivel": round(Z["porca_base"] - Z["colar_base"], 1), "rebaixo_largura": round(Z["colar_base"] - Z["tubo_topo"], 1),
                     "bronze_espessura": round(Z["bronze_topo"] - Z["bronze_base"], 1), "inox_espessura": round(Z["inox_topo"] - Z["inox_base"], 1),
                     "anel_acima_da_placa": round(Z["anel_topo"] - Z["bronze_topo"], 1),
                     "meio_entre_parafusos": round(D["parafusos_centros"] / 2 / (abs(math.sin(az)) + abs(math.cos(az))), 1)}}
s, r = abs(math.sin(az)) + abs(math.cos(az)), 6.0
out["derivados"]["meio_lado_placa_r6"] = round((D["placas_silhueta"] / 2 - r) / s + r, 1)
Path(__file__).with_name("medicao_foto.json").write_text(json.dumps(out, indent=1, ensure_ascii=False), encoding="utf8")
print(json.dumps(out, indent=1, ensure_ascii=False))
