"""Armazenamento de registros: um arquivo JSON por registro, gravação atômica,
trava local recuperável, controle otimista de revisão e histórico append-only."""
from __future__ import annotations

import json
import os
import time
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path

from . import config


class MemoryError_(Exception):
    """Erro base da memória."""


class ConflictError(MemoryError_):
    """Outro agente gravou o registro depois da leitura (revisão divergente)."""


class CorruptRecordError(MemoryError_):
    """Arquivo JSON ilegível."""


class LockBusyError(MemoryError_):
    """Trava ocupada por outro processo dentro do prazo de validade."""


def now_iso() -> str:
    return datetime.now(timezone.utc).astimezone().isoformat(timespec="seconds")


def read_json(path: Path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        raise CorruptRecordError(f"JSON inválido em {path}: {exc}") from exc


def atomic_write_json(path: Path, payload, crash_after_temp: bool = False) -> None:
    """Grava em arquivo temporário, força disco e troca atomicamente (os.replace).
    `crash_after_temp` só existe para o teste de interrupção."""
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(path.name + ".tmp")
    text = json.dumps(payload, ensure_ascii=False, indent=2) + "\n"
    with open(tmp, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(text)
        fh.flush()
        os.fsync(fh.fileno())
    if crash_after_temp:
        raise MemoryError_("Interrupção simulada após gravar o temporário")
    os.replace(tmp, path)


def _lock_path(root: Path) -> Path:
    return config.data_dir(root) / ".memory.lock"


@contextmanager
def write_lock(root: Path, agent: str = "desconhecido", wait: float | None = None):
    """Trava exclusiva por arquivo (O_EXCL). Travas mais antigas que
    LOCK_STALE_SECONDS são consideradas abandonadas e removidas."""
    path = _lock_path(root)
    path.parent.mkdir(parents=True, exist_ok=True)
    deadline = time.monotonic() + (config.LOCK_WAIT_SECONDS if wait is None else wait)
    while True:
        try:
            fd = os.open(str(path), os.O_CREAT | os.O_EXCL | os.O_WRONLY)
            with os.fdopen(fd, "w", encoding="utf-8") as fh:
                json.dump({"pid": os.getpid(), "agent": agent, "at": now_iso(),
                           "epoch": time.time()}, fh)
            break
        except FileExistsError:
            if _lock_is_stale(path):
                _break_lock(root, path)
                continue
            if time.monotonic() >= deadline:
                raise LockBusyError(f"Memória travada por outro processo: {path}")
            time.sleep(0.2)
    try:
        yield
    finally:
        try:
            path.unlink()
        except FileNotFoundError:
            pass


def _lock_is_stale(path: Path) -> bool:
    try:
        info = json.loads(path.read_text(encoding="utf-8"))
        return time.time() - float(info.get("epoch", 0)) > config.LOCK_STALE_SECONDS
    except (OSError, ValueError):
        return time.time() - path.stat().st_mtime > config.LOCK_STALE_SECONDS


def _break_lock(root: Path, path: Path) -> None:
    try:
        path.unlink()
    except FileNotFoundError:
        return
    append_history(root, "LOCK_BREAK", "sistema", "Trava abandonada removida", None)


def record_path(root: Path, collection: str, record_id: str) -> Path:
    return config.collection_dir(root, collection) / config.safe_filename(record_id)


def load_all(root: Path, collection: str) -> list[dict]:
    folder = config.collection_dir(root, collection)
    if not folder.exists():
        return []
    return [read_json(p) for p in sorted(folder.glob("*.json"))]


def load_all_tolerant(root: Path, collection: str) -> tuple[list[dict], list[str]]:
    """Carrega o que for legível e devolve a lista de arquivos corrompidos."""
    folder = config.collection_dir(root, collection)
    good, bad = [], []
    for p in sorted(folder.glob("*.json")) if folder.exists() else []:
        try:
            good.append(read_json(p))
        except CorruptRecordError as exc:
            bad.append(str(exc))
    return good, bad


def get(root: Path, collection: str, record_id: str) -> dict | None:
    path = record_path(root, collection, record_id)
    return read_json(path) if path.exists() else None


def save(root: Path, collection: str, record: dict, agent: str,
         expected_rev: int | None = None, action: str = "SAVE",
         summary: str = "") -> dict:
    """Grava com verificação de revisão. Preserva a versão anterior em data/.versions."""
    rid = record["id"]
    with write_lock(root, agent):
        path = record_path(root, collection, rid)
        current = read_json(path) if path.exists() else None
        cur_rev = int(current.get("rev", 0)) if current else 0
        if expected_rev is not None and expected_rev != cur_rev:
            raise ConflictError(
                f"{rid}: revisão esperada {expected_rev}, atual {cur_rev}. Releia e repita.")
        if current:
            vpath = config.data_dir(root) / ".versions" / collection / \
                f"{config.safe_filename(rid)[:-5]}.r{cur_rev}.json"
            atomic_write_json(vpath, current)
        record = dict(record)
        record["rev"] = cur_rev + 1
        record["updatedAt"] = now_iso()
        record["updatedBy"] = agent
        atomic_write_json(path, record)
        bump_revision(root)
        append_history(root, action, agent, summary or f"{action} {rid}", rid)
    return record


def meta_path(root: Path) -> Path:
    return config.data_dir(root) / "meta.json"


def load_meta(root: Path) -> dict:
    path = meta_path(root)
    return read_json(path) if path.exists() else {"memoryRevision": 0}


def bump_revision(root: Path) -> int:
    meta = load_meta(root)
    meta["memoryRevision"] = int(meta.get("memoryRevision", 0)) + 1
    meta["updatedAt"] = now_iso()
    atomic_write_json(meta_path(root), meta)
    return meta["memoryRevision"]


def append_history(root: Path, action: str, agent: str, summary: str,
                   record_id: str | None) -> None:
    path = config.data_dir(root) / "history.jsonl"
    path.parent.mkdir(parents=True, exist_ok=True)
    line = json.dumps({"at": now_iso(), "action": action, "agent": agent,
                       "id": record_id, "summary": summary}, ensure_ascii=False)
    with open(path, "a", encoding="utf-8", newline="\n") as fh:
        fh.write(line + "\n")


def next_id(root: Path, collection: str, width: int = 4) -> str:
    prefix = config.prefix_of(collection)
    nums = []
    for rec in load_all_tolerant(root, collection)[0]:
        tail = str(rec.get("id", "")).removeprefix(prefix)
        if tail.isdigit():
            nums.append(int(tail))
    return f"{prefix}{(max(nums) + 1 if nums else 1):0{width}d}"
