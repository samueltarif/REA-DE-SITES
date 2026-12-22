"""Pecas da 4GDR-500B: exterior recortado do STEP oficial da Generant; interior por revolucao, lido do desenho em corte."""
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", ".."))
import math

import FreeCAD
import Part

from medidas import CAD as C, CORTE as K, EST as E

V, Z, X = FreeCAD.Vector, FreeCAD.Vector(0, 0, 1), FreeCAD.Vector(1, 0, 0)
STEP = RAIZ + "/biblioteca-3d/modelos/fabricantes/generant-4gdr-500b/4GDR-500B.step"
FG = E["folga"]


def cil(r, z0, z1, x=0.0, y=0.0):
    return Part.makeCylinder(r, z1 - z0, V(x, y, z0), Z)


def cilx(r, x0, x1, z):
    return Part.makeCylinder(r, x1 - x0, V(x0, 0, z), X)


def rev(*pts):
    """Solido de revolucao em torno de Z a partir de pontos (r, z)."""
    p = [V(r, 0, z) for r, z in pts]
    return Part.Face(Part.makePolygon(p + [p[0]])).revolve(V(0, 0, 0), Z, 360)


def toro(R, r, z):
    return Part.makeTorus(R, r, V(0, 0, z), Z)


def filete(s, r, cond):
    ed = [e for e in s.Edges if cond(e)]
    try:
        n = s.makeFillet(r, ed)
        return n if n.isValid() else s
    except Exception as exc:  # noqa: BLE001
        print("AVISO filete", exc)
        return s


def no_plano(z, rmin=0.0):
    return lambda e: abs(e.BoundBox.ZMin - z) < 0.02 and abs(e.BoundBox.ZMax - z) < 0.02 and e.BoundBox.XLength / 2 > rmin


def mola(raio, fio, z0, z1, voltas):
    passo = (z1 - z0 - 2 * fio) / voltas
    h = Part.makeHelix(passo, passo * voltas, raio)
    h.translate(V(0, 0, z0 + fio))
    e = h.Edges[0]
    perfil = Part.Wire([Part.makeCircle(fio, e.valueAt(e.FirstParameter), e.tangentAt(e.FirstParameter))])
    return Part.Wire(h.Edges).makePipeShell([perfil], True, True)


def rosca(r, z0, z1, passo, fundo):
    """Rosca visual em sulcos anelares, como no CAD oficial."""
    n = int((z1 - z0) / passo)
    pts = [(0, z0), (r - fundo, z0)]
    for i in range(n):
        z = z0 + i * passo
        pts += [(r, z + passo * 0.42), (r, z + passo * 0.58), (r - fundo, z + passo)]
    return rev(*pts, (r - fundo, z1), (0, z1)) if pts[-1][1] < z1 - 1e-6 else rev(*pts, (0, z1))


def externo():
    s = Part.Shape()
    s.read(STEP)
    s = s.Solids[0]
    s.rotate(V(0, 0, 0), X, 90)  # Y do CAD oficial passa a ser Z
    return s


def faixa(s, z0, z1, r=60):
    return s.common(cil(r, z0, z1))


def parafusos_xy():
    R = C["circuloParafusos"]
    return [(R * math.sin(math.radians(a)), R * math.cos(math.radians(a))) for a in range(0, 360, 60)]


def pecas():
    s, P = externo(), {}
    furos = Part.makeCompound([cil(C["furoRaio"] + 0.25, -10, 20, x, y) for x, y in parafusos_xy()])
    cabecas = Part.makeCompound([cil(4.15, C["flangeTopo"], 25, x, y) for x, y in parafusos_xy()])
    # corpo: do CAD ate a face do diafragma, com as passagens do desenho em corte
    zb, corpo = C["eixoBocas"], faixa(s, C["tampaTopo"], C["diafragmaBase"])
    vazios = [rev((0, 4), (28, 4), (28, 2.2), (17.5, -2.9), (0, -2.9)), cil(K["buchaRaio"], -8.2, 0), cil(K["camaraSaidaRaio"], K["sedeTopo"], -8.2),
              cil(K["sedeRaio"], K["sedeBase"] - 1, K["sedeTopo"] + 1), cilx(6.0, 0, 21, zb), cilx(6.5, -21, -11.5, zb),
              Part.makeBox(5.5, 13, 16, V(-15.2, -6.5, -28.5)), cil(15.2, -30, K["sedeBase"]), cil(K["roscaTampaRaio"], -45, -29),
              cil(2.1, -13, 0, K["tuboSensorX"], 0)]
    for v in vazios:
        corpo = corpo.cut(v)
    for x, y in parafusos_xy():
        corpo = corpo.cut(cil(C["furoRaio"] + 0.03, -2.7, 5, x, y))  # folga evita face coincidente com o furo do CAD
    P["Corpo"] = max(corpo.Solids, key=lambda q: q.Volume)
    P["Tampa_Inferior"] = tampa(s)
    # camara superior
    cam = faixa(s, C["diafragmaTopo"], C["bocalTopo"]).cut(cabecas).cut(furos)
    cam = cam.cut(rev((0, 4), (28, 4), (28, 8.2), (18.6, 14.2), (17.0, 17), (15.8, 49), (13.6, 52.6), (0, 52.6)))
    cam = cam.cut(cil(K["insertoRaio"], 50, 63)).cut(cil(E["furoRespiroRaio"], 50, 61, -13.6, 0))
    P["Camara_Superior"] = max(cam.Solids, key=lambda q: q.Volume)
    P["Inserto_Roscado"] = rev((4.15, 51), (9.6, 51), (9.6, 52.6), (K["insertoRaio"] - 0.01, 52.6), (K["insertoRaio"] - 0.01, 61.7), (7.1, C["bocalTopo"]), (4.15, C["bocalTopo"]))
    aneis = [40.3, 28.0, 26.6, 25.2, 23.8, 22.4, 21.0, 19.5]  # aneis concentricos: a membrana flexiona na simulacao
    dia = rev((0, C["diafragmaBase"]), *[(r, C["diafragmaBase"]) for r in reversed(aneis)], *[(r, C["diafragmaTopo"]) for r in aneis], (0, C["diafragmaTopo"]))
    P["Diafragma"] = dia.cut(Part.makeCompound([cil(2.9, 0, 9, x, y) for x, y in parafusos_xy()]))
    # parafuso de cabeca cilindrica: cabeca do CAD, corpo roscado proprio
    x, y = parafusos_xy()[0]
    cab = s.common(cil(4.15, C["flangeTopo"], 25, x, y))
    cab = max(cab.Solids, key=lambda q: q.Volume)
    cab.translate(V(-x, -y, 0))
    P["Parafuso"] = cab.fuse(rosca(C["furoRaio"] - 0.02, -2.5, C["flangeTopo"] + 0.02, 0.8, 0.32))
    P.update(regulagem(s))
    P.update(internos())
    P["Tampao"] = tampao()
    return {k: v.removeSplitter() if k not in ("Mola_Regulagem", "Mola_Obturador", "Diafragma") else v for k, v in P.items()}


def tampa(s):
    t = faixa(s, C["fundo"] - 1, C["tampaTopo"], 19.3).fuse(rev((0, -40), (16.95, -40), (16.95, -29.6), (16.4, -29), (0, -29)))
    t = t.cut(rev((0, -28), (14.2, -28), (14.2, -41.2), (11.2, -41.2), (11.2, -28.5))).cut(cil(11.3, -33, -20)).cut(cil(9.45, -44.1, -20))
    return max(t.cut(toro(15.75, 1.25, -37.4)).Solids, key=lambda q: q.Volume)


def regulagem(s):
    z0, z1, barra = C["bocalTopo"], C["porcaTopo"], cilx(C["barraRaio"], -40, 40, C["barraZ"])
    acima = faixa(s, z0, 95)
    eixo = cil(4.45, z0 - 1, z1)  # folga visual sobre a crista da rosca do CAD
    porca = max(faixa(acima, z0, z1).cut(eixo).Solids, key=lambda q: q.Volume)
    parafuso = faixa(acima, z1, 95, 9).cut(barra).fuse(rosca(4.1, 52, z1 + 0.02, E["passoParafuso"], 0.55))
    ponta = rev((0, K["pontaParafuso"]), (2.0, K["pontaParafuso"] + 0.4), (3.5, 52), (3.55, 52.01), (0, 52.01))
    return {"Porca_Trava": porca, "Parafuso_Regulagem": max(parafuso.fuse(ponta).Solids, key=lambda q: q.Volume),
            "Barra_T": barra_t()}


def barra_t():
    """Barra com os raios e chanfros lidos do CAD oficial; o trecho dentro do parafuso, que o CAD funde, e continuo."""
    p = [V(x, 0, C["barraZ"] + r) for x, r in ((-28.57, 0), (-28.57, 2.254), (-27.81, 3.016), (27.81, 3.016), (28.57, 2.254), (28.57, 0))]
    return Part.Face(Part.makePolygon(p + [p[0]])).revolve(V(0, 0, C["barraZ"]), X, 360)


def internos():
    zt, sb = C["diafragmaTopo"], K["sedeBase"]
    sup = rev((0, 45.5), (9.3, 45.5), (9.3, 43.5), (8.6, 43), (0, 43)).fuse(rev((0, 45.5), (K["pratoSupRaio"], 45.5), (K["pratoSupRaio"], 48.8), (14.4, 49.4), (6, 49.4), (5, 51), (0, 51)))
    sup = sup.cut(rev((0, K["pontaParafuso"] - 0.02), (2.0, K["pontaParafuso"] + 0.38), (4.4, 52.3), (0, 52.3)))
    r = K["pratoInfRaio"]
    inf = rev((0, zt), (r - 0.5, zt), (r, zt + 0.5), (r, 7.5), (r - 0.5, 8), (16.6, 8), (16.6, 13.2), (16.2, 13.6), (15.4, 13.6), (15.0, 13.2), (15.0, 8), (0, 8))
    h = K["hasteCabeca"]
    haste = rev((0, 3.54), (h - 0.4, 3.54), (h, 3.1), (h, 1.9), (h - 0.4, 1.5), (2.2, 1.5), (K["hasteRaio"], 1.0), (K["hasteRaio"], -24.2), (1.2, -24.9), (0, -24.9))
    bucha = rev((K["hasteRaio"] + FG, -8.2), (K["buchaRaio"], -8.2), (K["buchaRaio"], -2.9), (6.2, -2.9), (6.2, -1.7), (5.6, -1.2), (K["hasteRaio"] + FG, -1.2))
    ro = K["obturadorRaio"]
    obt = rev((0, -24.95), (5.2, -24.95), (5.6, -25.4), (5.6, sb - 1.9), (8.7, sb - 1.9), (8.7, sb - 0.6), (ro, sb - 0.9), (ro, -41), (ro - 0.4, -41.4), (6.0, -41.4), (6.0, -30), (0, -30))
    obt = obt.cut(toro(8.45, 1.0, -37.6)).cut(cil(0.9, -31, -26, 3.2, 0))
    disco = rev((5.62, sb - 1.88), (8.68, sb - 1.88), (8.68, sb - 0.02), (5.62, sb - 0.02))
    tubo = cil(2.1, -13, -1.6, K["tuboSensorX"], 0).cut(cil(1.35, -14, 0, K["tuboSensorX"], 0))
    return {"Prato_Superior": sup, "Prato_Inferior": inf, "Haste_Acionadora": haste, "Bucha_Guia": bucha, "Obturador": obt, "Disco_Vedacao": disco, "Tubo_Sensor": tubo,
            "Anel_Tampa": toro(15.75, 1.23, -37.4), "Anel_Obturador": toro(8.45, 0.98, -37.6),
            "Mola_Regulagem": mola(K["molaRaio"], K["molaFio"], K["molaBase"], K["molaTopo"], K["molaVoltas"]),
            "Mola_Obturador": mola(4.7, 0.65, -44.1, -30, 6.5)}


def tampao():
    """Bujao 1/4 NPT fornecido com o produto: forma estimada, sextavado interno. Eixo Z local, face em z = 0."""
    r = E["tampaoRaio"]
    corpo = rev((0, -10.5), (r - 0.9, -10.5), (r - 0.35, -9.8), (r, -0.6), (r - 0.5, 0), (0, 0))
    hexa = Part.Face(Part.makePolygon([V(3.67 * math.cos(math.radians(60 * i)), 3.67 * math.sin(math.radians(60 * i)), -5) for i in range(7)])).extrude(V(0, 0, 6))
    return corpo.cut(hexa)
