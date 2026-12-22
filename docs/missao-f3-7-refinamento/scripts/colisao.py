# Colisão visual texto × 3D: compara cada captura com a mesma tela sem a camada 3D (sem3d/) e mede,
# em cada texto/botão visível, a fração de pixels alterados pelo 3D. Uso: python colisao.py <pasta> [limiar]
import json, os, sys
import numpy as np
from PIL import Image
pasta = sys.argv[1]
lim = float(sys.argv[2]) if len(sys.argv) > 2 else 0.12
d = json.load(open(os.path.join(pasta, "transicoes.json"), encoding="utf-8"))
res = []
for r in d["rel"]:
    a = np.asarray(Image.open(os.path.join(pasta, r["arquivo"])).convert("RGB")).astype(np.int16)
    b = np.asarray(Image.open(os.path.join(pasta, "sem3d", r["arquivo"])).convert("RGB")).astype(np.int16)
    diff = np.abs(a - b).sum(axis=2) > 70
    H, W = diff.shape
    pior = (0.0, "")
    for e in r.get("elems", []):
        x0, y0, x1, y1 = e["r"]
        altura = max(1, y1 - y0)
        x0, y0, x1, y1 = max(0, x0), max(0, y0), min(W, x1), min(H, y1)
        if (y1 - y0) < 0.4 * altura:  # texto só tocando a borda da tela (ainda nem revelado)
            continue
        if x1 - x0 < 3 or y1 - y0 < 3 or e.get("op", 1) < 0.2:
            continue
        f = float(diff[y0:y1, x0:x1].mean())
        if f > pior[0]:
            pior = (f, e["txt"])
    res.append({"arquivo": r["arquivo"], "s": r["s"], "colisao": round(pior[0], 3), "texto": pior[1]})
ruins = [x for x in res if x["colisao"] > lim]
json.dump(res, open(os.path.join(pasta, "colisao.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"{pasta}: {len(res)} posições · colisão visual > {lim:.0%}: {len(ruins)}")
for x in sorted(ruins, key=lambda x: -x["colisao"])[:12]:
    print("  ", x["arquivo"], x["colisao"], x["texto"][:36])
