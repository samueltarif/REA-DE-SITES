"""Gera galeria.html 100% portatil com as 8 entregas e SVGs embutidos em base64."""
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))
import base64
import json
import os

DOC_DIR = RAIZ + "/docs/missao-f3-2-identidade-embalagem"

CARDS = [
    ("01", "Comparativo Antes & Depois dos Ajustes", "M-F3.1A vs. M-F3.2 (gomas luminosas, vidro claro, lavanda perolada e novo logo)", r"renders\01-comparativo-antes-depois.png", "wide"),
    ("02", "Frasco Frontal — Identidade A (Recomendada)", "Elegancia Editorial: S. Tarif serifado italico ampliado + VITAMINAS EM GOMAS", r"renders\02-frasco-frontal-identidade-A.png", ""),
    ("03", "Frasco Frontal — Identidade B", "Arquitetura Minimalista: monograma ST + S. TARIF + pilula de alto contraste", r"renders\03-frasco-frontal-identidade-B.png", ""),
    ("04", "Macro das Gomas Refinadas", "Maior preenchimento, absorcao rubi luminosa e brilho gelatinoso", r"renders\04-macro-gomas-refinadas.png", ""),
    ("05", "Macro do Novo Rotulo (Identidade A)", "Escovado lavanda metalizado, releitura tipografica e legibilidade reforcada", r"renders\05-macro-novo-rotulo.png", ""),
    ("06", "Composicao Publicitaria sem Frutas (1920x1080)", "Frasco hero, agua 3D e lavanda perolada sem moldura retangular", r"renders\06-composicao-publicitaria-sem-frutas.png", "wide"),
    ("07", "Composicao Publicitaria Completa (1920x1080)", "Identidade A integrada ao ambiente com frutas e respingos 3D", r"renders\07-composicao-publicitaria-completa.png", "wide"),
    ("08", "Composicao Vertical para Celular (1080x1920)", "Produto visivel acima da dobra com assinatura e leitura nitida", r"renders\08-composicao-vertical-celular.png", "tall"),
]

SVGS = [
    ("Identidade A · Principal", "Logo editavel A sobre lavanda metalizada", r"identidade\proposta-A-logo.svg"),
    ("Identidade A · Transparente", "Aplicacao direta sem fundo", r"identidade\proposta-A-transparente.svg"),
    ("Identidade A · Monocromatica", "Versao em preto puro 1 cor", r"identidade\proposta-A-monocromatica.svg"),
    ("Identidade B · Principal", "Logo arquitetonico ST + pilula", r"identidade\proposta-B-logo.svg"),
    ("Identidade B · Transparente", "Aplicacao direta sem fundo", r"identidade\proposta-B-transparente.svg"),
    ("Identidade B · Monocromatica", "Versao em preto puro 1 cor", r"identidade\proposta-B-monocromatica.svg"),
]


def _to_data_uri(rel_path):
    full = os.path.join(DOC_DIR, rel_path)
    mime = "image/svg+xml" if rel_path.lower().endswith(".svg") else "image/png"
    with open(full, "rb") as f:
        b64 = base64.b64encode(f.read()).decode("ascii")
    return f"data:{mime};base64,{b64}"


def build():
    renders_data = [[n, t, d, _to_data_uri(p), cls] for n, t, d, p, cls in CARDS]
    svgs_data = [[tag, desc, _to_data_uri(p)] for tag, desc, p in SVGS]
    html = f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>S. Tarif — Vitaminas em Gomas | M-F3.2 Identidade Visual & Embalagem</title>
  <style>
    :root {{ --bg:#f5f0fb; --card:#fff; --ink:#1d0f33; --muted:#564870; --acc:#4c1d95; --bd:rgba(76,29,149,.14); }}
    * {{ box-sizing:border-box; margin:0; padding:0; }}
    body {{ font-family:"Segoe UI",system-ui,sans-serif; background:var(--bg); color:var(--ink); line-height:1.5; }}
    header {{ padding:2.2rem clamp(1rem,4vw,3.5rem) 1.4rem; background:linear-gradient(180deg,#ebe1fa 0%,var(--bg) 100%); border-bottom:1px solid var(--bd); }}
    .eyebrow {{ font-size:.76rem; font-weight:700; letter-spacing:.12em; text-transform:uppercase; color:var(--acc); }}
    h1 {{ font-family:Georgia,serif; font-size:clamp(1.6rem,3vw,2.4rem); margin:.3rem 0 .45rem; }}
    .sub {{ max-width:80ch; color:var(--muted); font-size:.95rem; }}
    .tabs {{ display:flex; flex-wrap:wrap; gap:.6rem; margin-top:1.2rem; }}
    .tab {{ border:1px solid var(--bd); background:#fff; color:var(--ink); padding:.5rem 1rem; border-radius:999px; cursor:pointer; font-weight:600; font-size:.86rem; }}
    .tab.active {{ background:var(--acc); color:#fff; border-color:var(--acc); }}
    main {{ max-width:1460px; margin:0 auto; padding:2rem clamp(1rem,4vw,3.5rem); }}
    .sec {{ display:none; }} .sec.active {{ display:block; }}
    .grid {{ display:grid; grid-template-columns:repeat(auto-fill,minmax(310px,1fr)); gap:1.2rem; }}
    .card {{ background:var(--card); border:1px solid var(--bd); border-radius:14px; overflow:hidden; display:flex; flex-direction:column; }}
    .thumb {{ aspect-ratio:1/1; background:#e9e0f8; position:relative; cursor:zoom-in; overflow:hidden; }}
    .thumb.wide {{ aspect-ratio:16/9; }} .thumb.tall {{ aspect-ratio:9/16; max-height:460px; }}
    .thumb.svg {{ aspect-ratio:16/7; background:#fff; padding:.6rem; }}
    .thumb img {{ width:100%; height:100%; object-fit:contain; display:block; }}
    .badge {{ position:absolute; top:.6rem; left:.6rem; background:rgba(29,15,51,.84); color:#fff; font-size:.73rem; padding:.2rem .55rem; border-radius:999px; font-weight:600; }}
    .meta {{ padding:.85rem 1rem; font-size:.88rem; }}
    .meta strong {{ display:block; margin-bottom:.2rem; }} .meta span {{ color:var(--muted); font-size:.82rem; }}
    footer {{ padding:1.6rem clamp(1rem,4vw,3.5rem); border-top:1px solid var(--bd); display:flex; justify-content:space-between; flex-wrap:wrap; gap:1rem; font-size:.88rem; color:var(--muted); }}
    .ass {{ font-weight:600; color:var(--ink); }}
    dialog {{ border:none; border-radius:14px; padding:1rem; max-width:92vw; max-height:92vh; background:#140924; color:#fff; margin:auto; }}
    dialog::backdrop {{ background:rgba(12,6,22,.84); }}
    .lb img {{ max-width:88vw; max-height:80vh; object-fit:contain; display:block; border-radius:8px; }}
    .lb p {{ margin-top:.6rem; text-align:center; color:#e5dcf7; font-size:.9rem; }}
    .lb-x {{ position:absolute; top:.6rem; right:.6rem; width:2rem; height:2rem; border:none; border-radius:999px; background:rgba(255,255,255,.18); color:#fff; cursor:pointer; }}
  </style>
</head>
<body>
  <header>
    <div class="eyebrow">M-F3.2 · Identidade Visual, Embalagem &amp; Ajustes Prioritários (100% Portátil)</div>
    <h1>S. Tarif — Vitaminas em Gomas</h1>
    <p class="sub">Propostas tipográficas A (Elegância Editorial — recomendada) e B (Arquitetura Minimalista), ajustes prioritários em gomas, vidro, tampa e lavanda perolada, com todas as imagens embutidas para compartilhamento direto.</p>
    <nav class="tabs">
      <button class="tab active" data-t="renders">8 Entregas Visuais</button>
      <button class="tab" data-t="svgs">Logotipos Vetoriais SVG (A e B)</button>
    </nav>
  </header>
  <main>
    <section id="renders" class="sec active"><div class="grid" id="gr"></div></section>
    <section id="svgs" class="sec"><div class="grid" id="gs"></div></section>
  </main>
  <footer>
    <span>Projeto demonstrativo fictício em pt-BR · Imagens embutidas (offline-ready).</span>
    <span class="ass">Design e desenvolvimento por S. Tarif</span>
  </footer>
  <dialog id="lb"><div class="lb"><button class="lb-x" type="button">✕</button><img id="li" src="" alt=""/><p id="lc"></p></div></dialog>
  <script>
    const RENDERS = {json.dumps(renders_data, ensure_ascii=False)};
    const SVGS = {json.dumps(svgs_data, ensure_ascii=False)};
    const lb = document.getElementById("lb"), li = document.getElementById("li"), lc = document.getElementById("lc");
    function zoom(src, txt) {{ li.src = src; li.alt = txt; lc.textContent = txt; lb.showModal(); }}
    document.querySelector(".lb-x").onclick = () => lb.close();
    lb.onclick = (e) => {{ if (e.target === lb) lb.close(); }};
    RENDERS.forEach(([n,t,d,src,c]) => {{
      const el = document.createElement("article"); el.className = "card";
      el.innerHTML = `<div class="thumb ${{c}}"><span class="badge">#${{n}}</span><img src="${{src}}" alt="${{t}}"></div><div class="meta"><strong>${{t}}</strong><span>${{d}}</span></div>`;
      el.querySelector(".thumb").onclick = () => zoom(src, `#${{n}} — ${{t}}`);
      document.getElementById("gr").appendChild(el);
    }});
    SVGS.forEach(([tag,d,src]) => {{
      const el = document.createElement("article"); el.className = "card";
      el.innerHTML = `<div class="thumb svg"><span class="badge">${{tag}}</span><img src="${{src}}" alt="${{tag}}"></div><div class="meta"><strong>${{tag}}</strong><span>${{d}}</span></div>`;
      el.querySelector(".thumb").onclick = () => zoom(src, tag);
      document.getElementById("gs").appendChild(el);
    }});
    document.querySelectorAll(".tab").forEach((b) => b.onclick = () => {{
      document.querySelectorAll(".tab,.sec").forEach((x) => x.classList.remove("active"));
      b.classList.add("active"); document.getElementById(b.dataset.t).classList.add("active");
    }});
  </script>
</body>
</html>"""
    out_path = os.path.join(DOC_DIR, "galeria.html")
    with open(out_path, "w", encoding="utf-8") as f:
        f.write(html)
    print("GALERIA_F32_OK", out_path)


if __name__ == "__main__":
    build()
