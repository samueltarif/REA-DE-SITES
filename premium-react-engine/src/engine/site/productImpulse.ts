/**
 * Impulsos de microinteração do produto (genérico, reutilizável em qualquer site).
 *
 * Componentes de interface chamam `kickProduct` (escolha de kit, quantidade, toque no produto);
 * a cena lê `stepImpulse` a cada quadro e aplica o resultado como uma mola amortecida.
 * Os impulsos são TEMPORÁRIOS e somados à pose da rolagem: ao assentar voltam a zero, então a
 * narrativa continua reversível e sincronizada com a rolagem.
 */
export interface ImpulseState {
  /** Giro extra do produto (rad) e sua velocidade. */
  spin: number;
  spinV: number;
  /** Salto vertical do produto (unidades da cena) e sua velocidade. */
  hop: number;
  hopV: number;
  /** Energia de "gelatina" (0..1) para as gomas balançarem; decai sozinha. */
  wobble: number;
  /** Instante (ms) do último impulso; útil para a qualidade adaptativa voltar a desenhar. */
  at: number;
}

export const impulse: ImpulseState = { spin: 0, spinV: 0, hop: 0, hopV: 0, wobble: 0, at: 0 };

export interface KickOptions {
  spin?: number;
  hop?: number;
  wobble?: number;
}

/** Soma um impulso (velocidades). Pode ser chamado em sequência: os efeitos se acumulam com limite. */
export function kickProduct(k: KickOptions): void {
  impulse.spinV = clamp(impulse.spinV + (k.spin ?? 0), -14, 14);
  impulse.hopV = clamp(impulse.hopV + (k.hop ?? 0), -3, 3);
  impulse.wobble = Math.min(1, impulse.wobble + (k.wobble ?? 0));
  impulse.at = typeof performance !== "undefined" ? performance.now() : 0;
}

/** Integra as molas (giro e salto) com passo fixo e retorna se ainda há movimento. */
export function stepImpulse(dt: number, reducedMotion: boolean): boolean {
  if (reducedMotion) {
    impulse.spin = impulse.spinV = impulse.hop = impulse.hopV = impulse.wobble = 0;
    return false;
  }
  const sub = Math.max(1, Math.ceil(dt / (1 / 120)));
  const h = dt / sub;
  for (let i = 0; i < sub; i++) {
    impulse.spinV += (-impulse.spin * 26 - impulse.spinV * 6.5) * h;
    impulse.spin += impulse.spinV * h;
    impulse.hopV += (-impulse.hop * 70 - impulse.hopV * 7.5) * h;
    impulse.hop += impulse.hopV * h;
  }
  impulse.wobble *= Math.exp(-2.2 * dt);
  const moving = Math.abs(impulse.spin) + Math.abs(impulse.spinV) + Math.abs(impulse.hop) + Math.abs(impulse.hopV) > 1e-4 || impulse.wobble > 1e-3;
  if (!moving) impulse.spin = impulse.spinV = impulse.hop = impulse.hopV = impulse.wobble = 0;
  return moving;
}

const clamp = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x);
