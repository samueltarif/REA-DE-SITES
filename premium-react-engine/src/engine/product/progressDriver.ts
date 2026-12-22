/**
 * ProgressDriver — fonte única do progresso normalizado (0..1) de uma sequência de produto.
 * Vive fora dos componentes 3D: trocar o modelo não perde nem reinicia o progresso.
 * `setProgress` permite que um GSAP ScrollTrigger dirija a mesma sequência no futuro.
 */
export type DriveMode = "idle" | "play" | "pause" | "rewind";

export interface DriverSnapshot {
  t: number;
  mode: DriveMode;
  dir: 1 | -1;
  /** A sequência está engajada (tocando ou pausada fora da pose original). */
  active: boolean;
}

export class ProgressDriver {
  t = 0;
  mode: DriveMode = "idle";
  dir: 1 | -1 = 1;
  private readonly speed: number;
  private readonly rewindSpeed: number;
  private listeners = new Set<(s: DriverSnapshot) => void>();

  constructor(durationSec: number, rewindSec = 0.9) {
    this.speed = 1 / Math.max(0.1, durationSec);
    this.rewindSpeed = 1 / Math.max(0.1, rewindSec);
  }

  get active(): boolean {
    return this.mode === "play" || this.mode === "pause";
  }

  snapshot(): DriverSnapshot {
    return { t: this.t, mode: this.mode, dir: this.dir, active: this.active };
  }

  subscribe(fn: (s: DriverSnapshot) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit(): void {
    const s = this.snapshot();
    this.listeners.forEach((fn) => fn(s));
  }

  /** Reproduzir: no fim (100%) recomeça do zero; no início com sentido invertido, segue para frente. */
  play(): void {
    if (this.dir > 0 && this.t >= 1) this.t = 0;
    if (this.dir < 0 && this.t <= 0) this.dir = 1;
    this.mode = "play";
    this.emit();
  }

  pause(): void {
    if (this.mode === "play") this.mode = "pause";
    this.emit();
  }

  restart(): void {
    this.t = 0;
    this.dir = 1;
    this.mode = "play";
    this.emit();
  }

  reverse(): void {
    this.dir = this.dir > 0 ? -1 : 1;
    this.mode = "play";
    this.emit();
  }

  /** Encerra a sequência voltando suavemente à pose original (usado pelos controles manuais). */
  stop(): void {
    this.dir = 1;
    this.mode = this.t > 0 ? "rewind" : "idle";
    this.emit();
  }

  /** Progresso externo (rolagem). Mantém a sequência engajada e parada no ponto pedido. */
  setProgress(t: number): void {
    this.t = Math.min(1, Math.max(0, t));
    this.mode = "pause";
    this.emit();
  }

  /**
   * Avança um quadro. `gate` = false segura o avanço (ex.: controles manuais ainda voltando).
   * Retorna true quando o progresso mudou.
   */
  step(dt: number, gate = true): boolean {
    const before = this.t;
    if (this.mode === "play" && gate) {
      this.t = Math.min(1, Math.max(0, this.t + this.dir * dt * this.speed));
      if ((this.dir > 0 && this.t >= 1) || (this.dir < 0 && this.t <= 0)) {
        this.mode = "pause";
        this.emit();
      }
    } else if (this.mode === "rewind") {
      this.t = Math.max(0, this.t - dt * this.rewindSpeed);
      if (this.t <= 0) {
        this.mode = "idle";
        this.emit();
      }
    }
    return this.t !== before;
  }
}
