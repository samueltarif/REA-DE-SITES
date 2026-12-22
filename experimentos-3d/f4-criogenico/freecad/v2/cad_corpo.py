"""M-F4.1 — corpo fundido CF8 orgânico (loft de seções elípticas) + sede usinada, partidos em Y=0 para o corte."""
from __future__ import annotations

import Part

from cad_util import (DIMS_CONFIRMED, DIMS_ESTIMATED, V, cyl_x, cyl_z, edges_at_z, ellipse_section,
                      rounded_rect_prism, safe_chamfer, safe_fillet)

# (x, meia-largura Y, topo Z, fundo Z) — perfil do bojo medido na foto oficial (bojo baixo, ovoide,
# transição contínua até os tocos de solda; sem degraus de cilindros).
BOWL_SECTIONS = [
    (57.5, 16.85, 16.85, -16.85),
    (47.0, 17.4, 17.4, -17.6),
    (39.0, 21.5, 19.5, -24.5),
    (28.0, 28.0, 24.0, -32.0),
    (14.0, 32.0, 27.0, -36.2),
    (0.0, 33.0, 28.0, -37.5),
]


def _outer_shell() -> Part.Shape:
    secs = BOWL_SECTIONS
    wires = [ellipse_section(-x, ry, zt, zb) for (x, ry, zt, zb) in secs]
    wires += [ellipse_section(x, ry, zt, zb) for (x, ry, zt, zb) in reversed(secs[:-1])]
    bowl = Part.makeLoft(wires, True, False)
    neck = cyl_z(DIMS_ESTIMATED["bodyNeckRadiusMm"] + 1.5, 28.0, 8.0)
    pad = rounded_rect_prism(32.0, 32.0, 7.5, 34.0, 10.0, r_edge=1.2)
    shell = bowl.fuse(neck).fuse(pad).removeSplitter()
    # Raio de fundição entre bojo e pescoço (arestas de interseção abaixo do flange).
    joint = [e for e in shell.Edges if 18.0 < e.BoundBox.ZMax < 31.0 and e.BoundBox.ZMin > 14.0 and e.Length > 20.0]
    shell = safe_fillet(shell, joint, 4.0, "raio-pescoco")
    neck_pad = [e for e in edges_at_z(shell, 34.0) if e.Length < 160.0]
    shell = safe_fillet(shell, neck_pad, 2.0, "raio-flange")
    half_ff = DIMS_CONFIRMED["faceToFaceMm"] * 0.5
    ends = [e for e in shell.Edges if abs(abs(e.BoundBox.Center.x) - half_ff) < 0.2 and e.BoundBox.XLength < 0.3]
    return safe_chamfer(shell, ends, 1.0, "chanfro-solda")


def _cavity() -> Part.Shape:
    half_ff = DIMS_CONFIRMED["faceToFaceMm"] * 0.5
    r_bore = DIMS_CONFIRMED["outsidePipeDiaIsoMm"] * 0.5 - DIMS_CONFIRMED["pipeWallIsoMm"]
    r_seat = DIMS_ESTIMATED["seatBoreRadiusMm"]
    inlet = cyl_x(r_bore, 36.0, -half_ff - 1.0)
    inlet_drop = cyl_z(13.2, 22.0, -21.0, -20.0).fuse(cyl_x(13.2, 21.0, -20.0, 0.0, -10.0))
    outlet_rise = cyl_z(13.0, 16.0, 1.0, 17.5).fuse(cyl_x(13.0, 18.0, 2.0, 0.0, 3.0))
    outlet = cyl_x(r_bore, 36.0, 22.5)
    return (inlet.fuse(inlet_drop).fuse(cyl_z(17.5, 14.0, -21.0)).fuse(cyl_z(r_seat, 18.0, -11.0))
            .fuse(cyl_z(18.5, 44.0, -1.0)).fuse(cyl_z(23.2, 5.5, 41.0)).fuse(outlet_rise).fuse(outlet))


def build_body_parts() -> tuple[Part.Shape, Part.Shape, Part.Shape]:
    bolt_xy = DIMS_ESTIMATED["boltPcdHalfMm"]
    r_seat = DIMS_ESTIMATED["seatBoreRadiusMm"]
    body = _outer_shell().cut(_cavity())
    # Ponte da partição (septo em S) onde a sede é prensada.
    body = body.fuse(cyl_z(23.0, 6.5, -7.5).cut(cyl_z(r_seat + 3.0, 8.5, -8.5)))
    for sx in (-1.0, 1.0):
        for sy in (-1.0, 1.0):
            body = body.cut(cyl_z(4.25, 12.5, 32.0, sx * bolt_xy, sy * bolt_xy))  # furo roscado M10 (núcleo)
    body = body.removeSplitter()

    seat = cyl_z(16.0, 6.5, -7.5).cut(cyl_z(r_seat, 8.0, -8.0))
    seat = seat.cut(Part.makeCone(r_seat + 2.2, r_seat, 2.2, V(0, 0, -3.2), V(0, 0, 1)))
    seat = safe_chamfer(seat, edges_at_z(seat, -7.5, min_r=15.0), 0.6, "sede-base")

    front = Part.makeBox(140.0, 100.0, 120.0, V(-70.0, -100.0, -60.0))
    back = Part.makeBox(140.0, 100.0, 120.0, V(-70.0, 0.0, -60.0))
    return body.cut(front), body.cut(back), seat
