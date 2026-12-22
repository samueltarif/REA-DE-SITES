"""Gera os contextos de retomada (rápido, ChatGPT, Claude, Antigravity) e os
prompts prontos para novas conversas."""
from __future__ import annotations

from . import checkpoints, missions, site_reqs
from .render_core import GENERATED_MARK, bullets, open_errors

AGENT_NOTES = {
    "CLAUDE": "Você é o Claude Code: engenharia gráfica, auditoria independente, validadores, "
              "automação, análise de GLB, otimização, diagnóstico, arquitetura, memória "
              "permanente e revisão técnica do trabalho do Antigravity.",
    "ANTIGRAVITY": "Você é o Antigravity: Blender MCP, FreeCAD, produção de modelos, materiais, "
                   "iluminação, acabamento artístico, renders, desenvolvimento visual, animações, "
                   "interfaces comerciais e revisão técnica quando o Claude implementa.",
    "CHATGPT": "Você é o ChatGPT: planejamento de missões, elaboração de prompts, revisão de "
               "resultados, auditoria comparativa, direção artística e visão geral. Você NÃO tem "
               "acesso ao disco D:; trabalhe com este documento e com os arquivos anexados.",
}


def _head(title: str, ctx: dict) -> str:
    return (f"{GENERATED_MARK}fonte = data/ -->\n# {title}\n\n"
            f"> Projeto: {ctx['project']['name']} · gerado em {ctx['now']} · "
            f"revisão da memória {ctx['revision']} · hash-dados: {ctx['hash']}\n"
            "> Se o hash não coincidir com `memoria status`, regenere com `memoria build`.\n\n")


def _state_block(ctx: dict) -> str:
    rows = []
    for m in ctx["data"]["missions"]:
        tech = "concluída tecnicamente" if (m.get("technical") or {}).get("completedAt") else ""
        review = (m.get("humanReview") or {}).get("status", "NAO_REGISTRADA")
        rows.append(f"{m['id']} {m['title']}: {m['state']}"
                    + (f" ({tech}; revisão humana {review})" if tech else ""))
    return "## Estado real das missões\n" + bullets(rows)


def _essentials(ctx: dict) -> str:
    p = ctx["project"]
    nxt = missions.computed_next(ctx["root"])
    act = missions.active(ctx["root"])
    pending = [m for m in ctx["data"]["missions"] if m["state"] == "AGUARDANDO_REVISAO_HUMANA"]
    crit = [e for e in open_errors(ctx) if e["severity"] == "P0"]
    out = f"## Identidade\n{p['identity']}\n\n## Objetivo\n{p['vision']['paragraphs'][0]}\n\n"
    out += "## Regras permanentes\n" + bullets(p["permanentRules"])
    out += ("\n" + site_reqs.block(p)) if site_reqs.spec(p) else ""
    out += "\n## Missão ativa\n" + bullets(f"{m['id']} {m['title']} ({m['state']}; "
                                            f"{', '.join(m.get('agents', []))})" for m in act)
    out += (f"\n## Próxima missão planejada por numeração (não autorizada)\n{nxt['id']} — {nxt['title']} "
            f"(fase {missions.phase_of(p, nxt['id'])})\n") if nxt else ""
    out += missions.phase_line(p)
    out += "\n## Bloqueios críticos (P0 abertos)\n" + bullets(f"{e['id']} {e['title']} — {e['status']}"
                                                            for e in crit)
    out += "\n## Aprovações humanas pendentes\n" + bullets(f"{m['id']} {m['title']}" for m in pending)
    out += f"\n## Próxima ação\n{p.get('nextAction')}\n"
    out += f"\n## Próximo passo autorizado\n{p.get('nextAuthorizedStep', '—')}\n"
    out += "\n## Prioridades atuais (Samuel)\n" + bullets(p.get("priorities"))
    last = checkpoints.latest(ctx["root"])
    out += ("\n## Último checkpoint\n" + (f"{last['id']} ({last['mission']}, {last['at']}): "
            f"{last['resumePoint']}\n" if last else "nenhum\n"))
    out += ("Protocolo obrigatório para qualquer IA: `PROTOCOLO-CONTINUIDADE-IA.md`; contexto "
            "universal: `CONTEXTO-UNIVERSAL-IA.md`; retomada: `memoria checkpoint resume`.\n")
    refs = [r for r in ctx["data"]["references"] if r["status"] == "APROVADA_PELO_USUARIO"]
    out += "\n## Referências estéticas aprovadas por Samuel\n" + bullets(f"{r['name']}: {r['url']}" for r in refs)
    out += "\n## Requisitos obrigatórios (grupos)\n" + bullets(
        f"{g['id']} {g['title']}: {len(g['items'])} itens" for g in ctx["data"]["requirements"])
    out += ("Líquidos, gases, vapor e VFX são obrigatórios (REQ-VFX). A Missão 05.2 (açaí e fluidos "
            "viscosos) tem plano próprio em planos-futuros/ e não pode ser esquecida.\n")
    out += "\n## Quem faz o quê\n" + bullets(f"{a['name']}: {', '.join(a['responsibilities'][:5])}"
                                             for a in ctx["data"]["agents"])
    out += "\n## Resultados recentes\n" + bullets(p.get("recentResults"))
    out += ("\n## Comandos essenciais (PowerShell, na raiz do projeto)\n```powershell\n"
            "& \"PROJECT-MEMORY\\memoria.cmd\" status\n"
            "& \"PROJECT-MEMORY\\memoria.cmd\" preflight --mission <ID>\n"
            "& \"PROJECT-MEMORY\\memoria.cmd\" validate\n```\n")
    return out


def _full(ctx: dict) -> str:
    p, d = ctx["project"], ctx["data"]
    out = "## Visão completa\n" + "\n\n".join(p["vision"]["paragraphs"]) + "\n\n"
    out += "### Automação pretendida (progressiva)\n" + "; ".join(p["vision"]["automationScope"]) + ".\n\n"
    out += "### Segmentos\n" + "; ".join(p["vision"]["segments"]) + ".\n\n"
    out += "## Requisitos obrigatórios (resumo integral por grupo)\n"
    for g in d["requirements"]:
        out += f"\n**{g['id']} — {g['title']}:** " + "; ".join(i["text"].rstrip(".") for i in g["items"]) + ".\n"
    out += "\n## Referências\n" + bullets(f"{r['name']} ({r['url']}): {r['status']} — {r.get('focus', '')}"
                                         for r in d["references"])
    out += "\n## Arquitetura resumida\n" + bullets(p["architectureSummary"])
    out += "\n" + _state_block(ctx)
    out += "\n## Resultados mais recentes\n" + bullets(p.get("recentResults"))
    crit = sorted([e for e in open_errors(ctx) if e["severity"] in ("P0", "P1")],
                  key=lambda e: (e["severity"], e["id"]))
    out += "\n## Erros críticos abertos (P0/P1)\n" + bullets(
        f"{e['id']} [{e['severity']}] {e['title']} — {e['status']}. Prevenção: {e.get('prevention') or '—'}"
        for e in crit)
    out += "\n## Decisões aceitas\n" + bullets(f"{x['id']} {x['title']}" for x in d["decisions"]
                                               if x["status"] == "ACEITA")
    out += "\n## Responsabilidades\n" + bullets(f"{a['name']}: {'; '.join(a['responsibilities'])}"
                                                 for a in d["agents"])
    return out


def _howto(agent: str) -> str:
    base = ("## Como recuperar mais informação\n"
            "- Nível 1 (sempre): `PROJECT-MEMORY/CONTEXTO-RAPIDO.md` e `00-LEIA-PRIMEIRO.md`.\n"
            "- Nível 2 (por tarefa): `memoria preflight --mission <ID>`, `memoria errors --tag <tag>`, "
            "`requisitos/`, `decisoes/INDICE.md`, `planos-futuros/`.\n"
            "- Nível 3 (histórico): `docs/` (auditorias e relatórios), `prompts/`, `historico/`.\n"
            "- Protocolo de aprovação: `15-PROTOCOLO-DE-APROVACAO.md`. Nunca registrar aprovação "
            "humana sem manifestação explícita de Samuel.\n")
    if agent == "CHATGPT":
        base += ("- Sem acesso ao disco: peça a Samuel o pacote `REA-SITES-CONTEXTO-*.zip` "
                 "(pasta `PROJECT-MEMORY/exports/`) ou arquivos específicos.\n")
    return base


def generate(ctx: dict) -> dict[str, str]:
    files = {"CONTEXTO-RAPIDO.md": _head("Contexto rápido (Nível 1)", ctx) + _essentials(ctx)
             + "\n" + _howto("ALL")}
    for agent, name in (("CHATGPT", "CHATGPT"), ("CLAUDE", "CLAUDE"), ("ANTIGRAVITY", "ANTIGRAVITY")):
        body = _head(f"Contexto para {name.title()}", ctx) + f"## Seu papel\n{AGENT_NOTES[agent]}\n\n"
        body += _essentials(ctx) + "\n" + _full(ctx) + "\n" + _howto(agent)
        files[f"CONTEXTO-PARA-{name}.md"] = body
    files.update(_prompts(ctx))
    return files


def _prompts(ctx: dict) -> dict[str, str]:
    act = ", ".join(f"{m['id']} ({m['state']})" for m in missions.active(ctx["root"])) or "nenhuma"
    common = (f"Projeto REA SITES — Premium 3D Studio. Responsável e aprovador final: Samuel Tarif. "
              f"Missões em andamento: {act}. Revisão da memória: {ctx['revision']} "
              f"(hash {ctx['hash']}). {site_reqs.prompt_line(ctx['project'])}")
    chat = (f"{common}\n\nAnexei CONTEXTO-PARA-CHATGPT.md (e, se necessário, o pacote "
            "REA-SITES-CONTEXTO-*.zip). Leia o contexto inteiro antes de responder. Regras: não "
            "presuma acesso ao meu disco; não trate missões futuras como autorizadas; não considere "
            "aprovação técnica de IA como minha aprovação; ao chegar a uma missão planejada, "
            "recupere o plano original e me pergunte se autorizo revisá-lo. Primeiro, resuma em até "
            "10 linhas o estado atual e as aprovações pendentes.")
    claude = (f"{common}\n\nAntes de qualquer ação: leia PROJECT-MEMORY/00-LEIA-PRIMEIRO.md e "
              "PROJECT-MEMORY/CONTEXTO-RAPIDO.md, siga skills/project-continuity/SKILL.md e rode "
              "`.\\PROJECT-MEMORY\\memoria.cmd status` e `.\\PROJECT-MEMORY\\memoria.cmd validate`. "
              "Verifique trabalho concorrente (`memoria agents`) e a retomada (`memoria checkpoint resume`). Registre checkpoints a cada etapa. Não inicie missão sem autorização "
              "registrada. Missão desta sessão: <descreva aqui>.")
    anti = (f"{common}\n\nAntes de qualquer ação: leia AGENTS.md, PROJECT-MEMORY/00-LEIA-PRIMEIRO.md "
            "e PROJECT-MEMORY/CONTEXTO-PARA-ANTIGRAVITY.md, siga a skill project-continuity e rode "
            "`.\\PROJECT-MEMORY\\memoria.cmd preflight --mission <ID>`. Registre seu escopo com "
            "`memoria work start` e checkpoints com `memoria checkpoint save` a cada etapa. Não registre aprovação humana. Missão desta sessão: <descreva aqui>.")
    wrap = lambda t, txt: (f"{GENERATED_MARK}fonte = data/ -->\n# {t}\n\nCopie o bloco abaixo e cole "
                           f"no início da nova conversa.\n\n```text\n{txt}\n```\n")
    return {"PROMPT-NOVA-CONVERSA-CHATGPT.md": wrap("Prompt — nova conversa no ChatGPT", chat),
            "PROMPT-NOVA-SESSAO-CLAUDE.md": wrap("Prompt — nova sessão no Claude Code", claude),
            "PROMPT-NOVA-SESSAO-ANTIGRAVITY.md": wrap("Prompt — nova sessão no Antigravity", anti)}
