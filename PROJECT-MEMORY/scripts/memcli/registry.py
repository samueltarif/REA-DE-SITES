"""Registro controlado de missões (inclusive executadas fora do roadmap) e de
decisões. Nunca autoriza nem aprova: estados que exigem aprovação humana são
recusados aqui e continuam dependendo de `approval record`."""
from __future__ import annotations

from pathlib import Path

from . import config, schema, states, store

FORBIDDEN_ON_REGISTER = ("AUTORIZADA", "APROVADA")


class RegistryError(Exception):
    """Registro recusado."""


def mission_register(root: Path, agent: str, mission_id: str, title: str, order: float,
                     objective: str, state: str = "PLANEJADA", source_level: str = "PLANEJAMENTO",
                     agents: list[str] | None = None, evidence: list[str] | None = None,
                     historical: bool = False, notes: str = "", conflicts: list[str] | None = None,
                     dependencies: list[str] | None = None, categories: list[str] | None = None,
                     technical_summary: str = "", completed_at: str | None = None) -> dict:
    mid = mission_id if mission_id.startswith("M-") else f"M-{mission_id}"
    if store.get(root, "missions", mid) is not None:
        raise RegistryError(f"{mid} já existe; use 'mission set-state' ou edite com validação.")
    if state in FORBIDDEN_ON_REGISTER:
        raise RegistryError(f"{state} exige aprovação humana registrada; registre como "
                            "PLANEJADA/histórica e use 'approval record'.")
    rec = {"id": mid, "title": title, "order": float(order), "state": state,
           "objective": objective, "sourceLevel": source_level, "agents": agents or [],
           "historical": historical, "dependencies": dependencies or [],
           "evidence": evidence or [], "conflicts": conflicts or [], "notes": notes,
           "preflightCategories": categories or [], "relatedErrors": [], "approvalIds": [],
           "humanReview": {"status": "PENDENTE" if state == "AGUARDANDO_REVISAO_HUMANA"
                           else "NAO_APLICAVEL"},
           "authorization": {"status": "NAO_REGISTRADA" if historical else "NAO_AUTORIZADA"},
           "technical": ({"completedAt": completed_at, "summary": technical_summary,
                          "source": "declarado em relatório técnico (não é aprovação humana)"}
                         if completed_at else {})}
    problems = schema.validate_record("missions", rec)
    if problems:
        raise RegistryError("; ".join(problems))
    if state in states.STATE_REQUIRES_EVIDENCE and not rec["evidence"]:
        raise RegistryError(f"{state} exige evidência (--evidence).")
    return store.save(root, "missions", rec, agent, action="MISSION_REGISTER",
                      summary=f"{mid} registrada ({state})")


def decision_add(root: Path, agent: str, title: str, topic: str, problem: str, decision: str,
                 evidence: str, status: str = "PROPOSTA", owner: str = "",
                 source_level: str = "PLANEJAMENTO", rationale: str = "",
                 consequences: str = "", limitations: str = "", supersedes: str | None = None,
                 tags: list[str] | None = None, date: str | None = None) -> dict:
    if status == "ACEITA" and owner != config.HUMAN_APPROVER:
        raise RegistryError("Decisão ACEITA exige Samuel Tarif como responsável e evidência da "
                            "manifestação dele; decisões de IA entram como PROPOSTA.")
    if len(evidence.strip()) < 15:
        raise RegistryError("Informe a evidência (mensagem, arquivo ou relatório de origem).")
    rec = {"id": store.next_id(root, "decisions"), "title": title, "topic": topic,
           "date": date or store.now_iso()[:10], "problem": problem, "context": None,
           "alternatives": None, "criteria": None, "decision": decision,
           "rationale": rationale or None, "consequences": consequences or None,
           "limitations": limitations or None, "owner": owner or agent, "status": status,
           "evidence": evidence, "supersedes": supersedes, "tags": tags or [],
           "sourceLevel": source_level}
    problems = schema.validate_record("decisions", rec)
    if problems:
        raise RegistryError("; ".join(problems))
    return store.save(root, "decisions", rec, agent, action="DECISION_ADD",
                      summary=f"{rec['id']} {title} [{status}]")
