"""Verificador ESTÁTICO dos requisitos universais de todo site REA SITES (ADR-0025, PRM-0012).

Confere no código-fonte (ou no HTML gerado) de um site:
  1. idioma do documento: <html lang="pt-BR">              (REQ-IDI-02)
  2. assinatura exata no rodapé: "Design e desenvolvimento por S. Tarif"  (REQ-ASS-01/02)
  3. indícios de textos de interface em inglês e og:locale  (REQ-IDI, aviso)

Uso:  python verificar_estatico.py <pasta-do-site> [--json] [--incluir-build]
Saída 0 = sem FAIL; 1 = algum requisito falhou. Somente leitura: não altera o site.
Visibilidade real em computador e celular: ver verificar_execucao.mjs."""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

SIGNATURE = "Design e desenvolvimento por S. Tarif"
LANG = "pt-BR"
EXTS = {".html", ".htm", ".tsx", ".jsx", ".ts", ".js", ".mjs", ".vue", ".astro", ".svelte"}
SKIP = {"node_modules", ".git", ".next", ".nuxt", ".output", "dist", "build", "out", "coverage",
        ".vercel"}
MAX_BYTES = 400_000  # ignora bundles e bibliotecas minificadas (ex.: decodificador Draco)
BUILD_DIRS = {".next", ".output", "dist", "build", "out"}
# Minúsculo de propósito: <Html> (maiúsculo) é componente React (ex.: Drei), não o documento.
HTML_LANG = re.compile(r"<html\b[^>]*?\blang\s*=\s*\{?\s*[\"'`]([^\"'`]+)[\"'`]", re.S)
HTML_TAG = re.compile(r"<html\b")
FOOTER_BLOCK = re.compile(r"<footer\b.*?</footer>", re.I | re.S)
OG_LOCALE = re.compile(r"(?:og:locale|locale)\s*[\"']?\s*(?:[:=]|\s+content=)\s*[\"']([a-zA-Z_-]+)[\"']")
# Palavras de interface típicas em inglês, procuradas só em nós de texto JSX/HTML (>texto<).
ENGLISH_UI = re.compile(r">\s*([^<>{}\n]*\b(?:Loading|Buy now|Shop now|Learn more|Read more|Submit|"
                        r"Contact us|Sign in|Sign up|Add to cart|Get started|Subscribe|Privacy Policy|"
                        r"Terms of|All rights reserved|Menu|Home|About us|Discover|Explore)\b[^<>{}\n]*)<")


def source_files(root: Path, include_build: bool) -> list[Path]:
    skip = SKIP - (BUILD_DIRS if include_build else set())
    out = []
    for path in root.rglob("*"):
        if path.suffix.lower() in EXTS and path.is_file() and not (set(path.relative_to(root).parts) & skip):
            if path.stat().st_size <= MAX_BYTES:
                out.append(path)
    return sorted(out)


def check_lang(files: dict[Path, str]) -> dict:
    found, bad = [], []
    for path, text in files.items():
        for value in HTML_LANG.findall(text):
            (found if value == LANG else bad).append(f"{path.name}: lang=\"{value}\"")
        if HTML_TAG.search(text) and not HTML_LANG.search(text):
            bad.append(f"{path.name}: <html> sem atributo lang")
    if bad:
        return {"requisito": "REQ-IDI-02", "status": "FAIL", "detalhe": "; ".join(bad[:5])}
    if not found:
        return {"requisito": "REQ-IDI-02", "status": "FAIL", "detalhe": "nenhum <html lang> encontrado"}
    return {"requisito": "REQ-IDI-02", "status": "PASS", "detalhe": "; ".join(found[:3])}


def _in_footer(path: Path, text: str) -> bool:
    if any(SIGNATURE in block for block in FOOTER_BLOCK.findall(text)):
        return True
    name = path.stem.lower()
    return ("footer" in name or "rodape" in name) and SIGNATURE in text


def check_signature(files: dict[Path, str]) -> dict:
    anywhere = [p for p, t in files.items() if SIGNATURE in t]
    footer = [p for p in anywhere if _in_footer(p, files[p])]
    if footer:
        return {"requisito": "REQ-ASS-01/02", "status": "PASS",
                "detalhe": "assinatura no rodapé: " + ", ".join(p.name for p in footer[:3])}
    if anywhere:
        return {"requisito": "REQ-ASS-02", "status": "FAIL",
                "detalhe": "assinatura fora do rodapé: " + ", ".join(p.name for p in anywhere[:3])}
    near = [p.name for p, t in files.items() if "S. Tarif" in t or "desenvolvimento por" in t.lower()]
    extra = f" (texto parecido, não exato, em: {', '.join(near[:3])})" if near else ""
    return {"requisito": "REQ-ASS-01", "status": "FAIL",
            "detalhe": f"texto exato \"{SIGNATURE}\" não encontrado{extra}"}


def check_english(files: dict[Path, str]) -> dict:
    hits = []
    for path, text in files.items():
        hits += [f"{path.name}: \"{m.strip()[:60]}\"" for m in ENGLISH_UI.findall(text)]
    locales = [f"{p.name}: {v}" for p, t in files.items() for v in OG_LOCALE.findall(t)
               if v.replace("-", "_") != "pt_BR"]
    if hits or locales:
        return {"requisito": "REQ-IDI-01/11", "status": "WARN",
                "detalhe": f"{len(hits)} possíveis textos em inglês; locale: {locales[:3] or 'ok'}",
                "amostras": hits[:10]}
    return {"requisito": "REQ-IDI-01/11", "status": "PASS",
            "detalhe": "nenhum texto de interface em inglês detectado pela heurística"}


def run(root: Path, include_build: bool = False) -> dict:
    paths = source_files(root, include_build)
    files = {p: p.read_text(encoding="utf-8", errors="replace") for p in paths}
    results = [check_lang(files), check_signature(files), check_english(files)]
    status = "FAIL" if any(r["status"] == "FAIL" for r in results) else (
        "WARN" if any(r["status"] == "WARN" for r in results) else "PASS")
    return {"site": str(root), "arquivos": len(paths), "status": status, "resultados": results}


def render(rep: dict) -> str:
    lines = [f"VERIFICAÇÃO ESTÁTICA DOS REQUISITOS UNIVERSAIS — {rep['site']}",
             f"Arquivos analisados: {rep['arquivos']} · resultado geral: {rep['status']}"]
    for r in rep["resultados"]:
        lines.append(f"[{r['status']}] {r['requisito']}: {r['detalhe']}")
        lines += [f"    - {a}" for a in r.get("amostras", [])]
    return "\n".join(lines)


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Requisitos universais (pt-BR e assinatura) — estático")
    ap.add_argument("pasta")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--incluir-build", action="store_true", help="analisa também .next/dist/out")
    a = ap.parse_args(argv)
    root = Path(a.pasta).resolve()
    if not root.is_dir():
        print(f"Pasta inexistente: {root}", file=sys.stderr)
        return 2
    rep = run(root, a.incluir_build)
    print(json.dumps(rep, ensure_ascii=False, indent=2) if a.json else render(rep))
    return 1 if rep["status"] == "FAIL" else 0


if __name__ == "__main__":
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8")
        except (AttributeError, ValueError):
            pass
    sys.exit(main())
