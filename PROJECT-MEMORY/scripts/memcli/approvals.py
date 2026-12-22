"""Registro de aprovações HUMANAS (separadas das validações automáticas das IAs).

Limite de confiança: este mecanismo é local e não autentica pessoas. Um registro
prova apenas que um agente afirmou ter recebido a autorização citada na evidência;
a evidência (texto literal + origem) é obrigatória para permitir auditoria.
"""
from __future__ import annotations

from pathlib import Path

from . import config, states, store
from .missions import get_mission

TRUST_NOTE = ("Registro local sem autenticação: válido somente com evidência rastreável "
              "da manifestação explícita de Samuel Tarif. Silêncio não é aprovação.")


class ApprovalError(Exception):
    """Aprovação inválida (sem evidência, aprovador não humano ou escopo inválido)."""


def record(root: Path, mission_id: str, scope: str, decision: str, evidence: str,
           recorded_by: str, approver: str = config.HUMAN_APPROVER,
           plan_version: str | None = None, approved_scope: str = "",
           caveats: str = "", pending: str = "", date: str | None = None) -> dict:
    if scope not in states.APPROVAL_SCOPES:
        raise ApprovalError(f"Escopo inválido: {scope}. Use: {', '.join(states.APPROVAL_SCOPES)}")
    if decision not in states.DECISIONS:
        raise ApprovalError(f"Decisão inválida: {decision}")
    if not evidence or len(evidence.strip()) < 15:
        raise ApprovalError("Aprovação sem evidência explícita (cite a mensagem/arquivo de origem).")
    if approver != config.HUMAN_APPROVER:
        raise ApprovalError("Somente Samuel Tarif pode aprovar; IAs registram validações (VAL-).")
    if not recorded_by.strip():
        raise ApprovalError("Informe qual agente está registrando (--agent).")
    mission = get_mission(root, mission_id)
    rec = {
        "id": store.next_id(root, "approvals"), "mission": mission["id"], "scope": scope,
        "decision": decision, "planVersion": plan_version or (mission.get("plan") or {}).get("version"),
        "date": date or store.now_iso(), "approver": approver, "approvedScope": approved_scope,
        "evidence": evidence.strip(), "caveats": caveats, "pendingRequirements": pending,
        "recordedBy": recorded_by, "trustNote": TRUST_NOTE,
    }
    saved = store.save(root, "approvals", rec, recorded_by, action="HUMAN_APPROVAL",
                       summary=f"{rec['id']} {scope} {decision} {mission['id']}")
    _link_to_mission(root, mission["id"], saved, recorded_by)
    return saved


def _link_to_mission(root: Path, mission_id: str, apr: dict, agent: str) -> None:
    mission = get_mission(root, mission_id)
    mission.setdefault("approvalIds", [])
    if apr["id"] not in mission["approvalIds"]:
        mission["approvalIds"].append(apr["id"])
    if apr["scope"] == "INICIO":
        mission["authorization"] = {"status": apr["decision"], "approvalId": apr["id"]}
    if apr["scope"] in ("VISUAL", "COMERCIAL", "PLANEJAMENTO"):
        review = mission.setdefault("humanReview", {})
        review.setdefault("byScope", {})[apr["scope"]] = apr["decision"]
        review["status"] = "REPROVADA" if apr["decision"] == "REPROVADO" else "REGISTRADA"
    store.save(root, "missions", mission, agent, expected_rev=mission["rev"],
               action="MISSION_LINK_APPROVAL", summary=f"{mission_id} <- {apr['id']}")


def record_validation(root: Path, mission_id: str, agent: str, result: str,
                      evidence: list[str], summary: str) -> dict:
    """Validação técnica feita por IA. Nunca conta como aprovação humana."""
    mission = get_mission(root, mission_id)
    rec = {"id": store.next_id(root, "validations"), "mission": mission["id"], "agent": agent,
           "date": store.now_iso(), "result": result, "evidence": evidence,
           "summary": summary, "isHumanApproval": False}
    return store.save(root, "validations", rec, agent, action="AI_VALIDATION",
                      summary=f"{rec['id']} {result} {mission['id']}")


def scopes_status(root: Path, mission_id: str) -> dict[str, str]:
    mission = get_mission(root, mission_id)
    status = {scope: "NAO_REGISTRADA" for scope in states.APPROVAL_SCOPES}
    for apr in store.load_all(root, "approvals"):
        if apr.get("mission") == mission["id"]:
            status[apr["scope"]] = apr["decision"]
    return status
