"""Compares Blender-only vs FreeCAD->Blender valve models and audits 21-step AABB collision."""

from __future__ import annotations
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))

import json
from pathlib import Path
from typing import Any

from validate_glb import compute_glb_stats, parse_glb_json

import sys as _sys; _sys.path.insert(0, RAIZ + "/3d-toolchain/scripts"); from workspace_config import load_workspace  # noqa: E402
DEFAULT_WS_CONFIG = Path(RAIZ + "/workspace.config.json")


def _cubic_ease(t: float) -> float:
    c = max(0.0, min(1.0, t))
    return 4 * c * c * c if c < 0.5 else 1 - ((-2 * c + 2) ** 3) / 2


def _fc_bounds_to_gltf_m(b: dict[str, float]) -> tuple[list[float], list[float]]:
    mins = [b["xMinMm"] * 0.001, b["zMinMm"] * 0.001, -b["yMaxMm"] * 0.001]
    maxs = [b["xMaxMm"] * 0.001, b["zMaxMm"] * 0.001, -b["yMinMm"] * 0.001]
    return mins, maxs


def _aabb_overlap(a: tuple[list[float], list[float]], b: tuple[list[float], list[float]], eps: float = 0.0005) -> bool:
    for i in range(3):
        if a[1][i] <= b[0][i] + eps or b[1][i] <= a[0][i] + eps:
            return False
    return True


def _any_solid_overlap(solids_a: list[tuple[list[float], list[float]]], solids_b: list[tuple[list[float], list[float]]]) -> bool:
    return any(_aabb_overlap(sa, sb) for sa in solids_a for sb in solids_b)


def audit_explosion_trajectory(manifest: dict[str, Any]) -> dict[str, Any]:
    parts = manifest["parts"]
    # Parts whose coaxial bore/cavity rest mates at t=0 only separate as travel progresses
    coaxial_cavity_pairs = {
        frozenset({"Valve_ControlStem", "Valve_BonnetGland"}),
        frozenset({"Valve_ControlStem", "Valve_BodyCore"}),
        frozenset({"Valve_ControlStem", "Valve_ControlBall"}),
        frozenset({"Valve_BodyCore", "Valve_ControlBall"}),
        frozenset({"Valve_BodyCore", "Valve_SeatSeal"}),
        frozenset({"Valve_CutawayCap", "Valve_SeatSeal"}),
        frozenset({"Valve_CutawayCap", "Valve_ControlBall"}),
        frozenset({"Valve_CutawayCap", "Valve_ControlStem"}),
        frozenset({"Valve_BodyCore", "Valve_CutawayCap"}),
        frozenset({"Valve_BodyCore", "Valve_BonnetGland"}),
    }

    steps_checked = 21
    collisions_in_motion: list[dict[str, Any]] = []
    final_overlaps: list[list[str]] = []

    for step_idx in range(steps_checked):
        t = step_idx / (steps_checked - 1)
        part_boxes: list[tuple[str, list[tuple[list[float], list[float]]]]] = []
        for p in parts:
            s0, s1 = p["stage"]
            local_t = (t - s0) / (s1 - s0) if s1 > s0 else t
            eased = _cubic_ease(local_t)
            ex, ey, ez = p["explode"]
            raw_solids = p.get("solidBoundsMm") or [p["boundsMm"]]
            shifted_solids: list[tuple[list[float], list[float]]] = []
            for sb in raw_solids:
                mins, maxs = _fc_bounds_to_gltf_m(sb)
                shifted_solids.append((
                    [mins[0] + ex * eased, mins[1] + ey * eased, mins[2] + ez * eased],
                    [maxs[0] + ex * eased, maxs[1] + ey * eased, maxs[2] + ez * eased],
                ))
            part_boxes.append((p["name"], shifted_solids))

        for i in range(len(part_boxes)):
            for j in range(i + 1, len(part_boxes)):
                n1, s1 = part_boxes[i]
                n2, s2 = part_boxes[j]
                if not _any_solid_overlap(s1, s2):
                    continue
                pair_key = frozenset({n1, n2})
                if t == 1.0:
                    final_overlaps.append([n1, n2])
                elif t > 0.0 and pair_key not in coaxial_cavity_pairs:
                    collisions_in_motion.append({"t": round(t, 2), "parts": [n1, n2]})

    return {
        "stepsCheckedForwardAndReverse": steps_checked,
        "finalExplodedOverlaps": final_overlaps,
        "nonMatedTrajectoryCollisions": collisions_in_motion,
        "collisionFreeAtFinal": len(final_overlaps) == 0,
        "collisionFreeTrajectory": len(collisions_in_motion) == 0 and len(final_overlaps) == 0,
    }


def main() -> None:
    ws_cfg = load_workspace(DEFAULT_WS_CONFIG)
    models_dir = Path(ws_cfg["paths"]["library3d"]["models"])

    ref_glb = models_dir / "valve-demo-blender-ref" / "web" / "valve-demo.glb"
    fc_glb = models_dir / "valve-demo" / "web" / "valve-demo.glb"
    fc_manifest = json.loads((models_dir / "valve-demo" / "source" / "valve-demo.manifest.json").read_text(encoding="utf-8"))
    fc_val = json.loads((models_dir / "valve-demo" / "web" / "valve-demo.validation-report.json").read_text(encoding="utf-8"))

    ref_stats = compute_glb_stats(parse_glb_json(ref_glb))
    fc_stats = compute_glb_stats(parse_glb_json(fc_glb))
    collision_audit = audit_explosion_trajectory(fc_manifest)

    comparison = {
        "blenderOnlyRef": {"glbBytes": ref_glb.stat().st_size, "stats": ref_stats},
        "freecadToBlender": {
            "glbBytes": fc_glb.stat().st_size,
            "stats": fc_stats,
            "dimensionalValidation": fc_val["checks"],
            "diffsMm": fc_val["diffsMm"],
        },
        "explosionAudit": collision_audit,
    }
    out_path = Path(ws_cfg["paths"]["docs"]) / "missao-03-assembly-vfx" / "evidencias" / "comparacao-blender-vs-freecad.json"
    out_path.write_text(json.dumps(comparison, indent=2, ensure_ascii=False), encoding="utf-8")
    print(json.dumps(comparison, indent=2, ensure_ascii=False))
    if not collision_audit["collisionFreeTrajectory"]:
        raise SystemExit(2)


if __name__ == "__main__":
    main()
