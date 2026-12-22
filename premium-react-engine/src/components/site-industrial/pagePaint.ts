/** Escreve na página o que a cena calculou: cores, temperatura, textos e linha térmica (sem re-renderizar React). */
import type { BackdropState } from "@/engine/site/StageBackdrop";
import { SCENES } from "./industrialContent";
import { formatTemp } from "./temperature";
import type { IndustrialWorld } from "./world";

interface SceneNode { el: HTMLElement; lines: HTMLElement[]; text: HTMLElement | null; i: number; win: [number, number]; key: number }

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

export class PagePainter {
  private scenes: SceneNode[] = [];
  private parts: HTMLElement[] = [];
  private temps: HTMLElement[] = [];
  private last: Record<string, string> = {};
  private part = -2;

  constructor(private root: HTMLElement, private reduced: boolean) {
    this.scenes = SCENES.flatMap((s, i) => {
      const el = root.querySelector<HTMLElement>(`[data-cena="${s.id}"]`);
      return el ? [{ el, lines: Array.from(el.querySelectorAll<HTMLElement>("[data-linha]")), text: el.querySelector<HTMLElement>("[data-frase]"), i, win: s.win, key: -1 }] : [];
    });
    this.parts = Array.from(root.querySelectorAll<HTMLElement>("[data-peca]"));
    this.temps = Array.from(root.querySelectorAll<HTMLElement>("[data-temp]"));
  }

  private set(k: string, v: string) {
    if (this.last[k] === v) return;
    this.last[k] = v;
    this.root.style.setProperty(k, v);
  }

  paint(w: IndustrialWorld, b: BackdropState): void {
    b.bg.copy(w.bg);
    b.glow.copy(w.halo);
    b.cx = 0.5 + w.shiftX;
    b.cy = 0.52 + w.shiftY;
    this.paintColors(w);
    let veil = 0;
    for (const n of this.scenes) veil = Math.max(veil, this.scene(n, w));
    if (w.part >= 0) veil = 1;
    this.root.toggleAttribute("data-menu", w.s < 0.25 || w.flow > 0.5);
    this.set("--veu", veil.toFixed(2));
    if (w.part === this.part) return;
    this.part = w.part;
    this.parts.forEach((p, i) => p.toggleAttribute("data-ativa", i === w.part));
  }

  /** Cores, linha térmica e temperatura (também usado sem 3D). */
  paintColors(w: IndustrialWorld): void {
    const lum = w.bg.r * 0.2126 + w.bg.g * 0.7152 + w.bg.b * 0.0722;
    const hex = `#${w.bg.getHexString()}`;
    if (this.last["--bg"] !== hex) document.body.style.background = hex;
    this.set("--bg", hex);
    // Tinta clara ou escura conforme o fundo: contraste legível em toda a escala térmica.
    const k = smooth(0.17, 0.22, lum);
    const c = (a: number, d: number) => Math.round(a + (d - a) * k);
    this.set("--ink", `rgb(${c(238, 18)} ${c(244, 25)} ${c(249, 33)})`);
    this.set("--ink-soft", `rgb(${c(196, 58)} ${c(209, 71)} ${c(221, 84)})`);
    this.set("--cold", w.cold.toFixed(3));
    this.set("--nivel", ((20 - w.thermal.tempCelsius) / 216).toFixed(4));
    this.set("--intro", smooth(0.55, 0.95, w.intro).toFixed(3));
    this.set("--fluxo", w.flow.toFixed(3));
    this.set("--topo", (1 - w.tunnel).toFixed(3));
    this.set("--medidor", (1 - w.number).toFixed(3));
    const label = formatTemp(w.thermal.tempCelsius);
    if (this.last.temp === label) return;
    this.last.temp = label;
    for (const t of this.temps) t.textContent = label;
  }

  private scene(n: SceneNode, w: IndustrialWorld): number {
    const q = w.s - n.i, first = n.i === 0;
    const [a, d] = n.win, f = 0.13;
    let inn = first ? smooth(0.74, 1, w.intro) : clamp01((q - a) / f), out = clamp01((q - (d - f)) / f);
    if (this.reduced) {
      inn = q >= 0 && q < 1 ? 1 : 0;
      out = 0;
    }
    const key = Math.round(inn * 400) * 1000 + Math.round(out * 400);
    const o = inn * (1 - out);
    const veil = n.lines.length ? o : 0;
    if (key === n.key) return veil;
    n.key = key;
    n.el.style.opacity = o > 0.001 ? "1" : "0";
    const total = n.lines.length + 1;
    // Cada linha sobe da própria máscara na entrada e segue para cima na saída, presa à rolagem.
    const move = (el: HTMLElement, i: number) => {
      const di = (i / total) * 0.5;
      const u = smooth(di, di + 0.5, inn), v = smooth(di, di + 0.5, out);
      el.style.transform = this.reduced ? "none" : `translate3d(0, ${((1 - u) * 108 - v * 108).toFixed(2)}%, 0)`;
      el.style.opacity = (u * (1 - v)).toFixed(3);
    };
    n.lines.forEach(move);
    if (n.text) move(n.text, n.lines.length);
    return veil;
  }
}
