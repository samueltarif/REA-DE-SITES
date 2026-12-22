"""Verificações de integridade de registros (JSON, esquema, IDs, referências, datas)."""
from __future__ import annotations

import re
from datetime import date
from pathlib import Path

from . import config, schema, store

PATH_PREFIXES = ("docs/", "3d-toolchain/", "premium-web-lab/", "PROJECT-MEMORY/",
                 "biblioteca-3d/", "skills/", "AGENTS.md", "CLAUDE.md", ".agents/",
                 "workspace.config.json", "premium-react-engine/", "referencias/")
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}")


def R(check: str, status: str, detail: str) -> dict:  # noqa: N802 - forma curta
    return {"check": check, "status": status, "detail": detail}


def load_everything(root: Path) -> tuple[dict[str, list[dict]], list[dict]]:
    data, results = {}, []
    for coll in config.COLLECTIONS:
        good, bad = store.load_all_tolerant(root, coll)
        data[coll] = good
        for msg in bad:
            results.append(R("json", "FAIL", msg))
    if not any(r["status"] == "FAIL" for r in results):
        results.append(R("json", "PASS", "todos os registros JSON são legíveis"))
    return data, results


def check_schema(data: dict) -> list[dict]:
    out = []
    for coll, recs in data.items():
        for rec in recs:
            for problem in schema.validate_record(coll, rec):
                out.append(R("esquema", "FAIL", f"{coll}/{rec.get('id')}: {problem}"))
    return out or [R("esquema", "PASS", "todos os registros respeitam o esquema")]


def check_ids(root: Path, data: dict) -> list[dict]:
    out, seen = [], {}
    for coll, recs in data.items():
        folder = config.collection_dir(root, coll)
        for path in sorted(folder.glob("*.json")) if folder.exists() else []:
            try:
                rid = store.read_json(path).get("id")
            except store.CorruptRecordError:
                continue
            if rid in seen:
                out.append(R("ids", "FAIL", f"ID duplicado {rid}: {seen[rid]} e {path.name}"))
            seen[rid] = path.name
            if path.name != config.safe_filename(str(rid)):
                out.append(R("ids", "FAIL", f"arquivo {path.name} não corresponde ao ID {rid}"))
            if not str(rid).startswith(config.prefix_of(coll)):
                out.append(R("ids", "FAIL", f"{rid} com prefixo inválido para {coll}"))
    return out or [R("ids", "PASS", f"{len(seen)} IDs únicos")]


def check_references(data: dict) -> list[dict]:
    ids = {r["id"] for recs in data.values() for r in recs if r.get("id")}
    fields = {"missions": ("dependencies", "relatedErrors", "approvalIds"),
              "errors": ("relatedErrors", "regressionTests"),
              "rules": ("errors", "tests", "missions"),
              "approvals": ("mission",), "validations": ("mission",),
              "work": ("mission",), "prompts": ("mission",),
              "tests": ("errors",), "decisions": ("supersedes",),
              "checkpoints": ("mission",)}
    out = []
    for coll, keys in fields.items():
        for rec in data.get(coll, []):
            for key in keys:
                values = rec.get(key) or []
                for ref in [values] if isinstance(values, str) else values:
                    if ref and ref not in ids:
                        out.append(R("referencias", "FAIL", f"{rec['id']}.{key} -> {ref} inexistente"))
    return out or [R("referencias", "PASS", "todas as referências entre registros existem")]


def check_evidence_paths(workspace: Path, data: dict) -> list[dict]:
    if not (workspace / "docs").exists():
        return [R("evidencias-locais", "NOT_VERIFIED",
                  "workspace original indisponível (ex.: pacote restaurado isolado)")]
    out, total = [], 0
    for coll in ("missions", "errors", "decisions", "tests", "rules"):
        for rec in data.get(coll, []):
            for key in ("evidence", "fixEvidence", "files", "reports"):
                for item in rec.get(key) or []:
                    text = str(item).split(" ")[0].split("#")[0].replace("\\", "/")
                    if not text.startswith(PATH_PREFIXES):
                        continue
                    total += 1
                    if not (workspace / text).exists():
                        out.append(R("evidencias-locais", "WARN", f"{rec['id']}: caminho ausente {text}"))
    return out or [R("evidencias-locais", "PASS", f"{total} caminhos locais conferidos")]


def check_dates(data: dict) -> list[dict]:
    out, today = [], date.today().isoformat()
    for coll, recs in data.items():
        for rec in recs:
            for key in ("date", "discoveredAt", "fixedAt", "observedAt"):
                value = rec.get(key)
                if not value or str(value).startswith(("DESCONHECIDA", "INFERIDA")):
                    continue
                if not DATE_RE.match(str(value)):
                    out.append(R("datas", "FAIL", f"{rec['id']}.{key} inválida: {value}"))
                elif str(value)[:10] > today:
                    out.append(R("datas", "FAIL", f"{rec['id']}.{key} no futuro: {value}"))
            disc, fixed = rec.get("discoveredAt"), rec.get("fixedAt")
            if disc and fixed and DATE_RE.match(str(disc)) and str(fixed)[:10] < str(disc)[:10]:
                out.append(R("datas", "FAIL", f"{rec['id']}: correção anterior à descoberta"))
    return out or [R("datas", "PASS", "datas consistentes")]


def check_markdown_links(root: Path, workspace: Path) -> list[dict]:
    link_re = re.compile(r"\]\(([^)#]+)(#[^)]*)?\)")
    out, total = [], 0
    base = str(root.resolve())
    has_workspace = (workspace / "docs").exists()
    for md in root.rglob("*.md"):
        if {"exports", ".versions"} & set(md.relative_to(root).parts):
            continue
        for target, _ in link_re.findall(md.read_text(encoding="utf-8", errors="replace")):
            if target.startswith(("http://", "https://", "file://", "mailto:")):
                continue
            path = (md.parent / target.replace("%20", " ")).resolve()
            if not str(path).startswith(base) and not has_workspace:
                continue  # link para o workspace: não verificável no pacote isolado
            total += 1
            if not path.exists():
                out.append(R("links", "FAIL", f"{md.relative_to(root)} -> {target}"))
    return out or [R("links", "PASS", f"{total} links internos válidos")]
