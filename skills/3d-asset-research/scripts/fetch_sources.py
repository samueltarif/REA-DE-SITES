"""Autonomous real web researcher for CAD, artistic models, PBR, HDRIs and VFX assets."""

from __future__ import annotations
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))

import json
import re
import ssl
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

USER_AGENT = "REA-AssetResearch/1.0 (+local-noncommercial-audit)"
OUT_PATH = Path(RAIZ + "/docs/missao-03-1a-asset-research/evidencias/candidatos/pesquisa-completa.json")


def _http_get(url: str, timeout: int = 20) -> tuple[int, str, str]:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "*/*"})
    try:
        with urllib.request.urlopen(req, timeout=timeout, context=ssl.create_default_context()) as resp:
            raw = resp.read().decode("utf-8", errors="replace")
            return int(resp.status), raw, resp.geturl()
    except urllib.error.HTTPError as err:
        return int(err.code), "", url
    except Exception as exc:
        return 0, str(exc), url


def research_generant_cad() -> list[dict[str, Any]]:
    status, html, final_url = _http_get("https://www.generant.com/cad-models.html")
    if status != 200 or not html:
        return []
    pattern = re.compile(
        r'\{tab:"([^"]+)",series:"([^"]+)",sub:"([^"]+)",id:"([^"]+)",label:"(.*?)",glb:"([^"]+)",step:"([^"]+)"\}',
        re.DOTALL,
    )
    items: list[dict[str, Any]] = []
    for tab, series, sub, pid, label, glb, step in pattern.findall(html):
        step_url = step if step.startswith("http") else f"https://www.generant.com/{step.lstrip('/')}"
        glb_url = glb if glb.startswith("http") else f"https://www.generant.com/{glb.lstrip('/')}"
        items.append({
            "id": f"cad-generant-{pid.lower()}",
            "nome": f"Generant {series} {pid} ({sub})",
            "modelo": pid,
            "fabricante": "Generant",
            "categoria": tab,
            "descricao": label,
            "url_pagina": final_url,
            "step_url": step_url,
            "glb_url": glb_url,
            "formatos": ["STEP", "GLB"],
            "cadastro_obrigatorio": False,
            "download_direto_autorizado": True,
            "licenca": "Material Técnico de Fabricante (sem licença explícita de redistribuição WebGL)",
            "classificacao_licenca": "SOMENTE_ESTUDO",
        })
    return items


def research_polyhaven(asset_type: str) -> dict[str, Any]:
    status, text, _ = _http_get(f"https://api.polyhaven.com/assets?t={asset_type}")
    return json.loads(text) if status == 200 and text else {}


def research_ambientcg(query: str, asset_type: str = "Material", limit: int = 8) -> list[dict[str, Any]]:
    q = query.replace(" ", "+")
    status, text, _ = _http_get(f"https://ambientcg.com/api/v2/full_json?q={q}&type={asset_type}&limit={limit}")
    if status != 200 or not text:
        return []
    return json.loads(text).get("foundAssets", [])


def probe_external_platforms() -> list[dict[str, Any]]:
    targets = [
        ("WIKA 3D", "https://www.wika.com/pt-br/dados_3d.WIKA", "CAD/Fabricante", "Portal/CADENAS exige configuração interativa/cadastro"),
        ("HEROSE", "https://www.herose.com/", "CAD/Fabricante", "Portal VIS / solicitação técnica de engenharia"),
        ("TraceParts", "https://www.traceparts.com/", "CAD", "Download CAD requer conta gratuita + termos por fornecedor"),
        ("3Dfindit", "https://www.3dfindit.com/", "CAD", "CADENAS exige login/cookies para download direto"),
        ("GrabCAD", "https://grabcad.com/library", "CAD", "Download exige login na conta GrabCAD; uso comercial depende do autor"),
        ("Fab (Epic)", "https://www.fab.com/", "Artístico", "Login Epic + verificação por anúncio (misto pago/gratuito)"),
        ("CGTrader Free", "https://www.cgtrader.com/free-3d-models", "Artístico", "Download exige conta; licença Royalty Free ou Editorial varia por item"),
        ("TurboSquid Free", "https://www.turbosquid.com/Search/3D-Models/free", "Artístico", "Download exige conta gratuita; licença padrão Editorial/Royalty Free"),
        ("BlenderKit", "https://www.blenderkit.com/", "Artístico/PBR", "Tier gratuito (RF/CC0); API completa e fila de download usam cliente autenticado"),
        ("Sketchfab", "https://sketchfab.com/features/free-3d-models", "Artístico", "CC-BY / CC0 misto; download exige login/OAuth"),
        ("Superhive Market", "https://superhivemarket.com/", "Artístico", "Marketplace majoritariamente comercial (antigo Blender Market)"),
        ("ShareTextures", "https://www.sharetextures.com/", "PBR/Artístico", "Texturas CC0 gratuitas"),
        ("Poliigon Free", "https://www.poliigon.com/", "PBR", "Catálogo majoritariamente pago com pequena amostra grátis com conta"),
        ("3DTextures.me", "https://3dtextures.me/", "PBR/VFX", "Texturas CC0 tileáveis gratuitas"),
        ("Swagelok", "https://www.swagelok.com/", "CAD/Fabricante", "Portal oficial com CAD STEP após seleção de part number"),
        ("Parker Hannifin", "https://ph.parker.com/", "CAD/Fabricante", "Configurador oficial; termos proprietários de fabricante"),
        ("Festo", "https://www.festo.com/", "CAD/Fabricante", "Download STEP/IGES disponível por part number no catálogo online"),
        ("SMC", "https://www.smc.eu/", "CAD/Fabricante", "Catálogo digital STEP AP214; sujeito a termos do fabricante"),
        ("McMaster-Carr", "https://www.mcmaster.com/", "CAD/Fabricante", "STEP por part number; proteção anti-bot na web e uso técnico restrito"),
    ]
    results: list[dict[str, Any]] = []
    for name, url, seg, note in targets:
        code, _, resolved = _http_get(url, timeout=12)
        results.append({
            "plataforma": name,
            "url": url,
            "url_resolvida": resolved,
            "segmento": seg,
            "http_status": code,
            "observacao_acesso": note,
        })
    return results


def main() -> None:
    generant = research_generant_cad()
    ph_models = research_polyhaven("models")
    ph_textures = research_polyhaven("textures")
    ph_hdris = research_polyhaven("hdris")

    model_kw = ["camera", "watch", "clock", "tool", "wrench", "vice", "drill", "torch", "lantern", "lamp", "industrial", "barrel", "can", "machine"]
    selected_models = [
        {"id": k, **v}
        for k, v in ph_models.items()
        if any(w in k.lower() or w in " ".join(v.get("tags", [])).lower() or w in " ".join(v.get("categories", [])).lower() for w in model_kw)
    ][:30]

    selected_textures = [
        {"id": k, **v}
        for k, v in ph_textures.items()
        if any(c in " ".join(v.get("categories", []) + v.get("tags", [])).lower() for c in ["metal", "steel", "brass", "bronze", "iron", "copper", "rubber", "plastic", "paint", "rusted"])
    ][:25]

    selected_hdris = [
        {"id": k, **v}
        for k, v in ph_hdris.items()
        if "studio" in k.lower() or "studio" in " ".join(v.get("categories", [])).lower()
    ][:15]

    ambient_queries = {
        "metal_brushed": research_ambientcg("metal brushed", "Material", 6),
        "metal_scratches": research_ambientcg("scratches", "SurfaceImperfections", 5),
        "rubber": research_ambientcg("rubber", "Material", 5),
        "plastic": research_ambientcg("plastic", "Material", 5),
        "painted_metal": research_ambientcg("painted metal", "Material", 5),
        "ice_frost": research_ambientcg("ice", "Material", 5),
        "glass_water": research_ambientcg("water", "Material", 5),
    }

    report = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "generantCadTotal": len(generant),
        "generantCadCandidates": generant,
        "polyhavenModelsTotal": len(ph_models),
        "polyhavenModelCandidates": selected_models,
        "polyhavenTexturesTotal": len(ph_textures),
        "polyhavenTextureCandidates": selected_textures,
        "polyhavenHdrisTotal": len(ph_hdris),
        "polyhavenHdriCandidates": selected_hdris,
        "ambientcgQueries": ambient_queries,
        "platformsProbed": probe_external_platforms(),
    }
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"RESEARCH_OK generant={len(generant)} ph_models={len(selected_models)} ph_tex={len(selected_textures)} ph_hdris={len(selected_hdris)}")


if __name__ == "__main__":
    main()
