"""Gera comparativos lado a lado (Blender vs WebGL) e galeria-visual.html offline."""

from __future__ import annotations
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))

import html
import json
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(RAIZ + "/docs/missao-03-1a-asset-research")
EV = ROOT / "evidencias"
COMP_DIR = EV / "comparativos"
METRICS_JSON = EV / "metricas" / "webgl-compare-metrics.json"
OUT_HTML = ROOT / "galeria-visual.html"


def make_triptych(title: str, panels: list[tuple[str, Path]], out_path: Path) -> None:
    COMP_DIR.mkdir(parents=True, exist_ok=True)
    w_each, h_each, hdr, gap = 620, 380, 48, 12
    canvas = Image.new("RGB", (len(panels) * w_each + (len(panels) + 1) * gap, h_each + hdr * 2), (14, 17, 23))
    draw = ImageDraw.Draw(canvas)
    draw.text((gap, 14), title, fill=(232, 237, 245))
    for i, (label, p) in enumerate(panels):
        x = gap + i * (w_each + gap)
        draw.text((x, hdr + 6), label, fill=(148, 194, 255))
        if p.exists():
            im = Image.open(p).convert("RGB").resize((w_each, h_each), Image.Resampling.LANCZOS)
            canvas.paste(im, (x, hdr + 28))
        else:
            draw.rectangle((x, hdr + 28, x + w_each, hdr + 28 + h_each), outline=(220, 80, 80), width=2)
            draw.text((x + 16, hdr + 60), f"AUSENTE: {p.name}", fill=(255, 120, 120))
    canvas.save(out_path, format="PNG")


def _build_gallery_entries() -> list[dict]:
    entries = [
        ("Exp 1", "Camera_01 Ciclo 0 (Original sem Pack)", "CC0", "evidencias/renders-originais/exp1-ciclo0-original.png", "Asset Poly Haven antes do pack_all e estúdio"),
        ("Exp 1", "Camera_01 Ciclo 1 (HDRI + Pack)", "CC0", "evidencias/refinamento-01/exp1-ciclo1-hdri.png", "Texturas empacotadas + HDRI"),
        ("Exp 1", "Camera_01 Ciclo 2 (Softboxes + AgX)", "CC0", "evidencias/refinamento-02/exp1-ciclo2-studio.png", "Softboxes Key/Rim/Fill + AgX 85mm"),
        ("Exp 1", "Camera_01 Final Hero Escuro (1080p)", "CC0", "evidencias/renders-finais/exp1-final-hero-escuro.png", "Cycles AgX 1920x1080 studio escuro"),
        ("Exp 1", "Camera_01 Final Macro (105mm f/4.5)", "CC0", "evidencias/renders-finais/exp1-final-macro.png", "Detalhe lente Summilux-M (nota de marca)"),
        ("Exp 1", "Camera_01 Final Hero Claro (1080p)", "CC0", "evidencias/renders-finais/exp1-final-hero-claro.png", "Cycles AgX 1920x1080 catálogo claro"),
        ("Exp 2", "Generant 4GDR-500B CAD Cru", "SOMENTE_ESTUDO", "evidencias/renders-originais/exp2-ciclo0-cad-cru.png", "STEP -> FreeCAD -> OBJ 81.996 tris"),
        ("Exp 2", "4GDR-500B Ciclo 1 (PBR CC0)", "SOMENTE_ESTUDO", "evidencias/refinamento-01/exp2-ciclo1-pbr.png", "Latão forjado Metal008 2K ambientCG"),
        ("Exp 2", "4GDR-500B Ciclo 2 (Estúdio)", "SOMENTE_ESTUDO", "evidencias/refinamento-02/exp2-ciclo2-iluminacao.png", "HDRI + softboxes + AgX"),
        ("Exp 2", "4GDR-500B Final Cinematográfico (1080p)", "SOMENTE_ESTUDO", "evidencias/renders-finais/exp2-final-cinematografico.png", "7 shells limpos, chanfros e seta de fluxo"),
        ("Exp 2", "4GDR-500B Final Macro (Roscas FNPT)", "SOMENTE_ESTUDO", "evidencias/renders-finais/exp2-final-macro.png", "105mm f/16 roscas internas"),
        ("Exp 3", "Válvula Original Missão 03 (Ciclo 0)", "DEMONSTRATIVO_INTERNO", "evidencias/renders-originais/exp3-ciclo0-original.png", "Materiais procedurais originais"),
        ("Exp 3", "Válvula Ciclo 1 (Novos PBR CC0)", "CC0 + BASE_INTERNA", "evidencias/refinamento-01/exp3-ciclo1-novos-materiais.png", "Bronze Metal008 + Inox Metal049a + EPDM Rubber001"),
        ("Exp 3", "Válvula Ciclo 2 (Nova Iluminação)", "CC0 + BASE_INTERNA", "evidencias/refinamento-02/exp3-ciclo2-nova-iluminacao.png", "HDRI e softboxes sobre base original"),
        ("Exp 3", "Válvula Final Hero (1080p)", "CC0 + BASE_INTERNA", "evidencias/renders-finais/exp3-final-hero.png", "PBR CC0 + Cycles HDRI AgX"),
        ("Exp 3", "Válvula Final Macro (Castelo Sextavado)", "CC0 + BASE_INTERNA", "evidencias/renders-finais/exp3-final-macro.png", "105mm f/11 latão usinado e bronze"),
        ("Exp 3", "Válvula Cutaway (Esfera + Vedações)", "CC0 + BASE_INTERNA", "evidencias/renders-finais/exp3-final-cutaway.png", "Corte mostrando esfera e sede EPDM"),
        ("Exp 3", "Válvula Vista Explodida", "CC0 + BASE_INTERNA", "evidencias/renders-finais/exp3-final-explodida.png", "9 peças separadas"),
        ("WebGL", "Exp 1 WebGL Lit (Three.js PMREM)", "CC0", "evidencias/navegador/exp1-webgl-lit.png", "Chromium SwiftShader ToneMapping ACESFilmic"),
        ("WebGL", "Exp 1 WebGL Otimizado (Anisotropia 8x)", "CC0", "evidencias/navegador/exp1-webgl-optimized.png", "Pós-calibração roughness/metalness + sombra"),
        ("WebGL", "Exp 2 WebGL Lit (Generant GLB)", "SOMENTE_ESTUDO", "evidencias/navegador/exp2-webgl-lit.png", "81.996 tris via pipeline FreeCAD->Blender"),
        ("WebGL", "Exp 2 WebGL Otimizado", "SOMENTE_ESTUDO", "evidencias/navegador/exp2-webgl-optimized.png", "Calibração PBR WebGL + sombra"),
        ("WebGL", "Exp 3 WebGL Lit (Válvula CC0)", "CC0 + BASE_INTERNA", "evidencias/navegador/exp3-webgl-lit.png", "9 meshes exportados do Exp 3"),
        ("WebGL", "Exp 3 WebGL Otimizado", "CC0 + BASE_INTERNA", "evidencias/navegador/exp3-webgl-optimized.png", "Calibração PBR WebGL + sombra"),
        ("Comparativos", "Exp 1: Blender Cycles vs WebGL", "COMPARATIVO", "evidencias/comparativos/comp-exp1-blender-vs-webgl.png", "Tríptico Cycles / WebGL Lit / Otimizado"),
        ("Comparativos", "Exp 2: Blender Cycles vs WebGL", "COMPARATIVO", "evidencias/comparativos/comp-exp2-blender-vs-webgl.png", "Tríptico Cycles / WebGL Lit / Otimizado"),
        ("Comparativos", "Exp 3: Blender Cycles vs WebGL", "COMPARATIVO", "evidencias/comparativos/comp-exp3-blender-vs-webgl.png", "Tríptico Cycles / WebGL Lit / Otimizado"),
        ("Comparativos", "Exp 3: Original Missão 03 vs PBR CC0", "COMPARATIVO", "evidencias/comparativos/comp-exp3-antes-vs-depois.png", "Antes e depois na válvula"),
    ]
    return [{"cat": c, "title": t, "lic": l, "src": s, "desc": d} for c, t, l, s, d in entries]


def _render_html(items: list[dict], metrics_text: str) -> str:
    cards = "\n".join(
        f'<article class="card" data-cat="{html.escape(it["cat"])}">'
        f'<img src="{html.escape(it["src"])}" loading="eager" alt="{html.escape(it["title"])}" '
        f'onclick="openBox(\'{html.escape(it["src"])}\',\'{html.escape(it["title"])}\')">'
        f'<div class="meta"><span class="badge">{html.escape(it["cat"])}</span>'
        f'<span class="lic">{html.escape(it["lic"])}</span>'
        f'<h3>{html.escape(it["title"])}</h3><p>{html.escape(it["desc"])}</p>'
        f'<code>{html.escape(it["src"])}</code></div></article>'
        for it in items
    )
    return f"""<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Galeria Visual — Missão 03.1A (3D Asset Research)</title>
<style>
body{{margin:0;background:#0c0f14;color:#e6ebf2;font-family:system-ui,Segoe UI,sans-serif;padding:24px}}
header{{max-width:1400px;margin:0 auto 24px}}
h1{{font-size:1.5rem;margin:0 0 8px}} p.sub{{color:#9aa6b8;margin:0 0 16px}}
.filters{{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:20px}}
.filters button{{background:#181e29;color:#d6deeb;border:1px solid #2b3547;padding:7px 14px;border-radius:8px;cursor:pointer}}
.filters button.active{{background:#3b82f6;border-color:#60a5fa;color:#fff}}
.compare-box{{max-width:1400px;margin:0 auto 28px;background:#131822;border:1px solid #252e3f;border-radius:12px;padding:16px}}
.ba-wrap{{position:relative;width:100%;max-width:960px;aspect-ratio:16/9;overflow:hidden;border-radius:8px;margin-top:10px}}
.ba-wrap img{{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}}
#ba-top{{clip-path:inset(0 50% 0 0)}}
.grid{{max-width:1400px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(310px,1fr));gap:16px}}
.card{{background:#131822;border:1px solid #252e3f;border-radius:12px;overflow:hidden;display:flex;flex-direction:column}}
.card img{{width:100%;aspect-ratio:16/9;object-fit:cover;cursor:zoom-in;background:#090b0f}}
.meta{{padding:12px}} .badge,.lic{{display:inline-block;font-size:11px;padding:2px 8px;border-radius:99px;background:#1f2937;color:#93c5fd;margin-right:6px}}
.lic{{background:#282217;color:#fcd34d}} h3{{font-size:0.98rem;margin:8px 0 4px}}
.meta p{{font-size:0.84rem;color:#9aa6b8;margin:0 0 8px}} .meta code{{font-size:11px;color:#788496;word-break:break-all}}
#lb{{position:fixed;inset:0;background:rgba(0,0,0,.88);display:none;align-items:center;justify-content:center;flex-direction:column;z-index:99;padding:24px}}
#lb img{{max-width:94vw;max-height:82vh;border-radius:8px}}
</style></head><body>
<header><h1>Missão 03.1A — Galeria de Validação Visual 3D</h1>
<p class="sub">Evidências reais geradas em Blender Cycles (AgX) e Three.js WebGL2 (Chromium SwiftShader). Orçamento R$ 0,00.</p>
<div class="filters"><button class="active" onclick="filt('ALL',this)">Todos</button>
<button onclick="filt('Exp 1',this)">Exp 1 (Artístico CC0)</button><button onclick="filt('Exp 2',this)">Exp 2 (CAD Generant)</button>
<button onclick="filt('Exp 3',this)">Exp 3 (Válvula Upgrade)</button><button onclick="filt('WebGL',this)">Navegador WebGL</button>
<button onclick="filt('Comparativos',this)">Comparativos</button></div></header>
<section class="compare-box"><strong>Slider Antes / Depois — Exp 3 Válvula (Original Missão 03 vs PBR CC0 + HDRI AgX):</strong>
<input id="rng" type="range" min="0" max="100" value="50" style="width:260px;margin-left:12px" oninput="document.getElementById('ba-top').style.clipPath='inset(0 '+(100-this.value)+'% 0 0)'">
<div class="ba-wrap"><img src="evidencias/renders-finais/exp3-final-hero.png" alt="Depois PBR CC0">
<img id="ba-top" src="evidencias/renders-originais/exp3-ciclo0-original.png" alt="Antes Missão 03"></div>
<pre style="font-size:12px;color:#9aa6b8;overflow:auto;max-height:130px;margin:12px 0 0">{html.escape(metrics_text)}</pre></section>
<main class="grid">{cards}</main>
<div id="lb" onclick="this.style.display='none'"><img id="lb-i"><p id="lb-t" style="color:#fff"></p></div>
<script>
function filt(c,b){{document.querySelectorAll('.filters button').forEach(x=>x.classList.remove('active'));b.classList.add('active');
document.querySelectorAll('.card').forEach(x=>x.style.display=(c==='ALL'||x.dataset.cat===c)?'flex':'none');}}
function openBox(s,t){{document.getElementById('lb-i').src=s;document.getElementById('lb-t').textContent=t;document.getElementById('lb').style.display='flex';}}
</script></body></html>"""


def main() -> None:
    make_triptych("Exp 1 - Camera_01 (CC0) | Blender Cycles AgX vs Three.js WebGL2", [
        ("Blender Cycles Hero", EV / "renders-finais" / "exp1-final-hero-escuro.png"),
        ("WebGL2 Lit (PMREM)", EV / "navegador" / "exp1-webgl-lit.png"),
        ("WebGL2 Otimizado", EV / "navegador" / "exp1-webgl-optimized.png"),
    ], COMP_DIR / "comp-exp1-blender-vs-webgl.png")
    make_triptych("Exp 2 - Generant 4GDR-500B (STEP -> GLB) | Blender vs WebGL2", [
        ("Blender Cycles", EV / "renders-finais" / "exp2-final-cinematografico.png"),
        ("WebGL2 Lit (PMREM)", EV / "navegador" / "exp2-webgl-lit.png"),
        ("WebGL2 Otimizado", EV / "navegador" / "exp2-webgl-optimized.png"),
    ], COMP_DIR / "comp-exp2-blender-vs-webgl.png")
    make_triptych("Exp 3 - Valvula Industrial (Upgrade CC0) | Blender vs WebGL2", [
        ("Blender Cycles", EV / "renders-finais" / "exp3-final-hero.png"),
        ("WebGL2 Lit (PMREM)", EV / "navegador" / "exp3-webgl-lit.png"),
        ("WebGL2 Otimizado", EV / "navegador" / "exp3-webgl-optimized.png"),
    ], COMP_DIR / "comp-exp3-blender-vs-webgl.png")
    make_triptych("Exp 3 - Valvula Industrial | Antes (Missao 03) vs Depois (PBR CC0 + HDRI)", [
        ("Original Missao 03", EV / "renders-originais" / "exp3-ciclo0-original.png"),
        ("Upgrade PBR CC0 (Ciclo 1)", EV / "refinamento-01" / "exp3-ciclo1-novos-materiais.png"),
        ("Final HDRI AgX 1080p", EV / "renders-finais" / "exp3-final-hero.png"),
    ], COMP_DIR / "comp-exp3-antes-vs-depois.png")

    metrics_text = METRICS_JSON.read_text(encoding="utf-8") if METRICS_JSON.exists() else "Métricas WebGL ainda não capturadas."
    OUT_HTML.write_text(_render_html(_build_gallery_entries(), metrics_text), encoding="utf-8")
    print("GALLERY_OK", OUT_HTML)


if __name__ == "__main__":
    main()
