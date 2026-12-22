"""M-F4.1 — castelo CC493K, junta PTFE, parafusos A2 cabeça cilíndrica, tubo TP321, gaxeta e porca da gaxeta."""
from __future__ import annotations

import Part

from cad_util import (DIMS_CONFIRMED, DIMS_ESTIMATED, V, Z_AXIS, cyl_z, edges_at_z, helix_coil, hex_nut_z,
                      rounded_rect_prism, safe_chamfer, safe_fillet)


def _socket_head_bolt(bx: float, by: float) -> Part.Shape:
    """Parafuso M10 cabeça cilíndrica com sextavado interno (DIN 912, como na foto oficial) + arruela."""
    import math
    washer = cyl_z(9.8, 2.0, 56.0, bx, by).cut(cyl_z(5.3, 3.0, 55.5, bx, by))
    washer = safe_chamfer(washer, edges_at_z(washer, 58.0, min_r=9.0), 0.4, "arruela")
    shank = cyl_z(4.9, 26.0, 32.5, bx, by)
    head = cyl_z(8.0, 10.0, 58.0, bx, by)
    head = safe_fillet(head, edges_at_z(head, 68.0), 0.9, "cabeca")
    r_c = 8.0 / math.sqrt(3.0)
    pts = [V(bx + r_c * math.cos(i * math.pi / 3), by + r_c * math.sin(i * math.pi / 3), 62.5) for i in range(6)]
    socket = Part.Face(Part.makePolygon(pts + [pts[0]])).extrude(V(0, 0, 6.0))
    cone = Part.makeCone(0.01, r_c, 2.0, V(bx, by, 60.5), Z_AXIS)
    # A rosca M10 fica inteiramente dentro do furo roscado do corpo (nunca visível): não é modelada.
    return Part.makeCompound([washer, shank.fuse(head).cut(socket).cut(cone)])


def build_bonnet_and_fasteners() -> dict[str, Part.Shape]:
    hx = DIMS_ESTIMATED["flangeHalfSizeMm"]
    bolt_xy = DIMS_ESTIMATED["boltPcdHalfMm"]
    r_ext = DIMS_ESTIMATED["extensionOuterRadiusMm"]
    r_stem = DIMS_ESTIMATED["stemRadiusMm"]

    gasket = cyl_z(23.0, 2.2, 42.0).cut(cyl_z(19.0, 3.0, 41.5))

    flange = rounded_rect_prism(hx, hx, 7.5, 44.2, 11.8, r_edge=1.0)
    spigot = cyl_z(18.8, 11.5, 33.0)
    collar = cyl_z(19.2, 16.0, 56.0)
    collar = safe_fillet(collar, edges_at_z(collar, 72.0), 2.5, "colar")
    neck = cyl_z(16.8, 8.0, 72.0)
    bonnet = flange.fuse(spigot).fuse(collar).fuse(neck).removeSplitter()
    bonnet = bonnet.cut(cyl_z(9.2, 52.0, 31.0)).cut(cyl_z(r_ext + 0.05, 10.0, 70.5))
    for sx in (-1.0, 1.0):
        for sy in (-1.0, 1.0):
            bonnet = bonnet.cut(cyl_z(5.4, 18.0, 42.0, sx * bolt_xy, sy * bolt_xy))
    bonnet = safe_chamfer(bonnet, edges_at_z(bonnet, 33.0, min_r=18.0), 0.8, "espiga")

    bolts = Part.makeCompound([_socket_head_bolt(sx * bolt_xy, sy * bolt_xy) for sx in (-1, 1) for sy in (-1, 1)])

    # Tubo de extensão soldado: corpo liso, transição cônica e câmara da gaxeta no topo.
    tube = cyl_z(r_ext, 206.0, 70.5).cut(cyl_z(11.4, 210.0, 69.0))
    flare = Part.makeCone(r_ext, r_ext + 1.6, 5.0, V(0, 0, 276.5), Z_AXIS).cut(cyl_z(11.2, 7.0, 276.0))
    chamber = cyl_z(r_ext + 1.6, 22.5, 281.5).cut(cyl_z(11.0, 24.0, 280.5))
    tube = tube.fuse(flare).fuse(chamber).removeSplitter()
    tube = safe_chamfer(tube, edges_at_z(tube, 304.0, min_r=15.0), 0.6, "tubo-topo")
    # Rosca externa visível que recebe a porca da gaxeta.
    gland_thread = helix_coil(r_ext + 1.55, 0.38, 4.0, 2.7, 299.6)

    rings = [cyl_z(10.7, 4.8, 289.0 + i * 5.1).cut(cyl_z(r_stem + 0.15, 5.5, 288.6 + i * 5.1)) for i in range(3)]
    packing = Part.makeCompound(rings)
    live_spring = helix_coil(8.6, 0.9, 13.0, 3.5, 275.0)

    s2 = DIMS_CONFIRMED["wrenchS2Mm"]
    nut = hex_nut_z(s2, 18.0, 304.0).fuse(cyl_z(16.0, 4.5, 299.5)).fuse(cyl_z(11.5, 3.0, 322.0))
    nut = nut.cut(cyl_z(r_stem + 0.3, 30.0, 298.0)).cut(cyl_z(r_ext + 1.7, 6.0, 299.0))
    nut = safe_chamfer(nut, edges_at_z(nut, 325.0, min_r=11.0), 0.6, "porca-topo")

    return {
        "Junta_Castelo_PTFE": gasket,
        "Castelo_Bronze": bonnet,
        "Parafusos_Castelo": bolts,
        "Tubo_Extensao_Inox": Part.makeCompound([tube, gland_thread]),
        "Gaxeta_Grafite_PTFE": packing,
        "Mola_Prensa_Gaxeta": live_spring,
        "Porca_Prensa_Gaxeta": nut,
    }
