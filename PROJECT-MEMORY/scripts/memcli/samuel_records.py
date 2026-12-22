"""Registro de decisões e referências ACEITAS por Samuel (Missão 00.1B).

Complementa `registry.decision_add` (IA só cria PROPOSTA): aqui uma decisão PROPOSTA passa
a ACEITA, ou uma referência passa a APROVADA_PELO_USUARIO, somente com o ID de uma aprovação
humana registrada (APR-xxxx de Samuel) e evidência literal. A versão anterior fica em
data/.versions (store.save) e o evento no histórico."""
from __future__ import annotations

from pathlib import Path

from . import config, store


class SamuelRecordError(Exception):
    """Aceite recusado (sem aprovação humana, sem evidência ou registro inexistente)."""


def _approval(root: Path, approval_id: str) -> dict:
    apr = store.get(root, "approvals", approval_id)
    if apr is None:
        raise SamuelRecordError(f"{approval_id} não existe; registre antes com 'approval record'.")
    if apr.get("approver") != config.HUMAN_APPROVER or apr.get("decision") == "REPROVADO":
        raise SamuelRecordError(f"{approval_id} não é aprovação de {config.HUMAN_APPROVER}.")
    return apr


def _evidence(evidence: str) -> str:
    if not evidence or len(evidence.strip()) < 15:
        raise SamuelRecordError("Informe a evidência literal da manifestação de Samuel.")
    return evidence.strip()


def decision_accept(root: Path, agent: str, decision_id: str, approval_id: str, evidence: str,
                    decision: str = "", title: str = "", limitations: str = "",
                    consequences: str = "") -> dict:
    rec = store.get(root, "decisions", decision_id)
    if rec is None:
        raise SamuelRecordError(f"Decisão inexistente: {decision_id}")
    _approval(root, approval_id)
    rec = dict(rec)
    previous = {k: rec.get(k) for k in ("status", "decision", "title", "owner")}
    rec.update({"status": "ACEITA", "owner": config.HUMAN_APPROVER, "sourceLevel": "SAMUEL",
                "evidence": _evidence(evidence), "approvalId": approval_id,
                "acceptedAt": store.now_iso(), "previous": previous})
    for key, value in (("decision", decision), ("title", title), ("limitations", limitations),
                       ("consequences", consequences)):
        if value:
            rec[key] = value
    return store.save(root, "decisions", rec, agent, expected_rev=rec.get("rev"),
                      action="DECISION_ACCEPT", summary=f"{decision_id} ACEITA por Samuel ({approval_id})")


def reference_approve(root: Path, agent: str, ref_id: str | None, approval_id: str,
                      evidence: str, name: str = "", url: str = "", focus: str = "") -> dict:
    _approval(root, approval_id)
    rec = store.get(root, "references", ref_id) if ref_id else None
    if ref_id and rec is None:
        raise SamuelRecordError(f"Referência inexistente: {ref_id}")
    if rec is None:
        if not (name and url):
            raise SamuelRecordError("Referência nova exige --name e --url.")
        rec = {"id": store.next_id(root, "references"), "name": name, "url": url}
    rec = dict(rec)
    rec.update({"status": "APROVADA_PELO_USUARIO", "evidence": f"{approval_id}: {_evidence(evidence)}"})
    for key, value in (("name", name), ("url", url), ("focus", focus)):
        if value:
            rec[key] = value
    return store.save(root, "references", rec, agent, expected_rev=rec.get("rev"),
                      action="REFERENCE_APPROVE", summary=f"{rec['id']} aprovada por Samuel ({approval_id})")
