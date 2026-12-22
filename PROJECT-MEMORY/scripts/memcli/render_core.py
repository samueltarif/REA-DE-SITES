"""Utilitários comuns aos geradores de documentos derivados."""
from __future__ import annotations

from pathlib import Path

from . import config, store

GENERATED_MARK = "<!-- GERADO AUTOMATICAMENTE pela CLI da memória (build). NÃO EDITE: "


def header(title: str, sources: str, ctx: dict) -> str:
    return (f"{GENERATED_MARK}fonte = {sources} -->\n"
            f"# {title}\n\n"
            f"> Documento gerado · revisão da memória {ctx['revision']} · "
            f"hash-dados: {ctx['hash']} · gerado em {ctx['now']}\n"
            f"> Para alterar, edite os registros em `data/` pela CLI e rode `build`.\n\n")


def table(headers: list[str], rows: list[list]) -> str:
    def cell(v) -> str:
        return str("—" if v in (None, "", []) else v).replace("|", "/").replace("\n", " ")
    out = ["| " + " | ".join(headers) + " |", "|" + "---|" * len(headers)]
    out += ["| " + " | ".join(cell(v) for v in row) + " |" for row in rows]
    return "\n".join(out) + "\n"


def bullets(items) -> str:
    return "".join(f"- {i}\n" for i in items or []) or "- (nenhum)\n"


def load_context(root: Path, data_hash: str) -> dict:
    data = {c: store.load_all(root, c) for c in config.COLLECTIONS}
    data["missions"].sort(key=lambda m: float(m["order"]))
    project = store.read_json(config.data_dir(root) / "project.json")
    meta = store.load_meta(root)
    return {"data": data, "project": project, "revision": meta.get("memoryRevision", 0),
            "hash": data_hash, "now": store.now_iso(), "root": root}


def write_text(path: Path, text: str) -> bool:
    """Grava somente se mudou (evita ruído). Retorna True se gravou."""
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists() and path.read_text(encoding="utf-8") == text:
        return False
    tmp = path.with_name(path.name + ".tmp")
    tmp.write_text(text, encoding="utf-8", newline="\n")
    tmp.replace(path)
    return True


def mission_label(m: dict) -> str:
    review = (m.get("humanReview") or {}).get("status", "NAO_REGISTRADA")
    tech = "sim" if (m.get("technical") or {}).get("completedAt") else "não"
    return f"{m['state']} · técnica: {tech} · revisão humana: {review}"


def open_errors(ctx: dict) -> list[dict]:
    from . import states
    return [e for e in ctx["data"]["errors"] if e["status"] in states.OPEN_ERROR_STATUS]


def by_id(ctx: dict, collection: str) -> dict[str, dict]:
    return {r["id"]: r for r in ctx["data"][collection]}
