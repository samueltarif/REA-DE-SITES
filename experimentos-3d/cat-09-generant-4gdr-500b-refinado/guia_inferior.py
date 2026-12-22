"""Guia do obturador como no desenho GDR-500 da ficha: tubo central na tampa, mola por dentro e anel num canal da parede interna.

Pedido de 2026-12-22: na versao anterior o anel ficava na parede de fora do obturador, e a tampa nao tinha o tubo.
Raios e alturas lidos do desenho (3,15 px/mm); medidas ILUSTRATIVAS, nao servem para fabricacao.
"""
import FreeCAD
import Part

import pecas as pc
from medidas import CORTE as K

V = FreeCAD.Vector
G = {"tuboRaio": 6.2, "tuboFuro": 5.1, "tuboTopo": -32.2, "piso": -44.1, "obturadorFuro": 6.3, "obturadorTeto": -30.0, "obturadorBase": -40.2,
     "canalRaio": 7.9, "canalZ0": -38.6, "canalZ1": -36.5, "anelFolga": 0.02, "anelCanto": 0.45, "molaRaio": 4.3, "molaFio": 0.65, "molaVoltas": 6.5}


def tampa(atual):
    """Mantem o lado de fora (CAD oficial), a rosca e o canal do anel da tampa; refaz so a cavidade."""
    g = G
    s = atual.fuse(pc.rev((0, -45), (14.3, -45), (14.3, -29), (0, -29)))
    s = s.cut(pc.rev((g["tuboRaio"], -28), (13.4, -28), (13.4, -28.9), (12.4, -37.4), (12.4, -40.9), (11.6, -41.7), (10.2, -41.7), (10.2, g["piso"]), (g["tuboRaio"], g["piso"])))
    s = s.cut(pc.cil(g["tuboRaio"] + 0.5, g["tuboTopo"], -28)).cut(pc.cil(g["tuboFuro"], g["piso"], -28))
    return max(s.removeSplitter().Solids, key=lambda q: q.Volume)


def obturador():
    g, sb, ro = G, K["sedeBase"], K["obturadorRaio"]
    z, r = g["obturadorBase"], g["obturadorFuro"]
    s = pc.rev((0, -24.95), (5.2, -24.95), (5.6, -25.4), (5.6, sb - 1.9), (8.7, sb - 1.9), (8.7, sb - 0.6), (ro, sb - 0.9), (ro, z + 0.4), (ro - 0.4, z),
               (r + 0.3, z), (r, z + 0.3), (r, g["obturadorTeto"]), (0, g["obturadorTeto"]))
    canal = pc.rev((r - 0.2, g["canalZ0"]), (g["canalRaio"], g["canalZ0"]), (g["canalRaio"], g["canalZ1"]), (r - 0.2, g["canalZ1"]))
    return s.cut(canal).cut(pc.cil(0.9, -31, -26, 3.2, 0))


def anel():
    """Anel de secao quase quadrada, preso no canal do obturador e encostado no tubo da tampa."""
    g, f = G, G["anelFolga"]
    r0, r1, z0, z1 = g["tuboRaio"] + f, g["canalRaio"] - f, g["canalZ0"] + f, g["canalZ1"] - f
    s = pc.rev((r0, z0), (r1, z0), (r1, z1), (r0, z1))
    return s.makeFillet(g["anelCanto"], [e for e in s.Edges if type(e.Curve).__name__ == "Circle"])


def aplicar(P):
    g = G
    P["Tampa_Inferior"], P["Obturador"], P["Anel_Obturador"] = tampa(P["Tampa_Inferior"]), obturador(), anel()
    P["Mola_Obturador"] = pc.mola(g["molaRaio"], g["molaFio"], g["piso"], g["obturadorTeto"], g["molaVoltas"])
    return P
