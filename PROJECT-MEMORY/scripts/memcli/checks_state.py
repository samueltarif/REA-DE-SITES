"""Verificações de governança: estados, aprovações, requisitos, erros, agentes,
consolidação dos documentos e próxima missão."""
from __future__ import annotations

import time
from datetime import date, datetime
from pathlib import Path

from . import config, states, store
from .checks_records import R

REQUIRED_DOCS = (
    "README.md", "00-LEIA-PRIMEIRO.md", "01-VISAO-E-OBJETIVOS.md",
    "02-REQUISITOS-OBRIGATORIOS.md", "03-REFERENCIAS-VISUAIS.md", "04-ARQUITETURA-ATUAL.md",
    "05-FERRAMENTAS-E-MCPS.md", "06-ROADMAP-COMPLETO.md", "07-ESTADO-ATUAL.md",
    "08-DECISOES-TECNICAS.md", "09-PADROES-DE-QUALIDADE.md", "10-RESPONSABILIDADES-IAS.md",
    "11-REGRAS-DE-DESENVOLVIMENTO.md", "12-CONTROLE-DE-CONSUMO.md", "13-PROXIMA-MISSAO.md",
    "14-PENDENCIAS-E-RISCOS.md", "15-PROTOCOLO-DE-APROVACAO.md", "CONTEXTO-RAPIDO.md",
    "CONTEXTO-PARA-CHATGPT.md", "CONTEXTO-PARA-CLAUDE.md", "CONTEXTO-PARA-ANTIGRAVITY.md",
    "planos-futuros/05.2-ALIMENTOS-E-FLUIDOS-VISCOSOS.md", "CONTEXTO-UNIVERSAL-IA.md",
    "PROTOCOLO-CONTINUIDADE-IA.md", "PROMPT-NOVA-SESSAO-UNIVERSAL.md", "CHECKPOINT-ATUAL.md",
)


def check_docs(root: Path) -> list[dict]:
    missing = [d for d in REQUIRED_DOCS if not (root / d).exists()]
    if missing:
        return [R("documentos", "FAIL", f"ausente: {d}") for d in missing]
    return [R("documentos", "PASS", f"{len(REQUIRED_DOCS)} documentos obrigatórios presentes")]


def check_missions(data: dict) -> list[dict]:
    out = []
    approvals = data["approvals"]
    for m in data["missions"]:
        mine = [a for a in approvals if a.get("mission") == m["id"]]
        ok_scopes = {a["scope"] for a in mine if a["decision"] != "REPROVADO"}
        tech = (m.get("technical") or {}).get("completedAt")
        hist = bool(m.get("historical"))
        level = "WARN" if hist else "FAIL"
        if (tech or m["state"] in states.STATE_REQUIRES_EVIDENCE) and not m.get("evidence"):
            out.append(R("missao-evidencia", level, f"{m['id']} concluída sem evidência"))
        if m["state"] == "APROVADA" and not ok_scopes & {"VISUAL", "COMERCIAL", "PLANEJAMENTO"}:
            out.append(R("missao-aprovacao", "FAIL", f"{m['id']} APROVADA sem aprovação humana registrada"))
        if m["state"] in states.EXECUTION_STATES and "INICIO" not in ok_scopes:
            msg = f"{m['id']} iniciada sem autorização registrada"
            out.append(R("missao-autorizacao", "WARN" if hist else "FAIL",
                         msg + (" (pendência histórica)" if hist else "")))
        if m["state"] in ("PLANEJADA", "AGUARDANDO_REVISAO_DO_PLANO") and tech:
            out.append(R("missao-estado", "FAIL", f"{m['id']} planejada com conclusão técnica"))
        review = (m.get("humanReview") or {}).get("status")
        if review == "REGISTRADA" and not mine:
            out.append(R("missao-estado", "FAIL", f"{m['id']} revisão humana sem registro APR"))
    for a in approvals:
        if a.get("approver") != config.HUMAN_APPROVER:
            out.append(R("aprovacao", "FAIL", f"{a['id']} aprovador não humano: {a.get('approver')}"))
        if len(str(a.get("evidence", "")).strip()) < 15:
            out.append(R("aprovacao", "FAIL", f"{a['id']} sem evidência explícita"))
    return out or [R("missoes", "PASS", "estados, autorizações e aprovações coerentes")]


def check_requirements(root: Path, data: dict) -> list[dict]:
    path = config.data_dir(root) / "requisitos-baseline.json"
    if not path.exists():
        return [R("requisitos", "FAIL", "baseline de requisitos obrigatórios ausente")]
    baseline = store.read_json(path).get("mandatory", [])
    current = {i["id"] for r in data["requirements"] for i in r.get("items", [])}
    allowed = " ".join(a.get("approvedScope", "") for a in data["approvals"]
                       if a.get("scope") == "ALTERACAO_REQUISITO" and a["decision"] != "REPROVADO")
    removed = [rid for rid in baseline if rid not in current and rid not in allowed]
    if removed:
        return [R("requisitos", "FAIL", f"requisito obrigatório removido sem aprovação: {r}")
                for r in removed]
    return [R("requisitos", "PASS", f"{len(baseline)} requisitos obrigatórios preservados")]


def check_decisions(data: dict) -> list[dict]:
    seen, out = {}, []
    for d in data["decisions"]:
        topic = d.get("topic")
        if d.get("status") == "ACEITA" and topic:
            if topic in seen:
                out.append(R("decisoes", "WARN", f"{seen[topic]} e {d['id']} aceitas no tema '{topic}'"))
            seen[topic] = d["id"]
    return out or [R("decisoes", "PASS", "sem decisões aceitas conflitantes")]


def check_errors(data: dict) -> list[dict]:
    out = []
    for e in data["errors"]:
        if e.get("status") == "CORRIGIDO" and not e.get("fixEvidence"):
            out.append(R("erros-correcao", "FAIL", f"{e['id']} corrigido sem evidência"))
        if e.get("status") == "CORRIGIDO" and not e.get("regressionTests"):
            out.append(R("erros-prevencao", "WARN", f"{e['id']} corrigido sem teste preventivo"))
        occ = len(e.get("occurrences") or [])
        if int(e.get("recurrenceCount", 0)) != max(occ - 1, 0):
            out.append(R("erros-reincidencia", "FAIL", f"{e['id']} reincidência não contabilizada"))
    return out or [R("erros", "PASS", "banco de erros coerente")]


def check_work(data: dict) -> list[dict]:
    active = [w for w in data["work"] if w.get("status") == "ATIVO"]
    out = []
    for i, a in enumerate(active):
        for b in active[i + 1:]:
            if a["agent"] == b["agent"]:
                continue
            shared = set(a.get("authorizedPaths", [])) & set(b.get("authorizedPaths", []))
            if shared:
                out.append(R("agentes", "WARN", f"{a['id']} e {b['id']} no mesmo escopo: {sorted(shared)}"))
    return out or [R("agentes", "PASS", f"{len(active)} trabalhos ativos sem sobreposição")]


def check_consolidation(root: Path, data_hash: str) -> list[dict]:
    out = []
    build = store.load_meta(root).get("lastBuild") or {}
    if build.get("dataHash") != data_hash:
        out.append(R("consolidacao", "WARN", "dados alterados após a última geração: rode 'build'"))
    for name in ("CONTEXTO-RAPIDO.md", "CONTEXTO-PARA-CHATGPT.md", "CONTEXTO-PARA-CLAUDE.md",
                 "CONTEXTO-PARA-ANTIGRAVITY.md", "CONTEXTO-UNIVERSAL-IA.md"):
        path = root / name
        if path.exists() and f"hash-dados: {data_hash}" not in path.read_text(encoding="utf-8")[:600]:
            out.append(R("contexto-desatualizado", "WARN", f"{name} gerado a partir de dados antigos"))
    reviewed = store.load_meta(root).get("lastHumanReviewOfMemory")
    if reviewed and (date.today() - datetime.fromisoformat(reviewed[:10]).date()).days > config.STALE_REVIEW_DAYS:
        out.append(R("dados-desatualizados", "WARN", f"memória sem revisão desde {reviewed[:10]}"))
    return out or [R("consolidacao", "PASS", "documentos e contextos atualizados")]


def check_next_mission(root: Path, data: dict, computed: dict | None) -> list[dict]:
    project = store.read_json(config.data_dir(root) / "project.json")
    declared = project.get("declaredNextMission")
    real = computed["id"] if computed else None
    if declared != real:
        return [R("proxima-missao", "FAIL", f"declarada {declared}, roadmap indica {real}")]
    return [R("proxima-missao", "PASS", f"próxima missão planejada: {real}")]


def check_residue(root: Path) -> list[dict]:
    out = [R("residuos", "WARN", f"temporário de gravação interrompida: {p.name}")
           for p in config.data_dir(root).rglob("*.tmp")]
    lock = config.data_dir(root) / ".memory.lock"
    if lock.exists() and time.time() - lock.stat().st_mtime > config.LOCK_STALE_SECONDS:
        out.append(R("residuos", "WARN", "trava abandonada (será removida na próxima escrita)"))
    return out or [R("residuos", "PASS", "sem temporários ou travas abandonadas")]
