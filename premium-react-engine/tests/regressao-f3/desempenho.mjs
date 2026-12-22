// Desempenho contínuo e rede (ERR-0072/0073/0054). Derivado de docs/auditoria-f3-claude-code/scripts/perf.mjs.
// Uso: node desempenho.mjs [gpu|swiftshader] [LxA ...]   (servidor em REG_URL)
import fs from "node:fs";
import { launch, open, clickText, sleep, startRec, stopRec, rendererInfo, OUT } from "./lib.mjs";

const mode = process.argv[2] || "gpu";
const list = (process.argv.slice(3).length ? process.argv.slice(3) : ["1920x1080", "1440x900", "1366x768", "768x1024", "390x844", "360x800"]).map((s) => s.split("x").map(Number));
const IDLE = mode === "gpu" ? 8000 : 5000;
const R = { mode, note: "390/360 = emulação de viewport móvel sobre a GPU do notebook; não representa aparelho físico.", runs: {} };

const ensure = async (page) => { const b = page.getByRole("button", { name: "Abrir Controles 3D" }); if (await b.count()) { await b.first().click(); await sleep(300); } };
const hide = async (page) => { for (const n of ["Ocultar", "Recolher"]) { const b = page.getByRole("button", { name: n, exact: true }); if (await b.count()) await b.first().click(); } };
const rec = async (page, ms, fn) => { await startRec(page); if (fn) await fn(); await sleep(ms); return stopRec(page); };

for (const [w, h] of list) {
  const browser = await launch({ gpu: mode === "gpu" });
  const out = { net: { total: 0, byType: {}, files: [] } };
  const ctxOpts = { width: w, height: h, mobile: w < 640 };
  // Rede: tamanho real de cada resposta até a primeira interação.
  const netPage = await browser.newContext({ viewport: { width: w, height: h }, isMobile: w < 640, hasTouch: w < 640 });
  const np = await netPage.newPage();
  np.on("requestfinished", async (req) => {
    const s = await req.sizes().catch(() => null);
    const url = req.url().replace(/^https?:\/\/[^/]+/, "");
    const bytes = s ? s.responseBodySize + s.responseHeadersSize : 0;
    const ext = (url.split("?")[0].match(/\.([a-z0-9]+)$/i)?.[1] || "html").toLowerCase();
    out.net.total += bytes; out.net.byType[ext] = (out.net.byType[ext] || 0) + bytes;
    if (bytes > 100000) out.net.files.push([url, bytes]);
  });
  await np.goto(process.env.REG_URL || "http://127.0.0.1:3140/lab/vitaminas", { waitUntil: "load" });
  // Espera o HDRI inicial terminar (até 25 s) e mais 3 s para respostas tardias.
  for (let t = 0; t < 25000 && !out.net.byType.hdr; t += 500) await sleep(500);
  await sleep(3000);
  out.net.totalMB = +(out.net.total / 1048576).toFixed(2);
  await netPage.close();

  const t0 = Date.now();
  const { page, ctx, errors, loadMs } = await open(browser, ctxOpts);
  out.frioCarregamentoMs = loadMs;
  out.frioModeloVisivelMs = Date.now() - t0;
  out["frio-primeiros-4s"] = await rec(page, 4000);
  await hide(page); await sleep(400);
  out.ocioso = await rec(page, IDLE);
  await ensure(page);
  out.demonstracao1 = await rec(page, 7600, () => clickText(page, "Reiniciar"));
  out.demonstracao2 = await rec(page, 7600, () => clickText(page, "Reiniciar"));
  await sleep(3500); // aquecimento dos HDRIs secundários em ocioso (desktop)
  out.trocaVioleta = await rec(page, 2500, () => clickText(page, "Violeta"));
  out.trocaPorcelana = await rec(page, 3500, () => clickText(page, "Porcelana"));
  out.voltaLavanda = await rec(page, 2500, () => clickText(page, "Lavanda"));
  out.trocaVioleta2 = await rec(page, 2500, () => clickText(page, "Violeta"));
  out.trocaPorcelana2 = await rec(page, 2500, () => clickText(page, "Porcelana"));
  out.voltaLavanda2 = await rec(page, 2500, () => clickText(page, "Lavanda"));
  out.renderer = await rendererInfo(page);
  out.trocaMaster = await rec(page, 6000, () => page.getByRole("button", { name: /^Master Web/ }).click());
  out.rendererMaster = await rendererInfo(page);
  out.errors = errors;
  R.runs[`${w}x${h}`] = out;
  const pick = (s) => s && { fps: s.fpsAvg, p95: s.p95, max: s.max, over50: s.over50, over100: s.over100 };
  console.log(`${w}x${h}`, JSON.stringify({ net: out.net.totalMB, ocioso: pick(out.ocioso), demo: pick(out.demonstracao2), violeta: pick(out.trocaVioleta), porcelana: pick(out.trocaPorcelana), lavanda: pick(out.voltaLavanda), violeta2: pick(out.trocaVioleta2), porcelana2: pick(out.trocaPorcelana2), lavanda2: pick(out.voltaLavanda2), frio: pick(out["frio-primeiros-4s"]) }));
  await ctx.close(); await browser.close();
}
fs.writeFileSync(`${OUT}/medicoes/desempenho-${mode}-${list.map((x) => x.join("x")).join("_")}.json`, JSON.stringify(R, null, 1));
