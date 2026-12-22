"""HEROSE 01331.2533.000 (DN25, haste curta) - pecas B-Rep em mm. Origem: eixo das bocas x eixo da haste.

DOC: cotas da ficha. FOTO: medidas em vista.jpg com camera calibrada (+-0,3 mm). CORTE: lidas em corte.jpg na escala de FF.
EST: estimadas. Interior apenas ilustrativo.
"""
from __future__ import annotations

import json
import math
from pathlib import Path

import Part

from cad_util import (V, X_AXIS, Z_AXIS, cyl_x, cyl_z, edges_at_z, ellipse_section, helix_coil, hex_nut_z,
                      rounded_rect_prism, safe_chamfer, safe_fillet)

DOC = {"FF": 115.0, "H": 140.0, "B": 100.0, "S1": 7.0, "S2": 30.0, "RA": 33.7, "a": 2.0, "pesoKg": 2.0}
FOTO = {"placaInoxBase": 28.8, "placaInoxTopo": 43.3, "placaBronzeBase": 44.3, "placaBronzeTopo": 57.5, "anelTopo": 66.5,
        "anelRaio": 12.85, "colarRaio": 11.85, "porcaBase": 75.7, "porcaTopo": 97.0, "cuboBase": 102.35, "cuboRaioBase": 8.9,
        "cuboRaioTopo": 12.2, "aroTopo": 127.9, "pontaHaste": 125.4, "meioPlaca": 27.5, "chanfroCanto": 5.9, "raioCanto": 8.4,
        "parafusoXY": 18.0, "cabecaRaio": 7.95, "cabecaAltura": 10.0}
CORTE = {"camaraRaio": 17.5, "sedeZ": 2.9, "sedeFuro": 12.5, "septoBase": -4.1, "espigaBase": 39.8, "gaxetaBase": 73.3, "colarTopo": 85.0,
         "hasteRaio": 5.6, "roscaRaio": 7.0, "nervuraEspessura": 8.4}
EST = {"parede": 3.7, "pescocoRaio": 21.5, "pescocoFilete": 3.5, "bojoTopo": 6.5, "passoRosca": 3.0, "batenteRaio": 7.8, "rebaixoCubo": 4.6}
CURSO = round(DOC["H"] - FOTO["aroTopo"], 2)
FACE_CUBO = FOTO["aroTopo"] - 5.0 - EST["rebaixoCubo"]
CORPO = json.loads(Path(__file__).with_name("medicao_corpo.json").read_text(encoding="utf-8"))


def _bojo(folga: float = 0.0) -> Part.Shape:
    """Bojo externo (folga 0) ou o vao interno, que termina no diametro interno das bocas."""
    b, xr, xb = CORPO["bojo"], CORPO["ressaltoX"], CORPO["bojo"]["meioComprimento"]
    r = DOC["RA"] / 2 - DOC["a"] if folga else CORPO["ressaltoRaio"]
    wires = [ellipse_section(-xr, r, r, -r)]  # face plana do ressalto das bocas
    for k in range(-8, 9):
        x = xb * math.sin(k * math.pi / 16)
        t = max(0.0, 1 - abs(x / xb) ** b["expoente"]) ** b["concordancia"]
        topo = CORPO["ressaltoRaio"] + EST["bojoTopo"] - folga
        wires.append(ellipse_section(x, r + (b["meiaLargura"] - folga - r) * t, r + (topo - r) * t, -(r + (b["fundo"] - folga - r) * t)))
    return Part.makeLoft(wires + [ellipse_section(xr, r, r, -r)], True, False)

def _externo() -> Part.Shape:
    f, xr = FOTO, CORPO["ressaltoX"]
    xb, r = CORPO["bojo"]["meioComprimento"], DOC["RA"] / 2
    casca = _bojo()
    bordas = [e for e in casca.Edges if abs(abs(e.BoundBox.Center.x) - xr) < 0.05 and e.BoundBox.XLength < 0.1]
    casca = safe_chamfer(casca, bordas, 0.5, "ressalto")
    for s in (-1, 1):
        casca = casca.fuse(cyl_x(r, 58.0 - xb + 2, xb - 2) if s > 0 else cyl_x(r, 58.0 - xb + 2, -58.0))
        nerv = Part.makeBox(12.0, CORTE["nervuraEspessura"], 12.0, V(15.5 if s > 0 else -27.5, -CORTE["nervuraEspessura"] / 2, 18.0))
        casca = casca.fuse(nerv)
    casca = casca.fuse(cyl_z(EST["pescocoRaio"], 20.0, 10.0)).removeSplitter()
    casca = casca.common(Part.makeBox(DOC["FF"], 120, 120, V(-DOC["FF"] / 2, -60, -60)))
    junta = [e for e in casca.Edges if 12 < e.BoundBox.ZMin and e.BoundBox.ZMax < 29 and e.Length > 6 and abs(e.BoundBox.Center.x) < 30]
    for raio in (EST["pescocoFilete"], 3.0, 2.5, 2.0, 1.5, 1.0):
        novo = safe_fillet(casca, junta, raio, f"pescoco-{raio}")
        if novo is not casca:
            print("FILETE pescoco", raio, len(junta))
            casca = novo
            break
    placa = rounded_rect_prism(f["meioPlaca"], f["meioPlaca"], f["raioCanto"], f["placaInoxBase"], f["placaInoxTopo"] - f["placaInoxBase"])
    placa = safe_fillet(placa, edges_at_z(placa, f["placaInoxBase"]), 1.8, "placa-base")
    placa = safe_fillet(placa, edges_at_z(placa, f["placaInoxTopo"]), 0.6, "placa-topo")
    return casca.fuse(placa).removeSplitter()


def _cavidade() -> Part.Shape:
    c, r = CORTE, DOC["RA"] / 2 - DOC["a"]
    pts = [(-34, 32), (-34, 18.8), (-25.7, 13.5), (-20, -0.8), (-16.3, c["septoBase"]), (14.5, c["septoBase"]), (19, -7.4), (23, -19), (23, -36),
           (36, -36), (33.5, -17.7), (28.2, -15.2), (17.5, c["sedeZ"]), (-17.5, c["sedeZ"]), (-21.4, 21), (-21.4, 32)]
    v = [V(x, -40, z) for x, z in pts]
    septo = Part.Face(Part.makePolygon(v + [v[0]])).extrude(V(0, 80, 0))
    vao = _bojo(EST["parede"]).fuse(cyl_x(r, 24.0, -60.0)).fuse(cyl_x(r, 24.0, 36.0)).cut(septo)
    return vao.fuse(cyl_z(c["sedeFuro"], 9.0, -5.5)).fuse(cyl_z(c["camaraRaio"], 45.0, c["sedeZ"]))


def corpo() -> Part.Shape:
    s, xy = _externo().cut(_cavidade()), FOTO["parafusoXY"]
    for sx in (-1, 1):
        for sy in (-1, 1):
            s = s.cut(cyl_z(5.0, 20.0, 30.2, sx * xy, sy * xy))
    pontas = [e for e in s.Edges if abs(abs(e.BoundBox.Center.x) - DOC["FF"] / 2) < 0.1 and e.BoundBox.XLength < 0.2 and e.BoundBox.ZLength > 33]
    return safe_chamfer(s.removeSplitter(), pontas, 0.4, "boca")


def castelo() -> dict[str, Part.Shape]:
    f, c, a = FOTO, CORTE, FOTO["meioPlaca"]
    placa = Part.makeBox(2 * a, 2 * a, f["placaBronzeTopo"] - f["placaBronzeBase"], V(-a, -a, f["placaBronzeBase"]))
    placa = safe_chamfer(placa, [e for e in placa.Edges if e.BoundBox.ZLength > 5], f["chanfroCanto"], "cantos")
    placa = safe_chamfer(placa, edges_at_z(placa, f["placaBronzeTopo"]) + edges_at_z(placa, f["placaBronzeBase"]), 0.35, "bordas")
    s = placa.fuse(cyl_z(17.35, 6.0, c["espigaBase"])).fuse(cyl_z(f["anelRaio"], f["anelTopo"] - 56.0, 56.0))
    s = s.fuse(cyl_z(f["colarRaio"], c["colarTopo"] - 66.0, 66.0)).removeSplitter()
    s = safe_fillet(s, [e for e in edges_at_z(s, f["placaBronzeTopo"]) if 79 < e.Length < 82], 1.5, "pe-anel")
    s = safe_chamfer(s, edges_at_z(s, f["anelTopo"], min_r=12.5), 0.4, "anel-topo")
    s = safe_chamfer(s, edges_at_z(s, c["colarTopo"]), 0.6, "colar-topo")
    s = safe_chamfer(s, edges_at_z(s, c["espigaBase"]), 0.6, "espiga")
    s = s.cut(cyl_z(c["roscaRaio"] + 0.05, 40.0, 38.0)).cut(cyl_z(8.7, 20.0, c["gaxetaBase"]))
    for sx in (-1, 1):
        for sy in (-1, 1):
            s = s.cut(cyl_z(5.25, 16.0, 43.0, sx * f["parafusoXY"], sy * f["parafusoXY"]))
    h, r = f["cabecaAltura"], 8.0 / math.sqrt(3)
    paraf = cyl_z(4.9, f["placaBronzeTopo"] - 31.0 + 0.5, 31.0 - f["placaBronzeTopo"]).fuse(cyl_z(f["cabecaRaio"], h, 0)).removeSplitter()
    paraf = safe_chamfer(paraf, edges_at_z(paraf, h), 0.9, "cabeca")
    p = [V(r * math.cos(i * math.pi / 3), r * math.sin(i * math.pi / 3), h - 5.0) for i in range(6)]
    paraf = paraf.cut(Part.Face(Part.makePolygon(p + [p[0]])).extrude(V(0, 0, 6))).cut(Part.makeCone(0.01, r * 0.86, 1.6, V(0, 0, h - 6.6), Z_AXIS))
    junta = cyl_z(23.5, f["placaBronzeBase"] - f["placaInoxTopo"], f["placaInoxTopo"]).cut(cyl_z(17.6, 3.0, 43.0))
    for sx in (-1, 1):
        for sy in (-1, 1):
            junta = junta.cut(cyl_z(5.25, 3.0, 43.0, sx * f["parafusoXY"], sy * f["parafusoXY"]))
    return {"Castelo_Bronze": s, "Junta_Castelo": junta, "Parafuso_Castelo": paraf}


def vedacao_haste() -> dict[str, Part.Shape]:
    f, ri = FOTO, CORTE["hasteRaio"] + 0.1
    porca = hex_nut_z(DOC["S2"], f["porcaTopo"] - f["porcaBase"], f["porcaBase"], chamfer_deg=13.0)
    porca = porca.cut(cyl_z(f["colarRaio"] + 0.05, 16.3, f["porcaBase"] - 0.1)).cut(cyl_z(ri + 0.1, 30.0, 80.0))
    base = cyl_z(8.6, 1.9, CORTE["gaxetaBase"]).cut(cyl_z(ri, 4, 72))
    bucha = cyl_z(8.6, 6.0, 83.8).fuse(cyl_z(10.6, 3.0, 87.0)).cut(cyl_z(ri, 12, 82)).removeSplitter()
    prato = Part.makeCone(11.0, 7.4, 1.5, V(0, 0, 90.2), Z_AXIS).cut(Part.makeCone(10.4, 6.6, 1.5, V(0, 0, 89.8), Z_AXIS)).cut(cyl_z(ri, 6, 88))
    aneis = [cyl_z(8.6, 2.75, 75.3 + i * 2.82).cut(cyl_z(ri, 4, 75.0 + i * 2.82)) for i in range(3)]
    return {"Porca_Prensa_Gaxeta": porca, "Bucha_Gaxeta": Part.makeCompound([base, bucha]), "Mola_Prato": prato, "Gaxeta_PTFE": Part.makeCompound(aneis)}


def moveis() -> dict[str, Part.Shape]:
    f, c, rs = FOTO, CORTE, CORTE["hasteRaio"]
    topo, s1 = f["cuboBase"] - 0.3, DOC["S1"]
    fuste = cyl_z(rs, topo - 56.0, 56.0)
    fuste = safe_fillet(fuste, edges_at_z(fuste, topo), 2.4, "ombro")
    haste = fuste.fuse(cyl_z(6.2, 20.0, 37.3)).fuse(cyl_z(5.3, 11.0, 27.0)).fuse(cyl_z(EST["batenteRaio"], 1.7, c["espigaBase"] - CURSO - 1.7))
    haste = haste.fuse(cyl_z(4.9, 8.0, 18.6)).fuse(cyl_z(3.0, 5.0, 14.5)).fuse(cyl_z(5.0, 3.8, 11.2))
    quad = Part.makeBox(s1, s1, FACE_CUBO - 0.5 - topo + 1, V(-s1 / 2, -s1 / 2, topo - 1))
    quad = safe_chamfer(quad, [e for e in quad.Edges if e.BoundBox.ZLength > 5], 0.5, "quadrado")
    haste = haste.fuse(quad).fuse(cyl_z(2.9, f["pontaHaste"] - 114.0, 114.0)).removeSplitter()
    haste = safe_chamfer(haste, edges_at_z(haste, f["pontaHaste"]), 0.5, "ponta")
    rosca = helix_coil(6.1, 0.85, 18.0, 18.0 / EST["passoRosca"], 38.2)
    disco = Part.makeCone(16.6, 17.2, 4.0, V(0, 0, 3.3), Z_AXIS).fuse(cyl_z(17.2, 14.6, 7.3)).removeSplitter()
    disco = safe_chamfer(disco, edges_at_z(disco, 21.9), 0.5, "disco-topo")
    disco = disco.cut(cyl_z(8.8, 20.0, 10.7)).cut(cyl_z(15.35, 2.6, 3.3)).fuse(cyl_z(4.0, 9.0, -2.6)).removeSplitter()
    capa = cyl_z(9.6, 2.8, 22.2).fuse(cyl_z(8.7, 11.7, 10.8)).removeSplitter()
    capa = safe_chamfer(capa, edges_at_z(capa, 25.0), 1.2, "capa")
    capa = capa.cut(cyl_z(5.1, 4.2, 10.0 + 1.0)).cut(cyl_z(3.1, 9.0, 12.0)).cut(cyl_z(5.0, 9.0, 18.4))
    ved = cyl_z(15.3, 3.0, c["sedeZ"]).cut(cyl_z(7.2, 5.0, 2.0))
    fix = cyl_z(9.6, 1.4, 1.4).fuse(hex_nut_z(10.0, 3.9, -2.5)).cut(cyl_z(4.0, 9.0, -4.0)).removeSplitter()
    return {"Haste_Inox": Part.makeCompound([haste, rosca]), "Obturador_Latao": Part.makeCompound([disco, capa]), "Vedacao_Obturador": ved, "Fixador_Obturador": fix}


def fixacao_volante() -> dict[str, Part.Shape]:
    f, z1 = FOTO, FACE_CUBO - 7.0
    saia = Part.makeCone(f["cuboRaioBase"], f["cuboRaioTopo"], z1 - f["cuboBase"], V(0, 0, f["cuboBase"]), Z_AXIS)
    saia = safe_fillet(saia, edges_at_z(saia, f["cuboBase"]), 0.7, "saia").cut(Part.makeBox(7.0, 7.0, 40.0, V(-3.5, -3.5, 95.0)))
    arr = cyl_z(6.4, 0.8, FACE_CUBO)
    arr = safe_chamfer(arr, edges_at_z(arr, FACE_CUBO + 0.8), 0.2, "arruela").cut(cyl_z(3.0, 3.0, FACE_CUBO - 1))
    porca = hex_nut_z(10.0, 3.6, FACE_CUBO + 0.8).cut(cyl_z(2.95, 8.0, FACE_CUBO - 1))
    return {"Saia_Cubo": saia, "Arruela_Volante": arr, "Porca_Volante": porca}
