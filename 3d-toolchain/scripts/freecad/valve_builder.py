"""Parametric FreeCAD B-Rep builder for a 9-part demonstrative industrial control valve."""

from __future__ import annotations

import math
from typing import Any

import FreeCAD
import Part

V = FreeCAD.Vector
Z_AXIS = V(0, 0, 1)
X_AXIS = V(1, 0, 0)


def _cyl_x(r: float, length: float, x_start: float) -> Part.Shape:
    return Part.makeCylinder(r, length, V(x_start, 0, 0), X_AXIS)


def _cyl_z(r: float, height: float, z_start: float, cx: float = 0.0, cy: float = 0.0) -> Part.Shape:
    return Part.makeCylinder(r, height, V(cx, cy, z_start), Z_AXIS)


def _hex_prism_z(r_circ: float, height: float, z_start: float, cx: float = 0.0, cy: float = 0.0) -> Part.Shape:
    pts = [V(cx + r_circ * math.cos(i * math.pi / 3.0), cy + r_circ * math.sin(i * math.pi / 3.0), z_start) for i in range(6)]
    pts.append(pts[0])
    face = Part.Face(Part.makePolygon(pts))
    return face.extrude(V(0, 0, height))


def _hex_prism_x(r_circ: float, length: float, x_start: float, y: float, z: float) -> Part.Shape:
    pts = [V(x_start, y + r_circ * math.cos(i * math.pi / 3.0), z + r_circ * math.sin(i * math.pi / 3.0)) for i in range(6)]
    pts.append(pts[0])
    face = Part.Face(Part.makePolygon(pts))
    return face.extrude(V(length, 0, 0))


def _safe_chamfer(shape: Part.Shape, edges: list[Part.Edge], size_mm: float, label: str) -> Part.Shape:
    if not edges or size_mm <= 0:
        return shape
    try:
        cand = shape.makeChamfer(size_mm, edges)
        if cand.isValid() and cand.Volume > 0:
            return cand
    except Exception as exc:
        print(f"WARN chamfer skipped for {label}: {exc}")
    return shape


def _build_body_and_cap(p: dict[str, float]) -> tuple[Part.Shape, Part.Shape]:
    r_body, h_body = p["bodyOuterRadiusMm"], p["bodyHeightMm"]
    r_bar, l_bar = p["barrelOuterRadiusMm"], p["barrelLengthMm"]
    r_bore, r_ch, h_ch = p["boreRadiusMm"], p["chamberRadiusMm"], p["chamberHeightMm"]
    r_neck, z_neck_top = p["neckOuterRadiusMm"], p["neckTopZMm"]

    half_body = h_body * 0.5
    body_cyl = _cyl_z(r_body, h_body, -half_body)
    barrel = _cyl_x(r_bar, l_bar, -l_bar * 0.5)
    foot = Part.makeBox(56.0, 56.0, 6.0, V(-28.0, -28.0, -half_body - 4.0))
    foot.translate(V(0, 0, 0))

    raw_shell = body_cyl.fuse(barrel)
    bore_cut = _cyl_x(r_bore, l_bar + 4.0, -(l_bar * 0.5 + 2.0))
    chamber_cut = _cyl_z(r_ch, h_ch, -h_ch * 0.5)
    stem_hole_cut = _cyl_z(10.5, 42.0, 22.0)
    hollow = raw_shell.cut(bore_cut).cut(chamber_cut).cut(stem_hole_cut)

    # Split lower casting cleanly at Y=0: back (Y>=0) -> BodyCore, front (Y<=0) -> CutawayCap
    front_cut_box = Part.makeBox(l_bar + 10.0, 120.0, h_body + 20.0, V(-(l_bar * 0.5 + 5.0), -120.0, -(half_body + 10.0)))
    back_cut_box = Part.makeBox(l_bar + 10.0, 120.0, h_body + 20.0, V(-(l_bar * 0.5 + 5.0), 0.0, -(half_body + 10.0)))

    body_back = hollow.cut(front_cut_box).fuse(foot.cut(front_cut_box))
    neck_ring = _cyl_z(r_neck, z_neck_top - half_body, half_body).cut(stem_hole_cut)
    body_core = body_back.fuse(neck_ring).cut(stem_hole_cut)
    cutaway_cap = hollow.cut(back_cut_box)

    if not body_core.isValid():
        body_core = hollow.cut(front_cut_box)
    neck_edges = [
        e for e in body_core.Edges
        if type(getattr(e, "Curve", None)).__name__ == "Circle" and abs(e.CenterOfMass.z - z_neck_top) <= 0.3
    ]
    body_core = _safe_chamfer(body_core, neck_edges[:2], 1.1, "BodyCore_Neck")
    return body_core, cutaway_cap


def _build_flange(p: dict[str, float], side: int) -> Part.Shape:
    r_fl, thk = p["flangeOuterRadiusMm"], p["flangeThicknessMm"]
    r_rf, r_bore = p["flangeRaisedRadiusMm"], p["boreRadiusMm"]
    pcd_r, hole_r = p["flangeBoltCircleRadiusMm"], p["flangeBoltHoleRadiusMm"]
    x_inner = side * (p["barrelLengthMm"] * 0.5)
    x_start = x_inner if side > 0 else (x_inner - thk)

    plate = _cyl_x(r_fl, thk, x_start)
    rf_x = x_inner - 2.0 if side > 0 else (x_inner + 0.0)
    raised = _cyl_x(r_rf, 2.0, x_start - 2.0 if side > 0 else x_inner)
    flange = plate.fuse(raised).cut(_cyl_x(r_bore, thk + 8.0, x_start - 4.0))

    bolt_x = x_start + thk if side > 0 else x_start - 7.0
    for deg in (45.0, 135.0, 225.0, 315.0):
        ang = math.radians(deg)
        by, bz = pcd_r * math.cos(ang), pcd_r * math.sin(ang)
        flange = flange.cut(Part.makeCylinder(hole_r, thk + 8.0, V(x_start - 4.0, by, bz), X_AXIS))
        flange = flange.fuse(_hex_prism_x(6.8, 7.0, bolt_x, by, bz))

    outer_edges = [
        e for e in flange.Edges
        if type(getattr(e, "Curve", None)).__name__ == "Circle" and abs(e.Curve.Radius - r_fl) <= 0.3
    ]
    return _safe_chamfer(flange, outer_edges[:2], 1.4, f"Flange_{side}")


def _build_internals(p: dict[str, float]) -> dict[str, Part.Shape]:
    r_bore, r_ball, r_ball_bore = p["boreRadiusMm"], p["ballRadiusMm"], p["ballBoreRadiusMm"]
    r_stem, z_bot, z_top = p["stemRadiusMm"], p["stemBottomZMm"], p["stemTopZMm"]

    # Twin elastomeric seat rings seated strictly outside ball R=24 mm (|X| in [24.3, 29.5])
    s1 = _cyl_x(27.5, 5.2, -29.5).cut(_cyl_x(r_bore, 7.0, -30.5))
    s2 = _cyl_x(27.5, 5.2, 24.3).cut(_cyl_x(r_bore, 7.0, 23.3))
    seat_seal = Part.makeCompound([s1, s2])

    ball = Part.makeSphere(r_ball).cut(_cyl_x(r_ball_bore, r_ball * 2.5, -r_ball * 1.25))
    slot = Part.makeBox(10.0, 6.0, 7.0, V(-5.0, -3.0, r_ball - 4.5))
    ball = ball.cut(slot)

    collar = _cyl_z(21.5, 10.0, 56.0)
    hex_nut = _hex_prism_z(27.0, 16.0, 66.0)
    gland_top = _cyl_z(16.5, 6.0, 82.0)
    bonnet = collar.fuse(hex_nut).fuse(gland_top).cut(_cyl_z(r_stem + 1.2, 36.0, 54.0))
    gland_edges = [
        e for e in bonnet.Edges
        if type(getattr(e, "Curve", None)).__name__ == "Circle" and abs(e.CenterOfMass.z - 88.0) <= 0.3
    ]
    bonnet = _safe_chamfer(bonnet, gland_edges[:2], 0.9, "Bonnet_Top")

    stem = _cyl_z(r_stem, z_top - z_bot, z_bot)
    stem = stem.fuse(_cyl_z(11.0, 6.0, 88.0)).fuse(Part.makeBox(9.4, 5.4, 6.5, V(-4.7, -2.7, z_bot - 1.5)))

    hub = _cyl_z(15.5, 14.0, z_top)
    arm = Part.makeBox(p["leverLengthMm"] - 9.0, 18.0, 12.0, V(0.0, -9.0, z_top + 1.0))
    tip = _cyl_z(9.0, 12.0, z_top + 1.0, cx=p["leverLengthMm"] - 9.0, cy=0.0)
    lever = hub.fuse(arm).fuse(tip)

    return {
        "Valve_SeatSeal": seat_seal,
        "Valve_ControlBall": ball,
        "Valve_BonnetGland": bonnet,
        "Valve_ControlStem": stem,
        "Valve_ActuatorWheel": lever,
    }


def build_valve_parts(model_cfg: dict[str, Any]) -> list[tuple[str, Part.Shape, str]]:
    p = model_cfg["paramsMm"]
    mat_by_name = {item["name"]: item["material"] for item in model_cfg["parts"]}

    body_core, cutaway_cap = _build_body_and_cap(p)
    inlet_flange = _build_flange(p, -1)
    outlet_flange = _build_flange(p, 1)
    internals = _build_internals(p)

    ordered: list[tuple[str, Part.Shape]] = [
        ("Valve_BodyCore", body_core),
        ("Valve_CutawayCap", cutaway_cap),
        ("Valve_InletFlange", inlet_flange),
        ("Valve_OutletFlange", outlet_flange),
        ("Valve_SeatSeal", internals["Valve_SeatSeal"]),
        ("Valve_ControlBall", internals["Valve_ControlBall"]),
        ("Valve_BonnetGland", internals["Valve_BonnetGland"]),
        ("Valve_ControlStem", internals["Valve_ControlStem"]),
        ("Valve_ActuatorWheel", internals["Valve_ActuatorWheel"]),
    ]

    result: list[tuple[str, Part.Shape, str]] = []
    for name, shape in ordered:
        if not shape.isValid() or shape.Volume <= 0:
            raise RuntimeError(f"Invalid FreeCAD solid for {name}: isValid={shape.isValid()} vol={shape.Volume}")
        result.append((name, shape, mat_by_name[name]))
    return result
