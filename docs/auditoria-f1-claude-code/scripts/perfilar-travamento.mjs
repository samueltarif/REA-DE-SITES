// Auditoria M-F1 (Claude Code) — atribui o travamento da primeira rolagem a funções JS via CDP Profiler.
// Uso: node perfilar-travamento.mjs <url> <saida.json>
const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
const require = createRequire(RAIZ + "/premium-web-lab/package.json");
const { chromium } = require("playwright");
const url = process.argv[2] ?? "http://127.0.0.1:3120/";
const out = process.argv[3] ?? "perfil.json";

const browser = await chromium.launch({ headless: false, args: ["--use-angle=d3d11", "--ignore-gpu-blocklist"] });
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await page.goto(url, { waitUntil: "load" });
await page.waitForTimeout(2500);
const cdp = await page.context().newCDPSession(page);
await cdp.send("Profiler.enable");
await cdp.send("Profiler.setSamplingInterval", { interval: 200 });
await page.evaluate(() => {
  window.__lt = [];
  new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__lt.push({ t: e.startTime, d: e.duration, y: scrollY })))
    .observe({ type: "longtask" });
});
await cdp.send("Profiler.start");
await page.evaluate(() => new Promise((res) => {
  const max = document.documentElement.scrollHeight - innerHeight;
  const id = setInterval(() => { scrollBy(0, 40); if (scrollY >= max - 1) { clearInterval(id); setTimeout(res, 1500); } }, 16);
}));
const { profile } = await cdp.send("Profiler.stop");
const lt = await page.evaluate(() => window.__lt);
const sections = await page.evaluate(() => [...document.querySelectorAll("section")].map((s) => ({
  cls: (s.className || "").toString().slice(0, 60), top: Math.round(s.getBoundingClientRect().top + scrollY),
})));
await browser.close();

// Tempo próprio (self) por função, somente nas amostras dentro de tarefas longas.
const byId = new Map(profile.nodes.map((n) => [n.id, n]));
const parent = new Map();
for (const n of profile.nodes) for (const c of n.children ?? []) parent.set(c, n.id);
const self = new Map();
const stacks = new Map();
let t = profile.startTime;
const ltWin = lt.map((e) => [e.t, e.t + e.d]);
// Converte tempo do profiler (µs, relógio monotônico) para o mesmo eixo aproximado: usa o primeiro longtask como âncora relativa.
const total = profile.samples.length;
for (let i = 0; i < total; i++) {
  t += profile.timeDeltas[i];
  const n = byId.get(profile.samples[i]);
  const key = `${n.callFrame.functionName || "(anônima)"} @ ${n.callFrame.url.split("/").pop()}:${n.callFrame.lineNumber}`;
  self.set(key, (self.get(key) ?? 0) + profile.timeDeltas[i] / 1000);
  if (!stacks.has(key)) {
    const st = [];
    let id = n.id;
    while (id && st.length < 14) { const c = byId.get(id).callFrame; st.push(`${c.functionName || "(anon)"}:${c.url.split("/").pop()}:${c.lineNumber}`); id = parent.get(id); }
    stacks.set(key, st);
  }
}
const top = [...self.entries()].filter(([k]) => !k.startsWith("(idle)") && !k.startsWith("(program)"))
  .sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, ms]) => ({ funcao: k, selfMs: +ms.toFixed(1), pilha: stacks.get(k) }));
const result = { url, quando: new Date().toISOString(), longTasks: lt, secoes: sections, topSelfTime: top,
  idleMs: +(self.get([...self.keys()].find((k) => k.startsWith("(idle)")) ) ?? 0).toFixed?.(1) };
writeFileSync(out, JSON.stringify(result, null, 2));
console.log("longtasks:", JSON.stringify(lt));
console.log("secoes:", JSON.stringify(sections));
for (const r of top.slice(0, 15)) console.log(r.selfMs.toString().padStart(7), r.funcao, "<=", r.pilha.slice(1, 6).join(" < "));
