"""Comparativo visual antes (M-F3.4A, commit 36c2d31) x depois (M-F3.5) e galeria HTML.

Uso: python -X utf8 comparativo.py
Mesmas resoluções e os mesmos pontos da demonstração (capturas do framing.mjs).
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parents[1]
ANTES = RAIZ.parent / "missao-f3-4a-correcoes" / "capturas"
DEPOIS = RAIZ / "capturas"
SAIDA = DEPOIS / "comparativo"
TAGS = ["1440x900", "390x844"]
PONTOS = ["010", "022", "034", "048", "056", "070", "086", "094"]


def fonte(tam):
    for nome in ["C:/Windows/Fonts/segoeui.ttf", "C:/Windows/Fonts/arial.ttf"]:
        if Path(nome).exists():
            return ImageFont.truetype(nome, tam)
    return ImageFont.load_default()


def par(tag, ponto):
    a, d = ANTES / f"demo-{tag}-{ponto}.png", DEPOIS / f"demo-{tag}-{ponto}.png"
    if not (a.exists() and d.exists()):
        return None
    ia, idp = Image.open(a).convert("RGB"), Image.open(d).convert("RGB")
    w, h = ia.size
    faixa = 44
    out = Image.new("RGB", (w * 2 + 12, h + faixa), "#f4f0fb")
    out.paste(ia, (0, faixa))
    out.paste(idp, (w + 12, faixa))
    g = ImageDraw.Draw(out)
    f = fonte(22 if w > 600 else 16)
    g.text((12, 10), f"ANTES (F3.4A) · {int(ponto)}%", fill="#2c1558", font=f)
    g.text((w + 24, 10), f"DEPOIS (F3.5) · {int(ponto)}%", fill="#2c1558", font=f)
    destino = SAIDA / f"antes-depois-{tag}-{ponto}.png"
    out.save(destino, optimize=True)
    return destino


def main():
    SAIDA.mkdir(parents=True, exist_ok=True)
    gerados = [p for tag in TAGS for ponto in PONTOS if (p := par(tag, ponto))]
    cards = "\n".join(
        f'<figure><img src="capturas/comparativo/{p.name}" loading="lazy" alt="Comparativo {p.stem}">'
        f"<figcaption>{p.stem.replace('antes-depois-', '').replace('-', ' · ')}%</figcaption></figure>"
        for p in gerados
    )
    html = f"""<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><title>M-F3.5 — Antes e depois dos efeitos</title>
<style>body{{font-family:system-ui,sans-serif;background:#f4f0fb;color:#20084e;margin:24px}}
figure{{margin:0 0 28px}}img{{max-width:100%;border:1px solid #d9cdf2}}figcaption{{font-size:14px;margin-top:6px}}
video{{max-width:100%}}footer{{margin-top:32px;font-size:13px}}</style></head><body>
<h1>M-F3.5 — Líquidos, partículas e VFX</h1>
<p>Antes: estado aprovado com ressalvas (F3.4A, commit 36c2d31). Depois: M-F3.5. Mesmas resoluções e pontos da demonstração.</p>
<h2>Vídeos</h2>
<video src="video/demonstracao-vfx-1440x900.webm" controls></video>
<video src="video/demonstracao-vfx-390x844.webm" controls style="max-width:390px"></video>
<h2>Comparativo</h2>
{cards}
<footer>Design e desenvolvimento por S. Tarif</footer>
</body></html>"""
    (RAIZ / "galeria.html").write_text(html, encoding="utf-8")
    print(f"{len(gerados)} comparativos gerados em {SAIDA}")


if __name__ == "__main__":
    main()
