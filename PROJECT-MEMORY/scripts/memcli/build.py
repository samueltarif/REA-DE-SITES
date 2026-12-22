"""Consolidação: regenera documentos derivados, contextos, histórico e dashboard."""
from __future__ import annotations

import json
from pathlib import Path

from . import config, consumption, states, store
from .context import generate as generate_contexts
from .render_core import header, load_context, write_text
from .render_docs import DOCS
from .render_index import indices
from .render_plan import doc16
from .universal import generate as generate_universal
from .schema import normalize_error
from .validate import data_hash


def history_doc(root: Path, ctx: dict, limit: int = 300) -> str:
    path = config.data_dir(root) / "history.jsonl"
    lines = path.read_text(encoding="utf-8").splitlines() if path.exists() else []
    events = [json.loads(x) for x in lines[-limit:] if x.strip()]
    out = header("Histórico de alterações da memória", "data/history.jsonl", ctx)
    out += f"Últimos {len(events)} eventos (o arquivo completo é append-only).\n\n"
    return out + "".join(f"- {e['at']} · {e['agent']} · {e['action']} · {e.get('id') or ''} "
                         f"· {e['summary']}\n" for e in reversed(events))


def dashboard_payload(root: Path, ctx: dict) -> dict:
    d = ctx["data"]
    errors = [normalize_error(e) for e in d["errors"]]
    ms = d["missions"]
    tech = [m for m in ms if (m.get("technical") or {}).get("completedAt")]
    approved = [m for m in ms if (m.get("humanReview") or {}).get("status") == "REGISTRADA"]
    series = {k: consumption.deltas(v) for k, v in consumption.series(root).items()}
    return {
        "project": {"name": ctx["project"]["name"], "owner": ctx["project"]["owner"],
                    "nextAction": ctx["project"].get("nextAction")},
        "meta": {"revision": ctx["revision"], "hash": ctx["hash"], "generatedAt": ctx["now"]},
        "counts": {"missions": len(ms), "technical": len(tech), "humanApproved": len(approved),
                   "awaitingReview": sum(m["state"] == "AGUARDANDO_REVISAO_HUMANA" for m in ms),
                   "errors": len(errors),
                   "open": sum(e["status"] in states.OPEN_ERROR_STATUS for e in errors),
                   "fixed": sum(e["status"] == "CORRIGIDO" for e in errors),
                   "recurrent": sum(e["recurrenceCount"] > 0 for e in errors),
                   "requirements": sum(len(g["items"]) for g in d["requirements"])},
        "missions": [{k: m.get(k) for k in ("id", "title", "state", "agents", "sourceLevel",
                                            "objective", "evidence", "conflicts", "humanReview",
                                            "technical", "authorization", "order")} for m in ms],
        "errors": [{k: e.get(k) for k in ("id", "title", "severity", "status", "classification",
                                          "category", "tags", "originMission", "identifiedInMission",
                                          "discoveredBy", "recurrenceCount", "prevention",
                                          "evidence")} for e in errors],
        "decisions": d["decisions"], "approvals": d["approvals"], "agents": d["agents"],
        "work": d["work"], "references": d["references"], "rules": d["rules"],
        "tests": d["tests"], "consumption": series,
        "tools": ctx["project"].get("tools", []), "reports": ctx["project"].get("audits", []),
        "checkpoints": sorted(d["checkpoints"], key=lambda c: (c["at"], c["id"]))[-15:],
        "proposals": {k: ctx["project"].get(k) for k in (
            "portfolioProposal", "roadmapProposal", "pendingSamuelDecisions", "priorities",
            "nextAuthorizedStep", "techDirection", "nextPhase")},
    }


def run(root: Path) -> dict:
    h = data_hash(root)
    ctx = load_context(root, h)
    written = 0
    for name, fn in DOCS.items():
        written += write_text(root / name, fn(ctx))
    for rel, text in indices(ctx).items():
        written += write_text(root / rel, text)
    for rel, text in generate_contexts(ctx).items():
        written += write_text(root / rel, text)
    for rel, text in generate_universal(ctx).items():
        written += write_text(root / rel, text)
    written += write_text(root / "16-DIRECAO-ESTRATEGICA-E-ROADMAP-PROPOSTO.md", doc16(ctx))
    written += write_text(root / "historico" / "HISTORICO.md", history_doc(root, ctx))
    payload = json.dumps(dashboard_payload(root, ctx), ensure_ascii=False)
    written += write_text(root / "dashboard" / "dados.js",
                          "// GERADO pela CLI (build). NÃO EDITE.\nwindow.MEMORIA = " + payload + ";\n")
    meta = store.load_meta(root)
    meta["lastBuild"] = {"dataHash": h, "revision": ctx["revision"], "at": ctx["now"]}
    store.atomic_write_json(store.meta_path(root), meta)
    store.append_history(root, "BUILD", "cli", f"{written} arquivos gerados", None)
    return {"written": written, "hash": h, "revision": ctx["revision"]}
