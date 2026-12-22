"""Compose visual comparison sheets for F4 report and Samuel's aesthetic review."""
import os as _os; RAIZ = _os.environ.get("REA_WORKSPACE_ROOT") or _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", ".."))
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT = Path(RAIZ + "/docs/missao-f4-site-02-criogenico")
REF = OUT / "referencias"
REN = OUT / "renders"
CAP = OUT / "capturas"
CMP = OUT / "comparativos"
CMP.mkdir(parents=True, exist_ok=True)


def fit_tile(path: Path, w: int, h: int, title: str) -> Image.Image:
    im = Image.open(path).convert("RGB")
    im.thumbnail((w - 24, h - 56), Image.Resampling.LANCZOS)
    tile = Image.new("RGB", (w, h), (244, 247, 251))
    draw = ImageDraw.Draw(tile)
    draw.rectangle([0, 0, w - 1, h - 1], outline=(206, 216, 228), width=2)
    tile.paste(im, ((w - im.width) // 2, 42 + (h - 54 - im.height) // 2))
    try:
        font = ImageFont.truetype("C:/Windows/Fonts/segoeui.ttf", 20)
    except OSError:
        font = ImageFont.load_default()
    draw.text((16, 12), title, fill=(22, 30, 41), font=font)
    return tile


def compose_grid(tiles: list[tuple[Path, str]], out_path: Path, cols: int = 2, tw: int = 720, th: int = 520) -> None:
    rows = (len(tiles) + cols - 1) // cols
    canvas = Image.new("RGB", (cols * tw, rows * th), (255, 255, 255))
    for i, (p, lbl) in enumerate(tiles):
        if p.exists():
            canvas.paste(fit_tile(p, tw, th, lbl), ((i % cols) * tw, (i // cols) * th))
    canvas.save(out_path)


compose_grid(
    [
        (REF / "CR_01321_foto.jpg", "01 · Referência Oficial HEROSE 01321"),
        (REF / "CR_01321_3_13.jpg", "02 · Desenho Dimensional (FF=115, H=370 mm)"),
        (REN / "blender-hero-01.png", "03 · Modelo CAD + Cycles PBR S. Tarif"),
        (CAP / "hero-desktop-1440x900.png", "04 · Palco WebGL Real Time (/lab/criogenico)"),
    ],
    CMP / "comparativo-oficial-vs-3d.png",
)

compose_grid(
    [
        (CAP / "hero-desktop-1440x900.png", "Estágio 1 · Temperatura Ambiente (+20 °C)"),
        (CAP / "estagio-condensacao.png", "Estágio 2 · Início Condensação"),
        (CAP / "estagio-cristais.png", "Estágio 3 · Cristais de Gelo 3D"),
        (CAP / "estagio-congelada-196c.png", "Estágio 4 · Congelamento -196 °C + Névoa"),
        (CAP / "macro-cristais-camara-escura.png", "Estágio 5 · Câmara Criogênica Escura (Macro)"),
        (CAP / "demo-auto-degelo-gotas.png", "Estágio 6 · Degelo Progressivo & Gotas"),
    ],
    CMP / "comparativo-estagios-criogenicos.png",
    cols=3,
    tw=640,
    th=450,
)

compose_grid(
    [
        (REN / "blender-corte-longitudinal.png", "Cycles · Corte Longitudinal Técnico"),
        (CAP / "corte-longitudinal-fluxo-aberto.png", "WebGL · Corte + Fluxo em S (Obturador Aberto)"),
        (CAP / "vista-explodida.png", "WebGL · Vista Explodida das 16 Peças"),
        (CAP / "wireframe-explodida.png", "WebGL · Topologia Wireframe Limpa"),
    ],
    CMP / "comparativo-corte-mecanica-explodida.png",
)
print("OK comparativos:", list(CMP.glob("*.png")))
