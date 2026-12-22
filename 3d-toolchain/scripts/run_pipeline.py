"""Reproducible single-command CAD-to-Web pipeline orchestrator reading workspace.config.json."""

from __future__ import annotations
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", ".."))

import json
import os
import subprocess
import sys
from pathlib import Path

import sys as _sys; _sys.path.insert(0, RAIZ + "/3d-toolchain/scripts"); from workspace_config import load_workspace  # noqa: E402
WORKSPACE_CONFIG = Path(RAIZ + "/workspace.config.json")

MODEL_PIPELINE_MAP: dict[str, tuple[str, str]] = {
    "flange-demo": ("export_flange.py", "process_flange.py"),
    "valve-demo": ("export_valve.py", "process_valve.py"),
}


def _run_step(label: str, cmd: list[str], env_extra: dict[str, str] | None = None) -> None:
    print(f"\n=== [{label}] ===")
    env = os.environ.copy()
    if env_extra:
        env.update(env_extra)
    proc = subprocess.run(cmd, env=env, text=True, check=False)
    if proc.returncode != 0:
        raise RuntimeError(f"Step '{label}' failed with exit code {proc.returncode}")


def main() -> None:
    model_id = sys.argv[1] if len(sys.argv) > 1 else "flange-demo"
    if model_id not in MODEL_PIPELINE_MAP:
        raise ValueError(f"Unsupported model '{model_id}'. Available: {list(MODEL_PIPELINE_MAP)}")

    fc_file, bl_file = MODEL_PIPELINE_MAP[model_id]
    cfg = load_workspace(WORKSPACE_CONFIG)
    toolchain = Path(cfg["paths"]["toolchain3d"])

    freecad_cmd = cfg["tools"]["freecad"]["cmdExecutable"]
    blender_exe = cfg["tools"]["blender"]["executable"]
    sys_python = cfg["runtimes"]["systemPython"]

    fc_script = toolchain / "scripts" / "freecad" / fc_file
    bl_script = toolchain / "scripts" / "blender" / bl_file
    val_script = toolchain / "scripts" / "validation" / "validate_glb.py"

    env_extra = {"TOOLCHAIN_MODEL_ID": model_id}

    _run_step(
        f"1/3 FreeCAD Parametric Build & Export ({model_id})",
        [freecad_cmd, "-c", f"import runpy; runpy.run_path(r'{fc_script}', run_name='__main__')"],
        env_extra,
    )
    _run_step(
        f"2/3 Blender PBR Processing, Studio Render & GLB Export ({model_id})",
        [blender_exe, "--background", "--factory-startup", "--python", str(bl_script)],
        env_extra,
    )
    _run_step(
        f"3/3 GLB Parity & Structure Validation ({model_id})",
        [sys_python, str(val_script), model_id],
        env_extra,
    )
    print(f"\nPIPELINE_COMPLETE model={model_id}")


if __name__ == "__main__":
    main()
