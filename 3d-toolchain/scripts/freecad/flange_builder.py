"""Parametric FreeCAD B-Rep builder for a demonstrative, non-certified industrial flange."""

from __future__ import annotations

import math
from typing import Any

import FreeCAD
import Part


def _cyl_edges_at_z(shape: Part.Shape, z_target: float, radius: float, tol: float = 0.25) -> list[Part.Edge]:
    matched: list[Part.Edge] = []
    for edge in shape.Edges:
        curve = getattr(edge, "Curve", None)
        if type(curve).__name__ != "Circle":
            continue
        if abs(edge.CenterOfMass.z - z_target) <= tol and abs(curve.Radius - radius) <= tol:
            matched.append(edge)
    return matched


def _safe_chamfer(shape: Part.Shape, edges: list[Part.Edge], size_mm: float, label: str) -> Part.Shape:
    if not edges or size_mm <= 0:
        return shape
    try:
        candidate = shape.makeChamfer(size_mm, edges)
        if candidate.isValid() and candidate.Volume > 0:
            return candidate
    except Exception as exc:
        print(f"WARN chamfer skipped for {label}: {exc}")
    return shape


def _bolt_hole_edges(shape: Part.Shape, z_target: float, hole_r: float, pcd_r: float) -> list[Part.Edge]:
    edges: list[Part.Edge] = []
    for edge in shape.Edges:
        curve = getattr(edge, "Curve", None)
        if type(curve).__name__ != "Circle":
            continue
        center = edge.CenterOfMass
        radial = math.hypot(center.x, center.y)
        if abs(center.z - z_target) <= 0.25 and abs(curve.Radius - hole_r) <= 0.25 and abs(radial - pcd_r) <= 0.5:
            edges.append(edge)
    return edges


def build_flange_parts(model_cfg: dict[str, Any]) -> list[tuple[str, Part.Shape, str]]:
    d = model_cfg["dimensions"]
    od_r = d["outerDiameterMm"] * 0.5
    bore_r = d["boreDiameterMm"] * 0.5
    plate_h = d["plateThicknessMm"]
    rf_r = d["raisedFaceDiameterMm"] * 0.5
    rf_h = d["raisedFaceHeightMm"]
    collar_r = d["collarOuterDiameterMm"] * 0.5
    collar_h = d["collarHeightMm"]
    pcd_r = d["boltCircleDiameterMm"] * 0.5
    hole_r = d["boltHoleDiameterMm"] * 0.5
    hole_n = int(d["boltHoleCount"])

    z_collar_base = 0.0
    z_plate_base = collar_h
    z_plate_top = collar_h + plate_h
    z_rf_top = z_plate_top + rf_h

    # 1. Rear structural collar hub
    collar = Part.makeCylinder(collar_r, collar_h, FreeCAD.Vector(0, 0, z_collar_base))
    collar = collar.cut(Part.makeCylinder(bore_r, collar_h + 2.0, FreeCAD.Vector(0, 0, z_collar_base - 1.0)))
    collar = _safe_chamfer(collar, _cyl_edges_at_z(collar, z_collar_base, collar_r), d["collarChamferMm"], "collar_outer")
    collar = _safe_chamfer(collar, _cyl_edges_at_z(collar, z_collar_base, bore_r), d["boreChamferMm"], "collar_bore")

    # 2. Main flange plate with uniform bolt pattern and chamfers
    plate = Part.makeCylinder(od_r, plate_h, FreeCAD.Vector(0, 0, z_plate_base))
    plate = plate.cut(Part.makeCylinder(bore_r, plate_h + 2.0, FreeCAD.Vector(0, 0, z_plate_base - 1.0)))
    for idx in range(hole_n):
        angle = (2.0 * math.pi * idx) / hole_n
        hx = pcd_r * math.cos(angle)
        hy = pcd_r * math.sin(angle)
        hole = Part.makeCylinder(hole_r, plate_h + 2.0, FreeCAD.Vector(hx, hy, z_plate_base - 1.0))
        plate = plate.cut(hole)

    outer_edges = _cyl_edges_at_z(plate, z_plate_base, od_r) + _cyl_edges_at_z(plate, z_plate_top, od_r)
    plate = _safe_chamfer(plate, outer_edges, d["outerChamferMm"], "plate_outer")
    plate = _safe_chamfer(plate, _cyl_edges_at_z(plate, z_plate_top, bore_r), d["boreChamferMm"], "plate_bore")
    hole_edges = _bolt_hole_edges(plate, z_plate_top, hole_r, pcd_r) + _bolt_hole_edges(plate, z_plate_base, hole_r, pcd_r)
    plate = _safe_chamfer(plate, hole_edges, d["holeChamferMm"], "bolt_holes")

    # 3. Raised sealing face with concentric machined groove pocket
    rf = Part.makeCylinder(rf_r, rf_h, FreeCAD.Vector(0, 0, z_plate_top))
    rf = rf.cut(Part.makeCylinder(bore_r, rf_h + 2.0, FreeCAD.Vector(0, 0, z_plate_top - 1.0)))
    g_in = d["sealGrooveInnerDiameterMm"] * 0.5
    g_out = d["sealGrooveOuterDiameterMm"] * 0.5
    g_depth = d["sealGrooveDepthMm"]
    groove = Part.makeCylinder(g_out, g_depth + 0.5, FreeCAD.Vector(0, 0, z_rf_top - g_depth))
    groove = groove.cut(Part.makeCylinder(g_in, g_depth + 1.0, FreeCAD.Vector(0, 0, z_rf_top - g_depth - 0.25)))
    rf = rf.cut(groove)
    rf = _safe_chamfer(rf, _cyl_edges_at_z(rf, z_rf_top, rf_r), d["raisedFaceChamferMm"], "rf_outer")
    rf = _safe_chamfer(rf, _cyl_edges_at_z(rf, z_rf_top, bore_r), d["boreChamferMm"] * 0.7, "rf_bore")

    # 4. Separate machined concentric seal ring seated cleanly in the groove (clearance 0.05 mm)
    ring_h = g_depth
    ring = Part.makeCylinder(g_out - 0.05, ring_h, FreeCAD.Vector(0, 0, z_rf_top - ring_h))
    ring = ring.cut(Part.makeCylinder(g_in + 0.05, ring_h + 1.0, FreeCAD.Vector(0, 0, z_rf_top - ring_h - 0.5)))
    ring = _safe_chamfer(ring, _cyl_edges_at_z(ring, z_rf_top, g_out - 0.05), 0.25, "ring_outer")
    ring = _safe_chamfer(ring, _cyl_edges_at_z(ring, z_rf_top, g_in + 0.05), 0.25, "ring_inner")

    parts_meta = {p["name"]: p["materialId"] for p in model_cfg["parts"]}
    assembled = [
        ("Flange_CollarHub", collar, parts_meta["Flange_CollarHub"]),
        ("Flange_MainPlate", plate, parts_meta["Flange_MainPlate"]),
        ("Flange_RaisedFace", rf, parts_meta["Flange_RaisedFace"]),
        ("Flange_MachinedRing", ring, parts_meta["Flange_MachinedRing"]),
    ]
    for name, shape, _mat in assembled:
        if not shape.isValid() or shape.Volume <= 0:
            raise ValueError(f"Invalid CAD solid generated for {name}")
    return assembled
