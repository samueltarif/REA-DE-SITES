"""Pesquisa textual simples em registros estruturados e documentos da memória."""
from __future__ import annotations

import json
import unicodedata
from pathlib import Path

from . import config, store

SKIP_DIRS = {"exports", "__pycache__", ".versions", "dashboard", "tests"}


def fold(text: str) -> str:
    """Minúsculas sem acentos, para 'acai' encontrar 'açaí'."""
    nfkd = unicodedata.normalize("NFKD", text.lower())
    return "".join(ch for ch in nfkd if not unicodedata.combining(ch))


def search(root: Path, query: str, limit: int = 40) -> list[dict]:
    needle = fold(query)
    hits: list[dict] = []
    for collection in config.COLLECTIONS:
        for rec in store.load_all_tolerant(root, collection)[0]:
            blob = fold(json.dumps(rec, ensure_ascii=False))
            if needle in blob:
                title = rec.get("title") or rec.get("name") or rec.get("objective") or ""
                hits.append({"kind": collection, "id": rec.get("id"), "title": title,
                             "snippet": _snippet(blob, needle)})
    for path in sorted(root.rglob("*.md")):
        rel = path.relative_to(root)
        if set(rel.parts) & SKIP_DIRS:
            continue
        text = fold(path.read_text(encoding="utf-8", errors="replace"))
        if needle in text:
            hits.append({"kind": "documento", "id": str(rel), "title": path.stem,
                         "snippet": _snippet(text, needle)})
    return hits[:limit]


def _snippet(blob: str, needle: str, width: int = 70) -> str:
    pos = blob.find(needle)
    start = max(pos - width, 0)
    return blob[start:pos + len(needle) + width].replace("\n", " ")
