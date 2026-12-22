"""Regression test ensuring Blender PBR texture writer preserves pixels across colorspace and disk reload."""

from __future__ import annotations
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", ".."))

import json
import subprocess
import tempfile
import unittest
from pathlib import Path
import numpy as np
from PIL import Image

import sys as _sys; _sys.path.insert(0, RAIZ + "/3d-toolchain/scripts"); from workspace_config import load_workspace  # noqa: E402
WORKSPACE_CONFIG = Path(RAIZ + "/workspace.config.json")
BLENDER_SCRIPTS = Path(RAIZ + "/3d-toolchain/scripts/blender")

BLENDER_PROBE = r"""
import json, sys
from pathlib import Path
import bpy, numpy as np

sys.path.insert(0, r"@RAIZ@/3d-toolchain/scripts/blender")
from pbr_metals import generate_stainless_textures

out_dir = Path(sys.argv[sys.argv.index("--") + 1])
bpy.ops.wm.read_homefile(use_empty=True)
tex_map = generate_stainless_textures(out_dir, size=128)
meta = {}
for mat_name, (r_img, n_img) in tex_map.items():
    for kind, img, expected_cs in (("roughness", r_img, "Non-Color"), ("normal", n_img, "Non-Color")):
        meta[f"{mat_name}:{kind}"] = {"colorspace": img.colorspace_settings.name, "expectedColorspace": expected_cs, "file": str(img.filepath_raw)}
(out_dir / "probe.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")
"""


class PbrTextureGenerationTests(unittest.TestCase):
    def test_generated_pbr_pngs_preserve_normal_and_roughness_channels(self) -> None:
        cfg = load_workspace(WORKSPACE_CONFIG)
        blender = cfg["tools"]["blender"]["executable"]
        with tempfile.TemporaryDirectory() as tmp:
            tmp_path = Path(tmp)
            script = tmp_path / "probe_pbr.py"
            script.write_text(BLENDER_PROBE.replace("@RAIZ@", RAIZ), encoding="utf-8")
            proc = subprocess.run(
                [blender, "--background", "--factory-startup", "--disable-autoexec", "--python", str(script), "--", str(tmp_path)],
                capture_output=True, text=True, check=False, timeout=120,
            )
            self.assertEqual(proc.returncode, 0, msg=proc.stderr + proc.stdout)
            probe_meta = json.loads((tmp_path / "probe.json").read_text(encoding="utf-8"))
            probe = {}
            for key, info in probe_meta.items():
                arr = np.asarray(Image.open(info["file"]).convert("RGBA"), dtype=np.float64) / 255.0
                rgb_black = float(np.mean(np.all(arr[..., :3] == 0.0, axis=-1)) * 100.0)
                probe[key] = {
                    "colorspace": info["colorspace"],
                    "expectedColorspace": info["expectedColorspace"],
                    "mean": [round(float(arr[..., i].mean()), 4) for i in range(4)],
                    "std": [round(float(arr[..., i].std()), 4) for i in range(4)],
                    "blackRgbPct": round(rgb_black, 2),
                }

        for key, item in probe.items():
            self.assertEqual(item["colorspace"], item["expectedColorspace"], key)
            self.assertLess(item["blackRgbPct"], 1.0, f"{key} está preto ({item['blackRgbPct']}%)")
            self.assertGreater(item["std"][0], 0.005, f"{key} sem variação no canal R")
            if key.endswith(":normal"):
                r_m, g_m, b_m = item["mean"][:3]
                self.assertTrue(0.35 <= r_m <= 0.65, f"{key} R={r_m}")
                self.assertTrue(0.35 <= g_m <= 0.65, f"{key} G={g_m}")
                self.assertGreaterEqual(b_m, 0.70, f"{key} B={b_m}")
            else:
                self.assertGreater(item["mean"][1], 0.05, f"{key} G={item['mean'][1]}")


if __name__ == "__main__":
    unittest.main()
