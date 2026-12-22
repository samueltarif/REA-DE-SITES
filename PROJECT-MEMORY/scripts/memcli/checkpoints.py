"""Checkpoints de execução: registram o último estado persistido de uma missão
(feito, testes, pendências, ponto exato de retomada e impressão digital dos
arquivos tocados) para retomar após limite de tokens, queda, troca de IA,
reinício do computador ou perda de contexto. Nunca autoriza nem aprova nada."""
from __future__ import annotations

import hashlib
import json
from pathlib import Path

from . import config, store

KINDS = ("MANUAL", "AUTO_WORK_START", "AUTO_WORK_FINISH", "AUTO_MISSION_FINISH")
OPEN_MISSION_STATES = ("AUTORIZADA", "EM_EXECUCAO", "AGUARDANDO_VALIDACAO", "EM_REVISAO")


def _fingerprint(workspace: Path, rel: str) -> dict:
    path = workspace / rel.replace("\\", "/")
    if not path.exists():
        return {"path": rel, "exists": False}
    if path.is_dir():
        files = sorted(p for p in path.rglob("*") if p.is_file() and "__pycache__" not in p.parts)
        digest = hashlib.sha256()
        for p in files:
            digest.update(str(p.relative_to(path)).replace("\\", "/").encode())
            digest.update(p.read_bytes())
        return {"path": rel, "exists": True, "kind": "dir", "files": len(files),
                "sha256": digest.hexdigest()}
    return {"path": rel, "exists": True, "kind": "file", "bytes": path.stat().st_size,
            "sha256": hashlib.sha256(path.read_bytes()).hexdigest()}


def save(root: Path, agent: str, mission: str, step: str, resume: str,
         done: list[str] | None = None, pending: list[str] | None = None,
         tests: list[str] | None = None, files: list[str] | None = None,
         notes: str = "", kind: str = "MANUAL", workspace: Path | None = None) -> dict:
    if kind not in KINDS:
        raise ValueError(f"tipo de checkpoint inválido: {kind}")
    if not resume.strip():
        raise ValueError("informe o ponto exato de retomada (--resume)")
    workspace = workspace or config.workspace_root(root)
    from .validate import data_hash
    active = [w["id"] for w in store.load_all(root, "work")
              if w.get("status") == "ATIVO" and w.get("mission") == mission]
    rec = {"id": store.next_id(root, "checkpoints"), "mission": mission, "agent": agent,
           "at": store.now_iso(), "kind": kind, "step": step, "done": done or [],
           "pending": pending or [], "tests": tests or [], "resumePoint": resume,
           "notes": notes, "activeWork": active,
           "memoryRevision": store.load_meta(root).get("memoryRevision"),
           "dataHash": data_hash(root),
           "files": [_fingerprint(workspace, f) for f in files or []]}
    return store.save(root, "checkpoints", rec, agent, action="CHECKPOINT",
                      summary=f"{rec['id']} {mission}: {step}")


def auto(root: Path, agent: str, mission: str, kind: str, step: str, resume: str) -> dict | None:
    """Checkpoint automático em eventos do ciclo de vida; falha não bloqueia o evento."""
    try:
        return save(root, agent, mission, step, resume, kind=kind)
    except (OSError, ValueError, store.MemoryError_):
        return None


def all_for(root: Path, mission: str | None = None) -> list[dict]:
    recs = store.load_all(root, "checkpoints")
    recs = [c for c in recs if not mission or c["mission"] == mission]
    return sorted(recs, key=lambda c: (c["at"], c["id"]))


def latest(root: Path, mission: str | None = None) -> dict | None:
    recs = all_for(root, mission)
    return recs[-1] if recs else None


def _history_after(root: Path, at: str, own_id: str = "") -> list[dict]:
    path = config.data_dir(root) / "history.jsonl"
    if not path.exists():
        return []
    events = [json.loads(x) for x in path.read_text(encoding="utf-8").splitlines() if x.strip()]
    return [e for e in events if e["at"] > at and e["action"] not in ("BUILD", "EXPORT")
            and e.get("id") != own_id]


def _crash_signs(root: Path) -> list[str]:
    signs = [f"gravação interrompida: {p.relative_to(root).as_posix()}"
             for p in config.data_dir(root).rglob("*.tmp")]
    if (config.data_dir(root) / ".memory.lock").exists():
        signs.append("trava de escrita presente (processo encerrado durante gravação?)")
    return signs


def resume_report(root: Path, mission: str | None = None, workspace: Path | None = None) -> dict:
    """O que um agente novo precisa para retomar: último checkpoint, o que mudou
    depois dele (arquivos e memória), trabalho ativo e sinais de interrupção."""
    workspace = workspace or config.workspace_root(root)
    if not mission:
        open_ms = [m["id"] for m in store.load_all(root, "missions")
                   if m["state"] in OPEN_MISSION_STATES]
        recent = [c for c in all_for(root) if c["mission"] in open_ms]
        mission = recent[-1]["mission"] if recent else (open_ms[0] if len(open_ms) == 1 else None)
    ckp = latest(root, mission)
    changed = []
    for fp in (ckp or {}).get("files", []):
        now = _fingerprint(workspace, fp["path"])
        if now.get("sha256") != fp.get("sha256") or now["exists"] != fp["exists"]:
            changed.append(fp["path"])
    work = [w for w in store.load_all(root, "work") if w.get("status") == "ATIVO"
            and (not mission or w.get("mission") == mission)]
    return {"mission": mission, "checkpoint": ckp, "changedSince": changed,
            "memoryEventsSince": _history_after(root, ckp["at"], ckp["id"]) if ckp else [],
            "activeWork": work, "crashSigns": _crash_signs(root),
            "interrupted": bool(work) or bool(_crash_signs(root))}


def render_resume(rep: dict) -> str:
    ckp = rep["checkpoint"]
    lines = [f"RETOMADA — missão: {rep['mission'] or 'não identificada (informe --mission)'}"]
    if not ckp:
        lines.append("Nenhum checkpoint registrado para esta missão. Use o relatório da missão e "
                     "`memoria history` para reconstruir o estado.")
    else:
        lines += [f"Último checkpoint: {ckp['id']} em {ckp['at']} por {ckp['agent']} ({ckp['kind']})",
                  f"Etapa: {ckp['step']}", f"PONTO DE RETOMADA: {ckp['resumePoint']}"]
        for label, key in (("Feito", "done"), ("Testes", "tests"), ("Pendente", "pending")):
            lines += [f"{label}:"] + [f"  - {x}" for x in ckp.get(key) or ["(nada registrado)"]]
    lines.append("Arquivos alterados depois do checkpoint: "
                 + (", ".join(rep["changedSince"]) or "nenhum dos arquivos registrados"))
    lines.append(f"Eventos da memória depois do checkpoint: {len(rep['memoryEventsSince'])}")
    lines += [f"  - {e['at']} {e['agent']} {e['action']} {e.get('id') or ''}"
              for e in rep["memoryEventsSince"][-10:]]
    lines.append("Trabalho ativo: " + (", ".join(f"{w['id']} ({w['agent']})"
                                                  for w in rep["activeWork"]) or "nenhum"))
    lines += [f"SINAL DE INTERRUPÇÃO: {s}" for s in rep["crashSigns"]]
    lines.append("Antes de continuar: rode `memoria validate`, confira os arquivos alterados e "
                 "registre um novo checkpoint. Retomar não autoriza nenhuma missão nova.")
    return "\n".join(lines)


def current_doc(ctx: dict) -> str:
    """Conteúdo de CHECKPOINT-ATUAL.md (gerado)."""
    from .render_core import GENERATED_MARK
    recs = sorted(ctx["data"].get("checkpoints", []), key=lambda c: (c["at"], c["id"]))
    out = (f"{GENERATED_MARK}fonte = data/checkpoints -->\n# Checkpoint atual\n\n"
           f"> Revisão da memória {ctx['revision']} · hash-dados: {ctx['hash']} · gerado em {ctx['now']}\n"
           "> Retomada detalhada (compara arquivos e eventos posteriores): "
           "`memoria checkpoint resume [--mission <ID>]`.\n\n")
    if not recs:
        return out + "Nenhum checkpoint registrado.\n"
    last = recs[-1]
    out += (f"## Último checkpoint: {last['id']}\n\n- Missão: {last['mission']}\n- Agente: {last['agent']}\n"
            f"- Momento: {last['at']} ({last['kind']})\n- Etapa: {last['step']}\n"
            f"- **Ponto exato de retomada:** {last['resumePoint']}\n")
    for label, key in (("Feito", "done"), ("Testes", "tests"), ("Pendente", "pending")):
        out += f"\n### {label}\n" + "".join(f"- {x}\n" for x in last.get(key) or ["(nada registrado)"])
    files = "".join(f"- `{f['path']}` {f.get('sha256', 'ausente')[:12]}\n"
                    for f in last.get("files") or [])
    out += "\n### Arquivos registrados\n" + (files or "- (nenhum)\n")
    out += "\n## Checkpoints anteriores (últimos 10)\n" + "".join(
        f"- {c['id']} · {c['at']} · {c['mission']} · {c['agent']} · {c['step']}\n"
        for c in reversed(recs[-11:-1])) + ("" if len(recs) > 1 else "- (nenhum)\n")
    return out
