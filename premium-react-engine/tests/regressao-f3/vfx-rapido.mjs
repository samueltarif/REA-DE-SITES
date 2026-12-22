// Inspeção rápida dos efeitos (M-F3.5): capturas pausadas em pontos da demonstração + programas e erros.
// Uso: node vfx-rapido.mjs 1440x900 <pasta>
import { launch, open, clickText, sleep, rendererInfo } from "./lib.mjs";
const [W, H] = (process.argv[2] || "1440x900").split("x").map(Number);
const dir = process.argv[3] || ".";
const browser = await launch();
const { page, errors } = await open(browser, { width: W, height: H, mobile: W < 640 });
await sleep(4000);
const pct = () => page.evaluate(() => +document.querySelector('[data-testid="demo-progress"]').textContent.replace("%", ""));
const panel = async () => { const b = page.getByRole("button", { name: "Abrir Controles 3D" }); if (await b.count()) { await b.first().click(); await sleep(300); } };
const hide = async () => { for (const n of ["Ocultar", "Recolher"]) { const b = page.getByRole("button", { name: n, exact: true }); if (await b.count()) await b.first().click(); } };
await hide(); await sleep(600);
await page.screenshot({ path: `${dir}/vfx-${W}x${H}-000.png` });
const info0 = await rendererInfo(page);
await panel(); await clickText(page, "Reiniciar");
for (const target of process.argv.slice(4).length ? process.argv.slice(4).map(Number) : [22, 48, 70]) {
  await page.waitForFunction((t) => +document.querySelector('[data-testid="demo-progress"]').textContent.replace("%", "") >= t, target, { timeout: 30000 });
  await clickText(page, "Pausar"); await hide(); await sleep(700);
  await page.screenshot({ path: `${dir}/vfx-${W}x${H}-${String(target).padStart(3, "0")}.png` });
  await panel(); await clickText(page, "Reproduzir demonstração");
}
await page.waitForFunction(() => +document.querySelector('[data-testid="demo-progress"]').textContent.replace("%", "") >= 100, null, { timeout: 30000 });
const info1 = await rendererInfo(page);
console.log(JSON.stringify({ info0, info1, probe: await page.evaluate(() => window.__sTarifVfx), pct: await pct(), errors }));
await browser.close();
