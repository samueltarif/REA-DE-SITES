"""Banco permanente de erros e soluções (nunca apaga registros)."""
from __future__ import annotations

from pathlib import Path

from . import schema, states, store


class ErrorDbError(Exception):
    """Operação inválida no banco de erros."""


def load(root: Path) -> list[dict]:
    return [schema.normalize_error(e) for e in store.load_all(root, "errors")]


def get_error(root: Path, error_id: str) -> dict:
    rec = store.get(root, "errors", error_id)
    if rec is None:
        raise ErrorDbError(f"Erro não encontrado: {error_id}")
    return schema.normalize_error(rec)


def filter_errors(root: Path, open_only: bool = False, tag: str | None = None,
                  category: str | None = None, severity: str | None = None,
                  mission: str | None = None) -> list[dict]:
    out = []
    for err in load(root):
        if open_only and err["status"] not in states.OPEN_ERROR_STATUS:
            continue
        tags = [t.lower() for t in err.get("tags", [])]
        if tag and tag.lower() not in tags and tag.lower() != str(err["category"]).lower():
            continue
        if category and category.lower() != str(err["category"]).lower():
            continue
        if severity and severity.upper() != err["severity"]:
            continue
        if mission and mission not in (err.get("originMission"), err.get("identifiedInMission")):
            continue
        out.append(err)
    return out


def add(root: Path, agent: str, title: str, category: str, severity: str,
        symptoms: str, evidence: list[str], classification: str = "DEFEITO",
        tags: list[str] | None = None, related: list[str] | None = None,
        **extra) -> dict:
    rec = schema.normalize_error({
        "id": store.next_id(root, "errors"), "title": title, "category": category,
        "classification": classification, "status": "ABERTO", "severity": severity,
        "symptoms": symptoms, "evidence": evidence, "tags": tags or [],
        "relatedErrors": related or [], "discoveredBy": agent,
        "discoveredAt": store.now_iso()[:10],
        "occurrences": [{"at": store.now_iso(), "by": agent, "note": "registro inicial"}],
    })
    rec.update(extra)
    problems = schema.validate_record("errors", rec)
    if problems:
        raise ErrorDbError("; ".join(problems))
    return store.save(root, "errors", rec, agent, action="ERROR_ADD", summary=rec["title"])


def new_occurrence(root: Path, error_id: str, agent: str, note: str,
                   same_cause: bool = True, evidence: list[str] | None = None) -> dict:
    """Registra reincidência. Se a causa for diferente, cria registro vinculado."""
    err = get_error(root, error_id)
    if not same_cause:
        return add(root, agent, f"[sintoma semelhante a {error_id}] {err['title']}",
                   err["category"], err["severity"], note, evidence or [],
                   tags=err.get("tags"), related=[error_id])
    err["occurrences"].append({"at": store.now_iso(), "by": agent, "note": note,
                               "evidence": evidence or []})
    err["recurrenceCount"] = len(err["occurrences"]) - 1
    if err["status"] in ("CORRIGIDO", "MONITORADO", "PARCIALMENTE_CORRIGIDO"):
        err["reopenHistory"].append({"at": store.now_iso(), "by": agent, "from": err["status"],
                                     "reason": note, "previousFix": err.get("appliedFix")})
        err["status"] = "REABERTO"
    return store.save(root, "errors", err, agent, expected_rev=err.get("rev"),
                      action="ERROR_OCCURRENCE", summary=f"{error_id} reincidência")


def reopen(root: Path, error_id: str, agent: str, reason: str) -> dict:
    return new_occurrence(root, error_id, agent, f"reabertura: {reason}")


def solve(root: Path, error_id: str, agent: str, applied_fix: str,
          fix_evidence: list[str], tests: list[str] | None = None,
          partial: bool = False, result_after: str | None = None) -> dict:
    if not fix_evidence:
        raise ErrorDbError("Correção sem evidência não pode ser registrada como corrigida.")
    err = get_error(root, error_id)
    err["appliedFix"] = applied_fix
    err["fixEvidence"] = list(dict.fromkeys(err["fixEvidence"] + fix_evidence))
    err["fixedAt"] = store.now_iso()
    err["fixedBy"] = agent
    err["testsRun"] = list(dict.fromkeys(err["testsRun"] + (tests or [])))
    if result_after:
        err["resultAfter"] = result_after
    err["status"] = "PARCIALMENTE_CORRIGIDO" if partial else "CORRIGIDO"
    return store.save(root, "errors", err, agent, expected_rev=err.get("rev"),
                      action="ERROR_SOLVE", summary=f"{error_id} -> {err['status']}")


def propose(root: Path, error_id: str, agent: str, proposed_fix: str) -> dict:
    """Solução apenas proposta: o estado NÃO muda para corrigido."""
    err = get_error(root, error_id)
    err["proposedFix"] = proposed_fix
    return store.save(root, "errors", err, agent, expected_rev=err.get("rev"),
                      action="ERROR_PROPOSE", summary=f"{error_id} solução proposta")


def link_test(root: Path, error_id: str, test_id: str, agent: str) -> dict:
    if store.get(root, "tests", test_id) is None:
        raise ErrorDbError(f"Teste inexistente: {test_id}")
    err = get_error(root, error_id)
    if test_id not in err["regressionTests"]:
        err["regressionTests"].append(test_id)
    return store.save(root, "errors", err, agent, expected_rev=err.get("rev"),
                      action="ERROR_LINK_TEST", summary=f"{error_id} <- {test_id}")


def one_line(err: dict) -> str:
    rec = f" (reincidências: {err['recurrenceCount']})" if err.get("recurrenceCount") else ""
    return (f"{err['id']} [{err['severity']}] [{err['status']}] [{err['classification']}] "
            f"{err['title']}{rec}")
