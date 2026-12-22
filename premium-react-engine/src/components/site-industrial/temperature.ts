/** "+20 °C", "0 °C", "−196 °C" (sinal de menos tipográfico). */
export function formatTemp(c: number): string {
  const r = Math.round(c);
  return `${r > 0 ? "+" : r < 0 ? "\u2212" : ""}${Math.abs(r)} °C`;
}
