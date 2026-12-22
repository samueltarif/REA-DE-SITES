"""Lê workspace.config.json e resolve os caminhos para a máquina atual.

O arquivo guarda caminhos relativos à raiz do projeto. Programas podem ser trocados por variável de
ambiente: REA_BLENDER, REA_BLENDER_PYTHON, REA_FREECADCMD, REA_FREECAD, REA_PYTHON, REA_NODE, REA_NPM.
"""
from __future__ import annotations

import json
import os
import shutil
from pathlib import Path
from typing import Any

TROCAS = {
    ("tools", "blender", "executable"): "REA_BLENDER",
    ("tools", "blender", "internalPython"): "REA_BLENDER_PYTHON",
    ("tools", "freecad", "cmdExecutable"): "REA_FREECADCMD",
    ("tools", "freecad", "guiExecutable"): "REA_FREECAD",
    ("runtimes", "systemPython"): "REA_PYTHON",
    ("runtimes", "node"): "REA_NODE",
    ("runtimes", "npm"): "REA_NPM",
}
# Textos que não são caminhos.
LIVRES = {"version", "installType", "url", "name", "focus", "schemaVersion"}


def _comando(nome: str) -> str:
    return shutil.which(nome) or nome


def _resolver(valor: Any, raiz: Path, trilha: tuple[str, ...]) -> Any:
    if isinstance(valor, dict):
        return {k: v if k in LIVRES else _resolver(v, raiz, (*trilha, k)) for k, v in valor.items()}
    if isinstance(valor, list):
        return [_resolver(v, raiz, trilha) for v in valor]
    if not isinstance(valor, str):
        return valor
    troca = os.environ.get(TROCAS.get(trilha, ""), "")
    if troca:
        return troca
    if trilha[:1] == ("runtimes",):
        return _comando(valor)
    return os.path.normpath(valor if os.path.isabs(valor) else raiz / valor)


def load_workspace(config_path: Path) -> dict[str, Any]:
    """Configuração com todos os caminhos absolutos na máquina atual."""
    config_path = Path(config_path)
    raiz = Path(os.environ.get("REA_WORKSPACE_ROOT") or config_path.resolve().parent)
    dados = json.loads(config_path.read_text(encoding="utf-8"))
    return {k: v if k in LIVRES else _resolver(v, raiz, (k,)) for k, v in dados.items()}
