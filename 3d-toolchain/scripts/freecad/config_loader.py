"""Loads workspace paths and model parameter manifests without relying on PATH."""

from __future__ import annotations
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))

import json
from pathlib import Path
from typing import Any

import sys as _sys; _sys.path.insert(0, RAIZ + "/3d-toolchain/scripts"); from workspace_config import load_workspace  # noqa: E402
DEFAULT_WORKSPACE_CONFIG = Path(RAIZ + "/workspace.config.json")


def load_json_file(path: Path) -> dict[str, Any]:
    return json.loads(path.read_text(encoding="utf-8"))


def load_workspace_config(config_path: Path | None = None) -> dict[str, Any]:
    target = config_path or DEFAULT_WORKSPACE_CONFIG
    if not target.exists():
        raise FileNotFoundError(f"Workspace config not found: {target}")
    return load_workspace(target)


def load_model_config(model_name: str, workspace_cfg: dict[str, Any] | None = None) -> dict[str, Any]:
    cfg = workspace_cfg or load_workspace_config()
    toolchain_root = Path(cfg["paths"]["toolchain3d"])
    model_file = toolchain_root / "configs" / f"{model_name}.json"
    if not model_file.exists():
        raise FileNotFoundError(f"Model config not found: {model_file}")
    return load_json_file(model_file)
