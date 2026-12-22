"""Consulta preventiva obrigatória antes de qualquer missão ou alteração."""
from __future__ import annotations

from pathlib import Path

from . import errors_db, states, store
from .missions import get_mission


def _norm(values) -> set[str]:
    return {str(v).lower() for v in values or []}


def build(root: Path, mission_id: str | None = None,
          categories: list[str] | None = None) -> dict:
    mission = get_mission(root, mission_id) if mission_id else None
    cats = _norm(categories) | _norm((mission or {}).get("preflightCategories"))
    rules = [r for r in store.load_all(root, "rules")
             if cats & _norm(r.get("categories"))
             or (mission and mission["id"] in r.get("missions", []))]
    err_ids = {e for r in rules for e in r.get("errors", [])}
    err_ids |= set((mission or {}).get("relatedErrors", []))
    errors = [e for e in errors_db.load(root)
              if e["id"] in err_ids or cats & (_norm(e.get("tags")) | _norm([e["category"]]))]
    tests = {t for r in rules for t in r.get("tests", [])}
    tests |= {t for e in errors for t in e.get("regressionTests", [])}
    test_recs = [store.get(root, "tests", t) for t in sorted(tests)]
    files = sorted({f for r in rules for f in r.get("files", [])} |
                   {f for e in errors for f in e.get("files", [])})
    decisions = [d for d in store.load_all(root, "decisions")
                 if cats & _norm(d.get("tags")) and d.get("status") == "ACEITA"]
    return {
        "mission": mission, "categories": sorted(cats), "rules": rules,
        "errors": sorted(errors, key=lambda e: (e["severity"], e["id"])),
        "tests": [t for t in test_recs if t], "files": files, "decisions": decisions,
        "cares": [c for r in rules for c in r.get("cares", [])],
    }


def render(result: dict) -> str:
    mission = result["mission"]
    lines = ["PREFLIGHT — consulta preventiva", "=" * 32]
    if mission:
        lines.append(f"Missão: {mission['id']} — {mission['title']} [{mission['state']}]")
        if mission["state"] in ("PLANEJADA", "AGUARDANDO_REVISAO_DO_PLANO"):
            lines.append("ATENÇÃO: missão planejada. Antes de implementar, recupere o plano e "
                         "peça a Samuel autorização para revisá-lo (memory approval request).")
        if mission["state"] not in states.EXECUTION_STATES + ("AUTORIZADA",):
            lines.append("Sem autorização registrada para execução.")
    lines.append(f"Categorias: {', '.join(result['categories']) or 'nenhuma'}")
    lines.append("")
    lines.append(f"Erros históricos aplicáveis ({len(result['errors'])}):")
    for err in result["errors"]:
        lines.append(f"  - {errors_db.one_line(err)}")
        if err.get("prevention"):
            lines.append(f"      prevenção: {err['prevention']}")
    lines.append(f"\nCuidados obrigatórios ({len(result['cares'])}):")
    lines.extend(f"  - {c}" for c in result["cares"])
    lines.append(f"\nTestes recomendados ({len(result['tests'])}):")
    for t in result["tests"]:
        cmd = f" -> {t['command']}" if t.get("command") else ""
        lines.append(f"  - {t['id']} [{t['status']}] {t['title']}{cmd}")
    lines.append(f"\nArquivos sensíveis ({len(result['files'])}):")
    lines.extend(f"  - {f}" for f in result["files"])
    risks = [e for e in result["errors"] if e["classification"] == "RISCO"
             or e["status"] in states.OPEN_ERROR_STATUS]
    lines.append(f"\nRiscos conhecidos ainda abertos ({len(risks)}):")
    lines.extend(f"  - {e['id']} {e['title']}" for e in risks)
    lines.append(f"\nDecisões que precisam ser preservadas ({len(result['decisions'])}):")
    lines.extend(f"  - {d['id']} {d['title']}" for d in result["decisions"])
    return "\n".join(lines)
