"""Comandos da Missão 00.1A: checkpoints, simulação de interrupção, registro de
missões fora do roadmap e de decisões (camada fina sobre os módulos)."""
from __future__ import annotations

from pathlib import Path

from . import checkpoints, config, interruption, registry

ROOT = config.memory_root


def checkpoint_save(a):
    rec = checkpoints.save(ROOT(), a.agent, a.mission, a.step, a.resume, a.done, a.pending,
                           a.tests, a.files, a.notes)
    print(f"{rec['id']} registrado para {rec['mission']} (revisão da memória "
          f"{rec['memoryRevision']}). Rode 'build' para atualizar CHECKPOINT-ATUAL.md.")


def checkpoint_list(a):
    for c in checkpoints.all_for(ROOT(), a.mission)[-a.limit:]:
        print(f"{c['id']} {c['at']} {c['mission']} {c['agent']} [{c['kind']}] {c['step']}")


def checkpoint_resume(a):
    print(checkpoints.render_resume(checkpoints.resume_report(ROOT(), a.mission)))


def simulate_interruption(a):
    res = interruption.run(ROOT())
    text = interruption.render(res)
    if a.report:
        Path(a.report).write_text(text, encoding="utf-8", newline="\n")
    print(text)
    return 0 if res["passed"] == res["total"] else 1


def mission_register(a):
    rec = registry.mission_register(
        ROOT(), a.agent, a.id, a.title, a.order, a.objective, a.state, a.source_level,
        a.agents, a.evidence, a.historical, a.notes, a.conflicts, a.dependencies,
        a.categories, a.summary, a.completed_at)
    print(f"{rec['id']} registrada ({rec['state']}). Registro não autoriza nem aprova a missão.")


def decision_add(a):
    rec = registry.decision_add(
        ROOT(), a.agent, a.title, a.topic, a.problem, a.decision, a.evidence, a.status,
        a.owner, a.source_level, a.rationale, a.consequences, a.limitations, a.supersedes,
        a.tags, a.date)
    print(f"{rec['id']} registrada [{rec['status']}].")


def register_parsers(sub, mis, dec, A, ag, _sub) -> None:  # noqa: N803 - helpers do cli.py
    ckp = sub.add_parser("checkpoint", help="checkpoints de execução").add_subparsers(
        dest="op", required=True)
    _sub(ckp, "save", "registra checkpoint durante a execução", checkpoint_save, ag,
         A("--mission", required=True), A("--step", required=True), A("--resume", required=True),
         A("--done", nargs="*", default=[]), A("--pending", nargs="*", default=[]),
         A("--tests", nargs="*", default=[]), A("--files", nargs="*", default=[]),
         A("--notes", default=""))
    _sub(ckp, "list", "lista checkpoints", checkpoint_list, A("--mission"),
         A("--limit", type=int, default=20))
    _sub(ckp, "resume", "relatório de retomada após interrupção", checkpoint_resume,
         A("--mission"))
    _sub(sub, "simulate-interruption", "simula interrupção no meio de missão (isolado)",
         simulate_interruption, A("--report"))
    _sub(mis, "register", "registra missão (planejada ou executada fora do roadmap)",
         mission_register, ag, A("id"), A("--title", required=True),
         A("--order", type=float, required=True), A("--objective", required=True),
         A("--state", default="PLANEJADA"), A("--source-level", default="PLANEJAMENTO"),
         A("--agents", nargs="*", default=[]), A("--evidence", nargs="*", default=[]),
         A("--historical", action="store_true"), A("--notes", default=""),
         A("--conflicts", nargs="*", default=[]), A("--dependencies", nargs="*", default=[]),
         A("--categories", nargs="*", default=[]), A("--summary", default=""),
         A("--completed-at"))
    _sub(dec, "add", "registra decisão (IA: só PROPOSTA)", decision_add, ag,
         A("--title", required=True), A("--topic", required=True), A("--problem", required=True),
         A("--decision", required=True), A("--evidence", required=True),
         A("--status", default="PROPOSTA"), A("--owner", default=""),
         A("--source-level", default="PLANEJAMENTO"), A("--rationale", default=""),
         A("--consequences", default=""), A("--limitations", default=""), A("--supersedes"),
         A("--tags", nargs="*", default=[]), A("--date"))
