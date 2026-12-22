import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))
import base64
import os
import zipfile

ROOT = RAIZ + "/docs/missao-f3-3-webgl"
CAP_DIR = os.path.join(ROOT, "capturas")
COMP_DIR = os.path.join(ROOT, "comparativos")
VAL_DIR = os.path.join(ROOT, "relatorios-validator")
HTML_OUT = os.path.join(ROOT, "galeria.html")
ZIP_OUT = os.path.join(ROOT, "S-Tarif-F3-3-Entregas-Portatil.zip")


def to_data_uri(path):
    with open(path, "rb") as f:
        b64 = base64.b64encode(f.read()).decode("ascii")
    return f"data:image/png;base64,{b64}"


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
    vp_cards = [
        card("Desktop 1920×1080", os.path.join(CAP_DIR, "vp-1920x1080.png"), "39 FPS · D3D11"),
        card("Desktop 1440×900", os.path.join(CAP_DIR, "vp-1440x900.png"), "44 FPS · D3D11"),
        card("Notebook 1366×768", os.path.join(CAP_DIR, "vp-1366x768.png"), "57 FPS · D3D11"),
        card("Tablet 768×1024", os.path.join(CAP_DIR, "vp-768x1024.png"), "60 FPS · D3D11"),
        card("Celular 390×844", os.path.join(CAP_DIR, "vp-390x844.png"), "60 FPS · Mobile 1,13 MB"),
        card("Celular 360×800", os.path.join(CAP_DIR, "vp-360x800.png"), "Sem sobreposição"),
    ]
    comp_keys = [
        ("01-frontal", "01 · Frasco Frontal"),
        ("02-perspectiva", "02 · Perspectiva"),
        ("03-tampa", "03 · Tampa Cromada"),
        ("04-gomas", "04 · Gomas Internas"),
        ("05-rotulo", "05 · Rótulo S. Tarif (A+B)"),
        ("06-transparencia", "06 · Transparência & Refração"),
        ("07-aberto", "07 · Frasco Aberto (Rosca)"),
        ("08-completa", "08 · Composição Completa"),
        ("09-mobile", "09 · Visualização Mobile"),
    ]
    comp_cards = [
        card(lbl, os.path.join(COMP_DIR, f"comp-{k}.png"), "Blender × WebGL")
        for k, lbl in comp_keys
    ]

    html = f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Galeria M-F3.3 — S. Tarif Vitaminas em Gomas (WebGL)</title>
<style>
  body{{margin:0;font-family:system-ui,Segoe UI,sans-serif;background:#f4effb;color:#20084e}}
  header{{background:#20084e;color:#fff;padding:20px 28px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px}}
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
  <div><strong>S. Tarif — Vitaminas em Gomas</strong> · Missão M-F3.3 (WebGL &amp; R3F Interativo)</div>
  <div>Rota local: <code>http://127.0.0.1:3133/lab/vitaminas</code></div>
</header>
<main>
  <h2>1. Inspeção Responsiva em 6 Resoluções (GPU Intel UHD D3D11)</h2>
  <div class="grid">{''.join(vp_cards)}</div>
  <h2>2. Comparativo Lado a Lado: Blender Cycles (Mestre A+B) × Navegador WebGL</h2>
  <div class="grid">{''.join(comp_cards)}</div>
</main>
<footer>Modelo demonstrativo fictício · Design e desenvolvimento por S. Tarif</footer>
<div id="modal" onclick="this.style.display='none'"><img id="zoomImg" alt="" /></div>
<script>function openZoom(s,a){{const m=document.getElementById('modal'),i=document.getElementById('zoomImg');i.src=s;i.alt=a;m.style.display='flex';}}</script>
</body>
</html>"""

    with open(HTML_OUT, "w", encoding="utf-8") as f:
        f.write(html)

    with zipfile.ZipFile(ZIP_OUT, "w", zipfile.ZIP_DEFLATED) as zf:
        for folder in (ROOT, CAP_DIR, COMP_DIR, VAL_DIR):
            for fn in os.listdir(folder):
                fp = os.path.join(folder, fn)
                if os.path.isfile(fp) and fp != ZIP_OUT:
                    zf.write(fp, os.path.relpath(fp, ROOT))
    print("GALLERY_ZIP_OK:", os.path.getsize(HTML_OUT), os.path.getsize(ZIP_OUT))


if __name__ == "__main__":
    main()
