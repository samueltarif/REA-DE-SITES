"""Tres refinamentos visuais pedidos em 2026-12-22 sobre a 4GDR-500B: lobulo lateral, ressalto do topo e porta auxiliar aberta.

O CAD oficial e a versao aprovada nao sao alterados: este modulo recebe as pecas da versao aprovada e devolve copias refinadas.
Medidas lidas da foto da familia (referencias/vista.jpg) e levadas a escala da camara do CAD; sao visuais, nao de fabricacao.
"""
import math

import FreeCAD
import Part

from medidas import CAD as C

V, X, Z = FreeCAD.Vector, FreeCAD.Vector(1, 0, 0), FreeCAD.Vector(0, 0, 1)
# FOTO: razoes medidas na foto x camara do CAD (raio 20,6 na base, 46 mm de altura)
LOB = {"topo": 30.8, "topoRaiz": 31.8, "face": 25.8, "raiz": 20.0, "meiaFace": 6.2, "meiaRaiz": 7.2, "canto": 4.2, "aresta": 0.7, "concordancia": 1.2}
RES = {"base": 9.65, "anel": 10.45, "anelZ0": 59.95, "anelZ1": 60.5, "topoRaio": 0.8, "concordancia": 0.45, "sulco": 0.22}
PORTA = {"y": -32.09, "raioBoca": 5.85, "conicidade": 1 / 32, "passo": 25.4 / 18, "altura": 1.02, "roscaFundo": 11.4, "fundo": 13.76,
         "chanfro": 6.75, "broca": 2.0, "brocaFundo": 5.0}


def prisma(pts, z0, z1):
    p = [V(x, y, z0) for x, y in pts]
    return Part.Face(Part.makePolygon(p + [p[0]])).extrude(V(0, 0, z1 - z0))


def rev(pts):
    p = [V(r, 0, z) for r, z in pts]
    return Part.Face(Part.makePolygon(p + [p[0]])).revolve(V(0, 0, 0), Z, 360)


def tentar(s, raios, cond, nome):
    ed = [e for e in s.Edges if cond(e)]
    for r in raios:
        try:
            n = s.makeFillet(r, ed)
            if n.isValid() and len(n.Solids) == 1:
                print(f"FILETE {nome} raio {r} arestas {len(ed)}", flush=True)
                return n
        except Exception:  # noqa: BLE001 - tenta o raio seguinte
            continue
    print(f"AVISO filete {nome} nao aplicado ({len(ed)} arestas)", flush=True)
    return s


def sem_lobulo(cam):
    """Troca o setor do lobulo pela revolucao do proprio perfil do CAD, lido no lado oposto, que e liso e sem letras."""
    meio = [(9, 12.2), (24.4, 12.2), (24.4, 13.1), (34.6, 13.1)]  # contorna os raios do lobulo sem tocar nas letras
    setor = prisma([(x, -y) for x, y in meio] + meio[::-1], C["flangeTopo"], 48.0)
    plano = Part.Face(Part.makePolygon([V(x, 0, z) for x, z in ((-39, 5), (-5, 5), (-5, 57), (-39, 57), (-39, 5))]))
    perfil = cam.common(plano)
    liso = perfil.Faces[0].revolve(V(0, 0, 0), Z, 360).common(setor)
    return cam.cut(setor).fuse(liso).removeSplitter()


def secao(x, meia, topo, canto, base):
    """Contorno do lobulo no plano x: laterais retas e topo com cantos bem arredondados."""
    k, a = canto * (1 - math.sqrt(0.5)), [V(x, -meia, base), V(x, -meia, topo - canto), V(x, -meia + canto, topo), V(x, meia - canto, topo), V(x, meia, topo - canto), V(x, meia, base)]
    ar = [Part.Arc(a[1], V(x, -meia + k, topo - k), a[2]).toShape(), Part.Arc(a[3], V(x, meia - k, topo - k), a[4]).toShape()]
    L = Part.makeLine
    return Part.Wire([L(a[0], a[1]), ar[0], L(a[2], a[3]), ar[1], L(a[4], a[5]), L(a[5], a[0])])


def lobulo():
    s, base, x0 = LOB, C["flangeTopo"] - 1, 15.0
    cresce = (s["meiaRaiz"] - s["meiaFace"]) / (s["face"] - s["raiz"])
    sobe = (s["topoRaiz"] - s["topo"]) / (s["face"] - s["raiz"])
    dx = s["face"] - x0
    a = secao(x0, s["meiaFace"] + cresce * dx, s["topo"] + sobe * dx, s["canto"] + 0.6, base)
    b = secao(s["face"], s["meiaFace"], s["topo"], s["canto"], base)
    corpo = Part.makeLoft([a, b], True, True)
    face = lambda e: abs(e.BoundBox.XMin - s["face"]) < 1e-3 and abs(e.BoundBox.XMax - s["face"]) < 1e-3 and e.BoundBox.ZMax > base + 0.1
    return tentar(corpo, (s["aresta"], 0.5, 0.35), face, "aresta do lobulo")


def ressalto():
    """Degraus concentricos da foto: base com concordancia, anel saliente e tambor superior de borda arredondada."""
    r, z0, z1 = RES, C["camaraTopo"], C["bocalTopo"]
    arco = lambda cx, cz, raio, g0, g1, n=8: [(cx + raio * math.cos(math.radians(g0 + (g1 - g0) * i / n)), cz + raio * math.sin(math.radians(g0 + (g1 - g0) * i / n))) for i in range(n + 1)]
    c, m = r["concordancia"], (r["anelZ1"] - r["anelZ0"]) / 2
    fio = lambda p, q: Part.makeLine(V(p[0], 0, p[1]), V(q[0], 0, q[1]))

    def curva(cx, cz, raio, g0, g1):
        p = arco(cx, cz, raio, g0, g1, 2)
        return Part.Arc(*[V(x, 0, z) for x, z in p]).toShape(), p[0], p[2]
    base, a0, a1 = curva(r["base"] + c, z0 + c, c, 270, 180)
    anel, b0, b1 = curva(r["anel"] - m, r["anelZ0"] + m, m, -90, 90)
    topo, d0, d1 = curva(r["base"] - r["topoRaio"], z1 - r["topoRaio"], r["topoRaio"], 0, 90)
    g = r["base"] - r["sulco"]  # sulco fino que separa o anel do tambor, visivel como linha escura na foto
    pts = [((5, z0 - 0.5), (a0[0], z0 - 0.5)), ((a0[0], z0 - 0.5), a0), base, (a1, (a1[0], r["anelZ0"] - 0.25)), ((a1[0], r["anelZ0"] - 0.25), (g, r["anelZ0"] - 0.12)),
           ((g, r["anelZ0"] - 0.12), (g, r["anelZ0"])), ((g, r["anelZ0"]), b0), anel, (b1, (r["base"], r["anelZ1"])), ((r["base"], r["anelZ1"]), d0), topo, (d1, (5, z1)), ((5, z1), (5, z0 - 0.5))]
    w = Part.Wire([p if isinstance(p, Part.Shape) else fio(*p) for p in pts])
    return Part.Face(w).revolve(V(0, 0, 0), Z, 360)


def camara(cam, furos):
    """Areas I e II. `furos` devolve a passagem da bucha roscada e o respiro da versao aprovada."""
    s = sem_lobulo(cam)
    print("SEM LOBULO", s.isValid(), len(s.Solids), len(s.Faces), flush=True)
    lob = lobulo().common(prisma([(17.5, -12), (40, -12), (40, 12), (17.5, 12)], C["flangeTopo"] - 0.5, 60))
    # nao invade o vao da mola: recua 0,4 mm em relacao a parede interna
    lob = lob.cut(rev([(0, 4), (28.5, 4), (28.5, 8.6), (19.1, 14.6), (17.4, 17.2), (17.4, 60), (0, 60)]))
    s = s.fuse(lob).removeSplitter()
    b = lambda e: e.BoundBox
    junta = lambda e: b(e).XMin > 17.6 and b(e).XMax < LOB["face"] + 0.2 and abs(b(e).YMin) < 9 and abs(b(e).YMax) < 9 and b(e).ZMin > C["flangeTopo"] - 0.01 and b(e).ZMax < 40 and encosta(e)
    s = tentar(s, (LOB["concordancia"], 1.0, 0.8, 0.6, 0.4), junta, "encontro do lobulo")
    topo = rev([(5, C["camaraTopo"]), (14.6, C["camaraTopo"]), (14.6, 64), (5, 64)])
    s = s.cut(topo).fuse(ressalto()).cut(furos)
    return max(s.removeSplitter().Solids, key=lambda q: q.Volume)


def encosta(e):
    """Aresta do encontro: algum ponto medio cai sobre a superficie de revolucao da camara, e nao sobre o proprio lobulo."""
    p = e.valueAt((e.FirstParameter + e.LastParameter) / 2)
    r = math.hypot(p.x, p.y)
    cone, saia = 20.57 - 0.0392 * (p.z - 20), 30.05 - 1.7335 * (p.z - 12.9)
    return abs(r - cone) < 0.03 or abs(r - saia) < 0.05 or (17 < p.z < 20 and r < 23)


def porta(corpo):
    """Area III: refaz a porta frontal de 1/4 NPT com oito fios regulares, conicidade 1:16 e furo de broca no fundo.

    Fios em sulcos anelares, como no CAD oficial: a rosca helicoidal deixava trechos lisos na operacao booleana.
    """
    q, p = PORTA, PORTA["passo"]
    r = lambda z: q["raioBoca"] - q["conicidade"] * z  # crista
    fim, zc = q["fundo"], (q["chanfro"] - q["raioBoca"]) / 1.3  # zc: onde o chanfro encontra a crista
    pts = [(0, -0.5), (q["chanfro"] + 0.65, -0.5), (r(zc), zc)]
    z = zc + 0.06
    while z + p < q["roscaFundo"] + 0.8:
        pts += [(r(z), z), (r(z) + q["altura"], z + p / 2 - 0.15), (r(z) + q["altura"], z + p / 2 - 0.03), (r(z + p), z + p - 0.18)]
        z += p
    pts += [(r(fim), fim), (q["broca"], fim), (q["broca"], fim + q["brocaFundo"]), (0, fim + q["brocaFundo"] + 1.15)]
    vazio, cheio = rev(pts), Part.makeCylinder(7.14, fim + 1.6, V(0, 0, -0.5), Z)
    for f in (cheio, vazio):  # eixo local +Z entra no corpo: vira +Y a partir da face da porta
        f.rotate(V(0, 0, 0), X, -90)
        f.translate(V(0, q["y"], C["eixoBocas"]))
    # o chanfro da foto e mais estreito que o do CAD: preenche ate o plano da face, que tem 1 grau de saida de forja
    face = next(f for f in corpo.Faces if type(f.Surface).__name__ == "Plane" and f.Surface.Axis.y ** 2 > 0.99 and f.CenterOfMass.y < -31.5)
    fora = Part.makeBox(40, 40, 5, V(-20, -20, 0))
    fora.Placement = FreeCAD.Placement(face.CenterOfMass, FreeCAD.Rotation(Z, face.normalAt(0, 0)))
    s = corpo.fuse(cheio.cut(fora)).cut(vazio).removeSplitter()
    print("PORTA", s.isValid(), len(s.Solids), "removido", round(vazio.Volume, 1), flush=True)
    return max(s.Solids, key=lambda k: k.Volume)
