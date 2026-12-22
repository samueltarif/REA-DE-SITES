"""Generates texture stats before/after and checks strict glTF geometry parity against originals."""

from __future__ import annotations
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))

import hashlib
import json
import struct
from pathlib import Path
from typing import Any

import numpy as np
from PIL import Image

ROOT = Path(RAIZ + "/docs/missao-03-1b-2-pbr-fix")


def _image_metrics(path: Path) -> dict[str, Any]:
    arr = np.asarray(Image.open(path).convert("RGBA"))
    f = arr.astype(np.float64) / 255.0
    rgb_flat = arr[..., :3].reshape(-1, 3)
    black_pct = float(np.mean(np.all(rgb_flat == 0, axis=1)) * 100.0)
    distinct = int(len(np.unique(rgb_flat.view(np.dtype((np.void, 3))))))
    return {
        "file": str(path),
        "bytes": path.stat().st_size,
        "sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
        "size": [int(arr.shape[1]), int(arr.shape[0])],
        "mean": [round(float(f[..., i].mean()), 4) for i in range(4)],
        "std": [round(float(f[..., i].std()), 4) for i in range(4)],
        "min": [int(arr[..., i].min()) for i in range(4)],
        "max": [int(arr[..., i].max()) for i in range(4)],
        "blackRgbPct": round(black_pct, 2),
        "distinctRgb": distinct,
    }


def _glb_geometry_sig(path: Path) -> dict[str, Any]:
    raw = path.read_bytes()
    jlen = struct.unpack_from("<I", raw, 12)[0]
    gltf = json.loads(raw[20 : 20 + jlen].decode("utf-8"))
    nodes = sorted(n.get("name", "") for n in gltf.get("nodes", []))
    meshes = []
    total_tris = 0
    total_verts = 0
    for m in gltf.get("meshes", []):
        p_tris = 0
        p_verts = 0
        for p in m.get("primitives", []):
            pos_acc = gltf["accessors"][p["attributes"]["POSITION"]]
            p_verts += pos_acc["count"]
            if "indices" in p:
                p_tris += gltf["accessors"][p["indices"]]["count"] // 3
        total_verts += p_verts
        total_tris += p_tris
        meshes.append({"name": m.get("name", ""), "vertices": p_verts, "triangles": p_tris})
    return {
        "file": str(path),
        "bytes": path.stat().st_size,
        "sha256": hashlib.sha256(raw).hexdigest(),
        "nodeNames": nodes,
        "meshCount": len(meshes),
        "totalVertices": total_verts,
        "totalTriangles": total_tris,
        "meshes": meshes,
    }


def main() -> None:
    groups = [
        ("flange-demo", ROOT / "backups" / "textures" / "flange-demo", ROOT / "staging" / "flange-demo" / "textures"),
        ("valve-demo-blender-ref", ROOT / "backups" / "textures" / "flange-demo", ROOT / "staging" / "valve-demo-blender-ref" / "textures"),
        ("valve-demo", ROOT / "backups" / "textures" / "valve-demo", ROOT / "staging" / "valve-demo" / "textures"),
    ]
    tex_report: dict[str, Any] = {"models": {}}
    total_regenerated = 0
    for label, old_dir, new_dir in groups:
        new_files = sorted(new_dir.glob("*.png"))
        total_regenerated += len(new_files)
        rows = []
        for nf in new_files:
            of = old_dir / nf.name
            rows.append({
                "name": nf.name,
                "before": _image_metrics(of) if of.exists() else None,
                "after": _image_metrics(nf),
            })
        tex_report["models"][label] = rows
    tex_report["totalRegeneratedPngs"] = total_regenerated
    (ROOT / "estatisticas-texturas.json").write_text(json.dumps(tex_report, indent=2, ensure_ascii=False), encoding="utf-8")

    pairs = [
        ("flange-demo", ROOT / "backups" / "library-glb" / "flange-demo.glb", ROOT / "staging" / "flange-demo" / "flange-demo.glb"),
        ("valve-demo-blender-ref", ROOT / "backups" / "library-glb" / "valve-demo-blender-ref.glb", ROOT / "staging" / "valve-demo-blender-ref" / "valve-demo-blender-ref.glb"),
        ("valve-demo", ROOT / "backups" / "library-glb" / "valve-demo.glb", ROOT / "staging" / "valve-demo" / "valve-demo.glb"),
    ]
    parity = []
    all_ok = True
    for label, ob, nw in pairs:
        a, b = _glb_geometry_sig(ob), _glb_geometry_sig(nw)
        ok = (a["meshCount"] == b["meshCount"] and a["totalVertices"] == b["totalVertices"] and a["totalTriangles"] == b["totalTriangles"] and a["nodeNames"] == b["nodeNames"])
        all_ok = all_ok and ok
        parity.append({"model": label, "geometryParityOk": ok, "before": a, "after": b})
    (ROOT / "metricas" / "geometry-parity.json").write_text(json.dumps({"allGeometryParityOk": all_ok, "models": parity}, indent=2, ensure_ascii=False), encoding="utf-8")
    print("AUDIT_PARITY_OK", "regeneratedPngs=", total_regenerated, "allGeometryParityOk=", all_ok)
    if not all_ok:
        raise SystemExit(2)


if __name__ == "__main__":
    main()
