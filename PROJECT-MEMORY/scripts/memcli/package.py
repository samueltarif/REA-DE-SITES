"""Pacote portátil de contexto (ZIP + manifesto SHA-256), verificação e teste de
recuperação isolado. Nunca faz upload: o compartilhamento é manual."""
from __future__ import annotations

import fnmatch
import hashlib
import json
import tempfile
import zipfile
from datetime import datetime
from pathlib import Path

from . import store
from .validate import data_hash

EXCLUDED_DIRS = {"exports", "__pycache__", ".pytest_cache", "node_modules", ".git"}
SENSITIVE = ("*.env", ".env*", "*.key", "*.pem", "*.pfx", "*.p12", "id_rsa*", "*cookie*",
             "*token*", "*secret*", "*credential*", "*senha*", "*password*")
EXCLUDED_EXT = {".glb", ".gltf", ".blend", ".fcstd", ".step", ".stp", ".png", ".jpg",
                ".jpeg", ".exr", ".hdr", ".ktx2", ".webm", ".mp4", ".zip", ".tmp", ".lock"}
MAX_FILE_BYTES = 5 * 1024 * 1024
MANIFEST = "MANIFESTO.json"


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with open(path, "rb") as fh:
        for chunk in iter(lambda: fh.read(65536), b""):
            digest.update(chunk)
    return digest.hexdigest()


def is_excluded(rel: Path, path: Path) -> str | None:
    if set(rel.parts) & EXCLUDED_DIRS:
        return "pasta excluída"
    name = rel.name.lower()
    if any(fnmatch.fnmatch(name, pat) for pat in SENSITIVE):
        return "padrão sensível"
    if path.suffix.lower() in EXCLUDED_EXT or name.endswith(".lock"):
        return "binário/pesado ou temporário"
    if path.stat().st_size > MAX_FILE_BYTES:
        return "acima de 5 MB"
    return None


def collect(root: Path) -> tuple[list[Path], list[dict]]:
    included, skipped = [], []
    for path in sorted(p for p in root.rglob("*") if p.is_file()):
        rel = path.relative_to(root)
        reason = is_excluded(rel, path)
        if reason:
            skipped.append({"path": rel.as_posix(), "reason": reason})
        else:
            included.append(path)
    return included, skipped


def export(root: Path, dest_dir: Path | None = None, stamp: str | None = None) -> Path:
    dest_dir = dest_dir or root / "exports"
    dest_dir.mkdir(parents=True, exist_ok=True)
    stamp = stamp or datetime.now().strftime("%Y-%m-%d-%H%M")
    target = dest_dir / f"REA-SITES-CONTEXTO-{stamp}.zip"
    files, skipped = collect(root)
    entries = [{"path": p.relative_to(root).as_posix(), "bytes": p.stat().st_size,
                "sha256": sha256_file(p)} for p in files]
    manifest = {"createdAt": store.now_iso(), "dataHash": data_hash(root),
                "memoryRevision": store.load_meta(root).get("memoryRevision"),
                "files": entries, "skipped": skipped,
                "note": "Backup no mesmo disco não protege contra perda física do computador."}
    tmp = target.with_suffix(".zip.tmp")
    with zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as zf:
        for p, e in zip(files, entries):
            zf.write(p, "PROJECT-MEMORY/" + e["path"])
        zf.writestr("PROJECT-MEMORY/" + MANIFEST, json.dumps(manifest, ensure_ascii=False, indent=1))
    tmp.replace(target)
    target.with_name(target.name + ".sha256").write_text(
        f"{sha256_file(target)}  {target.name}\n", encoding="utf-8")
    store.append_history(root, "EXPORT", "cli", f"pacote {target.name} ({len(entries)} arquivos)", None)
    return target


def verify(zip_path: Path) -> dict:
    problems = []
    side = zip_path.with_name(zip_path.name + ".sha256")
    if side.exists() and side.read_text(encoding="utf-8").split()[0] != sha256_file(zip_path):
        problems.append("hash do ZIP diverge do arquivo .sha256")
    with zipfile.ZipFile(zip_path) as zf:
        manifest = json.loads(zf.read("PROJECT-MEMORY/" + MANIFEST))
        for e in manifest["files"]:
            try:
                blob = zf.read("PROJECT-MEMORY/" + e["path"])
            except KeyError:
                problems.append(f"ausente: {e['path']}")
                continue
            if hashlib.sha256(blob).hexdigest() != e["sha256"]:
                problems.append(f"hash divergente: {e['path']}")
        leaked = [n for n in zf.namelist()
                  if any(fnmatch.fnmatch(Path(n).name.lower(), p) for p in SENSITIVE)]
    problems += [f"arquivo sensível no pacote: {n}" for n in leaked]
    return {"ok": not problems, "files": len(manifest["files"]), "problems": problems,
            "dataHash": manifest["dataHash"]}


def restore_test(zip_path: Path, keep: bool = False) -> dict:
    """Extrai em diretório temporário isolado (com espaços no nome) e valida lá."""
    from . import validate
    check = verify(zip_path)
    base = Path(tempfile.mkdtemp(prefix="REA SITES restauracao "))
    with zipfile.ZipFile(zip_path) as zf:
        for name in zf.namelist():
            dest = (base / name).resolve()
            if not str(dest).startswith(str(base.resolve())):
                raise ValueError(f"caminho inseguro no ZIP: {name}")
        zf.extractall(base)
    restored = base / "PROJECT-MEMORY"
    results = validate.run(restored, workspace=base)
    summary = validate.summarize(results)
    same_hash = data_hash(restored) == check["dataHash"]
    if not keep:
        import shutil
        shutil.rmtree(base, ignore_errors=True)
    return {"integrity": check, "validation": summary, "dataHashMatches": same_hash,
            "location": str(restored), "kept": keep,
            "fails": [r for r in results if r["status"] == "FAIL"]}
