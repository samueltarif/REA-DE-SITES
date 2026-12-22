// Movimento reduzido, sem WebGL, calor da mao, teclado, contraste, reversibilidade e memoria. uso: node alternativas.mjs <pasta>
const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new globalThis.URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { createRequire } from "node:module";
import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)(RAIZ + "/premium-web-lab/node_modules/playwright");
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const URL = "http://127.0.0.1:3150/industrial", R = {};
const GPU = ["--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=d3d11", "--js-flags=--expose-gc", "--enable-precise-memory-info"];
const IDS = ["presenca", "materia", "gesto", "orvalho", "congelamento", "menos-196", "interior", "fluxo", "anatomia", "retorno", "dados", "contato"];
const go = (p, s) => p.evaluate(([ids, s]) => { const i = Math.min(11, Math.floor(s)), r = document.getElementById(ids[i]).getBoundingClientRect(); window.scrollTo({ top: r.top + scrollY + (s - i) * r.height, behavior: "instant" }); }, [IDS, s]);
const settle = async (p) => { await p.waitForTimeout(250); await p.waitForFunction(() => Math.abs(window.__industrial.s - window.__industrial.target) < 0.0005, null, { timeout: 30000 }); };
const erros = [];
const abrir = async (b, o) => {
  const c = await b.newContext(o), p = await c.newPage();
  p.on("console", (m) => m.type() === "error" && erros.push(m.text().slice(0, 200)));
  p.on("pageerror", (e) => erros.push(e.message.slice(0, 200)));
  await p.goto(URL);
  await p.waitForSelector("[data-testid=site-loader]", { state: "detached", timeout: 60000 });
  return p;
};
let b = await chromium.launch({ args: GPU });
{
  const p = await abrir(b, { viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  for (const s of [0.3, 1.5, 4.5, 5.5, 7.5, 8.6]) { await go(p, s); await p.waitForTimeout(700); await p.screenshot({ path: `${out}/rm-${s}.png` }); }
  await p.close();
}
{
  const p = await abrir(b, { viewport: { width: 1440, height: 900 } });
  await p.waitForFunction(() => window.__industrial.intro >= 1);
  // Calor da mao sobre o gelo
  await go(p, 5.6); await settle(p); await p.waitForTimeout(600);
  for (let i = 0; i <= 24; i++) { await p.mouse.move(960 + i * 7, 560 - Math.sin(i / 4) * 40); await p.waitForTimeout(45); }
  await p.screenshot({ path: `${out}/calor-1.png` }); await p.waitForTimeout(5200); await p.mouse.move(20, 500); await p.screenshot({ path: `${out}/calor-2.png` });
  // Reversibilidade: mesma posicao, indo e voltando
  const pose = () => p.evaluate(() => JSON.stringify([...document.querySelectorAll("[data-linha]")].map((e) => e.style.opacity)) + getComputedStyle(document.querySelector(".site-industrial")).getPropertyValue("--bg") + document.querySelector("[data-temp]").textContent);
  const ida = {}, volta = {}, P = [0.3, 1.4, 2.6, 3.6, 4.5, 5.5, 6.7, 7.8, 8.6, 9.5];
  for (const s of P) { await go(p, s); await settle(p); await p.waitForTimeout(400); ida[s] = await pose(); }
  for (const s of [...P].reverse()) { await go(p, s); await settle(p); await p.waitForTimeout(400); volta[s] = await pose(); }
  const nums = (t) => (t.match(/#[0-9a-f]{6}|[\d.]+/g) ?? []).flatMap((v) => (v[0] === "#" ? [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16) / 255) : [+v]));
  R.reversivelMaiorDif = Object.fromEntries(P.map((s) => { const a = nums(ida[s]), c = nums(volta[s]); return [s, a.length === c.length ? +Math.max(...a.map((v, i) => Math.abs(v - c[i]))).toFixed(3) : "tamanho"]; }));
  // Dez percursos completos: memoria estavel
  const mem = [];
  for (let k = 0; k < 10; k++) {
    for (const s of [3.5, 6.5, 8.6, 11.9, 8.6, 5, 0]) { await go(p, s); await p.waitForTimeout(500); }
    mem.push(await p.evaluate(() => { window.gc?.(); return +(performance.memory.usedJSHeapSize / 1048576).toFixed(1); }));
  }
  R.memoriaMB = mem; R.canvas = await p.evaluate(() => document.querySelectorAll("canvas").length);
  R.gpu = await p.evaluate(() => { const g = document.querySelector("canvas").getContext("webgl2"), e = g.getExtension("WEBGL_debug_renderer_info"); return g.getParameter(e.UNMASKED_RENDERER_WEBGL); });
  // Teclado
  await go(p, 0); await p.waitForTimeout(300); const foco = [];
  await p.evaluate(() => { document.activeElement?.blur(); });
  for (let i = 0; i < 10; i++) { await p.keyboard.press("Tab"); foco.push(await p.evaluate(() => (document.activeElement.getAttribute("aria-label") || document.activeElement.textContent || document.activeElement.id).slice(0, 26) || document.activeElement.id)); }
  R.foco = foco;
  await go(p, 11.95); await p.fill("#nome", "Teste"); await p.fill("#email", "teste@exemplo.com"); await p.fill("#mensagem", "Teste"); await p.click("button[type=submit]");
  R.formulario = await p.textContent("[role=status].ind-status");
  await p.close();
}
{
  // Contraste do texto em cada cena, contra os pixels reais atras dele (texto oculto)
  for (const [n, o] of [["pc", { viewport: { width: 1440, height: 900 } }], ["cel", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }]]) {
    const p = await abrir(b, o); await p.waitForFunction(() => window.__industrial.intro >= 1);
    const res = {};
    for (const s of [0.1, 1.4, 2.5, 3.55, 4.5, 5.6, 6.75, 7.9, 8.34, 8.5, 8.66, 8.82, 8.9, 9.5]) {
      await go(p, s); await settle(p); await p.waitForTimeout(700);
      const alvo = await p.evaluate(() => {
        const L = [...document.querySelectorAll("[data-linha],[data-frase],[data-peca][data-ativa] strong,[data-peca][data-ativa] span,.ind-termo-valor")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight && (e.matches("[data-peca] *,.ind-termo-valor") || +e.style.opacity > 0.9) && !(e.matches(".ind-termo-valor") && +getComputedStyle(e.parentElement).opacity < 0.5); });
        return L.map((e) => { const g = document.createRange(); g.selectNodeContents(e); const r = g.getBoundingClientRect(); return { t: e.textContent.slice(0, 22), x: r.x, y: r.y, w: r.width, h: r.height, c: getComputedStyle(e).color }; });
      });
      await p.addStyleTag({ content: "main,.ind-topo,.ind-termo{visibility:hidden!important}" }).then((h) => (globalThis.h = h));
      const png = (await p.screenshot()).toString("base64");
      await globalThis.h.evaluate((e) => e.remove());
      res[s] = await p.evaluate(async ([png, alvo]) => {
        const im = new Image(); im.src = "data:image/png;base64," + png; await im.decode();
        const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const x = c.getContext("2d"); x.drawImage(im, 0, 0); const k = im.width / innerWidth;
        const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), Y = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
        let pior = { r: 99 }, borda = 0;
        for (const a of alvo) {
          const d = x.getImageData(Math.max(0, a.x * k), Math.max(0, a.y * k), Math.max(1, a.w * k), Math.max(1, a.h * k)).data, m = a.c.match(/[\d.]+/g).map(Number), t = Y(m[0], m[1], m[2]), v = [];
          const lw = Math.max(1, Math.floor(a.w * k)); let e = 0; for (let i = 0; i + lw * 8 < d.length; i += 4) if (Math.abs(d[i + 1] - d[i + 9]) > 22) e++;
          borda = Math.max(borda, e / (d.length / 4)); for (let i = 0; i < d.length; i += 16) { const f = Y(d[i], d[i + 1], d[i + 2]); v.push((Math.max(t, f) + 0.05) / (Math.min(t, f) + 0.05)); }
          v.sort((p, q) => p - q); const r = v[Math.floor(v.length * 0.02)]; if (r < pior.r) pior = { r: +r.toFixed(2), t: a.t };
        }
        return { ...pior, borda: +borda.toFixed(3) };
      }, [png, alvo]);
    }
    R[`contraste-${n}`] = res; await p.close();
  }
}
await b.close();
b = await chromium.launch({ args: ["--disable-gpu", "--disable-3d-apis", "--disable-webgl", "--disable-webgl2"] });
for (const [n, w, h] of [["pc", 1440, 900], ["cel", 390, 844]]) {
  const p = await abrir(b, { viewport: { width: w, height: h } });
  await p.waitForTimeout(800); await p.screenshot({ path: `${out}/sem3d-${n}-0.png` });
  for (const s of [5, 8]) { await go(p, s); await p.waitForTimeout(900); await p.screenshot({ path: `${out}/sem3d-${n}-${s}.png` }); }
  await p.close();
}
await b.close();
R.erros = [...new Set(erros)];
fs.writeFileSync(`${out}/alternativas.json`, JSON.stringify(R, null, 1)); console.log(JSON.stringify(R));
