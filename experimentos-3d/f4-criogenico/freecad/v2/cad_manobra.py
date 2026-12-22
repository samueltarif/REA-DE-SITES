"""M-F4.1 — obturador CW614N + vedação PTFE, haste roscada 1.4301 e volante trilobado de alumínio fundido (B=100).

Variante escolhida: válvula globo convencional (01321.2533.002 — H 370 mm, solda de topo). A mola 12 pertence só à
variante globo/retenção (.501/.502) e NÃO é modelada.
"""
from __future__ import annotations

import math

import Part

from cad_util import (DIMS_CONFIRMED, DIMS_ESTIMATED, V, Z_AXIS, cyl_z, edges_at_z, helix_coil, hex_nut_z,
                      safe_chamfer, safe_fillet)


def _disc() -> tuple[Part.Shape, Part.Shape]:
    r_stem = DIMS_ESTIMATED["stemRadiusMm"]
    lower = cyl_z(10.8, 3.5, -4.2)
    seat_cone = Part.makeCone(15.6, 16.4, 4.5, V(0, 0, -0.7), Z_AXIS)
    skirt = cyl_z(15.4, 10.0, 3.8)
    neck = cyl_z(11.5, 10.5, 13.8)
    disc = lower.fuse(seat_cone).fuse(skirt).fuse(neck).removeSplitter()
    groove = cyl_z(15.8, 3.2, -1.0).cut(cyl_z(11.0, 4.0, -1.5))
    disc = disc.cut(groove).cut(cyl_z(r_stem + 0.8, 12.0, 14.0))
    # Furo transversal do pino de articulação (o "o" do desenho oficial): obturador não gira com a haste.
    disc = disc.cut(Part.makeCylinder(1.6, 40.0, V(-20.0, 0, 18.5), V(1, 0, 0)))
    disc = safe_chamfer(disc, edges_at_z(disc, 24.3, min_r=11.0), 0.8, "obturador-topo")
    seal = cyl_z(15.6, 3.0, -1.0).cut(cyl_z(11.2, 3.6, -1.4))
    return disc, seal


def _stem() -> Part.Shape:
    r_stem = DIMS_ESTIMATED["stemRadiusMm"]
    pitch = DIMS_ESTIMATED["stemThreadPitchMm"]
    swivel = cyl_z(7.0, 6.0, 15.0)
    swivel = safe_chamfer(swivel, edges_at_z(swivel, 15.0), 0.8, "pivo")
    shaft = cyl_z(r_stem, 325.0, 20.0)
    s1 = DIMS_CONFIRMED["wrenchS1Mm"]  # S1 = quadrado de manobra da haste
    square = Part.makeBox(s1, s1, 16.0, V(-s1 / 2, -s1 / 2, 344.0))
    tip = cyl_z(3.0, 10.0, 360.0)
    stem = swivel.fuse(shaft).fuse(square).fuse(tip).removeSplitter()
    # Rosca trapezoidal de manobra: 8 voos de 5 mm = 2,5 voltas para o curso de 12,5 mm.
    thread = helix_coil(r_stem + 0.9, 1.05, 40.0, 40.0 / pitch, 36.0)
    tip_thread = helix_coil(2.95, 0.32, 6.0, 6.0, 363.0)
    return Part.makeCompound([stem, thread, tip_thread])


def _trefoil_handwheel() -> Part.Shape:
    """Volante trilobado plano (como a foto oficial): contorno de triângulo arredondado, 3 janelas, cubo."""
    r_wheel = DIMS_CONFIRMED["handwheelDiaMm"] * 0.5
    r_lobe = DIMS_ESTIMATED["handwheelLobeRadiusMm"]
    t = DIMS_ESTIMATED["handwheelPlateMm"]
    z0 = 370.0 - t
    angs = [math.radians(90 + 120 * k) for k in range(3)]
    rv = r_wheel - r_lobe
    tri = [V(rv * math.cos(a), rv * math.sin(a), z0) for a in angs]
    tri_face = Part.Face(Part.makePolygon(tri + [tri[0]]))
    plate = tri_face.makeOffset2D(r_lobe).extrude(V(0, 0, t))
    windows = tri_face.makeOffset2D(r_lobe - 7.5).extrude(V(0, 0, t + 2.0))
    windows.translate(V(0, 0, -1.0))
    windows = windows.cut(cyl_z(15.5, t + 4.0, z0 - 2.0))
    for a in angs:
        spoke = Part.makeBox(rv + 8.0, 9.0, t + 4.0, V(0, -4.5, z0 - 2.0))
        spoke.rotate(V(0, 0, 0), Z_AXIS, math.degrees(a))
        windows = windows.cut(spoke)
    plate = plate.cut(windows)
    plate = safe_fillet(plate, edges_at_z(plate, 370.0), 2.2, "volante-topo")
    plate = safe_fillet(plate, edges_at_z(plate, z0), 1.6, "volante-base")
    hub = cyl_z(14.0, 18.0, 344.0).fuse(Part.makeCone(14.0, 16.5, 6.0, V(0, 0, z0 - 6.0), Z_AXIS))
    wheel = plate.fuse(hub).removeSplitter()
    wheel = safe_chamfer(wheel, edges_at_z(wheel, 344.0), 1.0, "cubo-base")
    s1 = DIMS_CONFIRMED["wrenchS1Mm"] + 0.2
    wheel = wheel.cut(Part.makeBox(s1, s1, 17.0, V(-s1 / 2, -s1 / 2, 343.5)))  # encaixe quadrado S1 da haste
    return wheel.cut(cyl_z(9.0, 7.5, 362.6))  # rebaixo da porca


def build_moving_trim() -> dict[str, Part.Shape]:
    disc, seal = _disc()
    nut = hex_nut_z(10.0, 5.0, 365.0)  # porca M6 (estimada)
    nut = nut.cut(cyl_z(3.0, 6.0, 364.5))
    washer = cyl_z(8.8, 2.0, 363.0).cut(cyl_z(3.8, 3.0, 362.5))
    return {
        "Obturador_Bronze": disc,
        "Vedacao_Obturador_PTFE": seal,
        "Haste_Inox": _stem(),
        "Volante_Aluminio": _trefoil_handwheel(),
        "Porca_Volante_Inox": washer.fuse(nut),
    }
