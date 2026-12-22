"""Unit and integration verification tests for the 3d-toolchain CAD-to-Web pipeline."""

from __future__ import annotations
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", ".."))

import json
import sys
import unittest
from pathlib import Path

VALIDATION_DIR = Path(__file__).resolve().parents[1] / "scripts" / "validation"
if str(VALIDATION_DIR) not in sys.path:
    sys.path.insert(0, str(VALIDATION_DIR))

from compare_valve_pipelines import audit_explosion_trajectory  # noqa: E402
from validate_glb import parse_glb_json, validate_model  # noqa: E402

import sys as _sys; _sys.path.insert(0, RAIZ + "/3d-toolchain/scripts"); from workspace_config import load_workspace  # noqa: E402
WORKSPACE_CONFIG = Path(RAIZ + "/workspace.config.json")


class PipelineValidationTests(unittest.TestCase):
    def test_workspace_config_paths_exist(self) -> None:
        cfg = load_workspace(WORKSPACE_CONFIG)
        self.assertTrue(Path(cfg["tools"]["blender"]["executable"]).exists())
        self.assertTrue(Path(cfg["tools"]["freecad"]["cmdExecutable"]).exists())
        self.assertTrue(Path(cfg["paths"]["toolchain3d"]).exists())

    def test_freecad_manifest_valid(self) -> None:
        cfg = load_workspace(WORKSPACE_CONFIG)
        source = Path(cfg["paths"]["library3d"]["models"]) / "flange-demo" / "source"
        manifest = json.loads((source / "flange-demo.manifest.json").read_text(encoding="utf-8"))
        self.assertTrue(manifest["demonstrativeOnly"])
        self.assertIsNone(manifest["certifiedStandard"])
        self.assertEqual(len(manifest["parts"]), 4)
        for part in manifest["parts"]:
            self.assertTrue(part["isValid"])
            self.assertGreater(part["volumeMm3"], 0)
            self.assertTrue((source / part["meshFile"]).exists())

    def test_glb_parity_and_web_sync(self) -> None:
        report = validate_model("flange-demo", tolerance_mm=0.5)
        self.assertTrue(report["passed"])
        self.assertTrue(report["checks"]["dimensionalParityOk"])
        self.assertTrue(report["checks"]["materialsOk"])
        self.assertTrue(report["checks"]["hasEmbeddedTextures"])
        self.assertTrue(report["checks"]["publicGlbSyncedOk"])

        cfg = load_workspace(WORKSPACE_CONFIG)
        public_glb = Path(cfg["paths"]["lab"]) / "public" / "models" / "flange-demo.glb"
        gltf = parse_glb_json(public_glb)
        self.assertGreaterEqual(len(gltf.get("meshes", [])), 4)

    def test_valve_freecad_manifest_and_collision_audit(self) -> None:
        cfg = load_workspace(WORKSPACE_CONFIG)
        source = Path(cfg["paths"]["library3d"]["models"]) / "valve-demo" / "source"
        manifest = json.loads((source / "valve-demo.manifest.json").read_text(encoding="utf-8"))
        self.assertEqual(manifest["sourcePipeline"], "freecad-parametric")
        self.assertEqual(len(manifest["parts"]), 9)
        report = validate_model("valve-demo", tolerance_mm=0.5)
        self.assertTrue(report["passed"])
        audit = audit_explosion_trajectory(manifest)
        self.assertTrue(audit["collisionFreeAtFinal"])
        self.assertTrue(audit["collisionFreeTrajectory"])


if __name__ == "__main__":
    unittest.main()
