"""Orquestra as verificações da memória e calcula o hash dos dados-fonte."""
from __future__ import annotations

import hashlib
from pathlib import Path

from . import checks_records as cr
from . import checks_state as cs
from . import config, missions, site_reqs
from .search import fold

ORDER = {"FAIL": 0, "WARN": 1, "NOT_VERIFIED": 2, "NOT_APPLICABLE": 3, "PASS": 4}
PLAN_05_2 = "planos-futuros/05.2-ALIMENTOS-E-FLUIDOS-VISCOSOS.md"


def data_hash(root: Path) -> str:
    """Hash das fontes editáveis (exclui versões, histórico e meta)."""
    digest = hashlib.sha256()
    base = config.data_dir(root)
    for path in sorted(base.rglob("*.json")):
        rel = path.relative_to(base)
        if rel.parts[0] == ".versions" or rel.name == "meta.json":
            continue
        digest.update(str(rel).replace("\\", "/").encode())
        digest.update(path.read_bytes().replace(b"\r\n", b"\n"))
    return digest.hexdigest()[:16]


def check_plan_mirror(root: Path, data: dict) -> list[dict]:
    plan = root / PLAN_05_2
    group = next((r for r in data["requirements"] if r["id"] == "REQ-ACAI"), None)
    if not plan.exists() or group is None:
        return [cr.R("plano-05.2", "FAIL", "plano 05.2 ou grupo REQ-ACAI ausente")]
    text = fold(plan.read_text(encoding="utf-8"))
    missing = [i["id"] for i in group["items"] if fold(i["text"]).rstrip(".") not in text]
    if missing:
        return [cr.R("plano-05.2", "WARN", f"itens do REQ-ACAI ausentes no plano: {missing}")]
    return [cr.R("plano-05.2", "PASS", f"plano 05.2 contém os {len(group['items'])} itens obrigatórios")]


def run(root: Path, workspace: Path | None = None) -> list[dict]:
    workspace = workspace or config.workspace_root(root)
    data, results = cr.load_everything(root)
    results += cr.check_schema(data)
    results += cr.check_ids(root, data)
    results += cr.check_references(data)
    results += cr.check_evidence_paths(workspace, data)
    results += cr.check_dates(data)
    results += cr.check_markdown_links(root, workspace)
    results += cs.check_docs(root)
    results += cs.check_missions(data)
    results += cs.check_requirements(root, data)
    results += cs.check_decisions(data)
    results += cs.check_errors(data)
    results += cs.check_work(data)
    results += cs.check_consolidation(root, data_hash(root))
    try:
        results += cs.check_next_mission(root, data, missions.computed_next(root))
    except (OSError, KeyError, ValueError) as exc:
        results.append(cr.R("proxima-missao", "FAIL", f"não verificável: {exc}"))
    results += check_plan_mirror(root, data)
    results += site_reqs.check(root, data, workspace)
    results += cs.check_residue(root)
    return sorted(results, key=lambda r: (ORDER.get(r["status"], 9), r["check"]))


def summarize(results: list[dict]) -> dict[str, int]:
    counts = {k: 0 for k in ORDER}
    for r in results:
        counts[r["status"]] = counts.get(r["status"], 0) + 1
    return counts


def render(results: list[dict], verbose: bool = False) -> str:
    counts = summarize(results)
    lines = ["VALIDAÇÃO DA MEMÓRIA",
             " · ".join(f"{k}: {v}" for k, v in counts.items() if v)]
    for r in results:
        if verbose or r["status"] != "PASS":
            lines.append(f"[{r['status']}] {r['check']}: {r['detail']}")
    if not verbose:
        lines.append(f"({counts['PASS']} verificações PASS omitidas; use --verbose)")
    return "\n".join(lines)
