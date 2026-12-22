// Auditoria de transições (M-F3.7): percorre posições INTERMEDIÁRIAS de cada seção, descendo e subindo,
// captura a tela e mede a sobreposição entre textos/botões e o retângulo projetado do produto
// (window.__productRect, quando a página o expõe). Uso: node transicoes.mjs <url> <saida> <LxA> [movel] [passos]
const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
const require = createRequire(import.meta.url);
const { chromium } = require(RAIZ + "/premium-web-lab/node_modules/playwright");
const [url, out, size = "1440x900", movel = "", passosArg = "4"] = process.argv.slice(2);
const [W, H] = size.split("x").map(Number);
const PASSOS = Number(passosArg);
const mobile = movel === "movel";
fs.mkdirSync(path.join(out, "sem3d"), { recursive: true });
const browser = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, isMobile: mobile, hasTouch: mobile });
const page = await ctx.newPage();
await page.addInitScript(() => {
  window.__THREE_DEVTOOLS__ = new EventTarget();
  window.__THREE_DEVTOOLS__.addEventListener("observe", (e) => { if (e.detail?.isScene) (window.__scenes ||= []).push(e.detail); });
});
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await page.goto(url, { waitUntil: "domcontentloaded" });
await page.waitForSelector("[data-testid=site-loader]", { state: "detached", timeout: 90000 });
await page.waitForTimeout(3500);
const ids = await page.evaluate(() => [...document.querySelectorAll("main > section[id]")].map((s) => s.id));
const targets = [];
for (const id of ids) for (let k = 0; k < PASSOS; k++) targets.push([id, k / PASSOS]);
const medir = () => page.evaluate(() => {
  const r = window.__productRect;
  const sel = "main h1, main h2, main p, main li, main button, main label, main dt, main dd, main a";
  const els = [...document.querySelectorAll(sel)].filter((e) => !e.closest("[aria-hidden=true]"));
  let pior = { frac: 0, vis: 0, txt: "" };
  for (const e of els) {
    const b = e.getBoundingClientRect();
    if (b.width < 2 || b.height < 2 || b.bottom < 0 || b.top > innerHeight) continue;
    const op = +getComputedStyle(e).opacity * +(getComputedStyle(e.closest("[data-clear]") || e).opacity);
    if (op < 0.05) continue;
    if (!r || !r.visible) continue;
    const ix = Math.max(0, Math.min(b.right, r.x1) - Math.max(b.left, r.x0));
    const iy = Math.max(0, Math.min(b.bottom, r.y1) - Math.max(b.top, r.y0));
    const frac = (ix * iy) / (b.width * b.height);
    if (frac * op > pior.vis) pior = { frac: +frac.toFixed(2), vis: +(frac * op).toFixed(2), txt: (e.innerText || "").slice(0, 40) };
  }
  const elems = els.map((e) => ({ e, b: e.getBoundingClientRect() }))
    .filter(({ e, b }) => b.width > 2 && b.height > 2 && b.bottom > 0 && b.top < innerHeight && e.children.length === 0 || ["H1", "H2", "BUTTON"].includes(e.tagName) && b.bottom > 0 && b.top < innerHeight)
    .map(({ e, b }) => ({ txt: (e.innerText || "").trim().slice(0, 40), r: [b.left, b.top, b.right, b.bottom].map(Math.round), op: +getComputedStyle(e).opacity }))
    .filter((x) => x.txt);
  return { s: +(window.__storyProbe?.s ?? 0).toFixed(3), rect: r ? [r.x0, r.y0, r.x1, r.y1].map(Math.round) : null, pior, elems };
});
const rel = [];
const go = async (sentido, lista, espera) => {
  let i = 0;
  for (const [id, f] of lista) {
    await page.evaluate(([id, f]) => {
      const el = document.getElementById(id);
      window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + f * el.offsetHeight, behavior: "instant" });
    }, [id, f]);
    await page.waitForTimeout(espera);
    const m = await medir();
    const nome = `${sentido}-${String(i++).padStart(2, "0")}-${id}-${Math.round(f * 100)}.png`;
    await page.screenshot({ path: path.join(out, nome) });
    // Mesma tela sem a camada 3D: a diferença dentro dos textos = produto disputando a leitura.
    // Esconde só produto, frutas e VFX: ficam fundo (quad uGlow), piso (shader > 5 m) e plano de sombras.
    await page.evaluate(() => {
      const sc = (window.__scenes || []).find((s) => s.children.some((o) => o.material?.uniforms?.uGlow));
      const fundo = (o) => o.material?.uniforms?.uGlow || o.parent?.children.some((c) => c.isOrthographicCamera)
        || (o.material?.isShaderMaterial && (o.geometry.computeBoundingBox(), o.geometry.boundingBox.max.x - o.geometry.boundingBox.min.x > 5));
      window.__escondidos = [];
      sc?.traverse((o) => { if ((o.isMesh || o.isPoints) && o.material && !Array.isArray(o.material) && o.material.visible && !fundo(o)) window.__escondidos.push(o); });
      // Vidro (transmission) continua na lista de render, só encolhido: sem ele o three não gera o buffer
      // de transmissão que o piso amostra, e o piso sai cinza.
      window.__escondidos.forEach((o) => { if (o.material.transmission > 0) { o.userData.__s = o.scale.clone(); o.scale.setScalar(1e-4); } else o.material.visible = false; });
      window.dispatchEvent(new PointerEvent("pointermove"));
    });
    await page.waitForTimeout(220);
    await page.screenshot({ path: path.join(out, "sem3d", nome) });
    await page.evaluate(() => { (window.__escondidos || []).forEach((o) => { if (o.userData.__s) { o.scale.copy(o.userData.__s); delete o.userData.__s; } else o.material.visible = true; }); window.dispatchEvent(new PointerEvent("pointermove")); });
    await page.waitForTimeout(160);
    rel.push({ sentido, id, f, ...m, arquivo: nome });
  }
};
await go("desce", targets, 1300);
await go("sobe", [...targets].reverse(), 1300);
// Em movimento: quadros capturados 140 ms depois de cada salto (câmera ainda amortecendo).
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(1500);
await go("mov", targets.filter((_, i) => i % 2 === 1), 140);
fs.writeFileSync(path.join(out, "transicoes.json"), JSON.stringify({ url, size, errors, rel }, null, 1));
const piores = rel.filter((r) => r.pior.vis > 0.15).sort((a, b) => b.pior.vis - a.pior.vis);
console.log(`${size}: ${rel.length} posições · sobreposição visível > 15%: ${piores.length} · erros: ${errors.length}`);
piores.slice(0, 8).forEach((p) => console.log(" ", p.sentido, p.id, p.f, p.pior));
await browser.close();
