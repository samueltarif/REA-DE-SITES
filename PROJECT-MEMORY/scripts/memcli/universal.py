"""Memória universal independente de fornecedor: contexto, prompt, protocolo e
checkpoint para QUALQUER agente de IA (inclusive desconhecido), gerados da mesma
fonte central (data/) para evitar duplicação e divergência."""
from __future__ import annotations

from . import checkpoints, missions, site_reqs
from .render_core import GENERATED_MARK, bullets, open_errors, table

MEM = "PROJECT-MEMORY"


def _head(title: str, ctx: dict) -> str:
    return (f"{GENERATED_MARK}fonte = data/ -->\n# {title}\n\n"
            f"> Projeto: {ctx['project']['name']} · gerado em {ctx['now']} · "
            f"revisão da memória {ctx['revision']} · hash-dados: {ctx['hash']}\n"
            "> Documento autossuficiente para qualquer IA, sem histórico de conversa. "
            "Se o hash divergir de `memoria status`, rode `memoria build`.\n\n")


def _mission_rows(ctx: dict) -> list[list]:
    rows = []
    for m in ctx["data"]["missions"]:
        tech = "sim" if (m.get("technical") or {}).get("completedAt") else "não"
        review = (m.get("humanReview") or {}).get("status", "NAO_REGISTRADA")
        auth = (m.get("authorization") or {}).get("status", "NAO_REGISTRADA")
        rows.append([m["id"], m["title"], m["state"], tech, review, auth])
    return rows


def _tech(p: dict) -> str:
    t = p.get("techDirection") or {}
    if not t:
        return "- (não registrada)\n"
    out = (f"- Decisão: {t.get('summary')} ({t.get('status')}; {t.get('decidedBy')}, "
           f"{t.get('date')}; {t.get('evidence')})\n")
    out += f"- Pilha principal: {', '.join(t.get('stack', []))}.\n"
    out += f"- Base de código: {t.get('base')}\n"
    out += "".join(f"- Preservado: {x}\n" for x in t.get("preserved", []))
    out += "".join(f"- Limite: {x}\n" for x in t.get("limits", []))
    return out


def _portfolio(p: dict) -> str:
    pp = p.get("portfolioProposal") or {}
    if not pp:
        return "- (nenhuma)\n"
    out = f"Situação: **{pp.get('status')}** — {pp.get('note', '')}\n\n"
    return out + table(["Site", "Segmento", "Inspiração de qualidade", "Foco técnico"],
                       [[s["id"], s["segment"], s.get("inspiration"), s.get("focus")]
                        for s in pp.get("sites", [])])


def context_doc(ctx: dict) -> str:
    p, d = ctx["project"], ctx["data"]
    last = checkpoints.latest(ctx["root"])
    act = missions.active(ctx["root"])
    nxt = missions.computed_next(ctx["root"])
    out = _head("Contexto universal para qualquer IA", ctx)
    out += ("## Como usar\nLeia este arquivo inteiro antes de agir. Depois siga "
            "[PROTOCOLO-CONTINUIDADE-IA.md](PROTOCOLO-CONTINUIDADE-IA.md) e confira "
            "[CHECKPOINT-ATUAL.md](CHECKPOINT-ATUAL.md). Sem acesso ao disco, peça a Samuel o pacote "
            "`PROJECT-MEMORY/exports/REA-SITES-CONTEXTO-*.zip`.\n\n")
    out += f"## Identidade\n{p['identity']}\n\n## Objetivo comercial\n"
    out += "\n\n".join(p["vision"]["paragraphs"]) + "\n\n"
    out += "## Prioridades atuais (decididas por Samuel)\n" + bullets(p.get("priorities"))
    out += "\n## Direção tecnológica\n" + _tech(p)
    out += "\n## Arquitetura atual\n" + bullets(p["architectureSummary"])
    out += "\n## Estado das missões\n" + table(
        ["ID", "Missão", "Estado", "Técnica", "Revisão humana", "Autorização"], _mission_rows(ctx))
    out += "\nEm andamento: " + (", ".join(m["id"] for m in act) or "nenhuma") + ".\n"
    out += (f"Próxima planejada por numeração (NÃO autorizada): {nxt['id']} — {nxt['title']} "
            f"(fase {missions.phase_of(p, nxt['id'])}).\n") if nxt else ""
    out += missions.phase_line(p)
    crit = sorted([e for e in open_errors(ctx) if e["severity"] in ("P0", "P1")],
                  key=lambda e: (e["severity"], e["id"]))
    out += "\n## Erros conhecidos (P0/P1 abertos)\n" + bullets(
        f"{e['id']} [{e['severity']}/{e['classification']}] {e['title']} — {e['status']}" for e in crit)
    out += ("Banco completo (inclui P2/P3, hipóteses e soluções): "
            "[erros-e-solucoes/INDICE.md](erros-e-solucoes/INDICE.md).\n")
    out += "\n## Direção artística\n" + bullets(p["visualDirection"])
    out += "\n### Objetivos artísticos permanentes\n" + bullets(p.get("artisticObjectives"))
    out += "\n## Planejamento dos sites demonstrativos\n" + _portfolio(p)
    out += ("\nRequisitos do açaí: 28 itens obrigatórios em REQ-ACAI (Missão 05.2), preservados "
            "integralmente.\n")
    out += ("\n" + site_reqs.block(p)) if site_reqs.spec(p) else ""
    out += "\n## Restrições\n" + bullets(p["permanentRules"]) + bullets(p.get("prototypingRules"))
    out += "\n## Último checkpoint\n"
    out += (f"{last['id']} · missão {last['mission']} · {last['at']} · {last['agent']}\n\n"
            f"Etapa: {last['step']}\n\nPonto de retomada: {last['resumePoint']}\n"
            if last else "Nenhum checkpoint registrado.\n")
    out += f"\n## Próximo passo autorizado\n{p.get('nextAuthorizedStep', '—')}\n"
    out += "\n## Decisões que aguardam Samuel\n" + bullets(p.get("pendingSamuelDecisions"))
    out += bullets(f"{x['id']} {x['title']} (PROPOSTA)" for x in d["decisions"]
                   if x["status"] == "PROPOSTA")
    out += ("\n## Onde aprofundar\n- Roadmap proposto e matriz: "
            "[16-DIRECAO-ESTRATEGICA-E-ROADMAP-PROPOSTO.md](16-DIRECAO-ESTRATEGICA-E-ROADMAP-PROPOSTO.md)\n"
            "- Requisitos: [02-REQUISITOS-OBRIGATORIOS.md](02-REQUISITOS-OBRIGATORIOS.md) · decisões: "
            "[decisoes/INDICE.md](decisoes/INDICE.md) · aprovações: "
            "[15-PROTOCOLO-DE-APROVACAO.md](15-PROTOCOLO-DE-APROVACAO.md)\n"
            "- Relatórios técnicos: `docs\\` (um diretório por missão).\n")
    return out


def protocol_doc(ctx: dict) -> str:
    proto = ctx["project"].get("aiProtocol") or {}
    out = _head("Protocolo de continuidade para qualquer IA", ctx)
    out += ("Obrigatório para Claude Code, Antigravity, ChatGPT e qualquer agente novo. Fonte: "
            "`data/project.json` (`aiProtocol`). Comandos em PowerShell; no Git Bash use "
            "`python -X utf8 PROJECT-MEMORY/scripts/memoria.py <comando>`.\n")
    for key, title in (("start", "1. Ao iniciar"), ("during", "2. Durante a execução"),
                       ("onError", "3. Ao encontrar um erro"), ("finish", "4. Ao finalizar"),
                       ("interrupted", "5. Retomar após interrupção"),
                       ("never", "6. Nunca")):
        out += f"\n## {title}\n" + "".join(f"{i}. {s}\n" for i, s in enumerate(proto.get(key, []), 1))
    out += ("\n" + site_reqs.block(ctx["project"])) if site_reqs.spec(ctx["project"]) else ""
    out += ("\n## Agente sem acesso ao disco (ex.: ChatGPT)\nTrabalhe com "
            "CONTEXTO-UNIVERSAL-IA.md e com o pacote ZIP. Devolva a Samuel, em texto, o que deve ser "
            "registrado (erros, decisões, checkpoints); um agente com acesso ao disco registra pela CLI.\n")
    return out


def prompt_doc(ctx: dict) -> str:
    act = ", ".join(f"{m['id']} ({m['state']})" for m in missions.active(ctx["root"])) or "nenhuma"
    text = (f"Você vai trabalhar no projeto REA SITES — Premium 3D Studio (responsável e aprovador "
            f"final: Samuel Tarif). Memória revisão {ctx['revision']}, hash {ctx['hash']}. Missões em "
            f"andamento: {act}.\n\n"
            "Se tiver acesso ao disco: abra a raiz do projeto e leia AGENTS.md, depois "
            "PROJECT-MEMORY\\CONTEXTO-UNIVERSAL-IA.md, PROJECT-MEMORY\\PROTOCOLO-CONTINUIDADE-IA.md e "
            "PROJECT-MEMORY\\CHECKPOINT-ATUAL.md. Rode:\n"
            f"  & \"{MEM}\\memoria.cmd\" status\n  & \"{MEM}\\memoria.cmd\" validate\n"
            f"  & \"{MEM}\\memoria.cmd\" agents\n  & \"{MEM}\\memoria.cmd\" checkpoint resume\n"
            "Se NÃO tiver acesso ao disco: peça a Samuel o arquivo CONTEXTO-UNIVERSAL-IA.md (ou o "
            "pacote REA-SITES-CONTEXTO-*.zip) e trabalhe só com ele.\n\n"
            "Regras: não presuma aprovação de Samuel; validação técnica de IA não é aprovação; "
            "missões futuras não estão autorizadas; registre checkpoints durante a execução; "
            "registre erros e soluções; ao terminar, peça revisão humana e não inicie a missão "
            "seguinte. " + site_reqs.prompt_line(ctx["project"]) + " Primeiro, responda em até "
            "12 linhas: objetivo comercial, arquitetura atual, "
            "estado das missões, erros críticos, direção artística, planejamento dos sites "
            "demonstrativos, restrições, último checkpoint e próximo passo autorizado.\n\n"
            "Missão desta sessão: <descreva aqui>.")
    return (f"{GENERATED_MARK}fonte = data/ -->\n# Prompt universal — nova sessão de qualquer IA\n\n"
            "Copie o bloco abaixo e cole no início da conversa com qualquer agente.\n\n"
            f"```text\n{text}\n```\n")


def generate(ctx: dict) -> dict[str, str]:
    return {"CONTEXTO-UNIVERSAL-IA.md": context_doc(ctx),
            "PROTOCOLO-CONTINUIDADE-IA.md": protocol_doc(ctx),
            "PROMPT-NOVA-SESSAO-UNIVERSAL.md": prompt_doc(ctx),
            "CHECKPOINT-ATUAL.md": checkpoints.current_doc(ctx)}
