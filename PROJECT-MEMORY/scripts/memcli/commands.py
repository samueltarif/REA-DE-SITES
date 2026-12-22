"""Implementação dos comandos da CLI (camada fina sobre os módulos)."""
from __future__ import annotations

import json
from pathlib import Path

from . import approvals, build as build_mod, config, consumption as cons, errors_db, missions
from . import package, preflight as pf, recovery, reports, review, search as search_mod
from . import checkpoints, store, validate as val, work

ROOT = config.memory_root


def status(a): print(reports.status(ROOT()))
def roadmap(a): print(reports.roadmap(ROOT()))
def risks(a): print(reports.risks(ROOT()))
def agents(a): print(reports.agents(ROOT()))
def decision_list(a): print(reports.decisions(ROOT()))
def history(a): print(reports.history(ROOT(), a.limit))
def doctor(a): print(reports.doctor(ROOT(), a.fix))


def validate(a):
    results = val.run(ROOT())
    print(json.dumps(results, ensure_ascii=False, indent=1) if a.json else val.render(results, a.verbose))
    return 1 if any(r["status"] == "FAIL" for r in results) else 0


def summary(a):
    path = ROOT() / "CONTEXTO-RAPIDO.md"
    print(path.read_text(encoding="utf-8") if path.exists() else "Rode 'build' primeiro.")


def preflight(a):
    if not a.mission and not a.category:
        raise ValueError("informe --mission ID ou --category ...")
    print(pf.render(pf.build(ROOT(), a.mission, a.category)))


def search(a):
    hits = search_mod.search(ROOT(), a.query)
    for h in hits:
        print(f"[{h['kind']}] {h['id']} — {str(h['title'])[:70]}\n    …{h['snippet']}…")
    print(f"{len(hits)} resultado(s).")


def errors(a):
    found = errors_db.filter_errors(ROOT(), a.open, a.tag, a.category, a.severity, a.mission)
    for e in found:
        print(errors_db.one_line(e))
    print(f"{len(found)} registro(s).")


def error_show(a):
    print((ROOT() / "erros-e-solucoes" / f"{a.id}.md").read_text(encoding="utf-8"))


def error_add(a):
    rec = errors_db.add(ROOT(), a.agent, a.title, a.category, a.severity, a.symptoms,
                        a.evidence, a.classification, a.tags, identifiedInMission=a.mission)
    print(f"Registrado {rec['id']}. Rode 'build' para atualizar documentos.")


def error_occurrence(a):
    rec = errors_db.new_occurrence(ROOT(), a.id, a.agent, a.note, not a.different_cause, a.evidence)
    print(f"{rec['id']} — estado {rec['status']}, reincidências {rec.get('recurrenceCount', 0)}")


def error_solve(a):
    rec = errors_db.solve(ROOT(), a.id, a.agent, a.fix, a.evidence, a.test, a.partial, a.after)
    print(f"{rec['id']} -> {rec['status']}")


def error_propose(a): print(errors_db.propose(ROOT(), a.id, a.agent, a.fix)["id"], "solução proposta (estado mantido)")
def error_reopen(a): print(errors_db.reopen(ROOT(), a.id, a.agent, a.reason)["status"])
def error_link_test(a): print(errors_db.link_test(ROOT(), a.id, a.test, a.agent)["regressionTests"])


def mission_show(a): print(missions.describe(missions.get_mission(ROOT(), a.id)))
def mission_start(a): print(missions.start(ROOT(), a.id, a.agent)["state"])


def mission_set_state(a):
    print(missions.transition(ROOT(), a.id, a.state, a.agent, a.note, a.evidence)["state"])


def mission_finish(a):
    rec = missions.finish(ROOT(), a.id, a.agent, a.evidence, a.summary)
    checkpoints.auto(ROOT(), a.agent, rec["id"], "AUTO_MISSION_FINISH", "conclusão técnica",
                     "aguardar revisão humana de Samuel; não iniciar a missão seguinte")
    text, path = review.request(ROOT(), rec["id"], a.agent)
    print(text)
    print(f"\nPedido salvo em {path}. Nenhuma missão seguinte foi iniciada.")


def approval_request(a):
    text, path = review.request(ROOT(), a.id, a.agent)
    print(text)
    print(f"\nPedido salvo em {path}. Isto NÃO é uma aprovação.")


def _record(a, decision: str):
    rec = approvals.record(ROOT(), a.id, a.scope, decision, a.evidence, a.agent,
                           plan_version=a.plan_version, approved_scope=a.approved_scope,
                           caveats=a.caveats, pending=a.pending, date=a.date)
    print(f"{rec['id']} registrado: {rec['scope']} {rec['decision']} ({rec['mission']}).")
    print(approvals.TRUST_NOTE)


def approval_record(a): _record(a, a.decision)
def approval_reject(a): _record(a, "REPROVADO")


def approval_list(a):
    for apr in store.load_all(ROOT(), "approvals"):
        if not a.mission or apr["mission"].endswith(a.mission):
            print(f"{apr['id']} {apr['mission']} {apr['scope']} {apr['decision']} {apr['date'][:10]} "
                  f"— {apr['evidence'][:80]}")


def validation_record(a):
    rec = approvals.record_validation(ROOT(), a.id, a.agent, a.result, a.evidence, a.summary)
    print(f"{rec['id']} registrado (validação técnica de IA, não aprovação humana).")


def work_start(a):
    rec = work.start(ROOT(), a.agent, a.mission, a.paths, a.responsibilities, force=a.force)
    checkpoints.auto(ROOT(), a.agent, a.mission, "AUTO_WORK_START", f"escopo {rec['id']} declarado",
                     "seguir o plano da missão; registrar checkpoint a cada etapa concluída")
    print(f"{rec['id']} ativo para {a.agent} em {a.mission}.")


def work_finish(a): print(work.finish(ROOT(), a.id, a.agent, a.status)["status"])


def consumption(a):
    if a.add:
        metrics = []
        for spec in a.metric:
            name, rest = spec.split("=", 1)
            parts = rest.split(":")
            metrics.append({"name": name, "value": float(parts[0]), "unit": parts[1],
                            "windowId": parts[2] if len(parts) > 2 else None})
        rec = cons.add(ROOT(), a.agent, a.platform, a.observed_at, metrics, a.source, a.mission,
                       notes=a.notes)
        print(f"{rec['id']} registrado.")
    print(cons.report(ROOT()))


def build(a):
    info = build_mod.run(ROOT())
    print(f"Gerados/atualizados {info['written']} arquivos (revisão {info['revision']}, "
          f"hash {info['hash']}). Dashboard: {ROOT() / 'dashboard' / 'index.html'}")


def export(a): print(f"Pacote: {package.export(ROOT())}")


def backup(a):
    build_mod.run(ROOT())
    zip_path = package.export(ROOT())
    res = package.restore_test(zip_path)
    print(f"Pacote: {zip_path}\nIntegridade: {'OK' if res['integrity']['ok'] else res['integrity']['problems']}"
          f"\nRecuperação isolada: {res['validation']} · hash igual: {res['dataHashMatches']}")
    return 0 if res["integrity"]["ok"] and res["dataHashMatches"] else 1


def verify(a):
    res = package.verify(Path(a.zip))
    print(json.dumps(res, ensure_ascii=False, indent=1))
    return 0 if res["ok"] else 1


def restore_test(a):
    res = package.restore_test(Path(a.zip), a.keep)
    print(json.dumps({k: v for k, v in res.items() if k != "fails"}, ensure_ascii=False, indent=1))
    for r in res["fails"]:
        print(f"[FAIL] {r['check']}: {r['detail']}")
    return 0 if res["integrity"]["ok"] else 1


def simulate(a):
    res = recovery.simulate(Path(a.zip))
    text = recovery.render(res, Path(a.zip).name)
    if a.report:
        Path(a.report).write_text(text, encoding="utf-8", newline="\n")
    print(text)
