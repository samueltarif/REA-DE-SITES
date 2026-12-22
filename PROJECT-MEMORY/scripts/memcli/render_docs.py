"""Gera os documentos numerados derivados dos registros estruturados."""
from __future__ import annotations

from . import consumption
from .render_core import bullets, header, mission_label, open_errors, table


def doc01(ctx: dict) -> str:
    p, v = ctx["project"], ctx["project"]["vision"]
    out = header("01 — Visão e objetivos", "data/project.json", ctx)
    out += "\n\n".join(v["paragraphs"]) + "\n\n## Escopo progressivo da automação\n"
    out += bullets(v["automationScope"]) + "\n## Segmentos comerciais pretendidos\n"
    out += bullets(v["segments"]) + "\n## Direção visual desejada\n" + bullets(p["visualDirection"])
    out += "\n## Projetos demonstrativos desejados\n"
    for demo in v["demos"]:
        out += f"\n### {demo['title']}\n"
        for key, label in (("objectives", "Objetivos"), ("dependencies", "Dependências"),
                           ("resources", "Recursos necessários"), ("limitations", "Limitações"),
                           ("acceptance", "Critérios de aprovação")):
            out += f"**{label}:** {demo.get(key, 'a definir')}\n\n"
    return out


def doc02(ctx: dict) -> str:
    out = header("02 — Requisitos obrigatórios", "data/requisitos/*.json", ctx)
    reqs = ctx["data"]["requirements"]
    out += f"Total: {sum(len(r['items']) for r in reqs)} requisitos em {len(reqs)} grupos. "
    out += "Remover um requisito exige aprovação humana de escopo ALTERACAO_REQUISITO.\n"
    for r in reqs:
        out += f"\n## {r['id']} — {r['title']}\n\nFonte: {r.get('source', '—')}\n\n"
        out += table(["ID", "Requisito", "Obrigatório", "Estado"],
                     [[i["id"], i["text"], "sim" if i.get("mandatory", True) else "não",
                       i.get("status", "PENDENTE")] for i in r["items"]])
    return out


def doc03(ctx: dict) -> str:
    out = header("03 — Referências visuais", "data/referencias/*.json", ctx)
    out += ("Não afirmamos conhecer integralmente as tecnologias internas das referências; "
            "produzimos experiências originais, sem copiar código, marcas ou recursos.\n\n")
    rows = [[r["id"], r["name"], r["url"], r["status"], r.get("focus"), r.get("evidence")]
            for r in ctx["data"]["references"]]
    return out + table(["ID", "Nome", "URL", "Situação", "Foco", "Evidência"], rows)


def doc06(ctx: dict) -> str:
    out = header("06 — Roadmap completo", "data/missoes/*.json", ctx)
    out += ("Implementação, validação técnica e aprovação humana são etapas distintas. "
            "Missões futuras NÃO estão autorizadas.\n\n")
    rows = [[m["id"], m["title"], mission_label(m), ", ".join(m.get("agents", [])),
             m.get("sourceLevel")] for m in ctx["data"]["missions"]]
    return out + table(["ID", "Missão", "Situação", "Responsável", "Fonte"], rows)


def doc07(ctx: dict) -> str:
    from . import missions
    ms = ctx["data"]["missions"]
    active = [m for m in ms if m["state"] in ("AUTORIZADA", "EM_EXECUCAO", "AGUARDANDO_VALIDACAO")]
    waiting = [m for m in ms if m["state"] == "AGUARDANDO_REVISAO_HUMANA"]
    out = header("07 — Estado atual", "data/missoes + erros + trabalho-ativo", ctx)
    out += "## Missões em andamento\n" + bullets(f"{m['id']} {m['title']} — {mission_label(m)}"
                                                  for m in active)
    out += "\n## Aguardando revisão humana\n" + bullets(f"{m['id']} {m['title']}" for m in waiting)
    nxt = missions.computed_next(ctx["root"])
    out += f"\n## Próxima missão planejada\n{nxt['id']} — {nxt['title']}\n" if nxt else ""
    out += "\n## Trabalho ativo por agente\n" + bullets(
        f"{w['id']} {w['agent']} em {w['mission']} — {w['status']} ({w.get('source', '')})"
        for w in ctx["data"]["work"])
    crit = [e for e in open_errors(ctx) if e["severity"] in ("P0", "P1")]
    out += "\n## Problemas P0/P1 abertos\n" + bullets(
        f"{e['id']} [{e['severity']}] {e['title']} — {e['status']}" for e in crit)
    out += "\n## Checkpoints conhecidos\n" + bullets(
        f"{c['repo']} `{c['hash']}` — {c['label']}" for c in ctx["project"].get("checkpoints", []))
    return out


def doc08(ctx: dict) -> str:
    out = header("08 — Decisões técnicas (ADR simplificado)", "data/decisoes/*.json", ctx)
    rows = [[d["id"], d["title"], d["status"], d["date"], d.get("owner"), d.get("evidence")]
            for d in ctx["data"]["decisions"]]
    return out + table(["ID", "Decisão", "Estado", "Data", "Responsável", "Evidência"], rows) + \
        "\nDetalhes completos: [decisoes/INDICE.md](decisoes/INDICE.md)\n"


def doc10(ctx: dict) -> str:
    out = header("10 — Responsabilidades das IAs e do responsável humano", "data/agentes", ctx)
    for a in ctx["data"]["agents"]:
        out += f"\n## {a['name']} ({a['kind']})\n" + bullets(a["responsibilities"])
    out += "\nA divisão pode evoluir somente por decisão humana. Quem implementa não aprova.\n"
    return out


def doc12(ctx: dict) -> str:
    out = header("12 — Controle de consumo", "data/consumo/*.json", ctx)
    return out + "```text\n" + consumption.report(ctx["root"]) + "\n```\n"


def doc13(ctx: dict) -> str:
    from . import missions
    out = header("13 — Próxima missão", "data/missoes + data/project.json", ctx)
    nxt = missions.computed_next(ctx["root"])
    active = missions.active(ctx["root"])
    out += "## Em andamento\n" + bullets(f"{m['id']} {m['title']} ({m['state']})" for m in active)
    if nxt:
        out += (f"\n## Próxima no roadmap: {nxt['id']} — {nxt['title']}\n\n"
                f"Objetivo: {nxt['objective']}\n\nEstado: {nxt['state']}. **Não autorizada.** "
                "Antes de implementar: recuperar o plano, rodar `preflight` e pedir a Samuel "
                "autorização para revisar o plano (`approval request`).\n")
    return out + f"\nAção recomendada agora: {ctx['project'].get('nextAction', '—')}\n"


def doc14(ctx: dict) -> str:
    out = header("14 — Pendências e riscos", "data/erros + data/prevencao + data/missoes", ctx)
    rows = [[e["id"], e["severity"], e["classification"], e["status"], e["title"]]
            for e in sorted(open_errors(ctx), key=lambda e: (e["severity"], e["id"]))]
    out += "## Erros e riscos abertos\n" + table(["ID", "Sev.", "Classe", "Estado", "Título"], rows)
    out += "\n## Regras de prevenção de regressão\n" + bullets(
        f"{r['id']} {r['title']} ({', '.join(r['categories'])})" for r in ctx["data"]["rules"])
    pend = [m for m in ctx["data"]["missions"] if m.get("conflicts")]
    out += "\n## Conflitos e lacunas históricas\n" + bullets(
        f"{m['id']}: {c}" for m in pend for c in m["conflicts"])
    backlog = [t for t in ctx["data"]["tests"] if t["status"] == "BACKLOG"]
    out += "\n## Backlog de testes preventivos\n" + bullets(f"{t['id']} {t['title']}" for t in backlog)
    return out


DOCS = {"01-VISAO-E-OBJETIVOS.md": doc01, "02-REQUISITOS-OBRIGATORIOS.md": doc02,
        "03-REFERENCIAS-VISUAIS.md": doc03, "06-ROADMAP-COMPLETO.md": doc06,
        "07-ESTADO-ATUAL.md": doc07, "08-DECISOES-TECNICAS.md": doc08,
        "10-RESPONSABILIDADES-IAS.md": doc10, "12-CONTROLE-DE-CONSUMO.md": doc12,
        "13-PROXIMA-MISSAO.md": doc13, "14-PENDENCIAS-E-RISCOS.md": doc14}
