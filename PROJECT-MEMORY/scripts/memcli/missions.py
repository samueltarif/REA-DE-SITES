"""Ciclo de vida das missões: consulta, início, conclusão técnica e transições."""
from __future__ import annotations

from pathlib import Path

from . import states, store


def ordered(root: Path) -> list[dict]:
    return sorted(store.load_all(root, "missions"), key=lambda m: float(m["order"]))


def get_mission(root: Path, mission_id: str) -> dict:
    mid = mission_id if mission_id.startswith("M-") else f"M-{mission_id}"
    rec = store.get(root, "missions", mid)
    if rec is None:
        raise KeyError(f"Missão não encontrada: {mid}")
    return rec


def human_approvals(root: Path, mission_id: str, scope: str | None = None) -> list[dict]:
    out = []
    for apr in store.load_all(root, "approvals"):
        if apr.get("mission") != mission_id:
            continue
        if scope and apr.get("scope") != scope:
            continue
        out.append(apr)
    return out


def has_approved(root: Path, mission_id: str, scopes: tuple[str, ...]) -> bool:
    return any(a.get("decision") in ("APROVADO", "APROVADO_COM_RESSALVAS")
               and a.get("scope") in scopes for a in human_approvals(root, mission_id))


def transition(root: Path, mission_id: str, target: str, agent: str,
               note: str = "", evidence: list[str] | None = None) -> dict:
    rec = get_mission(root, mission_id)
    states.check_transition(rec["state"], target)
    needed = states.STATE_REQUIRES_SCOPE.get(target)
    if needed and not has_approved(root, rec["id"], needed):
        raise states.TransitionError(
            f"{rec['id']} -> {target} exige aprovação humana registrada "
            f"({' ou '.join(needed)}). Use 'approval record' com evidência.")
    if evidence:
        rec.setdefault("evidence", [])
        rec["evidence"] = list(dict.fromkeys(rec["evidence"] + evidence))
    if target in states.STATE_REQUIRES_EVIDENCE and not rec.get("evidence"):
        raise states.TransitionError(f"{rec['id']} -> {target} exige evidência (--evidence).")
    previous = rec["state"]
    rec["state"] = target
    rec.setdefault("stateHistory", []).append(
        {"from": previous, "to": target, "at": store.now_iso(), "by": agent, "note": note})
    return store.save(root, "missions", rec, agent, expected_rev=rec.get("rev"),
                      action="MISSION_STATE", summary=f"{rec['id']}: {previous} -> {target}")


def start(root: Path, mission_id: str, agent: str) -> dict:
    rec = get_mission(root, mission_id)
    if rec["state"] in ("PLANEJADA", "AGUARDANDO_REVISAO_DO_PLANO", "EM_REVISAO"):
        transition(root, rec["id"], "AUTORIZADA", agent, "autorização registrada")
    return transition(root, rec["id"], "EM_EXECUCAO", agent, "início da execução")


def finish(root: Path, mission_id: str, agent: str, evidence: list[str],
           summary: str = "") -> dict:
    rec = get_mission(root, mission_id)
    if rec["state"] == "EM_EXECUCAO" or rec["state"] == "AGUARDANDO_VALIDACAO":
        rec = transition(root, rec["id"], "CONCLUIDA_TECNICAMENTE", agent, summary, evidence)
    rec = get_mission(root, rec["id"])
    rec.setdefault("technical", {})
    rec["technical"].update({"completedAt": store.now_iso(), "summary": summary})
    rec.setdefault("humanReview", {})["status"] = "PENDENTE"
    store.save(root, "missions", rec, agent, expected_rev=rec["rev"],
               action="MISSION_FINISH", summary=f"{rec['id']} concluída tecnicamente")
    return transition(root, rec["id"], "AGUARDANDO_REVISAO_HUMANA", agent,
                      "aguardando revisão humana obrigatória")


def computed_next(root: Path) -> dict | None:
    """Primeira missão PLANEJADA na ordem do roadmap (nunca autoriza nada)."""
    for rec in ordered(root):
        if rec["state"] in ("PLANEJADA", "AGUARDANDO_REVISAO_DO_PLANO"):
            return rec
    return None


def active(root: Path) -> list[dict]:
    return [m for m in ordered(root)
            if m["state"] in ("AUTORIZADA", "EM_EXECUCAO", "AGUARDANDO_VALIDACAO", "EM_REVISAO")]


def describe(rec: dict) -> str:
    lines = [f"{rec['id']} — {rec['title']}", f"Estado: {rec['state']}",
             f"Objetivo: {rec.get('objective')}",
             f"Responsável: {', '.join(rec.get('agents', [])) or 'não definido'}",
             f"Nível de evidência: {rec.get('sourceLevel')}"]
    tech = rec.get("technical") or {}
    if tech.get("completedAt"):
        lines.append(f"Conclusão técnica: {tech['completedAt']} — {tech.get('summary', '')}")
    review = (rec.get("humanReview") or {}).get("status", "NAO_REGISTRADA")
    lines.append(f"Revisão humana: {review}")
    auth = (rec.get("authorization") or {}).get("status", "NAO_REGISTRADA")
    lines.append(f"Autorização para iniciar: {auth}")
    if rec.get("plan"):
        lines.append(f"Plano: {rec['plan'].get('doc')} (versão {rec['plan'].get('version')})")
    for label, key in (("Dependências", "dependencies"), ("Evidências", "evidence"),
                       ("Conflitos", "conflicts"), ("Erros relacionados", "relatedErrors")):
        if rec.get(key):
            lines.append(f"{label}:")
            lines.extend(f"  - {item}" for item in rec[key])
    if rec.get("notes"):
        lines.append(f"Observações: {rec['notes']}")
    return "\n".join(lines)


def phase_of(project: dict, mission_id: str) -> str:
    """Fase do roadmap oficial à qual a missão está vinculada (matriz de data/project.json)."""
    for row in (project.get("roadmapProposal") or {}).get("matrix", []):
        if row.get("mission") == mission_id:
            return row.get("phase") or "—"
    return "—"


def phase_line(project: dict) -> str:
    """Ordem oficial, fases autorizadas e próxima fase (somente leitura; nunca autoriza nada)."""
    rp = project.get("roadmapProposal") or {}
    order = rp.get("executionOrder") or []
    if not order:
        return ""
    txt = f"Ordem oficial de fases aprovada por Samuel (ADR-0024, ADR-0028): {' → '.join(order)}."
    auth = [ph for ph in rp.get("phases", [])
            if (ph.get("authorization") or {}).get("status") == "APROVADO"]
    for ph in auth:
        a = ph["authorization"]
        txt += (f" Fase AUTORIZADA: {ph['id']} — {ph['title']} (missão {a.get('mission')}, "
                f"{a.get('approvalId')}, executor {a.get('executor')}).")
    return txt + f" Próxima fase depois dela: {project.get('nextPhase', '—')} (NÃO autorizada).\n"

