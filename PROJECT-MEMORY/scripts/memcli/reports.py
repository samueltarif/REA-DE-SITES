"""Relatórios de texto curtos para o terminal (status, roadmap, riscos, agentes...)."""
from __future__ import annotations

import json
import sys
from pathlib import Path

from . import config, errors_db, missions, states, store
from .render_core import mission_label
from .validate import data_hash


def status(root: Path) -> str:
    meta = store.load_meta(root)
    project = store.read_json(config.data_dir(root) / "project.json")
    ms = missions.ordered(root)
    errs = errors_db.load(root)
    open_ = [e for e in errs if e["status"] in states.OPEN_ERROR_STATUS]
    nxt = missions.computed_next(root)
    lines = [f"{project['name']} — responsável: {project['owner']}",
             f"Revisão da memória: {meta.get('memoryRevision')} · hash-dados: {data_hash(root)} "
             f"· última geração: {(meta.get('lastBuild') or {}).get('at', 'nunca')}",
             f"Missões: {len(ms)} · concluídas tecnicamente: "
             f"{sum(bool((m.get('technical') or {}).get('completedAt')) for m in ms)} · "
             f"aprovadas por Samuel (registradas): "
             f"{sum((m.get('humanReview') or {}).get('status') == 'REGISTRADA' for m in ms)}",
             "Em andamento:"]
    lines += [f"  - {m['id']} {m['title']} [{m['state']}] ({', '.join(m.get('agents', []))})"
              for m in missions.active(root)] or ["  - nenhuma"]
    lines.append(f"Próxima planejada por numeração (não autorizada): {nxt['id']} {nxt['title']} "
                 f"(fase {missions.phase_of(project, nxt['id'])})" if nxt else "Próxima: nenhuma planejada")
    lines.append(missions.phase_line(project).strip() or "Fases: roadmap sem ordem registrada")
    lines.append(f"Erros abertos: {len(open_)}/{len(errs)} · P0 abertos: "
                 f"{sum(e['severity'] == 'P0' for e in open_)}")
    lines.append(f"Próxima ação: {project.get('nextAction')}")
    return "\n".join(lines)


def roadmap(root: Path) -> str:
    return "\n".join(f"{m['id']:<14} {m['title'][:58]:<58} {mission_label(m)}"
                     for m in missions.ordered(root))


def risks(root: Path) -> str:
    lines = ["Regras de prevenção (riscos de regressão):"]
    lines += [f"  {r['id']} {r['title']} — categorias: {', '.join(r['categories'])}"
              for r in store.load_all(root, "rules")]
    lines.append("\nRiscos e limitações registrados no banco de erros:")
    lines += [f"  {errors_db.one_line(e)}" for e in errors_db.load(root)
              if e["classification"] in ("RISCO", "LIMITACAO_EXTERNA")]
    return "\n".join(lines)


def agents(root: Path) -> str:
    lines = ["Agentes e responsabilidades:"]
    for a in store.load_all(root, "agents"):
        lines.append(f"  {a['id']} {a['name']} ({a['kind']}): {'; '.join(a['responsibilities'][:4])}...")
    lines.append("\nTrabalho registrado:")
    for w in store.load_all(root, "work"):
        lines.append(f"  {w['id']} {w['agent']} · {w['mission']} · {w['status']} · início "
                     f"{w.get('startedAt')} · última atualização {w.get('updatedAt')}")
        lines.append(f"      arquivos autorizados: {', '.join(w['authorizedPaths'])}")
    return "\n".join(lines)


def decisions(root: Path) -> str:
    return "\n".join(f"{d['id']} [{d['status']}] {d['title']} ({d['date']})"
                     for d in store.load_all(root, "decisions"))


def history(root: Path, limit: int = 25) -> str:
    path = config.data_dir(root) / "history.jsonl"
    rows = path.read_text(encoding="utf-8").splitlines()[-limit:] if path.exists() else []
    return "\n".join(f"{e['at']} {e['agent']:<14} {e['action']:<18} {e.get('id') or '':<12} "
                     f"{e['summary']}" for e in map(json.loads, rows)) or "sem histórico"


def doctor(root: Path, fix: bool = False) -> str:
    lines = [f"Python {sys.version.split()[0]} em {sys.executable}",
             f"Memória: {root}", f"Workspace: {config.workspace_root(root)}"]
    for coll in config.COLLECTIONS:
        folder = config.collection_dir(root, coll)
        lines.append(f"  {'OK ' if folder.exists() else 'FALTA'} data/{folder.name}")
    temps = list(config.data_dir(root).rglob("*.tmp"))
    lines.append(f"Temporários de gravação interrompida: {len(temps)}")
    if fix:
        for t in temps:
            t.unlink()
            lines.append(f"  removido {t.name} (o arquivo original permaneceu íntegro)")
    lock = config.data_dir(root) / ".memory.lock"
    lines.append(f"Trava ativa: {'sim' if lock.exists() else 'não'}")
    bad = []
    for coll in config.COLLECTIONS:
        bad += store.load_all_tolerant(root, coll)[1]
    lines.append(f"JSON corrompidos: {len(bad)}")
    lines += [f"  {b}" for b in bad]
    if bad:
        lines.append("  Recuperação: restaure a versão anterior em data/.versions/ ou do último "
                     "pacote em exports/ (ver docs 09-BACKUP-E-RECUPERACAO).")
    over = []
    for py in (root / "scripts").rglob("*.py"):
        n = len(py.read_text(encoding="utf-8").splitlines())
        if n > 200:
            over.append(f"{py.name}: {n}")
    for py in (root / "tests").rglob("*.py"):
        n = len(py.read_text(encoding="utf-8").splitlines())
        if n > 200:
            over.append(f"{py.name}: {n}")
    lines.append(f"Arquivos de lógica acima de 200 linhas: {len(over)} {over or ''}")
    return "\n".join(lines)
