"""Malha com normais analiticas, UV em milimetros e material por face do B-Rep (forjado x usinado x corte)."""
import math

import MeshPart
import numpy as np

from medidas import CAD as C

ZB = C["eixoBocas"]


def eixo_de(f):
    s = f.Surface
    a = getattr(s, "Axis", None)
    c = getattr(s, "Center", None) or getattr(s, "Position", None)
    return type(s).__name__, a, c


def usinada(peca, f):
    """Regra visual: faces de torno, fresa e rosca sao usinadas; o resto do corpo e da camara vem do forjamento."""
    if peca not in ("Corpo", "Camara_Superior"):
        return True
    t, a, _ = eixo_de(f)
    b, cg = f.BoundBox, f.CenterOfMass
    raio = max(abs(b.XMin), abs(b.XMax), abs(b.YMin), abs(b.YMax))
    if peca == "Camara_Superior":
        if cg.z < C["diafragmaTopo"] + 0.02 or (b.ZMin > C["camaraTopo"] - 0.05):
            return True
        if t == "Plane" and abs(a.z) > 0.99 and abs(cg.z - C["flangeTopo"]) < 0.02:
            return True
        if t in ("Cylinder", "Cone", "Toroid") and abs(a.z) > 0.99 and (raio > 40.2 or math.hypot(cg.x, cg.y) > 34):
            return True
        return bool(math.hypot(cg.x, cg.y) < 1 and raio < 8)
    if raio > 40 and cg.z > C["flangeBaseZ"] - 0.5 or cg.z > C["flangeBaseZ"] + 0.1:
        return True
    if t == "Plane" and abs(a.z) < 0.01 and max(abs(cg.x), abs(cg.y)) > 31.5:
        return True
    if b.ZMin > ZB - 14.4 and b.ZMax < ZB + 14.4 and t in ("Cylinder", "Cone", "Plane", "Toroid") and abs(a.z) < 0.01:
        o = cg.y if abs(a.x) > 0.9 else cg.x
        r = max(abs(b.ZMax - ZB), abs(b.ZMin - ZB))
        return abs(o) < 0.6 and r < 11.5
    return cg.z < -34 or raio < 17.5


def uv_da_face(f, p, n, usin):
    """Usinado: u = arco, v = avanco da ferramenta (sulcos de torno). Forjado: projecao pela normal dominante."""
    t, a, c = eixo_de(f)
    if usin and a is not None:
        k = int(np.argmax(np.abs([a.x, a.y, a.z])))
        i, j = [(1, 2), (0, 2), (0, 1)][k]
        cen = np.zeros(3)
        if k != 2:
            cen[2] = ZB if p[:, 2].mean() < 0 else C["barraZ"] * (p[:, 2].mean() > 70)
        elif t != "Plane" and c is not None:
            cen[:] = (c.x, c.y, 0)
        q = p - cen
        r = np.hypot(q[:, i], q[:, j])
        ang = np.arctan2(q[:, j], q[:, i])
        if ang.max() - ang.min() > math.pi:  # face que cruza a emenda
            ang = np.where(ang < 0, ang + 2 * math.pi, ang)
        rm = max(float(r.mean()), 2.0)
        return np.stack([ang * rm, (r if t == "Plane" else q[:, k] + (0.618 * r if t != "Cylinder" else 0))], 1)
    if a is not None and c is not None and abs(a.z) > 0.999 and t != "Plane" and math.hypot(c.x, c.y) < 0.5:  # revolucao no eixo: desenrola
        ang = np.arctan2(p[:, 1], p[:, 0])
        if ang.max() - ang.min() > math.pi:
            ang = np.where(ang < 0, ang + 2 * math.pi, ang)
        return np.stack([ang * float(np.hypot(p[:, 0], p[:, 1]).max()), p[:, 2]], 1)
    return None


def uv_caixa(p, nf):
    """Projecao em caixa por triangulo, para superficies livres do forjamento: sem esticar a textura."""
    k, out = np.abs(nf).argmax(1), np.empty((len(p), 3, 2))
    for e, (i, j) in enumerate([(1, 2), (0, 2), (0, 1)]):
        out[k == e] = p[k == e][:, :, [i, j]]
    return out


def normais(f, p):
    s, out = f.Surface, np.zeros((len(p), 3))
    import FreeCAD
    for i, q in enumerate(p):
        try:
            u, v = s.parameter(FreeCAD.Vector(*q))
            m = f.normalAt(u, v)
            out[i] = (m.x, m.y, m.z)
        except Exception:  # noqa: BLE001 - polo de esfera/cone
            out[i] = 0
    return out


def exportar(peca, forma, destino, linear, angular, corte=False):
    """corte=True: faces no plano y = 0 recebem o material de secao."""
    m = MeshPart.meshFromShape(Shape=forma, LinearDeflection=linear, AngularDeflection=angular, Relative=False, Segments=True)
    pts, tri = np.array([list(v) for v in m.Topology[0]]), np.array(m.Topology[1])
    N, U, M = np.zeros((len(tri), 3, 3)), np.zeros((len(tri), 3, 2)), np.zeros(len(tri), int)
    faces = forma.Faces
    if m.countSegments() != len(faces):
        raise RuntimeError(f"{peca}: {m.countSegments()} segmentos para {len(faces)} faces")
    for k, f in enumerate(faces):
        idx = np.array(m.getSegment(k), int)
        if not len(idx):
            continue
        cantos = tri[idx]
        ids, inv = np.unique(cantos, return_inverse=True)
        p = pts[ids]
        n = normais(f, p)
        nf = np.cross(pts[cantos[:, 1]] - pts[cantos[:, 0]], pts[cantos[:, 2]] - pts[cantos[:, 0]])
        nf /= np.maximum(np.linalg.norm(nf, axis=1, keepdims=True), 1e-12)
        nc = n[inv].reshape(-1, 3, 3)
        ruim = (nc * nf[:, None, :]).sum(2) < 0.2
        nc[ruim] = np.repeat(nf[:, None, :], 3, 1)[ruim]
        us = usinada(peca, f)
        sec = corte and type(f.Surface).__name__ == "Plane" and abs(f.Surface.Axis.y) > 0.999 and abs(f.CenterOfMass.y) < 1e-3
        uv = uv_da_face(f, p, n, us and not sec)
        N[idx], U[idx] = nc, uv_caixa(pts[cantos], nf) if uv is None else uv[inv].reshape(-1, 3, 2)
        M[idx] = 2 if sec else (1 if us else 0)
    np.savez_compressed(destino, v=pts, t=tri, n=N, uv=U, m=M)
    return len(tri), int((~np.isfinite(N)).sum())
