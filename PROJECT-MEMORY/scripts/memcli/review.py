"""Solicitações de revisão humana: revisão de plano (missão alcançada) e revisão de
encerramento (missão concluída tecnicamente). Gera o texto a enviar a Samuel e
um arquivo de solicitação; NÃO registra aprovação."""
from __future__ import annotations

from pathlib import Path

from . import preflight, store
from .missions import get_mission, transition
from .render_core import bullets

PLAN_OPTIONS = ("Revisar o planejamento", "Manter o planejamento original",
                "Acrescentar requisitos", "Alterar a abordagem", "Suspender a missão",
                "Autorizar a execução do plano apresentado")
CLOSE_OPTIONS = ("Revisar", "Aprovar", "Reprovar", "Solicitar melhorias",
                 "Adicionar novos requisitos", "Revisar o roadmap", "Suspender")


def plan_review(root: Path, m: dict) -> str:
    pf = preflight.build(root, m["id"])
    deps = [store.get(root, "missions", d) for d in m.get("dependencies", [])]
    done = [d["id"] for d in deps if d and (d.get("technical") or {}).get("completedAt")]
    pend = [d["id"] for d in deps if d and d["id"] not in done]
    reqs = [g for g in store.load_all(root, "requirements") if g["id"] in m.get("requirementGroups", [])]
    plan = m.get("plan") or {}
    out = (f"Samuel, chegamos à Missão {m['id']} — {m['title']}.\n\n"
           "O planejamento original foi recuperado da memória permanente.\n\n"
           "Antes de iniciar a implementação, você autoriza a revisão deste plano para "
           "verificarmos se devemos manter, ampliar ou modificar a estratégia originalmente definida?\n\n")
    out += f"## 1. Objetivo original\n{m['objective']}\n\n"
    out += "## 2. Requisitos obrigatórios\n" + bullets(f"{g['id']}: {len(g['items'])} itens ({g['title']})"
                                                       for g in reqs)
    out += "\n## 3. Decisões anteriores\n" + bullets(f"{d['id']} {d['title']}" for d in pf["decisions"])
    out += "\n## 4. Dependências concluídas\n" + bullets(done)
    out += "\n## 5. Dependências pendentes\n" + bullets(pend)
    out += "\n## 6. Erros históricos relacionados\n" + bullets(f"{e['id']} {e['title']} ({e['status']})"
                                                             for e in pf["errors"])
    out += "\n## 7. Limitações identificadas\n" + bullets(plan.get("limitations"))
    out += "\n## 8. Tecnologias originalmente previstas\n" + bullets(plan.get("technologies"))
    out += "\n## 9. Possíveis alternativas atuais\nA pesquisar após autorização (não pesquisado ainda).\n"
    out += "\n## 10. Riscos\n" + bullets(pf["cares"])
    out += f"\n## 11. Custos adicionais\n{plan.get('costs', 'R$ 0,00 previsto (orçamento adicional zero).')}\n"
    out += "\n## 12. Critérios de aceitação\n" + bullets(plan.get("acceptance"))
    out += f"\n## 13. Recomendação técnica\n{plan.get('recommendation', 'Revisar o plano antes de executar.')}\n"
    out += "\n## Opções\n" + "".join(f"{i}. {o}\n" for i, o in enumerate(PLAN_OPTIONS, 1))
    return out


def closing_review(root: Path, m: dict) -> str:
    tech = m.get("technical") or {}
    errs = [e for e in store.load_all(root, "errors") if m["id"] in
            (e.get("originMission"), e.get("identifiedInMission"))]
    out = (f"Samuel, a Missão {m['id']} foi concluída tecnicamente.\n\n"
           f"Resultados alcançados:\n- {tech.get('summary', '(ver evidências)')}\n\n")
    out += "Requisitos atendidos:\n" + bullets(m.get("requirementsMet"))
    out += "\nRequisitos pendentes:\n" + bullets(m.get("requirementsPending"))
    def label(e: dict) -> str:  # erro só identificado aqui: mostrar a missão de origem
        origin = e.get("originMission")
        return f"{e['id']} {e['title']}" + (f" (origem: {origin})" if origin and origin != m["id"] else "")
    out += "\nErros corrigidos:\n" + bullets(label(e) for e in errs
                                             if e.get("status") == "CORRIGIDO")
    out += "\nRiscos de regressão:\n" + bullets(label(e) for e in errs
                                                if e.get("status") != "CORRIGIDO")
    out += "\nEvidências disponíveis:\n" + bullets(m.get("evidence"))
    out += "\nVocê autoriza iniciar a revisão do plano alcançado?\n\nOpções:\n"
    return out + "".join(f"{i}. {o}\n" for i, o in enumerate(CLOSE_OPTIONS, 1))


def request(root: Path, mission_id: str, agent: str) -> tuple[str, Path]:
    m = get_mission(root, mission_id)
    if m["state"] in ("PLANEJADA", "REPROVADA", "SUSPENSA"):
        if m["state"] != "AGUARDANDO_REVISAO_DO_PLANO":
            m = transition(root, m["id"], "AGUARDANDO_REVISAO_DO_PLANO", agent,
                           "revisão do plano solicitada a Samuel")
        text = plan_review(root, m)
        kind = "plano"
    elif m["state"] == "AGUARDANDO_REVISAO_DO_PLANO":
        text, kind = plan_review(root, m), "plano"
    elif m["state"] == "AGUARDANDO_REVISAO_HUMANA":
        text, kind = closing_review(root, m), "encerramento"
    else:
        raise ValueError(f"{m['id']} em {m['state']}: não há revisão humana a solicitar agora.")
    path = root / "aprovacoes" / "solicitacoes" / f"SOL-{m['id']}-{kind}-{store.now_iso()[:10]}.md"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(f"# Solicitação de revisão ({kind}) — {m['id']}\n\n"
                    "> Este arquivo é um pedido. Não é aprovação. A resposta de Samuel deve ser "
                    "registrada com `approval record` citando a mensagem original.\n\n" + text,
                    encoding="utf-8", newline="\n")
    store.append_history(root, "REVIEW_REQUEST", agent, f"{m['id']} revisão de {kind}", m["id"])
    return text, path
