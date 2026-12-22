// Imagens das dez cenas (sem texto) para a versao sem 3D. uso: node estaticas.mjs <pasta-png>
const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { createRequire } from "node:module";
import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)(RAIZ + "/premium-web-lab/node_modules/playwright");
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const S = [0.1, 1.45, 2.5, 3.6, 4.6, 5.6, 6.8, 7.85, 8.2, 9.6];
const IDS = ["presenca", "materia", "gesto", "orvalho", "congelamento", "menos-196", "interior", "fluxo", "anatomia", "retorno"];
const b = await chromium.launch({ args: ["--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=d3d11"] });
for (const [n, w, h] of [["pc", 1600, 1000], ["cel", 780, 1560]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto("http://127.0.0.1:3150/industrial");
  await p.waitForSelector("[data-testid=site-loader]", { state: "detached", timeout: 60000 });
  await p.waitForFunction(() => window.__industrial.intro >= 1, null, { timeout: 30000 });
  await p.addStyleTag({ content: "main,.ind-topo,.ind-termo,.ind-veu,.ind-pular{visibility:hidden!important}" });
  for (let i = 0; i < 10; i++) {
    await p.evaluate(([id, f]) => { const r = document.getElementById(id).getBoundingClientRect(); window.scrollTo(0, r.top + scrollY + f * r.height); }, [IDS[i], S[i] - i]);
    await p.waitForFunction(() => Math.abs(window.__industrial.s - window.__industrial.target) < 0.003, null, { timeout: 30000 });
    await p.waitForTimeout(900);
    await p.screenshot({ path: `${out}/${n}-${String(i + 1).padStart(2, "0")}.png` });
  }
  await p.close();
}
await b.close();
