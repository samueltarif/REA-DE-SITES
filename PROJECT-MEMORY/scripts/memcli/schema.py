"""Esquema mínimo por coleção: campos obrigatórios, enums e normalização."""
from __future__ import annotations

from . import states

REQUIRED: dict[str, tuple[str, ...]] = {
    "missions": ("id", "title", "order", "state", "objective", "sourceLevel"),
    "requirements": ("id", "title", "category", "items"),
    "errors": ("id", "title", "category", "classification", "status", "severity",
               "symptoms", "evidence"),
    "decisions": ("id", "date", "problem", "decision", "status", "evidence"),
    "approvals": ("id", "mission", "scope", "decision", "date", "approver",
                  "evidence", "recordedBy"),
    "validations": ("id", "mission", "agent", "date", "result", "evidence"),
    "rules": ("id", "title", "categories", "cares"),
    "tests": ("id", "title", "status"),
    "prompts": ("id", "mission", "version", "agent", "objective", "textStatus"),
    "consumption": ("id", "platform", "observedAt", "metrics", "source"),
    "agents": ("id", "name", "kind", "responsibilities"),
    "work": ("id", "agent", "mission", "status", "authorizedPaths"),
    "references": ("id", "name", "url", "status"),
    "checkpoints": ("id", "mission", "agent", "at", "kind", "step", "resumePoint"),
}

ENUMS: dict[str, dict[str, tuple[str, ...]]] = {
    "missions": {"state": states.MISSION_STATES, "sourceLevel": states.SOURCE_LEVELS},
    "errors": {"classification": states.ERROR_CLASSES, "status": states.ERROR_STATUS,
               "severity": states.SEVERITIES},
    "decisions": {"status": ("ACEITA", "PROPOSTA", "SUBSTITUIDA", "REJEITADA")},
    "approvals": {"scope": tuple(states.APPROVAL_SCOPES), "decision": states.DECISIONS},
    "validations": {"result": ("PASS", "WARN", "FAIL", "PARCIAL")},
    "tests": {"status": ("EXISTENTE", "BACKLOG", "OBSOLETO")},
    "work": {"status": ("ATIVO", "CONCLUIDO", "INTERROMPIDO")},
    "references": {"status": ("APROVADA_PELO_USUARIO", "PERMANENTE_DOCUMENTADA",
                              "EXPERIMENTAL", "REJEITADA", "INFORMATIVA")},
    "prompts": {"textStatus": ("ORIGINAL", "RECONSTRUCAO_DOCUMENTAL", "INDISPONIVEL")},
    "checkpoints": {"kind": ("MANUAL", "AUTO_WORK_START", "AUTO_WORK_FINISH", "AUTO_MISSION_FINISH")},
}

LIST_FIELDS = {
    "errors": ("tags", "evidence", "files", "functions", "occurrences", "regressionTests",
               "relatedErrors", "reopenHistory", "historicalIds", "testsRun"),
    "missions": ("dependencies", "evidence", "preflightCategories", "conflicts",
                 "relatedErrors", "approvalIds", "agents"),
}


def validate_record(collection: str, rec: dict) -> list[str]:
    problems: list[str] = []
    if not isinstance(rec, dict):
        return ["registro não é um objeto JSON"]
    for field in REQUIRED.get(collection, ("id",)):
        value = rec.get(field)
        if value is None or value == "" or value == []:
            problems.append(f"campo obrigatório ausente: {field}")
    for field, allowed in ENUMS.get(collection, {}).items():
        value = rec.get(field)
        if value is not None and value not in allowed:
            problems.append(f"{field}='{value}' fora de {list(allowed)}")
    for field in LIST_FIELDS.get(collection, ()):
        if field in rec and not isinstance(rec[field], list):
            problems.append(f"{field} deve ser lista")
    if collection == "errors":
        occ = rec.get("occurrences") or []
        if int(rec.get("recurrenceCount", 0)) != max(len(occ) - 1, 0):
            problems.append("recurrenceCount não corresponde às ocorrências")
    if collection == "requirements":
        for item in rec.get("items", []):
            if not item.get("id") or not item.get("text"):
                problems.append("item de requisito sem id/texto")
    return problems


def normalize_error(rec: dict) -> dict:
    """Preenche campos opcionais do banco de erros para manter formato estável."""
    defaults = {
        "subcategory": None, "tags": [], "discoveredAt": None, "originMission": None,
        "identifiedInMission": None, "discoveredBy": None, "files": [], "functions": [],
        "toolVersions": None, "rootCause": None, "confidence": None, "reproduction": None,
        "proposedFix": None, "appliedFix": None, "fixedAt": None, "fixedBy": None,
        "testsRun": [], "resultBefore": None, "resultAfter": None, "recurrenceRisk": None,
        "prevention": None, "regressionTests": [], "checkpoint": None, "rollback": None,
        "recurrenceCount": 0, "reopenHistory": [], "relatedErrors": [], "dependencies": [],
        "historicalIds": [], "occurrences": [], "fixEvidence": [], "sourceLevel": None,
    }
    out = dict(defaults)
    out.update(rec)
    return out
