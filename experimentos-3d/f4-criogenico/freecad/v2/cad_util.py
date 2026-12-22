"""M-F4.1 — utilitários B-Rep compartilhados (FreeCAD 26.3) da válvula S. Tarif DN25 (ref. HEROSE 01321)."""
from __future__ import annotations

import math

import FreeCAD
import Part

V = FreeCAD.Vector
Z_AXIS = V(0, 0, 1)
X_AXIS = V(1, 0, 0)
Y_AXIS = V(0, 1, 0)

# Confirmadas no catálogo oficial CR_01321 (DN25, código .2533, H370, PN50).
DIMS_CONFIRMED = {
    "dn": 25, "pn": 50, "faceToFaceMm": 115.0, "heightMm": 370.0,
    "outsidePipeDiaIsoMm": 33.7, "pipeWallIsoMm": 2.0, "socketDepthMm": 13.0,
    "handwheelDiaMm": 100.0, "wrenchS1Mm": 7.0, "wrenchS2Mm": 30.0,
    "minTempC": -196, "maxTempC": 120,
}

# Estimadas a partir da foto oficial e do corte CR_01321_3_13 (proporções medidas em pixels).
DIMS_ESTIMATED = {
    "bodyBowlHalfWidthMm": 33.0, "bodyBowlBottomMm": -37.5, "bodyNeckRadiusMm": 23.0,
    "flangeHalfSizeMm": 32.0, "boltPcdHalfMm": 19.8, "seatBoreRadiusMm": 12.5,
    "extensionOuterRadiusMm": 14.5, "stemRadiusMm": 6.0, "maxStrokeMm": 12.5,
    "stemThreadPitchMm": 5.0, "handwheelLobeRadiusMm": 11.0, "handwheelPlateMm": 8.0,
}


def cyl_z(r: float, h: float, z0: float, cx: float = 0.0, cy: float = 0.0) -> Part.Shape:
    return Part.makeCylinder(r, h, V(cx, cy, z0), Z_AXIS)


def cyl_x(r: float, length: float, x0: float, cy: float = 0.0, cz: float = 0.0) -> Part.Shape:
    return Part.makeCylinder(r, length, V(x0, cy, cz), X_AXIS)


def safe_fillet(shape: Part.Shape, edges: list, radius: float, tag: str) -> Part.Shape:
    if not edges or radius <= 0:
        return shape
    try:
        out = shape.makeFillet(radius, edges)
        if out.isValid() and out.Volume > 0:
            return out
    except Exception as exc:  # noqa: BLE001 - FreeCAD lança Part.OCCError genérico
        print(f"AVISO filete ignorado ({tag}): {exc}")
    return shape


def safe_chamfer(shape: Part.Shape, edges: list, size: float, tag: str) -> Part.Shape:
    if not edges or size <= 0:
        return shape
    try:
        out = shape.makeChamfer(size, edges)
        if out.isValid() and out.Volume > 0:
            return out
    except Exception as exc:  # noqa: BLE001
        print(f"AVISO chanfro ignorado ({tag}): {exc}")
    return shape


def edges_at_z(shape: Part.Shape, z: float, tol: float = 0.15, min_r: float = 0.0) -> list:
    """Arestas circulares/retas contidas no plano z (para filetes e chanfros de usinagem)."""
    out = []
    for e in shape.Edges:
        bb = e.BoundBox
        if abs(bb.ZMin - z) < tol and abs(bb.ZMax - z) < tol:
            if min_r <= 0 or max(bb.XLength, bb.YLength) * 0.5 >= min_r:
                out.append(e)
    return out


def rounded_rect_prism(hx: float, hy: float, r_corner: float, z0: float, h: float, r_edge: float = 0.0) -> Part.Shape:
    base = Part.makeBox(hx * 2.0, hy * 2.0, h, V(-hx, -hy, z0))
    v_edges = [e for e in base.Edges if abs(e.CenterOfMass.z - (z0 + h * 0.5)) < 0.01]
    base = safe_fillet(base, v_edges, r_corner, "cantos")
    if r_edge > 0:
        base = safe_fillet(base, edges_at_z(base, z0 + h) + edges_at_z(base, z0), r_edge, "bordas")
    return base


def hex_nut_z(across_flats: float, h: float, z0: float, chamfer_deg: float = 30.0) -> Part.Shape:
    """Prisma sextavado com chanfro cônico de fabricação nas duas faces (como porca forjada real)."""
    r_c = across_flats / math.sqrt(3.0)
    pts = [V(r_c * math.cos(i * math.pi / 3.0), r_c * math.sin(i * math.pi / 3.0), z0) for i in range(6)]
    hexp = Part.Face(Part.makePolygon(pts + [pts[0]])).extrude(V(0, 0, h))
    r_f = across_flats * 0.5
    dz = (r_c - r_f) * math.tan(math.radians(chamfer_deg)) + 0.3
    body = cyl_z(r_c + 0.01, h - 2 * dz, z0 + dz)
    lower = Part.makeCone(r_f * 0.98, r_c + 0.01, dz, V(0, 0, z0), Z_AXIS)
    upper = Part.makeCone(r_c + 0.01, r_f * 0.98, dz, V(0, 0, z0 + h - dz), Z_AXIS)
    return hexp.common(body.fuse(lower).fuse(upper))


def helix_coil(r_coil: float, r_wire: float, height: float, turns: float, z0: float) -> Part.Shape:
    pitch = height / turns
    helix = Part.makeHelix(pitch, height, r_coil)
    helix.translate(V(0, 0, z0))
    e0 = helix.Edges[0]
    prof = Part.Wire([Part.makeCircle(r_wire, e0.valueAt(e0.FirstParameter), e0.tangentAt(e0.FirstParameter))])
    return Part.Wire(helix.Edges).makePipeShell([prof], True, True)


def ellipse_section(x: float, ry: float, z_top: float, z_bot: float, n: int = 28) -> Part.Wire:
    """Seção elíptica fechada (B-spline periódica) no plano YZ, usada no loft orgânico do corpo fundido."""
    zc, rz = (z_top + z_bot) * 0.5, (z_top - z_bot) * 0.5
    pts = [V(x, ry * math.cos(2 * math.pi * i / n), zc + rz * math.sin(2 * math.pi * i / n)) for i in range(n)]
    bs = Part.BSplineCurve()
    bs.interpolate(pts, PeriodicFlag=True)
    return Part.Wire([bs.toShape()])
