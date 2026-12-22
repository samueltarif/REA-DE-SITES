import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))
import base64
import os
import zipfile

DOC_ROOT = RAIZ + "/docs/missao-f3-4-organicos"
CAP_DIR = os.path.join(DOC_ROOT, "capturas")
COMP_DIR = os.path.join(DOC_ROOT, "comparativos")
VAL_DIR = os.path.join(DOC_ROOT, "relatorios-validator")
GLB_DIR = RAIZ + "/experimentos-3d/f3-4-organicos/glb"
HTML_OUT = os.path.join(DOC_ROOT, "galeria.html")
ZIP_OUT = os.path.join(DOC_ROOT, "S-Tarif-F3-4-Entregas-Portatil.zip")


def to_data_uri(path):
    with open(path, "rb") as f:
        return "data:image/png;base64," + base64.b64encode(f.read()).decode("ascii")


def card(title, img_path, badge=""):
    if not os.path.exists(img_path):
        return ""
    uri = to_data_uri(img_path)
    tag = f'<span class="badge">{badge}</span>' if badge else ""
    return (
        f'<article class="card"><div class="head"><h3>{title}</h3>{tag}</div>'
        f'<img src="{uri}" alt="{title}" loading="lazy" onclick="openZoom(this.src, \'{title}\')" /></article>'
    )


def main():
    comps = [
        card("01 · Gomas Rubi Gelatinosas", os.path.join(COMP_DIR, "comp-gomas.png"), "Antes × Depois"),
        card("02 · Morango Cortado, Frutas & Folhas", os.path.join(COMP_DIR, "comp-frutas.png"), "Antes × Depois"),
        card("03 · Iluminação Violeta & Tampa Cromada", os.path.join(COMP_DIR, "comp-iluminacao.png"), "Antes × Depois"),
        card("04 · Água Isolada (Sem Mancha no Piso)", os.path.join(COMP_DIR, "comp-agua-piso.png"), "Antes × Depois"),
        card("05 · Enquadramento & Rodapé Mobile (390×844)", os.path.join(COMP_DIR, "comp-mobile.png"), "Antes × Depois"),
    ]
    demos = [
        card("Etapa Intermediária · Abertura & Saída pelo Gargalo", os.path.join(CAP_DIR, "demo-etapa-2.png"), "Demonstração 8 Etapas"),
        card("Etapa Suspensão · Gomas e Frutas em Órbita", os.path.join(CAP_DIR, "demo-etapa-3.png"), "Demonstração 8 Etapas"),
        card("Ambiente Porcelana Suave", os.path.join(COMP_DIR, "depois-porcelana.png"), "HDRI CC0"),
    ]
    vps = [
        card("Desktop 1920×1080", os.path.join(CAP_DIR, "vp-1920x1080.png"), "D3D11"),
        card("Desktop 1440×900", os.path.join(CAP_DIR, "vp-1440x900.png"), "D3D11"),
        card("Notebook 1366×768", os.path.join(CAP_DIR, "vp-1366x768.png"), "D3D11"),
        card("Tablet 768×1024", os.path.join(CAP_DIR, "vp-768x1024.png"), "D3D11"),
        card("Celular 390×844", os.path.join(CAP_DIR, "vp-390x844.png"), "Mobile"),
        card("Celular 360×800", os.path.join(CAP_DIR, "vp-360x800.png"), "Mobile"),
    ]

    html = f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Galeria M-F3.4 — S. Tarif Vitaminas em Gomas</title>
<style>
  body{{margin:0;font-family:system-ui,Segoe UI,sans-serif;background:#f4effb;color:#20084e}}
  header{{background:#20084e;color:#fff;padding:18px 26px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px}}
  main{{max-width:1380px;margin:0 auto;padding:24px}}
  h2{{margin:28px 0 12px;border-bottom:2px solid #d9cdf2;padding-bottom:6px}}
  .grid{{display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:18px}}
  .card{{background:#fff;border:1px solid #dfd3f5;border-radius:14px;overflow:hidden;box-shadow:0 6px 20px rgba(32,8,78,.07)}}
  .head{{padding:10px 14px;display:flex;justify-content:space-between;align-items:center;gap:8px;background:#faf7fe}}
  .head h3{{margin:0;font-size:14px}}
  .badge{{font-size:11px;background:#e8def9;color:#20084e;padding:3px 8px;border-radius:999px;font-weight:600}}
  .card img{{width:100%;height:auto;display:block;cursor:zoom-in}}
  footer{{margin-top:40px;padding:18px 24px;text-align:center;font-size:12px;border-top:1px solid #d9cdf2;background:#fff}}
  #modal{{display:none;position:fixed;inset:0;background:rgba(16,8,34,.88);z-index:50;align-items:center;justify-content:center;padding:20px}}
  #modal img{{max-width:95vw;max-height:88vh;border-radius:10px}}
</style>
</head>
<body>
<header>
  <div><strong>S. Tarif — Vitaminas em Gomas</strong> · Missão M-F3.4 (Materiais Orgânicos &amp; Animações)</div>
  <div>Rota local: <code>http://127.0.0.1:3135/lab/vitaminas</code></div>
</header>
<main>
  <h2>1. Comparativos Antes × Depois (Correções dos 10 Pontos)</h2>
  <div class="grid">{''.join(comps)}</div>
  <h2>2. Demonstração Animada (8 Etapas) &amp; Iluminação</h2>
  <div class="grid">{''.join(demos)}</div>
  <h2>3. Capturas Desktop, Tablet e Mobile (6 Resoluções)</h2>
  <div class="grid">{''.join(vps)}</div>
</main>
<footer>Modelo demonstrativo fictício · Design e desenvolvimento por S. Tarif</footer>
<div id="modal" onclick="this.style.display='none'"><img id="zoomImg" alt="" /></div>
<script>function openZoom(s,a){{const m=document.getElementById('modal'),i=document.getElementById('zoomImg');i.src=s;i.alt=a;m.style.display='flex';}}</script>
</body>
</html>"""

    with open(HTML_OUT, "w", encoding="utf-8") as f:
        f.write(html)

    with zipfile.ZipFile(ZIP_OUT, "w", zipfile.ZIP_DEFLATED) as zf:
        for folder in (DOC_ROOT, CAP_DIR, COMP_DIR, VAL_DIR):
            for fn in os.listdir(folder):
                fp = os.path.join(folder, fn)
                if os.path.isfile(fp) and fp != ZIP_OUT:
                    zf.write(fp, os.path.relpath(fp, DOC_ROOT))
        for fn in ("s-tarif-master-web.glb", "s-tarif-desktop.glb", "s-tarif-mobile.glb"):
            fp = os.path.join(GLB_DIR, fn)
            if os.path.exists(fp):
                zf.write(fp, os.path.join("glb", fn))
    print("F34_GALLERY_ZIP_OK:", os.path.getsize(HTML_OUT), os.path.getsize(ZIP_OUT))


if __name__ == "__main__":
    main()
