"""Confere se este computador está pronto para o projeto. Uso: python ferramentas/portabilidade/verificar_ambiente.py"""
from __future__ import annotations

import importlib.util
import os
import re
import subprocess
import sys
from pathlib import Path

RAIZ = Path(os.environ.get("REA_WORKSPACE_ROOT") or Path(__file__).resolve().parents[2])
sys.path.insert(0, str(RAIZ / "3d-toolchain/scripts"))
from workspace_config import load_workspace  # noqa: E402

PRIVADOS = {
    "CAD oficial Generant": "biblioteca-3d/modelos/fabricantes/generant-4gdr-500b/4GDR-500B.step",
    "Modelo Generant refinado": "experimentos-3d/cat-09-generant-4gdr-500b-refinado/glb",
    "Referências HEROSE": "experimentos-3d/cat-02-herose-01331/referencias/vista.jpg",
    "Histórico Git anterior": "backups-codigo/git-historico/premium-react-engine.bundle",
}
falhas = 0


def linha(nivel: str, nome: str, detalhe: str = "") -> None:
    global falhas
    falhas += nivel == "FALTA"
    print(f"{nivel:9} {nome}{': ' + detalhe if detalhe else ''}")


def versao(cmd: list[str]) -> str | None:
    try:
        r = subprocess.run(cmd, capture_output=True, text=True, timeout=60, check=False)
    except (OSError, subprocess.TimeoutExpired):
        return None
    texto = (r.stdout + r.stderr).strip()
    return texto.splitlines()[0] if r.returncode == 0 and texto else None


def main() -> int:
    cfg = load_workspace(RAIZ / "workspace.config.json")
    node = versao([cfg["runtimes"]["node"], "--version"])
    maior = int(re.match(r"v(\d+)", node)[1]) if node and node.startswith("v") else 0
    linha("OK" if maior >= 22 else "FALTA", "Node.js 22 ou mais novo", node or "não encontrado")
    linha("OK" if sys.version_info >= (3, 11) else "FALTA", "Python 3.11 ou mais novo", sys.version.split()[0])
    lfs = versao(["git", "lfs", "version"])
    linha("OK" if lfs else "FALTA", "Git LFS", lfs or "instale e rode: git lfs install")
    for modulo, pacote in (("numpy", "numpy"), ("PIL", "pillow"), ("cv2", "opencv-python")):
        linha("OK" if importlib.util.find_spec(modulo) else "FALTA", f"Python: {pacote}")

    glb = RAIZ / "premium-react-engine/public/models/s-tarif-industrial/s-tarif-industrial-desktop.glb"
    cabeca = glb.read_bytes()[:4] if glb.exists() else b""
    linha("OK" if cabeca == b"glTF" else "FALTA", "Modelos 3D baixados do Git LFS", "" if cabeca == b"glTF" else "rode: git lfs pull")
    for site in ("premium-react-engine", "premium-web-lab"):
        ok = (RAIZ / site / "node_modules").is_dir()
        linha("OK" if ok else "FALTA", f"Dependências de {site}", "" if ok else f"rode: npm ci dentro de {site}")
    fonte = RAIZ / "premium-react-engine/public/fonts/Alpino-Variable.woff2"
    linha("OK" if fonte.exists() else "FALTA", "Fonte Alpino", "" if fonte.exists() else "rode: npm run fonte")

    for nome, caminho in (("Blender", cfg["tools"]["blender"]["executable"]), ("FreeCAD", cfg["tools"]["freecad"]["cmdExecutable"])):
        ok = Path(caminho).exists()
        linha("OK" if ok else "OPCIONAL", nome, caminho if ok else "só para gerar modelos; ver CONTINUAR-EM-OUTRO-PC.md")
    for nome, caminho in PRIVADOS.items():
        ok = (RAIZ / caminho).exists()
        linha("OK" if ok else "PRIVADO", nome, "" if ok else "restaure o pacote privado")
    print("\nPronto para trabalhar." if not falhas else f"\nFaltam {falhas} itens obrigatórios.")
    return 1 if falhas else 0


if __name__ == "__main__":
    sys.exit(main())
