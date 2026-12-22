/**
 * Camada de movimento do site (específica do S. Tarif — Vitaminas em Gomas), aplicada DEPOIS da pose
 * da demonstração a cada quadro (a pose base é restaurada antes, então nada se acumula).
 *
 * - Frutas: trajetórias independentes e orgânicas, rotações em eixos diferentes e camadas de
 *   profundidade, parte guiada pela rolagem (reversível) e parte pelo tempo (respiração em repouso).
 * - Gomas: variação natural de tamanho, deriva individual em suspensão e balanço "gelatina" com
 *   conservação de volume, reforçado pelas microinterações (kits, toque).
 * - Salto do frasco nas microinterações (frasco e tampa juntos; água e frutas ficam no lugar).
 * Amplitudes pequenas e afastando sempre para fora do frasco (sem atravessar o vidro).
 */
import { smoothstep } from "@/engine/product/productPose";
import { impulse } from "@/engine/site/productImpulse";
import { hash01, ProductRefs } from "@/components/lab-vitaminas/vitaminasPosePaths";
import { DEMO_TIMING as T } from "@/components/lab-vitaminas/vitaminasProductSpec";

export type SiteMotion = (refs: ProductRefs, t: number, dt: number) => void;

/** Altura do salto do frasco por unidade de impulso (unidades da cena). */
const HOP = 0.055;

export function createSiteMotion(getS: () => number, reduced: { current: boolean }): SiteMotion {
  let time = 0;
  return (refs, t, dt) => {
    const rm = reduced.current;
    if (!rm) time += dt;
    const amb = rm ? 0 : 1;
    const s = getS();
    const lift = smoothstep(T.fruitsOut[0], T.fruitsOut[1], t) * (1 - smoothstep(T.fruitsBack[0], T.fruitsBack[1], t));
    const susp = smoothstep(T.exitArc, 0.5, t) * (1 - smoothstep(T.returnArc, T.returnArc + 0.07, t));

    refs.fruits.forEach((f, i) => {
      const h = hash01(i + 31);
      const g = hash01(i + 57);
      const k = hash01(i + 83);
      const w = 0.32 + h * 0.36;
      // Direção radial (para fora do frasco) para a camada de profundidade de cada fruta.
      const r = Math.hypot(f.position.x, f.position.z) || 1;
      const ox = f.position.x / r;
      const oz = f.position.z / r;
      const out = lift * (0.03 + k * 0.1) + lift * amb * 0.02 * (1 + Math.sin(time * w + i));
      const swayX = lift * (0.035 * Math.sin(s * (1.3 + h) + i) + amb * 0.022 * Math.sin(time * w * 1.1 + g * 6));
      f.position.x += ox * out + swayX * oz;
      f.position.z += oz * out - swayX * ox;
      f.position.y += lift * (0.045 * Math.sin(s * 2.1 + k * 6) + amb * 0.024 * Math.sin(time * w * 1.3 + h * 6)) + (1 - lift) * amb * 0.004 * Math.sin(time * 1.15 + i);
      f.rotation.x += lift * (0.5 * Math.sin(s * 1.7 + i) + amb * 0.22 * Math.sin(time * w * 0.9 + k * 5)) + (1 - lift) * amb * 0.035 * Math.sin(time * 0.9 + i);
      f.rotation.y += lift * (0.85 * Math.sin(s * 0.9 + h * 4) + amb * 0.35 * Math.sin(time * w * 0.6 + i));
      f.rotation.z += lift * (0.4 * Math.cos(s * 1.3 + g * 5) + amb * 0.2 * Math.cos(time * w + h * 3)) + (1 - lift) * amb * 0.03 * Math.cos(time * 1.05 + i * 2);
    });

    const kinetic = smoothstep(0.24, 0.35, t) * (1 - smoothstep(0.62, 0.76, t));
    const wob = amb * (0.048 * susp + 0.032 * kinetic + impulse.wobble * (0.065 + 0.075 * susp));
    for (const path of refs.gummyPaths) {
      const n = path.node;
      const ph = path.phase;
      const osc = wob * Math.sin(time * (7.5 + ph * 4.5) + ph * 20);
      const vary = 1 + (ph - 0.5) * 0.1 * susp;
      const inv = 1 / Math.sqrt(1 + osc);
      n.scale.set(n.scale.x * vary * inv, n.scale.y * vary * (1 + osc), n.scale.z * vary * inv);
      if (susp > 1e-3) {
        const a = susp * amb;
        n.position.x += a * 0.022 * Math.sin(time * (0.55 + ph * 0.4) + ph * 9) + susp * 0.025 * Math.sin(s * 2.4 + ph * 7);
        n.position.y += a * 0.028 * Math.sin(time * (0.75 + ph * 0.5) + ph * 13);
        n.position.z += a * 0.022 * Math.cos(time * (0.6 + ph * 0.3) + ph * 5) + susp * 0.02 * Math.cos(s * 1.9 + ph * 4);
        n.rotation.x += a * 0.35 * Math.sin(time * 0.8 + ph * 11);
        n.rotation.z += a * 0.3 * Math.cos(time * 0.7 + ph * 3) + susp * 0.4 * Math.sin(s * 1.6 + ph * 6);
      }
    }

    const hop = Math.max(-0.004, impulse.hop * HOP);
    if (hop !== 0) {
      if (refs.jar) refs.jar.position.y += hop;
      if (refs.lid) refs.lid.position.y += hop;
    }
  };
}
