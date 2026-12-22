"""Memória FICTÍCIA isolada para testes (pasta temporária com espaços no nome).
Nunca toca a memória real."""
from __future__ import annotations

import shutil
import sys
import tempfile
from pathlib import Path

SCRIPTS = Path(__file__).resolve().parents[1] / "scripts"
if str(SCRIPTS) not in sys.path:
    sys.path.insert(0, str(SCRIPTS))

from memcli import checks_state, config, store  # noqa: E402

AG = "Agente de Teste"
ACAI = ["Morangos", "Granola individualizada", "Aprovação humana"]


def make_root() -> tuple[Path, Path]:
    base = Path(tempfile.mkdtemp(prefix="REA SITES teste memoria "))
    workspace = base / "workspace com espacos"
    root = workspace / "PROJECT-MEMORY"
    (workspace / "docs").mkdir(parents=True)
    (workspace / "docs" / "relatorio.md").write_text("# relatório fictício\n", encoding="utf-8")
    root.mkdir(parents=True)
    _seed(root)
    return base, root


def cleanup(base: Path) -> None:
    shutil.rmtree(base, ignore_errors=True)


def put(root: Path, coll: str, rec: dict) -> None:
    rec = dict(rec)
    rec.setdefault("rev", 1)
    store.atomic_write_json(store.record_path(root, coll, rec["id"]), rec)


def mission(mid: str, order: float, state: str = "PLANEJADA", **kw) -> dict:
    rec = {"id": mid, "title": f"Missão fictícia {mid}", "order": order, "state": state,
           "objective": "objetivo fictício", "sourceLevel": "PLANEJAMENTO", "agents": [AG],
           "dependencies": [], "evidence": [], "preflightCategories": ["pbr"], "relatedErrors": []}
    rec.update(kw)
    return rec


def _seed(root: Path) -> None:
    data = config.data_dir(root)
    store.atomic_write_json(data / "project.json", {
        "name": "Projeto Fictício", "owner": "Samuel Tarif", "identity": "Identidade fictícia",
        "vision": {"paragraphs": ["Visão fictícia."], "automationScope": ["a"], "segments": ["b"],
                   "demos": [{"title": "Demo"}]},
        "visualDirection": ["c"], "permanentRules": ["R$ 0,00"], "architectureSummary": ["x"],
        "recentResults": ["y"], "checkpoints": [], "audits": [], "tools": ["Python"],
        "nextAction": "testar", "declaredNextMission": "M-T2"})
    store.atomic_write_json(store.meta_path(root), {"memoryRevision": 1})
    put(root, "missions", mission("M-T1", 1, "EM_EXECUCAO", sourceLevel="SAMUEL"))
    put(root, "missions", mission("M-T2", 2, dependencies=["M-T1"],
                                  plan={"doc": "x", "version": "1", "acceptance": ["ok"]}))
    put(root, "approvals", {"id": "APR-0001", "mission": "M-T1", "scope": "INICIO",
                            "decision": "APROVADO", "date": "2026-12-16", "approver": "Samuel Tarif",
                            "evidence": "Mensagem fictícia de teste com texto literal suficiente",
                            "recordedBy": AG})
    put(root, "requirements", {"id": "REQ-ACAI", "title": "Açaí", "category": "ACAI", "items": [
        {"id": f"REQ-ACAI-{i:02d}", "text": t} for i, t in enumerate(ACAI, 1)]})
    store.atomic_write_json(data / "requisitos-baseline.json",
                            {"mandatory": [f"REQ-ACAI-{i:02d}" for i in range(1, len(ACAI) + 1)]})
    put(root, "errors", {"id": "ERR-0001", "title": "Normal map preto", "category": "materiais",
                         "classification": "DEFEITO", "status": "ABERTO", "severity": "P0",
                         "symptoms": "preto", "evidence": ["docs/relatorio.md"], "tags": ["pbr"],
                         "occurrences": [{"at": "2026-12-16", "by": AG}], "recurrenceCount": 0})
    put(root, "tests", {"id": "TST-0001", "title": "teste fictício", "status": "EXISTENTE"})
    put(root, "rules", {"id": "REG-0001", "title": "PBR", "categories": ["pbr"],
                        "cares": ["colorspace antes dos pixels"], "errors": ["ERR-0001"],
                        "tests": ["TST-0001"], "files": ["docs/relatorio.md"]})
    put(root, "decisions", {"id": "ADR-0001", "title": "Usar PBR", "topic": "pbr", "date": "2026-12-16",
                            "problem": "p", "decision": "d", "status": "ACEITA",
                            "evidence": "docs/relatorio.md", "tags": ["pbr"]})
    put(root, "agents", {"id": "AG-T", "name": AG, "kind": "IA", "responsibilities": ["testar"]})
    put(root, "references", {"id": "REF-0001", "name": "Sola", "url": "https://lumette.ai/kits/sola",
                             "status": "APROVADA_PELO_USUARIO"})
    for doc in checks_state.REQUIRED_DOCS:
        path = root / doc
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(f"# {doc}\n", encoding="utf-8")
    (root / "planos-futuros" / "05.2-ALIMENTOS-E-FLUIDOS-VISCOSOS.md").write_text(
        "# 05.2 açaí\n" + "".join(f"- {t}\n" for t in ACAI), encoding="utf-8")
