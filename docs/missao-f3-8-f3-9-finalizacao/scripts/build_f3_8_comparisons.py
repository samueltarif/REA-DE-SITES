import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "..", ".."))
import os
from PIL import Image, ImageDraw, ImageFont

ROOT = RAIZ + "/docs/missao-f3-8-f3-9-finalizacao"
ANTES = os.path.join(ROOT, "antes")
DEPOIS = os.path.join(ROOT, "depois")
REF_MACRO = os.path.join(ROOT, "referencias", "ref-gomas-macro.jpg")
REF_JAR = os.path.join(ROOT, "referencias", "ref-gomas-frasco.jpg")
OUT = os.path.join(ROOT, "comparativos")
os.makedirs(OUT, exist_ok=True)
FONT = ImageFont.load_default()
GAP = 16
HDR = 48


def pair(fname: str, title: str, out_name: str):
    pa, pb = os.path.join(ANTES, fname), os.path.join(DEPOIS, fname)
    if not (os.path.exists(pa) and os.path.exists(pb)):
        print("SKIP", fname)
        return
    ia = Image.open(pa).convert("RGB").resize((800, 500), Image.Resampling.LANCZOS)
    ib = Image.open(pb).convert("RGB").resize((800, 500), Image.Resampling.LANCZOS)
    c = Image.new("RGB", (ia.width + ib.width + GAP * 3, ia.height + HDR + GAP), (26, 15, 45))
    d = ImageDraw.Draw(c)
    d.text((GAP, 8), title, fill=(247, 242, 255), font=FONT)
    d.text((GAP, 28), "ANTES (M-F3.7A)", fill=(245, 178, 198), font=FONT)
    d.text((GAP * 2 + ia.width, 28), "DEPOIS (M-F3.8 + F3.9)", fill=(178, 245, 200), font=FONT)
    c.paste(ia, (GAP, HDR))
    c.paste(ib, (GAP * 2 + ia.width, HDR))
    dst = os.path.join(OUT, out_name)
    c.save(dst)
    print("SAVED", dst)


def trio(fname: str, ref_path: str, title: str, out_name: str):
    pa, pb = os.path.join(ANTES, fname), os.path.join(DEPOIS, fname)
    if not (os.path.exists(pa) and os.path.exists(pb) and os.path.exists(ref_path)):
        return
    ia = Image.open(pa).convert("RGB").resize((640, 420), Image.Resampling.LANCZOS)
    ib = Image.open(pb).convert("RGB").resize((640, 420), Image.Resampling.LANCZOS)
    ir = Image.open(ref_path).convert("RGB")
    ir.thumbnail((640, 420), Image.Resampling.LANCZOS)
    rcan = Image.new("RGB", (640, 420), (36, 19, 64))
    rcan.paste(ir, ((640 - ir.width) // 2, (420 - ir.height) // 2))
    c = Image.new("RGB", (640 * 3 + GAP * 4, 420 + HDR + GAP), (26, 15, 45))
    d = ImageDraw.Draw(c)
    d.text((GAP, 8), title, fill=(247, 242, 255), font=FONT)
    d.text((GAP, 28), "ANTES (M-F3.7A)", fill=(245, 178, 198), font=FONT)
    d.text((GAP * 2 + 640, 28), "DEPOIS (M-F3.8 + F3.9)", fill=(178, 245, 200), font=FONT)
    d.text((GAP * 3 + 1280, 28), "REFERENCIA OFICIAL", fill=(255, 224, 150), font=FONT)
    c.paste(ia, (GAP, HDR))
    c.paste(ib, (GAP * 2 + 640, HDR))
    c.paste(rcan, (GAP * 3 + 1280, HDR))
    dst = os.path.join(OUT, out_name)
    c.save(dst)
    print("SAVED", dst)


trio("02-gomas-macro.png", REF_MACRO, "Gomas Macro (Lab 3D) - Antes x Depois x Referencia", "comp-01-gomas-macro-trio.png")
trio("09-site-gomas-close.png", REF_MACRO, "Gomas em Dispersao (/vitaminas) - Antes x Depois x Referencia", "comp-02-site-gomas-close-trio.png")
pair("03-tampa-macro.png", "Tampa Cromada - Antes x Depois", "comp-03-tampa.png")
pair("04-rotulo-macro.png", "Rotulo S. Tarif - Antes x Depois", "comp-04-rotulo.png")
pair("05-frasco-isolado.png", "Frasco de Vidro & Rosca - Antes x Depois", "comp-05-frasco.png")
pair("06-frutas-isoladas.png", "Morangos, Framboesas e Folhas - Antes x Depois", "comp-06-frutas.png")
pair("07-agua-isolada.png", "Agua, Ondas, Arco e Gotas - Antes x Depois", "comp-07-agua.png")
pair("01-produto-completo-lab.png", "Produto Completo (Lab 3D) - Antes x Depois", "comp-08-produto-lab.png")
pair("08-site-hero-completo.png", "Produto Completo (/vitaminas Hero) - Antes x Depois", "comp-09-site-hero.png")
