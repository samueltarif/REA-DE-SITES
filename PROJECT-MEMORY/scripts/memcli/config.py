"""Configuração central da memória permanente (caminhos, coleções e constantes).

Todos os caminhos são resolvidos a partir de variáveis de ambiente ou da posição
deste arquivo, para funcionar em qualquer pasta (inclusive com espaços).
"""
from __future__ import annotations

import os
from pathlib import Path

ENV_ROOT = "REA_MEMORY_ROOT"
ENV_WORKSPACE = "REA_WORKSPACE_ROOT"

# coleção -> (subpasta em data/, prefixo de ID)
COLLECTIONS: dict[str, tuple[str, str]] = {
    "missions": ("missoes", "M-"),
    "requirements": ("requisitos", "REQ-"),
    "errors": ("erros", "ERR-"),
    "decisions": ("decisoes", "ADR-"),
    "approvals": ("aprovacoes", "APR-"),
    "validations": ("validacoes-ia", "VAL-"),
    "rules": ("prevencao", "REG-"),
    "tests": ("testes", "TST-"),
    "prompts": ("prompts", "PRM-"),
    "consumption": ("consumo", "CON-"),
    "agents": ("agentes", "AG-"),
    "work": ("trabalho-ativo", "WRK-"),
    "references": ("referencias", "REF-"),
    "checkpoints": ("checkpoints", "CKP-"),
}

HUMAN_APPROVER = "Samuel Tarif"
LOCK_STALE_SECONDS = 600
LOCK_WAIT_SECONDS = 10.0
STALE_REVIEW_DAYS = 30


def memory_root() -> Path:
    env = os.environ.get(ENV_ROOT)
    if env:
        return Path(env).resolve()
    return Path(__file__).resolve().parents[2]


def workspace_root(root: Path | None = None) -> Path:
    env = os.environ.get(ENV_WORKSPACE)
    if env:
        return Path(env).resolve()
    return (root or memory_root()).parent


def data_dir(root: Path) -> Path:
    return root / "data"


def collection_dir(root: Path, collection: str) -> Path:
    if collection not in COLLECTIONS:
        raise KeyError(f"Coleção desconhecida: {collection}")
    return data_dir(root) / COLLECTIONS[collection][0]


def prefix_of(collection: str) -> str:
    return COLLECTIONS[collection][1]


def collection_for_id(record_id: str) -> str:
    for name, (_, prefix) in COLLECTIONS.items():
        if record_id.startswith(prefix):
            return name
    raise KeyError(f"ID sem coleção conhecida: {record_id}")


def safe_filename(record_id: str) -> str:
    """IDs podem conter pontos (M-03.1B.2); mantêm-se legíveis no Windows."""
    bad = '<>:"/\\|?*'
    return "".join("_" if ch in bad else ch for ch in record_id) + ".json"
