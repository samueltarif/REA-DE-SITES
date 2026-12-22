"""Texturas PBR procedurais, ladrilhaveis e proprias (sem fonte externa). Uso: python texturas.py"""
from pathlib import Path

import numpy as np
from PIL import Image

DEST, N = Path(__file__).resolve().parent / "texturas", 512
RNG = np.random.default_rng(500)


def ruido(oitavas, base=4, queda=0.55):
    """Ruido ladrilhavel por espectro: cada oitava filtra ruido branco em torno de uma frequencia."""
    fx, fy = np.meshgrid(np.fft.fftfreq(N) * N, np.fft.fftfreq(N) * N)
    r, out = np.hypot(fx, fy), np.zeros((N, N))
    for k in range(oitavas):
        f0 = base * 2 ** k
        banda = np.exp(-((r - f0) / (0.45 * f0)) ** 2)
        c = np.fft.ifft2(np.fft.fft2(RNG.standard_normal((N, N))) * banda).real
        out += c / c.std() * queda ** k
    return out / out.std()


def riscos(qtd, comp, forca):
    a = np.zeros((N, N))
    for _ in range(qtd):
        x, y, t, c = *RNG.random(2) * N, RNG.random() * np.pi, comp * (0.3 + RNG.random())
        s = np.arange(0, c, 0.5)
        ang = t + s / c * RNG.normal(0, 0.15)
        xs, ys = (x + s * np.cos(ang)).astype(int) % N, (y + s * np.sin(ang)).astype(int) % N
        a[ys, xs] -= forca * (0.3 + RNG.random()) * np.sin(np.pi * s / c)
    return a


def normal(h, forca):
    dx, dy = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * forca, (np.roll(h, 1, 0) - np.roll(h, -1, 0)) * forca
    n = np.stack([-dx, -dy, np.ones_like(h)], -1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    return ((n * 0.5 + 0.5) * 255).round().astype(np.uint8)


def salvar(nome, img, **k):
    Image.fromarray(img).save(DEST / nome, **k)


def orm(nome, rug, met=1.0):
    o = np.full((N, N, 3), 255, np.uint8)
    o[..., 1], o[..., 2] = (np.clip(rug, 0.04, 1) * 255).astype(np.uint8), int(met * 255)
    salvar(f"{nome}_orm.jpg", o, quality=90)


def cor(nome, base, var):
    """base em sRGB 0-255; var = lista de (mapa, desvio rgb)."""
    c = np.ones((N, N, 3)) * base
    for m, d in var:
        c += m[..., None] * np.array(d)
    salvar(f"{nome}_cor.jpg", np.clip(c, 0, 255).astype(np.uint8), quality=92)


def linhas(freq_min, freq_max):
    """Perfil 1D de avanco de ferramenta: varia em v (vertical), quase constante em u."""
    f = np.abs(np.fft.fftfreq(N) * N)
    p = np.fft.ifft(np.fft.fft(RNG.standard_normal(N)) * ((f >= freq_min) & (f <= freq_max))).real
    return np.repeat((p / p.std())[:, None], N, 1)


def main():
    DEST.mkdir(exist_ok=True)
    casca, mancha, fino, r = ruido(3, 10), ruido(3, 2), ruido(2, 60), riscos(130, 60, 1.6)
    pites = np.minimum(ruido(2, 34) + 2.1, 0) * 1.1
    salvar("latao_forjado_normal.png", normal(casca * 0.42 + fino * 0.16 + pites * 0.6 + r * 0.35, 0.12))
    orm("latao_forjado", 0.33 + 0.022 * mancha + 0.02 * fino - 0.05 * r)
    cor("latao_forjado", (220, 186, 116), [(mancha, (3.2, 3.6, 5)), (pites, (10, 11, 12))])
    t, lat = linhas(6, 90), ruido(2, 3)
    risc = riscos(70, 120, 1.0)
    salvar("latao_usinado_normal.png", normal(t * 0.42 + risc * 0.6, 0.13))
    orm("latao_usinado", 0.22 + 0.035 * t + 0.006 * lat - 0.05 * risc)
    cor("latao_usinado", (236, 207, 140), [(lat, (0.8, 0.8, 1)), (t, (2.5, 2.5, 2.5))])
    salvar("inox_normal.png", normal(t * 0.35 + riscos(90, 80, 1.0) * 0.6, 0.12))
    orm("inox", 0.27 + 0.03 * t + 0.02 * lat)
    diag = (np.add.outer(np.arange(N), np.arange(N)) % 32) / 32  # hachura a 45 graus da secao
    sulco = -np.exp(-((diag - 0.5) / 0.09) ** 2)
    salvar("secao_normal.png", normal(sulco * 1.2 + fino * 0.05, 0.35))
    orm("secao", 0.46 + 0.02 * fino - 0.12 * sulco)
    print("TEXTURAS", sum(f.stat().st_size for f in DEST.iterdir()))


if __name__ == "__main__":
    main()
