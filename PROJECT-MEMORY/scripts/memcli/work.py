"""Registro de trabalho ativo por agente (coordenação multiagente)."""
from __future__ import annotations

from pathlib import Path

from . import store


class WorkConflict(Exception):
    """Outro agente já declarou trabalho ativo sobre os mesmos arquivos."""


def overlaps(root: Path, agent: str, paths: list[str]) -> list[dict]:
    found = []
    for w in store.load_all(root, "work"):
        if w["status"] != "ATIVO" or w["agent"] == agent:
            continue
        for mine in paths:
            for theirs in w["authorizedPaths"]:
                a, b = mine.lower().rstrip("/\\"), theirs.lower().rstrip("/\\")
                if a == b or a.startswith(b + "/") or b.startswith(a + "/") or \
                        a.startswith(b + "\\") or b.startswith(a + "\\"):
                    found.append(w)
    return found


def start(root: Path, agent: str, mission: str, paths: list[str], responsibilities: str = "",
          dependencies: list[str] | None = None, force: bool = False) -> dict:
    clash = overlaps(root, agent, paths)
    if clash and not force:
        ids = ", ".join(sorted({w["id"] for w in clash}))
        raise WorkConflict(f"Escopo sobreposto ao trabalho ativo {ids}. Coordene antes "
                           "(ou use --force e registre a justificativa).")
    rec = {"id": store.next_id(root, "work"), "agent": agent, "mission": mission,
           "startedAt": store.now_iso(), "authorizedPaths": paths,
           "responsibilities": responsibilities, "dependencies": dependencies or [],
           "status": "ATIVO", "source": "registrado pela CLI"}
    return store.save(root, "work", rec, agent, action="WORK_START",
                      summary=f"{agent} iniciou {mission}")


def finish(root: Path, work_id: str, agent: str, status: str = "CONCLUIDO") -> dict:
    rec = store.get(root, "work", work_id)
    if rec is None:
        raise KeyError(work_id)
    rec["status"] = status
    rec["finishedAt"] = store.now_iso()
    return store.save(root, "work", rec, agent, expected_rev=rec.get("rev"),
                      action="WORK_FINISH", summary=f"{work_id} {status}")
