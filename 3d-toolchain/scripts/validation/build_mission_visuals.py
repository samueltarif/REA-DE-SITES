"""Builds Blender/WebGL side-by-side PNG plates, texture comparisons and relatorio-visual.html."""

from __future__ import annotations
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))

import csv
import html
import json
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(RAIZ + "/docs/missao-03-1b-2-pbr-fix")
EV_BL = ROOT / "evidencias" / "blender"
EV_NAV = ROOT / "evidencias" / "navegador"
COMP = ROOT / "comparativos"


def _make_grid(title: str, panels: list[tuple[str, Path]], cols: int, w: int, h: int, out_path: Path) -> None:
    COMP.mkdir(parents=True, exist_ok=True)
    rows = (len(panels) + cols - 1) // cols
    gap, hdr, pad = 12, 36, 26
    canvas = Image.new("RGB", (cols * w + (cols + 1) * gap, hdr + rows * (h + pad + gap) + gap), (12, 16, 23))
    draw = ImageDraw.Draw(canvas)
    draw.text((gap, 10), title.encode("ascii", "replace").decode("ascii"), fill=(235, 240, 248))
    for i, (label, img_path) in enumerate(panels):
        r, c = divmod(i, cols)
        x = gap + c * (w + gap)
        y = hdr + r * (h + pad + gap)
        draw.text((x, y + 4), label.encode("ascii", "replace").decode("ascii"), fill=(140, 194, 255))
        if img_path.exists():
            im = Image.open(img_path).convert("RGB").resize((w, h), Image.Resampling.LANCZOS)
            canvas.paste(im, (x, y + pad))
        else:
            draw.rectangle((x, y + pad, x + w, y + pad + h), outline=(220, 80, 80), width=2)
            draw.text((x + 10, y + pad + 20), f"MISSING: {img_path.name}", fill=(255, 110, 110))
    canvas.save(out_path, format="PNG")


def _build_all_plates() -> None:
    for mid, label in (("flange-demo", "Flange Demo"), ("valve-demo-blender-ref", "Valve Blender Ref"), ("valve-demo", "Valve Demo")):
        _make_grid(f"{label} | Blender Cycles AgX (Antes Mapas Pretos vs Depois Corrigido)", [
            ("Antes - Hero", EV_BL / f"{mid}-antes-hero.png"),
            ("Depois - Hero", EV_BL / f"{mid}-depois-hero.png"),
            ("Antes - Macro", EV_BL / f"{mid}-antes-macro.png"),
            ("Depois - Macro", EV_BL / f"{mid}-depois-macro.png"),
        ], 2, 620, 350, COMP / f"comp-blender-{mid}.png")

    old_f, new_f = ROOT / "backups" / "textures" / "flange-demo", ROOT / "staging" / "flange-demo" / "textures"
    _make_grid("Mapas PBR Flange | Antes (RGB=0 Preto) vs Depois (Normal + Roughness Reais)", [
        ("Antes Inox Escovado Normal", old_f / "inox_escovado_normal.png"),
        ("Depois Inox Escovado Normal", new_f / "inox_escovado_normal.png"),
        ("Antes Inox Escovado Rough", old_f / "inox_escovado_roughness.png"),
        ("Depois Inox Escovado Rough", new_f / "inox_escovado_roughness.png"),
    ], 4, 300, 300, COMP / "comp-mapas-flange.png")

    old_v, new_v = ROOT / "backups" / "textures" / "valve-demo", ROOT / "staging" / "valve-demo" / "textures"
    _make_grid("Mapas PBR Valve | Antes (RGB=0 Preto) vs Depois (Bronze, Latao, Inox, EPDM)", [
        ("Antes Cast Bronze Normal", old_v / "cast_bronze_normal.png"),
        ("Depois Cast Bronze Normal", new_v / "cast_bronze_normal.png"),
        ("Antes EPDM Roughness", old_v / "epdm_seal_roughness.png"),
        ("Depois EPDM Roughness", new_v / "epdm_seal_roughness.png"),
        ("Antes Machined Brass Normal", old_v / "machined_brass_normal.png"),
        ("Depois Machined Brass Normal", new_v / "machined_brass_normal.png"),
        ("Antes Grip Rubber Normal", old_v / "grip_rubber_normal.png"),
        ("Depois Grip Rubber Normal", new_v / "grip_rubber_normal.png"),
    ], 4, 300, 300, COMP / "comp-mapas-valve.png")

    _make_grid("Navegador WebGL (Playwright) | Antes (Producao) vs Depois (Staging Interceptado)", [
        ("Valvula Pro - Antes Hero", EV_NAV / "valvula-pro-antes-hero.png"),
        ("Valvula Pro - Depois Hero", EV_NAV / "valvula-pro-depois-hero.png"),
        ("Valvula Pro - Depois Cutaway/VFX", EV_NAV / "valvula-pro-depois-cutaway-vfx.png"),
        ("CAD Showcase Flange - Antes", EV_NAV / "cad-showcase-antes-hero.png"),
        ("CAD Showcase Flange - Depois", EV_NAV / "cad-showcase-depois-hero.png"),
        ("Valvula Pro - Depois Explodida", EV_NAV / "valvula-pro-depois-explodida.png"),
    ], 3, 460, 290, COMP / "comp-navegador-antes-depois.png")


def _cards_html(entries: list[tuple[str, str, str, str]]) -> str:
    return "\n".join(
        f'<article class="card" data-cat="{html.escape(c)}">'
        f'<img src="{html.escape(src)}" loading="eager" alt="{html.escape(t)}" onclick="openZoom(this.src, \'{html.escape(t)}\')">'
        f'<div class="meta"><span class="badge">{html.escape(c)}</span><h3>{html.escape(t)}</h3><p>{html.escape(d)}</p></div></article>'
        for c, t, src, d in entries
    )


def _write_report_html() -> None:
    csv_rows = list(csv.DictReader((ROOT / "comparacao-p0-p1.csv").open("r", encoding="utf-8"))) if (ROOT / "comparacao-p0-p1.csv").exists() else []
    table_rows = "".join(
        f"<tr><td>{html.escape(r['modelo'])}</td><td>{html.escape(r['veredito_antes_dev'])}</td><td>{html.escape(r['veredito_depois_dev'])}</td>"
        f"<td><strong>{r['p0_fail_antes']} -> {r['p0_fail_depois']}</strong></td><td>{r['p1_fail_antes']}F/{r['p1_warn_antes']}W -> {r['p1_fail_depois']}F/{r['p1_warn_depois']}W</td>"
        f"<td>{html.escape(r['veredito_depois_commercial_strict'])}</td><td>{html.escape(r['restantes_commercial_strict'] or 'Nenhum WARN/FAIL')}</td></tr>"
        for r in csv_rows
    )
    entries = [
        ("Comparativos", "Flange Demo: Blender Antes vs Depois", "comparativos/comp-blender-flange-demo.png", "Hero + Macro sob mesma camera e HDRI"),
        ("Comparativos", "Valve Blender Ref: Blender Antes vs Depois", "comparativos/comp-blender-valve-demo-blender-ref.png", "Hero + Macro sob mesma camera e HDRI"),
        ("Comparativos", "Valve Demo: Blender Antes vs Depois", "comparativos/comp-blender-valve-demo.png", "Hero + Macro sob mesma camera e HDRI"),
        ("Comparativos", "Navegador WebGL: Antes vs Depois", "comparativos/comp-navegador-antes-depois.png", "/experience/valvula-pro + /lab/cad-showcase"),
        ("Texturas", "Mapas PBR Flange (Normal + Roughness)", "comparativos/comp-mapas-flange.png", "Zoom comparando RGB=0 preto vs mapa fisico real"),
        ("Texturas", "Mapas PBR Valve (Bronze, Brass, EPDM, Grip)", "comparativos/comp-mapas-valve.png", "Zoom comparando antes vs depois"),
        ("Texturas", "Valve Depois: Cast Bronze Normal 1024", "staging/valve-demo/textures/cast_bronze_normal.png", "Inspecao direta textura 1024x1024 PNG"),
        ("Texturas", "Valve Depois: EPDM Roughness 1024", "staging/valve-demo/textures/epdm_seal_roughness.png", "Roughness media ~0.88 (fim do efeito espelho)"),
        ("Navegador", "Valvula Pro - Depois Hero", "evidencias/navegador/valvula-pro-depois-hero.png", "Staging interceptado em /experience/valvula-pro"),
        ("Navegador", "Valvula Pro - Depois Cutaway + VFX", "evidencias/navegador/valvula-pro-depois-cutaway-vfx.png", "Agua, gas, vapor e esfera interna"),
        ("Navegador", "CAD Showcase Flange - Depois", "evidencias/navegador/cad-showcase-depois-hero.png", "Staging interceptado em /lab/cad-showcase"),
    ]
    browser_txt = (ROOT / "metricas" / "browser-validation.json").read_text(encoding="utf-8") if (ROOT / "metricas" / "browser-validation.json").exists() else "{}"
    html_out = f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Relatório Visual — Missão 03.1B.2 (Correção Mapas PBR)</title>
<style>body{{margin:0;background:#0a0d13;color:#e6ecf5;font-family:system-ui,Segoe UI,sans-serif;padding:24px}}
h1{{margin:0 0 8px;font-size:1.45rem}} .sub{{color:#9aa8bd;margin:0 0 18px}}
.bar{{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:20px}} .bar button,.bar a{{background:#151d2b;color:#dce6f5;border:1px solid #2b3850;padding:8px 14px;border-radius:8px;cursor:pointer;text-decoration:none;font-size:13px}}
.bar a.cta{{background:#2563eb;border-color:#3b82f6;color:#fff;font-weight:600}} .bar button.active{{background:#3b82f6;border-color:#60a5fa;color:#fff}}
table{{width:100%;border-collapse:collapse;background:#111722;border-radius:10px;overflow:hidden;margin-bottom:22px;font-size:13px}}
th,td{{padding:10px 12px;border-bottom:1px solid #222c3d;text-align:left}} th{{background:#161e2c;color:#93c5fd}}
.grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(350px,1fr));gap:16px}} .card{{background:#111722;border:1px solid #232d40;border-radius:12px;overflow:hidden}}
.card img{{width:100%;aspect-ratio:16/9;object-fit:contain;background:#080a0f;cursor:zoom-in}} .meta{{padding:12px}}
.badge{{font-size:11px;padding:2px 8px;border-radius:99px;background:#1e293b;color:#93c5fd}} h3{{margin:8px 0 4px;font-size:.98rem}} p{{margin:0;color:#9aa8bd;font-size:13px}}
#zoom{{position:fixed;inset:0;background:rgba(0,0,0,.9);display:none;flex-direction:column;align-items:center;justify-content:center;z-index:99;padding:20px}} #zoom img{{max-width:94vw;max-height:84vh}}</style></head>
<body><h1>Missão 03.1B.2 — Validação PBR (Antes vs Depois)</h1>
<p class="sub">Correção _save_array_png (colorspace antes de foreach_set) | Staging isolado | 9 P0 originais eliminados (9 -> 0).</p>
<div class="bar"><button class="active" onclick="filt('ALL',this)">Todos</button><button onclick="filt('Comparativos',this)">Comparativos</button>
<button onclick="filt('Texturas',this)">Zoom de Texturas</button><button onclick="filt('Navegador',this)">Navegador</button>
<a class="cta" href="/3d">Abrir Comparador 3D Interativo (Three.js)</a></div>
<table><thead><tr><th>Modelo</th><th>DEV Antes</th><th>DEV Depois</th><th>P0 Fail</th><th>P1 Fail/Warn</th><th>COMMERCIAL --strict</th><th>Pendências Restantes (Não-P0)</th></tr></thead>
<tbody>{table_rows}</tbody></table>
<main class="grid">{_cards_html(entries)}</main>
<pre style="margin-top:24px;background:#111722;padding:12px;border-radius:8px;overflow:auto;font-size:12px;color:#9aa8bd">{html.escape(browser_txt)}</pre>
<div id="zoom" onclick="this.style.display='none'"><img id="zi"><p id="zt"></p></div>
<script>function filt(c,b){{document.querySelectorAll('.bar button').forEach(x=>x.classList.remove('active'));b.classList.add('active');document.querySelectorAll('.card').forEach(x=>x.style.display=(c==='ALL'||x.dataset.cat===c)?'block':'none');}}
function openZoom(s,t){{document.getElementById('zi').src=s;document.getElementById('zt').textContent=t;document.getElementById('zoom').style.display='flex';}}</script></body></html>"""
    (ROOT / "relatorio-visual.html").write_text(html_out, encoding="utf-8")
    print("VISUAL_REPORT_OK", ROOT / "relatorio-visual.html")


if __name__ == "__main__":
    _build_all_plates()
    _write_report_html()
