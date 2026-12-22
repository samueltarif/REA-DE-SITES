// Testes pontuais: reset completo após interferência, alvo da câmera e carga de rede no celular.
import fs from "node:fs";
import { launch, open, clickText, sleep, OUT } from "./lib.mjs";
import { MEASURE_SRC } from "./measure.mjs";

const b = await launch(); const R = {};
{
  const { page } = await open(b, { width: 1440, height: 900 });
  await page.evaluate(MEASURE_SRC); await sleep(2500);
  const M = (fn, ...a) => page.evaluate(([f, x]) => window.__audM[f](...x), [fn, a]);
  const target = () => page.evaluate(() => { const c = window.__audM.state().controls; return c ? c.target.toArray().map((n) => +n.toFixed(3)) : "sem controls padrão"; });
  const orbit = () => page.evaluate(() => {
    // OrbitControls do drei não é "makeDefault": estima o alvo pelo eixo de visão da câmera na altura y.
    const c = window.__audM.state().camera, V = c.position.constructor, d = new V(); c.getWorldDirection(d);
    const k = -c.position.z / d.z; return [c.position.x + d.x * k, c.position.y + d.y * k, 0].map((n) => +n.toFixed(3));
  });
  R.alvoInicialEstimado = await orbit(); R.controlsPadrao = await target();
  const base = await M("snapshot");
  await clickText(page, "Reiniciar");
  await page.waitForFunction(() => +document.querySelector('[data-testid="demo-stage-label"]').textContent.replace("%", "") >= 50);
  await clickText(page, "Pausar"); await clickText(page, "Abrir Tampa"); await sleep(3000);
  R.aposInterferencia = await M("diff", base, await M("snapshot"));
  await clickText(page, "Ocultar"); await clickText(page, "Redefinir"); await sleep(3000);
  R.aposRedefinirCompleto = await M("diff", base, await M("snapshot"));
  await page.screenshot({ path: `${OUT}/capturas/reset-completo-1440.png` });
  await clickText(page, "Abrir Controles 3D");
  await clickText(page, "Frontal"); await sleep(2500); await clickText(page, "Completa"); await sleep(3000);
  R.alvoAposTrocarPreset = await orbit(); R.quadroAposTrocarPreset = await M("frame");
  await clickText(page, "Ocultar"); await sleep(300);
  await page.screenshot({ path: `${OUT}/capturas/camera-apos-frontal-completa-1440.png` });
}
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage(); const req = [];
  page.on("response", async (r) => {
    const u = r.url(); if (!/\.(glb|hdr|png|webp|js)(\?|$)/.test(u)) return;
    const len = +(r.headers()["content-length"] || 0) || (await r.body().catch(() => Buffer.alloc(0))).length;
    req.push({ url: u.replace(/^https?:\/\/[^/]+/, ""), kb: Math.round(len / 1024) });
  });
  await page.goto("http://127.0.0.1:3140/lab/vitaminas"); await sleep(12000);
  R.redeCelular = { total_MB: +(req.reduce((s, x) => s + x.kb, 0) / 1024).toFixed(2), pesados: req.filter((x) => x.kb > 300) };
  await ctx.close();
}
fs.writeFileSync(`${OUT}/medicoes/reset-camera-rede.json`, JSON.stringify(R, null, 1));
console.log(JSON.stringify(R, null, 1)); await b.close();
