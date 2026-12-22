"""Documento 16: direção estratégica vigente e propostas de roadmap/portfólio que
aguardam Samuel. Gerado de data/project.json; nada aqui altera o roadmap oficial."""
from __future__ import annotations

from .render_core import bullets, header, table
from .universal import _portfolio, _tech


def _phases(rp: dict) -> str:
    out = ""
    for ph in rp.get("phases", []):
        out += f"\n### {ph['id']} — {ph['title']}\n\n**Objetivo:** {ph.get('goal')}\n\n"
        out += f"**Missões existentes envolvidas:** {', '.join(ph.get('existing', [])) or 'nenhuma'}\n\n"
        if ph.get("new"):
            out += "**Itens novos propostos (sem ID oficial):**\n" + bullets(ph["new"]) + "\n"
        out += f"**Entrega:** {ph.get('deliverable')}\n\n**Portão:** {ph.get('gate')}\n"
        a = ph.get("authorization") or {}
        out += (f"\n**Autorização de início:** {a.get('status')} ({a.get('approvalId')}, missão "
                f"{a.get('mission')}, executor {a.get('executor')}, {a.get('date')})\n") if a else ""
    return out


def doc16(ctx: dict) -> str:
    p = ctx["project"]
    rp = p.get("roadmapProposal") or {}
    out = header("16 — Direção estratégica e roadmap proposto", "data/project.json", ctx)
    if str(rp.get("status", "")).startswith("APROVADO"):
        out += (f"Roadmap **aprovado por Samuel** ({rp.get('approval', 'ADR-0024')}). Ordem de "
                f"execução das fases: {' → '.join(rp.get('executionOrder', []))}. A aprovação do "
                "planejamento NÃO autoriza iniciar fases: cada fase exige autorização explícita "
                "(approval record INICIO). Identificadores históricos preservados; o detalhamento "
                "por missão continua em [06-ROADMAP-COMPLETO.md](06-ROADMAP-COMPLETO.md).\n\n")
    else:
        out += ("O roadmap OFICIAL continua sendo [06-ROADMAP-COMPLETO.md](06-ROADMAP-COMPLETO.md). "
                "Tudo marcado PROPOSTA abaixo só vale depois de aprovação explícita de Samuel "
                "(escopo PLANEJAMENTO). Nenhuma missão foi renumerada, removida ou autorizada.\n\n")
    out += "## Prioridades decididas por Samuel\n" + bullets(p.get("priorities"))
    out += "\n## Regras durante a prototipagem\n" + bullets(p.get("prototypingRules"))
    out += "\n## Direção tecnológica\n" + _tech(p)
    out += "\n## Objetivos artísticos permanentes\n" + bullets(p.get("artisticObjectives"))
    out += "\n## Portfólio demonstrativo\n" + _portfolio(p)
    out += (f"\n## Roadmap proposto (versão {rp.get('version', '—')}, {rp.get('status', '—')}, "
            f"{rp.get('author', '—')}, {rp.get('date', '—')})\n\n{rp.get('note', '')}\n")
    out += _phases(rp)
    ms = {m["id"]: m for m in ctx["data"]["missions"]}
    out += "\n## Matriz: planejamento anterior × proposta\n\n" + table(
        ["Missão oficial", "Título", "Estado oficial", "Na proposta", "Mudança proposta"],
        [[r["mission"], (ms.get(r["mission"]) or {}).get("title", "(sem ID oficial)"),
          (ms.get(r["mission"]) or {}).get("state", "—"), r.get("phase"), r.get("change")]
         for r in rp.get("matrix", [])])
    missing = sorted(set(ms) - {r["mission"] for r in rp.get("matrix", [])})
    if rp and missing:
        out += "\nMissões oficiais fora da matriz (mantidas sem alteração): " + ", ".join(missing) + "\n"
    out += "\n## Decisões que aguardam Samuel\n" + bullets(p.get("pendingSamuelDecisions"))
    return out
