"""Catalog schema, SHA-256 deduplication, 5 GB disk guard and JSON/CSV export."""

from __future__ import annotations
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))

import csv
import hashlib
import json
from dataclasses import asdict, dataclass, field
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import sys as _sys; _sys.path.insert(0, RAIZ + "/3d-toolchain/scripts"); from workspace_config import load_workspace  # noqa: E402
WORKSPACE_CONFIG = Path(RAIZ + "/workspace.config.json")
MAX_BUDGET_BYTES = 5 * 1024 * 1024 * 1024  # 5 GB

LICENSE_CLASSES = {
    "COMERCIAL_WEB_APROVADO",
    "ATRIBUICAO_NECESSARIA",
    "SOMENTE_ESTUDO",
    "LICENCA_PENDENTE",
    "UTILIZACAO_RESTRITA",
}

FORBIDDEN_EXECUTABLE_EXTS = {
    ".exe", ".msi", ".bat", ".cmd", ".ps1", ".vbs", ".js", ".dll", ".scr", ".com", ".pif", ".py",
}


@dataclass
class AssetRecord:
    id: str
    nome: str
    categoria: str
    fabricante: str
    autor: str
    plataforma: str
    url_pagina: str
    licenca: str
    url_licenca: str
    classificacao_licenca: str
    atribuicao_necessaria: bool
    permissao_comercial: str
    permissao_webgl_interativo: str
    data_aquisicao: str
    formato: str
    tamanho_bytes: int
    sha256: str
    resolucao: str = ""
    componentes: int = 0
    poligonos: int = 0
    estado_validacao: str = "BAIXADO"
    caminho_local: str = ""
    observacoes: str = ""
    tags: list[str] = field(default_factory=list)


def load_workspace_paths() -> dict[str, Any]:
    return load_workspace(WORKSPACE_CONFIG)


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def is_safe_asset_member(member_name: str) -> bool:
    clean = Path(member_name.replace("\\", "/"))
    if clean.is_absolute() or ".." in clean.parts:
        return False
    return clean.suffix.lower() not in FORBIDDEN_EXECUTABLE_EXTS


def catalog_total_bytes(records: list[AssetRecord]) -> int:
    seen: set[str] = set()
    total = 0
    for rec in records:
        if rec.sha256 and rec.sha256 not in seen:
            seen.add(rec.sha256)
            total += max(0, int(rec.tamanho_bytes))
    return total


def can_allocate_bytes(records: list[AssetRecord], incoming_bytes: int, limit_bytes: int = MAX_BUDGET_BYTES) -> bool:
    return catalog_total_bytes(records) + max(0, int(incoming_bytes)) <= limit_bytes


def find_duplicate_by_hash(records: list[AssetRecord], file_hash: str) -> AssetRecord | None:
    if not file_hash:
        return None
    for rec in records:
        if rec.sha256 == file_hash:
            return rec
    return None


def export_catalog(records: list[AssetRecord], out_dir: Path, mirror_dir: Path | None = None) -> tuple[Path, Path]:
    out_dir.mkdir(parents=True, exist_ok=True)
    for rec in records:
        if rec.classificacao_licenca not in LICENSE_CLASSES:
            raise ValueError(f"Invalid license class for {rec.id}: {rec.classificacao_licenca}")

    payload = {
        "schemaVersion": 1,
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "totalAssets": len(records),
        "totalBytes": catalog_total_bytes(records),
        "budgetLimitBytes": MAX_BUDGET_BYTES,
        "assets": [asdict(r) for r in records],
    }
    json_path = out_dir / "catalogo-consolidado.json"
    csv_path = out_dir / "catalogo-consolidado.csv"
    json_text = json.dumps(payload, indent=2, ensure_ascii=False)
    json_path.write_text(json_text, encoding="utf-8")

    fieldnames = list(AssetRecord.__dataclass_fields__.keys())
    with csv_path.open("w", newline="", encoding="utf-8") as fh:
        writer = csv.DictWriter(fh, fieldnames=fieldnames)
        writer.writeheader()
        for rec in records:
            row = asdict(rec)
            row["tags"] = "|".join(rec.tags)
            writer.writerow(row)

    if mirror_dir:
        mirror_dir.mkdir(parents=True, exist_ok=True)
        (mirror_dir / "catalogo-consolidado.json").write_text(json_text, encoding="utf-8")
        (mirror_dir / "catalogo-consolidado.csv").write_bytes(csv_path.read_bytes())

    return json_path, csv_path
