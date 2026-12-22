"""Requisitos universais de TODOS os sites (Missão 00.1B, decisão de Samuel em PRM-0012):
idioma pt-BR integral e assinatura "Design e desenvolvimento por S. Tarif" no rodapé.

Fonte única: `data/project.json` (`universalSiteRequirements`) + grupos REQ-IDI e REQ-ASS.
Este módulo gera o bloco que entra em TODOS os contextos e prompts e verifica, a cada
`validate`, que os requisitos não desapareceram da fonte, dos contextos gerados, das regras
de desenvolvimento, dos critérios de aprovação e das instruções dos agentes."""
from __future__ import annotations

from pathlib import Path

from . import config, store

SIGNATURE = "Design e desenvolvimento por S. Tarif"
LANG = "pt-BR"
GROUPS = ("REQ-IDI", "REQ-ASS")
# Documentos que precisam citar o idioma e a assinatura (relativos à memória ou ao workspace).
GENERATED_DOCS = ("CONTEXTO-RAPIDO.md", "CONTEXTO-PARA-CHATGPT.md", "CONTEXTO-PARA-CLAUDE.md",
                  "CONTEXTO-PARA-ANTIGRAVITY.md", "CONTEXTO-UNIVERSAL-IA.md",
                  "PROMPT-NOVA-SESSAO-UNIVERSAL.md", "PROMPT-NOVA-CONVERSA-CHATGPT.md",
                  "PROMPT-NOVA-SESSAO-CLAUDE.md", "PROMPT-NOVA-SESSAO-ANTIGRAVITY.md",
                  "PROTOCOLO-CONTINUIDADE-IA.md", "02-REQUISITOS-OBRIGATORIOS.md")
HAND_DOCS = ("09-PADROES-DE-QUALIDADE.md", "11-REGRAS-DE-DESENVOLVIMENTO.md",
             "00-LEIA-PRIMEIRO.md")
WORKSPACE_DOCS = ("AGENTS.md", "CLAUDE.md", "skills/project-continuity/SKILL.md")


def spec(project: dict) -> dict:
    return project.get("universalSiteRequirements") or {}


def block(project: dict) -> str:
    """Bloco Markdown curto, repetido em todos os contextos e prompts."""
    s = spec(project)
    if not s:
        return ""
    out = ("## Requisitos universais de todos os sites (obrigatórios, Samuel Tarif)\n"
           f"- **Idioma ({s.get('language', LANG)}):** {s.get('languageRule')}\n"
           f"- **Assinatura:** \"{s.get('signature', SIGNATURE)}\" — {s.get('signatureRule')}\n")
    out += "".join(f"- {x}\n" for x in s.get("approvalCriteria", []))
    out += (f"- Verificação: `memoria validate` (presença na memória) e "
            f"`{s.get('checker', 'ferramentas/verificar-requisitos-site/')}` (no site). "
            f"Grupos: {', '.join(GROUPS)}. Evidência: {s.get('evidence')}.\n")
    return out


def prompt_line(project: dict) -> str:
    """Uma linha para prompts de nova sessão."""
    s = spec(project)
    if not s:
        return ""
    return (f"Requisitos universais de todo site: conteúdo integral em português brasileiro "
            f"(<html lang=\"{s.get('language', LANG)}\">) e a assinatura \""
            f"{s.get('signature', SIGNATURE)}\" no rodapé, visível em computador e celular.")


def _R(status: str, detail: str) -> dict:  # noqa: N802 - mesma forma de checks_records.R
    return {"check": "requisitos-universais", "status": status, "detail": detail}


def _baseline_ids(root: Path) -> list[str]:
    path = config.data_dir(root) / "requisitos-baseline.json"
    if not path.exists():
        return []
    return [i for i in store.read_json(path).get("mandatory", []) if i.startswith(GROUPS)]


def _missing_in(path: Path, terms: tuple[str, ...]) -> list[str]:
    if not path.exists():
        return ["arquivo ausente"]
    text = path.read_text(encoding="utf-8")
    return [t for t in terms if t not in text]


def check(root: Path, data: dict, workspace: Path | None = None) -> list[dict]:
    """FAIL se os requisitos universais sumirem de qualquer lugar obrigatório.
    Só se aplica depois que os IDs entram no baseline (memórias antigas e fictícias)."""
    if not _baseline_ids(root):
        return [_R("NOT_APPLICABLE", "requisitos universais ainda não registrados no baseline")]
    project = store.read_json(config.data_dir(root) / "project.json")
    s, out = spec(project), []
    if s.get("signature") != SIGNATURE or s.get("language") != LANG:
        out.append(_R("FAIL", "project.json sem universalSiteRequirements íntegro "
                      f"(assinatura exata '{SIGNATURE}' e idioma {LANG})"))
    groups = {g["id"]: g for g in data["requirements"]}
    for gid in GROUPS:
        items = (groups.get(gid) or {}).get("items", [])
        if not items or not all(i.get("mandatory") for i in items):
            out.append(_R("FAIL", f"grupo {gid} ausente, vazio ou com item não obrigatório"))
    if not any(SIGNATURE in i.get("text", "") for i in (groups.get("REQ-ASS") or {}).get("items", [])):
        out.append(_R("FAIL", "REQ-ASS não contém o texto exato da assinatura"))
    terms = (SIGNATURE, LANG)
    workspace = workspace or config.workspace_root(root)
    places = [(root / n, n) for n in GENERATED_DOCS + HAND_DOCS]
    places += [(workspace / n, n) for n in WORKSPACE_DOCS]
    for path, name in places:
        if name in WORKSPACE_DOCS and not path.exists():
            # Pacote portátil contém só a memória: instrução do workspace não verificável aqui.
            out.append(_R("NOT_VERIFIED", f"{name} fora desta cópia (pacote só da memória)"))
            continue
        missing = _missing_in(path, terms)
        if missing:
            out.append(_R("FAIL", f"{name}: falta {missing} (rode 'build' ou restaure o texto)"))
    full = (f"idioma {LANG} e assinatura presentes na fonte, em {len(places)} contextos/regras/"
            f"instruções e em {len(GROUPS)} grupos")
    if not out:
        return [_R("PASS", full)]
    if all(r["status"] == "NOT_VERIFIED" for r in out):
        return out + [_R("PASS", f"idioma {LANG} e assinatura presentes em tudo o que esta cópia contém")]
    return out
