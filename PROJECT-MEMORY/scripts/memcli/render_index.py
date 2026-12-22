"""Gera os índices e fichas por registro nas pastas temáticas."""
from __future__ import annotations

import json

from . import config
from .render_core import bullets, header, mission_label, table

ERROR_FIELDS = (
    ("Categoria", "category"), ("Subcategoria", "subcategory"), ("Tags", "tags"),
    ("Classificação", "classification"), ("Estado", "status"), ("Gravidade", "severity"),
    ("Descoberto em", "discoveredAt"), ("Missão de origem", "originMission"),
    ("Missão de identificação", "identifiedInMission"), ("Descoberto por", "discoveredBy"),
    ("Nível de evidência", "sourceLevel"), ("IDs históricos", "historicalIds"),
    ("Sintomas", "symptoms"), ("Evidências", "evidence"), ("Arquivos", "files"),
    ("Funções", "functions"), ("Versões de ferramentas", "toolVersions"),
    ("Causa raiz", "rootCause"), ("Confiança", "confidence"), ("Reprodução", "reproduction"),
    ("Solução proposta", "proposedFix"), ("Solução aplicada", "appliedFix"),
    ("Data da correção", "fixedAt"), ("Corrigido por", "fixedBy"),
    ("Evidências da correção", "fixEvidence"), ("Testes executados", "testsRun"),
    ("Resultado anterior", "resultBefore"), ("Resultado posterior", "resultAfter"),
    ("Risco de recorrência", "recurrenceRisk"), ("Prevenção", "prevention"),
    ("Testes de regressão", "regressionTests"), ("Checkpoint", "checkpoint"),
    ("Rollback", "rollback"), ("Reincidências", "recurrenceCount"),
    ("Reaberturas", "reopenHistory"), ("Erros relacionados", "relatedErrors"),
    ("Dependências", "dependencies"),
)


def _fmt(value) -> str:
    if value in (None, "", []):
        return "—"
    if isinstance(value, list):
        return "; ".join(json.dumps(v, ensure_ascii=False) if isinstance(v, dict) else str(v)
                         for v in value)
    return str(value)


def error_card(err: dict, ctx: dict) -> str:
    from .schema import normalize_error
    err = normalize_error(err)
    out = header(f"{err['id']} — {err['title']}", f"data/erros/{err['id']}.json", ctx)
    out += table(["Campo", "Valor"], [[label, _fmt(err.get(key))] for label, key in ERROR_FIELDS])
    out += "\n## Ocorrências\n" + bullets(f"{o['at']} · {o['by']} · {o.get('note', '')}"
                                           for o in err["occurrences"])
    return out


def mission_card(m: dict, ctx: dict) -> str:
    out = header(f"{m['id']} — {m['title']}", f"data/missoes/{config.safe_filename(m['id'])}", ctx)
    out += f"**Situação:** {mission_label(m)}\n\n**Objetivo:** {m['objective']}\n\n"
    out += f"**Nível de evidência:** {m.get('sourceLevel')}\n\n"
    for label, key in (("Responsáveis", "agents"), ("Dependências", "dependencies"),
                       ("Evidências", "evidence"), ("Conflitos", "conflicts"),
                       ("Erros relacionados", "relatedErrors"), ("Aprovações", "approvalIds"),
                       ("Categorias de preflight", "preflightCategories")):
        out += f"## {label}\n" + bullets(m.get(key)) + "\n"
    if m.get("results"):
        out += "## Resultados (declarado × verificado × aprovado por Samuel)\n" + table(
            ["Nível", "Conteúdo"], [[k, _fmt(v)] for k, v in m["results"].items()]) + "\n"
    if m.get("plan"):
        out += f"## Plano\n{_fmt(m['plan'])}\n\n"
    if m.get("notes"):
        out += f"## Observações\n{m['notes']}\n"
    return out


def indices(ctx: dict) -> dict[str, str]:
    d, files = ctx["data"], {}
    files["erros-e-solucoes/INDICE.md"] = header("Banco de erros e soluções", "data/erros", ctx) + table(
        ["ID", "Sev.", "Classe", "Estado", "Reinc.", "Título"],
        [[f"[{e['id']}]({e['id']}.md)", e["severity"], e["classification"], e["status"],
          e.get("recurrenceCount", 0), e["title"]] for e in d["errors"]])
    for e in d["errors"]:
        files[f"erros-e-solucoes/{e['id']}.md"] = error_card(e, ctx)
    files["missoes/INDICE.md"] = header("Histórico de missões", "data/missoes", ctx) + table(
        ["ID", "Missão", "Situação"],
        [[f"[{m['id']}]({m['id']}.md)", m["title"], mission_label(m)] for m in d["missions"]])
    for m in d["missions"]:
        files[f"missoes/{m['id']}.md"] = mission_card(m, ctx)
    files["prevencao-de-regressoes/INDICE.md"] = header(
        "Prevenção de regressões", "data/prevencao + data/testes", ctx) + "".join(
        f"\n## {r['id']} — {r['title']}\nCategorias: {', '.join(r['categories'])}\n\nCuidados:\n"
        + bullets(r["cares"]) + f"\nErros: {_fmt(r.get('errors'))}\n\nTestes: {_fmt(r.get('tests'))}\n"
        f"\nArquivos sensíveis: {_fmt(r.get('files'))}\n" for r in d["rules"]) + \
        "\n## Testes de regressão (existentes e backlog)\n" + table(
        ["ID", "Estado", "Teste", "Comando"], [[t["id"], t["status"], t["title"], t.get("command")]
                                               for t in d["tests"]])
    files["decisoes/INDICE.md"] = header("Registro de decisões", "data/decisoes", ctx) + "".join(
        f"\n## {x['id']} — {x['title']} [{x['status']}]\n" + table(["Campo", "Valor"], [
            [k, _fmt(x.get(k))] for k in ("date", "problem", "context", "alternatives", "criteria",
                                           "decision", "rationale", "consequences", "limitations",
                                           "owner", "evidence", "supersedes", "sourceLevel")])
        for x in d["decisions"])
    files["aprovacoes/INDICE.md"] = header("Aprovações humanas registradas", "data/aprovacoes", ctx) + \
        "Somente manifestações explícitas de Samuel Tarif, com evidência. Validações de IA ficam " \
        "em `data/validacoes-ia` e não são aprovações.\n\n" + table(
        ["ID", "Missão", "Escopo", "Decisão", "Data", "Evidência", "Registrado por"],
        [[a["id"], a["mission"], a["scope"], a["decision"], a["date"], a["evidence"], a["recordedBy"]]
         for a in d["approvals"]])
    files["prompts/INDICE.md"] = header("Biblioteca de prompts", "data/prompts", ctx) + table(
        ["ID", "Missão", "Versão", "Agente", "Texto", "Objetivo", "Arquivo"],
        [[p["id"], p["mission"], p["version"], p["agent"], p["textStatus"], p["objective"],
          p.get("textFile")] for p in d["prompts"]])
    for group in d["requirements"]:
        files[f"requisitos/{group['id']}.md"] = header(group["title"], f"data/requisitos/{group['id']}.json",
                                                       ctx) + bullets(f"{i['id']} — {i['text']}"
                                                                      for i in group["items"])
    files["checkpoints/INDICE.md"] = header("Checkpoints", "data/checkpoints + data/project.json", ctx) + \
        "## Checkpoints de execução (retomada de missão)\n\n" + table(
        ["ID", "Momento", "Missão", "Agente", "Tipo", "Etapa", "Retomada"],
        [[c["id"], c["at"], c["mission"], c["agent"], c["kind"], c["step"], c["resumePoint"]]
         for c in sorted(d["checkpoints"], key=lambda c: (c["at"], c["id"]))]) + \
        "\n## Checkpoints Git conhecidos\n\n" + table(
        ["Repositório", "Hash", "Rótulo", "Fonte"], [[c["repo"], c["hash"], c["label"], c.get("source")]
                                                    for c in ctx["project"].get("checkpoints", [])])
    ev = sorted({x for m in d["missions"] for x in m.get("evidence", [])})
    files["evidencias/INDICE.md"] = header("Evidências locais referenciadas", "data/missoes", ctx) + bullets(ev)
    files["auditorias/INDICE.md"] = header("Auditorias registradas", "data/project.json", ctx) + bullets(
        ctx["project"].get("audits", []))
    return files
