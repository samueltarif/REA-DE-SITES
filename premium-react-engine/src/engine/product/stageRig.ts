/** Rig de luzes do palco de produto (padrão = luzes originais do Site 01, preservadas). */
export interface StageRig {
  key: { pos: [number, number, number]; intensity: number; color: string };
  fill: { pos: [number, number, number]; intensity: number; color: string };
  rim: { pos: [number, number, number]; intensity: number; color: string; angle: number };
  ambient: { intensity: number; color: string };
  shadowColor: string;
  shadowOpacity: number;
  contactColor: string;
  contactOpacity: number;
}

export function defaultRig(dark: boolean, accent?: string): StageRig {
  return {
    key: { pos: [3.4, 5.2, 3.8], intensity: dark ? 1.15 : 1.55, color: "#fff8fc" },
    fill: { pos: [-3.2, 2.5, 2.0], intensity: dark ? 0.65 : 0.85, color: "#dfd4ff" },
    rim: { pos: [0.1, 1.9, -2.9], intensity: dark ? 2.4 : 1.8, color: accent ?? "#ffffff", angle: 0.62 },
    ambient: { intensity: dark ? 0.22 : 0.34, color: dark ? "#7654b0" : "#f5f0ff" },
    shadowColor: dark ? "#080212" : "#2d145c",
    shadowOpacity: dark ? 0.38 : 0.2,
    contactColor: "#1c0b3a",
    contactOpacity: dark ? 0.72 : 0.56,
  };
}
