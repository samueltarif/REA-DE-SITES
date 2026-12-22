"""Comandos da Missão 00.1B: aceite de decisões e referências por Samuel e consulta dos
requisitos universais (idioma pt-BR e assinatura)."""
from __future__ import annotations

from . import config, samuel_records, site_reqs, store, validate

ROOT = config.memory_root


def decision_accept(a):
    rec = samuel_records.decision_accept(ROOT(), a.agent, a.id, a.approval, a.evidence,
                                         a.decision, a.title, a.limitations, a.consequences)
    print(f"{rec['id']} ACEITA (responsável {rec['owner']}, aprovação {rec['approvalId']}).")


def reference_approve(a):
    rec = samuel_records.reference_approve(ROOT(), a.agent, a.id, a.approval, a.evidence,
                                           a.name, a.url, a.focus)
    print(f"{rec['id']} {rec['name']} -> {rec['status']}.")


def site_requirements(a):
    root = ROOT()
    project = store.read_json(config.data_dir(root) / "project.json")
    print(site_reqs.block(project) or "Requisitos universais não registrados.")
    data, _ = validate.cr.load_everything(root)
    results = site_reqs.check(root, data)
    for r in results:
        print(f"[{r['status']}] {r['check']}: {r['detail']}")
    return 1 if any(r["status"] == "FAIL" for r in results) else 0


def register_parsers(sub, dec, A, ag, _sub) -> None:  # noqa: N803 - helpers do cli.py
    _sub(dec, "accept", "Samuel aceita decisão PROPOSTA (exige APR-xxxx)", decision_accept, ag,
         A("id"), A("--approval", required=True), A("--evidence", required=True),
         A("--decision", default=""), A("--title", default=""), A("--limitations", default=""),
         A("--consequences", default=""))
    ref = sub.add_parser("reference", help="referências estéticas").add_subparsers(
        dest="op", required=True)
    _sub(ref, "approve", "registra referência aprovada por Samuel (exige APR-xxxx)",
         reference_approve, ag, A("id", nargs="?"), A("--approval", required=True),
         A("--evidence", required=True), A("--name", default=""), A("--url", default=""),
         A("--focus", default=""))
    _sub(sub, "site-reqs", "requisitos universais (pt-BR e assinatura) e sua verificação",
         site_requirements)
