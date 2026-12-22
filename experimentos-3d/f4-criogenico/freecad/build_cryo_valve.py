"""Parametric FreeCAD B-Rep modeler for S. Tarif Cryogenic Globe Valve DN25 PN50 H370 (ref. HEROSE 01321)."""

from __future__ import annotations
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))

import json
import math
import os
import sys
from pathlib import Path

import FreeCAD
import MeshPart
import Part

V = FreeCAD.Vector
Z_AXIS = V(0, 0, 1)
X_AXIS = V(1, 0, 0)
Y_AXIS = V(0, 1, 0)

# Dimensions confirmed by HEROSE Type 01321 datasheet (DN25 / .2533 / H370)
DIMS_CONFIRMED = {
    "dn": 25,
    "pn": 50,
    "faceToFaceMm": 115.0,
    "heightMm": 370.0,
    "outsidePipeDiaIsoMm": 33.7,
    "pipeWallIsoMm": 2.0,
    "socketDepthMm": 13.0,
    "handwheelDiaMm": 100.0,
    "wrenchS1Mm": 7.0,
    "wrenchS2Mm": 30.0,
    "minTempC": -196,
    "maxTempC": 120,
}

# Mechanically calibrated estimates from official cross-section CR_01321_3_13 & 37000-0001-0100 (M10 x 4 bolts)
DIMS_ESTIMATED = {
    "bodySphereRadiusMm": 32.5,
    "bodyNeckRadiusMm": 23.0,
    "flangeHalfSizeMm": 32.0,
    "boltPcdHalfMm": 19.8,
    "seatBoreRadiusMm": 12.5,
    "extensionOuterRadiusMm": 14.5,
    "stemRadiusMm": 6.0,
    "maxStrokeMm": 12.5,
}


def cyl_z(r: float, h: float, z0: float, cx: float = 0.0, cy: float = 0.0) -> Part.Shape:
    return Part.makeCylinder(r, h, V(cx, cy, z0), Z_AXIS)


def cyl_x(r: float, length: float, x0: float, cy: float = 0.0, cz: float = 0.0) -> Part.Shape:
    return Part.makeCylinder(r, length, V(x0, cy, cz), X_AXIS)


def rounded_rect_prism(hx: float, hy: float, r_fillet: float, z0: float, h: float) -> Part.Shape:
    base = Part.makeBox(hx * 2.0, hy * 2.0, h, V(-hx, -hy, z0))
    v_edges = [e for e in base.Edges if abs(e.CenterOfMass.z - (z0 + h * 0.5)) < 0.01]
    try:
        fil = base.makeFillet(r_fillet, v_edges)
        if fil.isValid() and fil.Volume > 0:
            return fil
    except Exception:
        pass
    return base


def hex_prism_z(across_flats: float, h: float, z0: float, cx: float = 0.0, cy: float = 0.0) -> Part.Shape:
    r_circ = across_flats / math.sqrt(3.0)
    pts = [V(cx + r_circ * math.cos(i * math.pi / 3.0), cy + r_circ * math.sin(i * math.pi / 3.0), z0) for i in range(6)]
    pts.append(pts[0])
    return Part.Face(Part.makePolygon(pts)).extrude(V(0, 0, h))


def safe_fillet(shape: Part.Shape, edges: list[Part.Edge], radius: float, tag: str) -> Part.Shape:
    if not edges or radius <= 0:
        return shape
    try:
        out = shape.makeFillet(radius, edges)
        if out.isValid() and out.Volume > 0:
            return out
    except Exception as exc:
        print(f"WARN fillet skipped ({tag}): {exc}")
    return shape


def safe_chamfer(shape: Part.Shape, edges: list[Part.Edge], size: float, tag: str) -> Part.Shape:
    if not edges or size <= 0:
        return shape
    try:
        out = shape.makeChamfer(size, edges)
        if out.isValid() and out.Volume > 0:
            return out
    except Exception as exc:
        print(f"WARN chamfer skipped ({tag}): {exc}")
    return shape


def helical_coil(r_coil: float, r_wire: float, height: float, turns: float, z0: float) -> Part.Shape:
    pitch = height / turns
    helix = Part.makeHelix(pitch, height, r_coil)
    helix.translate(V(0, 0, z0))
    edge0 = helix.Edges[0]
    tangent = edge0.tangentAt(edge0.FirstParameter)
    start_pt = edge0.valueAt(edge0.FirstParameter)
    profile_wire = Part.Wire([Part.makeCircle(r_wire, start_pt, tangent)])
    sweep = Part.Wire(helix.Edges).makePipeShell([profile_wire], True, True)
    return sweep


def build_body_parts() -> tuple[Part.Shape, Part.Shape, Part.Shape]:
    """Builds stainless CF8 globe body (split Y>=0 / Y<=0 for cutaway) + internal seat ring."""
    ff = DIMS_CONFIRMED["faceToFaceMm"]
    half_ff = ff * 0.5
    r_pipe = DIMS_CONFIRMED["outsidePipeDiaIsoMm"] * 0.5  # 16.85
    r_bore = r_pipe - DIMS_CONFIRMED["pipeWallIsoMm"]      # 14.85
    r_sphere = DIMS_ESTIMATED["bodySphereRadiusMm"]        # 32.5
    r_seat = DIMS_ESTIMATED["seatBoreRadiusMm"]            # 12.5
    hx = DIMS_ESTIMATED["flangeHalfSizeMm"]                # 32.0
    bolt_xy = DIMS_ESTIMATED["boltPcdHalfMm"]              # 19.8

    # Outer shell: central globe bulb + stepped horizontal nozzles + square bonnet pad
    bulb = Part.makeSphere(r_sphere, V(0, 0, -3.0))
    upper_neck = cyl_z(25.5, 42.0, -3.0)
    flange_pad = rounded_rect_prism(hx, hx, 7.5, 31.0, 13.0)
    barrel_mid = cyl_x(23.2, 88.0, -44.0)
    end_left = cyl_x(r_pipe, half_ff - 40.0, -half_ff)
    end_right = cyl_x(r_pipe, half_ff - 40.0, 40.0)
    cone_l = Part.makeCone(r_pipe, 23.2, 7.0, V(-46.0, 0, 0), X_AXIS)
    cone_r = Part.makeCone(23.2, r_pipe, 7.0, V(39.0, 0, 0), X_AXIS)

    outer = bulb.fuse(upper_neck).fuse(flange_pad).fuse(barrel_mid).fuse(end_left).fuse(end_right).fuse(cone_l).fuse(cone_r)

    bevel_edges = [e for e in outer.Edges if abs(abs(e.CenterOfMass.x) - half_ff) < 0.3 and abs(e.CenterOfMass.y) < r_pipe + 1.0]
    outer = safe_chamfer(outer, bevel_edges, 1.2, "WeldEnds")

    # Continuous S-flow cavity strictly contained inside outer wall envelope
    seat_hole = cyl_z(r_seat, 18.0, -11.0)
    neck_step = cyl_z(23.2, 5.5, 41.0)
    left_inlet_stub = cyl_x(r_bore, 36.0, -half_ff - 1.0, 0.0, 0.0)
    right_outlet_stub = cyl_x(r_bore, 36.0, 22.5, 0.0, 0.0)
    inlet_drop = cyl_z(13.2, 22.0, -21.0, -20.0, 0.0).fuse(cyl_x(13.2, 21.0, -20.0, 0.0, -10.0))
    outlet_rise = cyl_z(13.0, 16.0, 1.0, 17.5, 0.0).fuse(cyl_x(13.0, 18.0, 2.0, 0.0, 3.0))

    cavity = (
        left_inlet_stub.fuse(inlet_drop)
        .fuse(cyl_z(17.5, 14.0, -21.0))
        .fuse(seat_hole)
        .fuse(cyl_z(18.5, 44.0, -1.0))
        .fuse(neck_step)
        .fuse(outlet_rise)
        .fuse(right_outlet_stub)
    )
    body_hollow = outer.cut(cavity)

    # Restore central S-partition seat bridge ring around Z = -7.5..-1.0
    partition_bridge = cyl_z(23.0, 6.5, -7.5).cut(cyl_z(r_seat + 3.0, 8.5, -8.5))
    body_hollow = body_hollow.fuse(partition_bridge)
    for sx in (-1.0, 1.0):
        for sy in (-1.0, 1.0):
            body_hollow = body_hollow.cut(cyl_z(5.2, 12.5, 33.0, sx * bolt_xy, sy * bolt_xy))

    # Machined stainless seat ring seated at Z = -7.5 .. -1.0
    seat_ring = cyl_z(16.0, 6.5, -7.5).cut(cyl_z(r_seat, 8.0, -8.0))
    cone_chamfer = Part.makeCone(r_seat + 2.2, r_seat, 2.2, V(0, 0, -3.2), Z_AXIS)
    seat_ring = seat_ring.cut(cone_chamfer)

    # Split body cleanly along Y=0 into Back Core (Y>=0) and Front Cutaway Cap (Y<=0)
    front_cutter = Part.makeBox(130.0, 100.0, 110.0, V(-65.0, -100.0, -55.0))
    back_cutter = Part.makeBox(130.0, 100.0, 110.0, V(-65.0, 0.0, -55.0))
    body_core = body_hollow.cut(front_cutter)
    body_cut_cap = body_hollow.cut(back_cutter)

    return body_core, body_cut_cap, seat_ring


def build_bonnet_and_fasteners() -> dict[str, Part.Shape]:
    """Builds PTFE gasket, bronze CC493K headpiece, 4 M10 bolts, extension tube, packing, gland nut."""
    hx = DIMS_ESTIMATED["flangeHalfSizeMm"]
    bolt_xy = DIMS_ESTIMATED["boltPcdHalfMm"]
    r_ext = DIMS_ESTIMATED["extensionOuterRadiusMm"]
    r_stem = DIMS_ESTIMATED["stemRadiusMm"]
    s2 = DIMS_CONFIRMED["wrenchS2Mm"]

    # 4. PTFE Bonnet Gasket
    gasket = cyl_z(23.0, 2.8, 41.8).cut(cyl_z(19.0, 4.0, 41.2))

    # 5. Bronze Headpiece / Bonnet (flange Z=44..58 + lower spigot Z=33..44 + upper collar Z=58..82)
    flange = rounded_rect_prism(hx, hx, 7.5, 44.0, 14.0)
    spigot = cyl_z(18.8, 11.5, 33.0)
    upper_boss = cyl_z(19.2, 16.0, 58.0).fuse(cyl_z(16.8, 10.0, 74.0))
    bonnet = flange.fuse(spigot).fuse(upper_boss)
    # Bore for stem/tube + internal stem nut pocket
    bonnet_bore = cyl_z(9.2, 52.0, 31.0).fuse(cyl_z(14.8, 14.0, 72.0))
    bonnet = bonnet.cut(bonnet_bore)
    for sx in (-1.0, 1.0):
        for sy in (-1.0, 1.0):
            bonnet = bonnet.cut(cyl_z(5.4, 18.0, 42.0, sx * bolt_xy, sy * bolt_xy))

    # 6. Four M10 A2-70 Socket-Head Cap Bolts + Washers
    bolt_solids: list[Part.Shape] = []
    for sx in (-1.0, 1.0):
        for sy in (-1.0, 1.0):
            bx, by = sx * bolt_xy, sy * bolt_xy
            washer = cyl_z(9.8, 2.0, 58.0, bx, by).cut(cyl_z(5.2, 3.0, 57.5, bx, by))
            shank = cyl_z(4.9, 25.0, 33.0, bx, by)
            head = cyl_z(8.0, 10.0, 60.0, bx, by)
            # Hex socket recess on bolt head top
            socket = hex_prism_z(8.0, 5.5, 65.0, bx, by)
            bolt_part = washer.fuse(shank).fuse(head).cut(socket)
            # Top bevel on cap screw
            top_e = [e for e in bolt_part.Edges if abs(e.CenterOfMass.z - 70.0) < 0.2 and getattr(getattr(e, "Curve", None), "Radius", 0) > 7.5]
            bolt_solids.append(safe_chamfer(bolt_part, top_e, 0.8, "BoltHead"))
    bolts = Part.makeCompound(bolt_solids)

    # 7. Elongation Tube (1.4541 TP321) Z = 76 .. 308 mm with stepped packing chamber at top
    tube_main = cyl_z(r_ext, 206.0, 76.0).cut(cyl_z(11.4, 210.0, 74.0))
    tube_flare = Part.makeCone(r_ext, r_ext + 1.6, 5.0, V(0, 0, 277.0), Z_AXIS).cut(cyl_z(11.2, 7.0, 276.0))
    tube_collar = cyl_z(r_ext + 1.6, 17.0, 282.0).cut(cyl_z(11.0, 19.0, 281.0))
    tube_neck = cyl_z(13.8, 12.0, 299.0).cut(cyl_z(10.8, 14.0, 298.0))
    elongation_tube = tube_main.fuse(tube_flare).fuse(tube_collar).fuse(tube_neck)

    # 9. Gland Packing (Graphite / PTFE) Z = 294 .. 310 mm + Live-loading Belleville spring collar
    rings = [cyl_z(10.7, 4.8, 294.0 + i * 5.2).cut(cyl_z(r_stem + 0.15, 5.5, 293.6 + i * 5.2)) for i in range(3)]
    packing = Part.makeCompound(rings)
    gland_spring = helical_coil(8.6, 0.9, 13.0, 3.5, 280.0)

    # 10. Gland Nut (CW614N Bronze/Brass, S2 = 30 mm) Z = 309 .. 333 mm
    gland_skirt = cyl_z(16.0, 5.0, 309.0)
    gland_hex = hex_prism_z(s2, 17.5, 314.0)
    gland_collar = cyl_z(12.0, 3.5, 331.5)
    gland_nut = gland_skirt.fuse(gland_hex).fuse(gland_collar).cut(cyl_z(r_stem + 0.3, 28.0, 308.0))

    return {
        "Junta_Castelo_PTFE": gasket,
        "Castelo_Bronze": bonnet,
        "Parafusos_Castelo": bolts,
        "Tubo_Extensao_Inox": elongation_tube,
        "Gaxeta_Grafite_PTFE": packing,
        "Mola_Prensa_Gaxeta": gland_spring,
        "Porca_Prensa_Gaxeta": gland_nut,
    }


def build_moving_trim() -> dict[str, Part.Shape]:
    """Builds disc, PTFE insert, check spring, rising stem, handwheel (B=100mm) & top nut (S1=7mm)."""
    r_stem = DIMS_ESTIMATED["stemRadiusMm"]
    r_wheel = DIMS_CONFIRMED["handwheelDiaMm"] * 0.5  # 50.0
    s1 = DIMS_CONFIRMED["wrenchS1Mm"]

    # 3. Disc (CW614N Brass/Bronze) seated cleanly at Z = -3 .. +24 mm
    disc_lower = cyl_z(10.8, 3.5, -4.2)
    disc_seat_cone = Part.makeCone(15.6, 16.4, 4.5, V(0, 0, -0.7), Z_AXIS)
    disc_skirt = cyl_z(15.4, 10.0, 3.8)
    disc_neck = cyl_z(11.5, 10.5, 13.8)
    disc = disc_lower.fuse(disc_seat_cone).fuse(disc_skirt).fuse(disc_neck)
    # Recessed lower groove for PTFE seal + upper stem socket
    seal_groove = cyl_z(15.8, 3.2, -1.2).cut(cyl_z(11.0, 4.0, -1.5))
    disc = disc.cut(seal_groove).cut(cyl_z(r_stem + 0.8, 12.0, 14.0))

    # 2. PTFE / Carbon (25%) annular disc seal
    disc_seal = cyl_z(15.6, 3.0, -1.1).cut(cyl_z(11.2, 3.6, -1.4))

    # 12. Check Spring (CW452K Phosphor Bronze) Z = 22 .. 36 mm
    check_spring = helical_coil(9.2, 0.85, 14.0, 4.0, 22.0)

    # 8. Rising Stem (1.4301 Stainless) Z = 15 .. 370 mm
    stem_swivel = cyl_z(7.0, 6.0, 15.0)
    stem_lower = cyl_z(r_stem, 325.0, 20.0)
    # ACME threaded sleeve section Z = 36 .. 76 mm inside bronze bonnet
    thread_ribs = [cyl_z(8.4, 1.8, 36.0 + k * 3.4) for k in range(11)]
    stem_top_square = Part.makeBox(8.2, 8.2, 16.0, V(-4.1, -4.1, 344.0))
    stem_tip = cyl_z(3.5, 10.0, 360.0)  # Top M7 thread reaching H = 370 mm
    stem = stem_swivel.fuse(stem_lower).fuse(stem_top_square).fuse(stem_tip)
    for tr in thread_ribs:
        stem = stem.fuse(tr)

    # 11. Aluminum Alloy 3-Spoke Dished Handwheel (B = 100 mm, top edge Z = 370 mm)
    rim_path = Part.Wire([Part.makeCircle(r_wheel - 5.8, V(0, 0, 364.2), Z_AXIS)])
    rim_prof = Part.Wire([Part.makeCircle(5.8, V(r_wheel - 5.8, 0, 364.2), Y_AXIS)])
    rim = rim_path.makePipeShell([rim_prof], True, True)

    hub = cyl_z(13.5, 19.0, 344.0).fuse(Part.makeCone(13.5, 15.5, 6.0, V(0, 0, 355.0), Z_AXIS))
    spokes: list[Part.Shape] = []
    for k in range(3):
        ang = k * (2.0 * math.pi / 3.0)
        ca, sa = math.cos(ang), math.sin(ang)
        # Angled flat oval spoke rising from hub (Z=351, r=10) to rim (Z=364, r=44)
        p0 = V(ca * 9.0, sa * 9.0, 351.0)
        p1 = V(ca * (r_wheel - 6.0), sa * (r_wheel - 6.0), 364.0)
        axis = p1 - p0
        cyl = Part.makeCylinder(4.6, axis.Length, p0, axis)
        spokes.append(cyl)
    handwheel = rim.fuse(hub)
    for sp in spokes:
        handwheel = handwheel.fuse(sp)
    handwheel = handwheel.cut(cyl_z(4.6, 28.0, 342.0))

    # Top retaining washer + S1=7mm stainless hex nut at Z = 363 .. 370 mm
    top_washer = cyl_z(11.0, 2.0, 363.0).cut(cyl_z(3.8, 3.0, 362.5))
    top_nut = hex_prism_z(s1, 5.0, 365.0).cut(cyl_z(3.0, 6.0, 364.5))
    handwheel_nut = top_washer.fuse(top_nut)

    return {
        "Obturador_Bronze": disc,
        "Vedacao_Obturador_PTFE": disc_seal,
        "Mola_Check_Bronze": check_spring,
        "Haste_Inox": stem,
        "Volante_Aluminio": handwheel,
        "Porca_Volante_Inox": handwheel_nut,
    }


def export_all() -> None:
    out_dir = Path(RAIZ + "/experimentos-3d/f4-criogenico/cad")
    meshes_dir = out_dir / "meshes"
    meshes_dir.mkdir(parents=True, exist_ok=True)

    doc = FreeCAD.newDocument("STarif_Valvula_Criogenica_DN25")
    body_core, body_cut_cap, seat_ring = build_body_parts()
    bonnet_parts = build_bonnet_and_fasteners()
    trim_parts = build_moving_trim()

    all_parts: list[tuple[str, Part.Shape, str, list[float]]] = [
        ("Corpo_Fundido_Nucleo", body_core, "Mat_Inox_CF8_Fundido", [0.0, 0.0, 0.0]),
        ("Corpo_Tampa_Corte", body_cut_cap, "Mat_Inox_CF8_Fundido", [0.0, -72.0, 0.0]),
        ("Sede_Inox", seat_ring, "Mat_Inox_Usinado", [0.0, 0.0, -14.0]),
        ("Vedacao_Obturador_PTFE", trim_parts["Vedacao_Obturador_PTFE"], "Mat_PTFE_Carbono", [0.0, 0.0, 12.0]),
        ("Obturador_Bronze", trim_parts["Obturador_Bronze"], "Mat_Bronze_Usinado", [0.0, 0.0, 28.0]),
        ("Mola_Check_Bronze", trim_parts["Mola_Check_Bronze"], "Mat_Bronze_Mola", [0.0, 0.0, 44.0]),
        ("Junta_Castelo_PTFE", bonnet_parts["Junta_Castelo_PTFE"], "Mat_PTFE_Natural", [0.0, 0.0, 52.0]),
        ("Castelo_Bronze", bonnet_parts["Castelo_Bronze"], "Mat_Bronze_Castelo", [0.0, 0.0, 74.0]),
        ("Parafusos_Castelo", bonnet_parts["Parafusos_Castelo"], "Mat_Inox_Polido", [0.0, 0.0, 110.0]),
        ("Tubo_Extensao_Inox", bonnet_parts["Tubo_Extensao_Inox"], "Mat_Inox_TP321", [0.0, 0.0, 125.0]),
        ("Mola_Prensa_Gaxeta", bonnet_parts["Mola_Prensa_Gaxeta"], "Mat_Bronze_Mola", [0.0, 0.0, 140.0]),
        ("Gaxeta_Grafite_PTFE", bonnet_parts["Gaxeta_Grafite_PTFE"], "Mat_Grafite_PTFE", [0.0, 0.0, 152.0]),
        ("Porca_Prensa_Gaxeta", bonnet_parts["Porca_Prensa_Gaxeta"], "Mat_Bronze_Usinado", [0.0, 0.0, 168.0]),
        ("Haste_Inox", trim_parts["Haste_Inox"], "Mat_Inox_Polido", [0.0, 0.0, 95.0]),
        ("Volante_Aluminio", trim_parts["Volante_Aluminio"], "Mat_Aluminio_Criogenico", [0.0, 0.0, 198.0]),
        ("Porca_Volante_Inox", trim_parts["Porca_Volante_Inox"], "Mat_Inox_Polido", [0.0, 0.0, 218.0]),
    ]

    doc_objs = []
    manifest_parts = []
    global_bb = FreeCAD.BoundBox()

    for name, shape, mat_id, explode_mm in all_parts:
        feat = doc.addObject("Part::Feature", name)
        feat.Shape = shape
        doc_objs.append(feat)
        global_bb.add(shape.BoundBox)

        if "Mola_" in name:
            lin_def, ang_def = 0.20, 0.48
        elif "Volante_" in name:
            lin_def, ang_def = 0.11, 0.24
        else:
            lin_def, ang_def = 0.06, 0.14
        mesh = MeshPart.meshFromShape(
            Shape=shape,
            LinearDeflection=lin_def,
            AngularDeflection=ang_def,
            Relative=False,
        )
        obj_path = meshes_dir / f"{name}.obj"
        mesh.write(str(obj_path))

        bb = shape.BoundBox
        manifest_parts.append({
            "name": name,
            "materialId": mat_id,
            "objFile": f"meshes/{name}.obj",
            "explodeMm": explode_mm,
            "isValid": bool(shape.isValid()),
            "volumeMm3": round(float(shape.Volume), 2),
            "points": int(mesh.CountPoints),
            "facets": int(mesh.CountFacets),
            "boundsMm": {
                "widthMm": round(bb.XLength, 2),
                "depthMm": round(bb.YLength, 2),
                "heightMm": round(bb.ZLength, 2),
                "zMinMm": round(bb.ZMin, 2),
                "zMaxMm": round(bb.ZMax, 2),
            },
        })
        print(f"CAD PART {name}: valid={shape.isValid()} facets={mesh.CountFacets} z=[{bb.ZMin:.1f},{bb.ZMax:.1f}]")

    doc.recompute()
    fcstd_path = out_dir / "s-tarif-valvula-criogenica-dn25.fcstd"
    step_path = out_dir / "s-tarif-valvula-criogenica-dn25.step"
    doc.saveAs(str(fcstd_path))
    Part.export(doc_objs, str(step_path))

    manifest = {
        "brand": "S. Tarif",
        "modelName": "Valvula Globo Criogenica DN25 PN50 H370",
        "technicalReference": "HEROSE Type 01321 (DN25 .2533 H370 PN50)",
        "units": "mm",
        "confirmedDimensions": DIMS_CONFIRMED,
        "estimatedDimensions": DIMS_ESTIMATED,
        "measuredBoundsMm": {
            "faceToFaceXMm": round(global_bb.XLength, 2),
            "widthYMm": round(global_bb.YLength, 2),
            "heightZMm": round(global_bb.ZLength, 2),
            "axisToTopZMm": round(global_bb.ZMax, 2),
        },
        "files": {
            "fcstd": str(fcstd_path),
            "step": str(step_path),
        },
        "parts": manifest_parts,
    }
    (out_dir / "cad_manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print("DONE CAD:", json.dumps(manifest["measuredBoundsMm"]))


export_all()
