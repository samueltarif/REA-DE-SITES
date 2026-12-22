"""Acquires CC0 PBR materials, VFX texture packs and consolidates the full master catalog."""

from __future__ import annotations

import json
import ssl
import sys
import urllib.request
import zipfile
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
from download_assets import (
    EVIDENCE_LICENSES,
    EVIDENCE_METRICS,
    LIB_ROOT,
    rel_ws,
    USER_AGENT,
    _save_cc0_license_receipt,
    acquire_generant_cad,
    acquire_polyhaven_hdris,
    acquire_polyhaven_models,
    download_file,
)


def _fetch_ambientcg_zip_url(asset_id: str, attr_pref: str = "2K-JPG") -> tuple[str, str]:
    url = f"https://ambientcg.com/api/v2/full_json?id={asset_id}&include=downloadData"
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=20, context=ssl.create_default_context()) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    found = data.get("foundAssets", [])
    if not found:
        raise ValueError(f"ambientCG asset not found: {asset_id}")
    downloads = found[0].get("downloadFolders", {}).get("default", {}).get("downloadFiletypeCategories", {}).get("zip", {}).get("downloads", [])
    for item in downloads:
        if item.get("attribute") == attr_pref:
            return item["downloadLink"], attr_pref
    if downloads:
        return downloads[0]["downloadLink"], downloads[0].get("attribute", "unknown")
    raise ValueError(f"No zip downloads for {asset_id}")


def _safe_extract_zip(zip_path: Path, target_dir: Path) -> list[str]:
    target_dir.mkdir(parents=True, exist_ok=True)
    extracted: list[str] = []
    with zipfile.ZipFile(zip_path, "r") as zf:
        for info in zf.infolist():
            if info.is_dir():
                continue
            if not is_safe_asset_member(info.filename):
                raise ValueError(f"Blocked unsafe zip member {info.filename} in {zip_path.name}")
            out_file = (target_dir / info.filename).resolve()
            if not str(out_file).startswith(str(target_dir.resolve())):
                raise ValueError(f"Blocked traversal in {info.filename}")
            out_file.parent.mkdir(parents=True, exist_ok=True)
            out_file.write_bytes(zf.read(info.filename))
            extracted.append(str(out_file))
    return extracted


def acquire_ambientcg_packs(records: list[AssetRecord]) -> None:
    specs = [
        ("Metal049A", "Aço Inox Escovado (AmbientCG Metal049A)", "PBR/Metal", "metais", "texturas/originais/metal049a", ["brushed", "stainless", "metal"]),
        ("Metal032", "Aço Usinado Escovado Fino (AmbientCG Metal032)", "PBR/Metal", "metais", "texturas/originais/metal032", ["machined", "steel", "metal"]),
        ("Metal009", "Aço com Microarranhões (AmbientCG Metal009)", "PBR/Metal", "metais", "texturas/originais/metal009", ["scratches", "steel", "metal"]),
        ("Metal038", "Aço Galvanizado Industrial (AmbientCG Metal038)", "PBR/Metal", "metais", "texturas/originais/metal038", ["galvanized", "steel"]),
        ("Metal007", "Liga Escovada Controlada (AmbientCG Metal007)", "PBR/Metal", "metais", "texturas/originais/metal007", ["brushed", "metal"]),
        ("Metal048A", "Latão/Bronze Polido Industrial (AmbientCG Metal048A)", "PBR/Metal", "metais", "texturas/originais/metal048a", ["brass", "polished"]),
        ("Metal008", "Bronze/Latão Escovado Natural (AmbientCG Metal008)", "PBR/Metal", "metais", "texturas/originais/metal008", ["bronze", "brass"]),
        ("Metal047B", "Cobre Metálico Escovado (AmbientCG Metal047B)", "PBR/Metal", "metais", "texturas/originais/metal047b", ["copper", "metal"]),
        ("Metal055A", "Ferro Fundido Escuro (AmbientCG Metal055A)", "PBR/Metal", "metais", "texturas/originais/metal055a", ["cast-iron", "metal"]),
        ("Metal012", "Metal Usinado Circular/Estriado (AmbientCG Metal012)", "PBR/Metal", "metais", "texturas/originais/metal012", ["machined", "scratches"]),
        ("PaintedMetal004", "Pintura Eletrostática Industrial (PaintedMetal004)", "PBR/Pintura", "pinturas", "texturas/originais/paintedmetal004", ["powder-coat", "paint"]),
        ("Metal027", "Metal Pintado Industrial (AmbientCG Metal027)", "PBR/Pintura", "pinturas", "texturas/originais/metal027", ["painted-metal"]),
        ("Rubber004", "Borracha Industrial Texturizada (AmbientCG Rubber004)", "PBR/Borracha", "borrachas", "texturas/originais/rubber004", ["rubber", "elastomer"]),
        ("Rubber001", "Elastômero Técnico Fosco (AmbientCG Rubber001)", "PBR/Borracha", "borrachas", "texturas/originais/rubber001", ["rubber", "seal"]),
        ("Plastic013A", "Polímero/PTFE Industrial (AmbientCG Plastic013A)", "PBR/Plástico", "plasticos", "texturas/originais/plastic013a", ["plastic", "ptfe"]),
        ("Plastic010", "Plástico Técnico Liso (AmbientCG Plastic010)", "PBR/Plástico", "plasticos", "texturas/originais/plastic010", ["plastic"]),
        ("Ice003", "Gelo/Criogenia Superficial (AmbientCG Ice003)", "VFX/Gelo", "", "vfx/gelo/ice003", ["vfx", "ice", "cryogenic"]),
        ("Ice002", "Geada/Condensação Congelada (AmbientCG Ice002)", "VFX/Gelo", "", "vfx/gelo/ice002", ["vfx", "frost", "ice"]),
        ("Snow014", "Camada Fria/Geada Granular (AmbientCG Snow014)", "VFX/Gelo", "", "vfx/vapor/snow014", ["vfx", "frost", "mist-ref"]),
    ]
    now = datetime.now(timezone.utc).isoformat()
    for aid, title, cat, mat_sub, rel_dir, tags in specs:
        try:
            dl_url, res_label = _fetch_ambientcg_zip_url(aid, "2K-JPG")
            dest_dir = LIB_ROOT / rel_dir
            zip_path = dest_dir / f"{aid}_{res_label}.zip"
            size = zip_path.stat().st_size if zip_path.exists() else download_file(dl_url, zip_path)
            digest = sha256_file(zip_path)
            if find_duplicate_by_hash(records, digest) or not can_allocate_bytes(records, size):
                continue
            files = _safe_extract_zip(zip_path, dest_dir)
            _save_cc0_license_receipt(aid, "ambientCG", f"https://ambientcg.com/view?id={aid}", "https://ambientcg.com/license")
            if mat_sub:
                mat_meta = {"id": aid, "nome": title, "licenca": "CC0 1.0", "texturas": [rel_ws(f) for f in files]}
                (LIB_ROOT / "materiais" / mat_sub / f"{aid.lower()}.json").write_text(json.dumps(mat_meta, indent=2, ensure_ascii=False), encoding="utf-8")
            records.append(AssetRecord(
                id=f"acg-{aid.lower()}",
                nome=title,
                categoria=cat,
                fabricante="ambientCG",
                autor="Lennart Demes (ambientCG)",
                plataforma="ambientCG",
                url_pagina=f"https://ambientcg.com/view?id={aid}",
                licenca="CC0 1.0 Universal",
                url_licenca="https://ambientcg.com/license",
                classificacao_licenca="COMERCIAL_WEB_APROVADO",
                atribuicao_necessaria=False,
                permissao_comercial="Sim (CC0)",
                permissao_webgl_interativo="Sim (CC0)",
                data_aquisicao=now,
                formato="ZIP/2K-JPG",
                tamanho_bytes=size,
                sha256=digest,
                resolucao=res_label,
                caminho_local=rel_ws(dest_dir),
                observacoes=f"{len(files)} mapas extraídos com segurança.",
                tags=tags + ["cc0", "ambientcg"],
            ))
            print(f"ACG_OK {aid} ({size} B)")
        except Exception as exc:
            print(f"WARN acg {aid}: {exc}")


def run_all() -> None:
    records: list[AssetRecord] = []
    acquire_generant_cad(records)
    acquire_polyhaven_models(records)
    acquire_polyhaven_hdris(records)
    acquire_ambientcg_packs(records)
    jpath, cpath = export_catalog(records, LIB_ROOT / "catalogos", EVIDENCE_METRICS)
    print(f"ALL_DOWNLOADS_COMPLETE count={len(records)} json={jpath} csv={cpath}")


if __name__ == "__main__":
    run_all()
