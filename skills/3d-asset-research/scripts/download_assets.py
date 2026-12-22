"""Safe selective downloader with SHA-256 deduplication, 5 GB cap and license receipts."""

from __future__ import annotations
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))

import json
import ssl
import sys
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

from catalog_schema import (
    AssetRecord,
    can_allocate_bytes,
    export_catalog,
    find_duplicate_by_hash,
    is_safe_asset_member,
    sha256_file,
)

USER_AGENT = "REA-AssetResearch/1.0 (+local-noncommercial-audit)"
LIB_ROOT = Path(RAIZ + "/biblioteca-3d")
EVIDENCE_METRICS = Path(RAIZ + "/docs/missao-03-1a-asset-research/evidencias/metricas")
EVIDENCE_LICENSES = Path(RAIZ + "/docs/missao-03-1a-asset-research/evidencias/licencas")


def rel_ws(path) -> str:
    """Caminho relativo à raiz do projeto, para o catálogo valer em qualquer computador."""
    return Path(path).resolve().relative_to(Path(RAIZ).resolve()).as_posix()


def download_file(url: str, dest: Path) -> int:
    if not is_safe_asset_member(dest.name):
        raise ValueError(f"Blocked unsafe filename: {dest.name}")
    dest.parent.mkdir(parents=True, exist_ok=True)
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=60, context=ssl.create_default_context()) as resp:
        data = resp.read()
    dest.write_bytes(data)
    return len(data)


def _polyhaven_files(asset_id: str) -> dict[str, Any]:
    req = urllib.request.Request(f"https://api.polyhaven.com/files/{asset_id}", headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=25, context=ssl.create_default_context()) as resp:
        return json.loads(resp.read().decode("utf-8"))


def acquire_generant_cad(records: list[AssetRecord]) -> None:
    targets = [
        ("4GDR-500B", "Regulador de Pressão Generant 4GDR-500B (1/2\" FNPT)", "Regulators", "cad/4GDR-500B.STEP", "cad/4GDR-500B.glb"),
        ("4GDR-1000B", "Regulador de Pressão Generant 4GDR-1000B (1\" FNPT)", "Regulators", "cad/4GDR-1000B.STEP", "cad/4GDR-1000B.glb"),
        ("CRV-500B", "Válvula de Alívio Criogênica Generant CRV-500B", "Relief Valves", "cad/CRV-500B.STEP", "cad/CRV-500B.glb"),
        ("CRV-4", "Válvula de Alívio Criogênica Inox Generant CRV-4", "Relief Valves", "cad/CRV-4.STEP", "cad/CRV-4.glb"),
        ("PMV-2F", "Válvula Agulha Generant PMV-2F", "Needle Valves", "cad/PMV-2F.STEP", "cad/PMV-2F.glb"),
        ("CV-375", "Válvula de Retenção Generant CV-375", "Check Valves", "cad/CV-375.STEP", "cad/CV-375.glb"),
    ]
    now = datetime.now(timezone.utc).isoformat()
    for pid, title, cat, step_rel, glb_rel in targets:
        base_dir = LIB_ROOT / "modelos" / "fabricantes" / f"generant-{pid.lower()}"
        for ext, rel in (("STEP", step_rel), ("GLB", glb_rel)):
            url = f"https://www.generant.com/{rel}"
            dest = base_dir / f"{pid}.{ext.lower()}"
            try:
                size = dest.stat().st_size if dest.exists() else download_file(url, dest)
            except Exception as exc:
                print(f"WARN generant {pid} {ext}: {exc}")
                continue
            digest = sha256_file(dest)
            if find_duplicate_by_hash(records, digest) or not can_allocate_bytes(records, size):
                continue
            records.append(AssetRecord(
                id=f"cad-generant-{pid.lower()}-{ext.lower()}", nome=f"{title} [{ext}]", categoria=f"CAD/{cat}",
                fabricante="Generant", autor="Generant Engineering", plataforma="Generant Official CAD",
                url_pagina="https://www.generant.com/cad-models.html",
                licenca="Documento/CAD Oficial Fabricante (uso técnico/estudo)", url_licenca="https://www.generant.com/cad-models.html",
                classificacao_licenca="SOMENTE_ESTUDO", atribuicao_necessaria=False,
                permissao_comercial="Não explícita para redistribuição 3D pública sem autorização",
                permissao_webgl_interativo="Somente estudo interno (requer anuência comercial)",
                data_aquisicao=now, formato=ext, tamanho_bytes=size, sha256=digest,
                caminho_local=rel_ws(dest), observacoes="Download direto oficial sem login.", tags=["cad", "generant", ext.lower(), cat.lower()],
            ))


def _save_cc0_license_receipt(asset_id: str, platform: str, page_url: str, lic_url: str) -> None:
    text = f"Asset: {asset_id}\nPlatform: {platform}\nLicense: CC0 1.0 Universal (Public Domain)\nLicense URL: {lic_url}\nSource Page: {page_url}\n"
    for folder in (LIB_ROOT / "licencas", EVIDENCE_LICENSES):
        folder.mkdir(parents=True, exist_ok=True)
        (folder / f"{asset_id}-CC0.txt").write_text(text, encoding="utf-8")


def acquire_polyhaven_models(records: list[AssetRecord]) -> None:
    model_ids = ["Camera_01", "brass_blowtorch", "bench_vice_01", "alarm_clock_01"]
    now = datetime.now(timezone.utc).isoformat()
    for mid in model_ids:
        files = _polyhaven_files(mid)
        blend_block = files.get("blend", {}).get("2k", {}).get("blend") or next(iter(files.get("blend", {}).values()), {}).get("blend")
        gltf_block = files.get("gltf", {}).get("2k", {}).get("gltf") or next(iter(files.get("gltf", {}).values()), {}).get("gltf")
        dest_dir = LIB_ROOT / "modelos" / "artisticos" / mid.lower()
        for fmt, entry in (("BLEND", blend_block), ("GLTF", gltf_block)):
            if not entry:
                continue
            main_url = entry["url"]
            fname = Path(main_url.split("?")[0]).name
            main_dest = dest_dir / fname
            total_size = main_dest.stat().st_size if main_dest.exists() else download_file(main_url, main_dest)
            for inc_rel, inc_info in entry.get("include", {}).items():
                inc_dest = dest_dir / inc_rel
                if not inc_dest.exists():
                    total_size += download_file(inc_info["url"], inc_dest)
            digest = sha256_file(main_dest)
            if find_duplicate_by_hash(records, digest) or not can_allocate_bytes(records, total_size):
                continue
            _save_cc0_license_receipt(mid, "Poly Haven", f"https://polyhaven.com/a/{mid}", "https://polyhaven.com/license")
            records.append(AssetRecord(
                id=f"art-ph-{mid.lower()}-{fmt.lower()}", nome=f"Poly Haven {mid} ({fmt} + Texturas 2K)",
                categoria="Modelo Artístico", fabricante="Poly Haven", autor="Poly Haven Contributors", plataforma="Poly Haven",
                url_pagina=f"https://polyhaven.com/a/{mid}", licenca="CC0 1.0 Universal", url_licenca="https://polyhaven.com/license",
                classificacao_licenca="COMERCIAL_WEB_APROVADO", atribuicao_necessaria=False,
                permissao_comercial="Sim (CC0)", permissao_webgl_interativo="Sim (CC0)",
                data_aquisicao=now, formato=fmt, tamanho_bytes=total_size, sha256=digest, resolucao="2K",
                caminho_local=rel_ws(main_dest), observacoes="Conjunto completo com texturas PBR preservadas em pasta.",
                tags=["artistic", "cc0", "polyhaven", mid.lower()],
            ))


def acquire_polyhaven_hdris(records: list[AssetRecord]) -> None:
    hdris = [
        ("studio_small_09", "Estúdio Escuro Alto Contraste"),
        ("studio_small_08", "Estúdio Metais Controlado"),
        ("brown_photostudio_02", "Estúdio Quente Produto"),
        ("photo_studio_01", "Estúdio Claro Publicitário"),
        ("cayley_interior", "Iluminação Lateral Natural"),
        ("studio_small_03", "Softbox Suave Produto"),
    ]
    now = datetime.now(timezone.utc).isoformat()
    for hid, desc in hdris:
        files = _polyhaven_files(hid)
        hdr_entry = files.get("hdri", {}).get("2k", {}).get("hdr") or files.get("hdri", {}).get("2k", {}).get("exr")
        if not hdr_entry:
            continue
        url = hdr_entry["url"]
        ext = Path(url.split("?")[0]).suffix.lstrip(".").upper()
        dest = LIB_ROOT / "iluminacao" / "hdri" / f"{hid}_2k.{ext.lower()}"
        size = dest.stat().st_size if dest.exists() else download_file(url, dest)
        digest = sha256_file(dest)
        if find_duplicate_by_hash(records, digest) or not can_allocate_bytes(records, size):
            continue
        _save_cc0_license_receipt(hid, "Poly Haven HDRI", f"https://polyhaven.com/a/{hid}", "https://polyhaven.com/license")
        records.append(AssetRecord(
            id=f"hdri-ph-{hid}", nome=f"{hid} ({desc})", categoria="HDRI/Iluminação",
            fabricante="Poly Haven", autor="Greg Zaal / Poly Haven", plataforma="Poly Haven",
            url_pagina=f"https://polyhaven.com/a/{hid}", licenca="CC0 1.0 Universal", url_licenca="https://polyhaven.com/license",
            classificacao_licenca="COMERCIAL_WEB_APROVADO", atribuicao_necessaria=False,
            permissao_comercial="Sim (CC0)", permissao_webgl_interativo="Sim (CC0)",
            data_aquisicao=now, formato=ext, tamanho_bytes=size, sha256=digest, resolucao="2K",
            caminho_local=rel_ws(dest), tags=["hdri", "studio", "cc0"],
        ))


def main() -> None:
    records: list[AssetRecord] = []
    acquire_generant_cad(records)
    acquire_polyhaven_models(records)
    acquire_polyhaven_hdris(records)
    jpath, cpath = export_catalog(records, LIB_ROOT / "catalogos", EVIDENCE_METRICS)
    print(f"PARTIAL_DOWNLOAD_OK count={len(records)} json={jpath}")


if __name__ == "__main__":
    main()
