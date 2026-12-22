"""M-F2: metricas de paridade. Uso: blender -b --factory-startup --python paridade.py"""
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))
import json, sys
from pathlib import Path
import bpy, numpy as np
OUT = Path(RAIZ + "/docs/missao-f2-valvula-v3"); cfg = json.loads((OUT / "cena/cena.json").read_text())
W, H = cfg["resolucao"]; NOMES = cfg["amostras"] + ["Cromo", "Cinza"]
SUF = "_iso" if "isolado" in sys.argv else ""
def web(n, k): return np.fromfile(OUT / f"bruto/web_{n}_{k}.f32", np.float32).reshape(H, W, 4)[..., :3]
def cyc(n, k):
    im = bpy.data.images.load(str(OUT / f"bruto/cycles_{n}_{k}{SUF if k == 'luz' else ''}.exr")); im.colorspace_settings.name = "Non-Color"
    a = np.empty(W * H * 4, np.float32); im.pixels.foreach_get(a); return a.reshape(H, W, 4)[..., :3]
def erode(m, n=4):
    for _ in range(n): m = m & np.roll(m, 1, 0) & np.roll(m, -1, 0) & np.roll(m, 1, 1) & np.roll(m, -1, 1)
    return m
Y = lambda c: c @ np.array([.2126, .7152, .0722])
def lab(c):
    c = np.clip(c, 0, 1); x = c @ np.array([[.4124, .3576, .1805], [.2126, .7152, .0722], [.0193, .1192, .9505]]).T / np.array([.95047, 1, 1.08883])
    f = np.where(x > .008856, np.cbrt(x), 7.787 * x + 16 / 116); return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)
def de00(a, b):
    L1, a1, b1 = a; L2, a2, b2 = b; C = (np.hypot(a1, b1) + np.hypot(a2, b2)) / 2; G = .5 * (1 - np.sqrt(C**7 / (C**7 + 25**7)))
    a1 *= 1 + G; a2 *= 1 + G; c1, c2 = np.hypot(a1, b1), np.hypot(a2, b2); h1, h2 = np.degrees(np.arctan2(b1, a1)) % 360, np.degrees(np.arctan2(b2, a2)) % 360
    dh = 0 if c1 * c2 == 0 else (h2 - h1 + 180) % 360 - 180; hm = (h1 + dh / 2) % 360; Lm, Cm = (L1 + L2) / 2, (c1 + c2) / 2; rd = np.radians
    T = 1 - .17 * np.cos(rd(hm - 30)) + .24 * np.cos(rd(2 * hm)) + .32 * np.cos(rd(3 * hm + 6)) - .2 * np.cos(rd(4 * hm - 63))
    l = (L2 - L1) / (1 + .015 * (Lm - 50)**2 / np.sqrt(20 + (Lm - 50)**2)); c = (c2 - c1) / (1 + .045 * Cm); h = 2 * np.sqrt(c1 * c2) * np.sin(rd(dh / 2)) / (1 + .015 * Cm * T)
    rt = -np.sin(rd(60 * np.exp(-((hm - 275) / 25)**2))) * 2 * np.sqrt(Cm**7 / (Cm**7 + 25**7)); return float(np.sqrt(l * l + c * c + h * h + rt * c * h))
res = {}
for n in cfg["quadros"]:
    a, b = {k: web(n, k) for k in ("luz", "rough", "albedo")}, {k: cyc(n, k) for k in ("luz", "rough", "albedo")}
    ident = np.rint(web(n, "id")[..., 0] * 32).astype(int); res[n] = {}
    for i, m in enumerate(NOMES):
        k = erode(ident == i + 1); px = int(k.sum())
        if px < 200: continue
        w, c = a["luz"][k], b["luz"][k]; mw, mc = lab(w.mean(0)), lab(c.mean(0))
        dw, dc = lab(np.median(w, 0)), lab(np.median(c, 0))
        res[n][m] = {"px": px, "lumWeb": round(float(Y(w).mean()), 4), "lumCycles": round(float(Y(c).mean()), 4), "difLumPct": round(100 * float(Y(w).mean() / Y(c).mean() - 1), 2),
            "dE00media": round(de00(mw, mc), 2), "dE00mediana": round(de00(dw, dc), 2), "dE00albedo": round(de00(lab(a["albedo"][k].mean(0)), lab(b["albedo"][k].mean(0))), 2),
            "roughWeb": round(float(a["rough"][k].mean()), 3), "roughCycles": round(float(b["rough"][k].mean()), 3)}
    print("==", n)
    for m, v in res[n].items(): print(f"{m:26}", v)
(OUT / f"evidencias/paridade{SUF}.json").write_text(json.dumps(res, indent=1))
for n in cfg["quadros"]:  # PNG sRGB dos dois lados, mesma conversao
    for tag, arr in (("web", web(n, "luz")), ("cycles" + SUF, cyc(n, "luz"))):
        s = np.clip(arr, 0, 1); s = np.where(s <= .0031308, 12.92 * s, 1.055 * s**(1 / 2.4) - .055)
        im = bpy.data.images.new("o", W, H); im.colorspace_settings.name = "sRGB"
        im.pixels.foreach_set(np.concatenate([s, np.ones((H, W, 1))], -1).astype(np.float32).ravel()); im.filepath_raw = str(OUT / f"evidencias/{tag}_{n}.png"); im.file_format = "PNG"; im.save()
