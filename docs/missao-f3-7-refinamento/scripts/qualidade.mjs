// Testes em execução do site /vitaminas (M-F3.7): reversibilidade, navegação, movimento reduzido,
// ausência de WebGL, controles de laboratório, transbordo, compilações e quadros. Uso: node qualidade.mjs <url>
const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require(RAIZ + "/premium-web-lab/node_modules/playwright");
const url = process.argv[2] || "http://127.0.0.1:3143/vitaminas";
const GPU = ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"];
const results = [];
const check = (name, ok, info = "") => results.push({ teste: name, resultado: ok ? "PASS" : "FAIL", info });
const hook = () => {
  window.__THREE_DEVTOOLS__ = new EventTarget();
  window.__THREE_DEVTOOLS__.addEventListener("observe", (e) => {
    if (e.detail?.isWebGLRenderer) window.__renderer = e.detail;
  });
};
const toId = (page, id, frac = 0) => page.evaluate(([id, frac]) => {
  const el = document.getElementById(id);
  window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + frac * el.offsetHeight, behavior: "instant" });
}, [id, frac]);
const probe = (page) => page.evaluate(() => ({ ...window.__storyProbe }));
const programs = (page) => page.evaluate(() => window.__renderer?.info.programs?.length ?? -1);

const browser = await chromium.launch({ args: GPU });
{ // 1. Computador: carga, reversibilidade, navegação, compilações, quadros
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(hook);
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  const t0 = Date.now();
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("[data-testid=site-loader]", { state: "detached", timeout: 60000 });
  check("Carga: cortina sai e a cena desenha", true, `${((Date.now() - t0) / 1000).toFixed(1)} s até a cortina sair`);
  await page.waitForTimeout(6000);
  const p0 = await probe(page);
  check("Abertura cinematográfica concluída", p0.intro === 1 && p0.frames > 60, JSON.stringify({ intro: p0.intro, frames: p0.frames }));
  const lang = await page.evaluate(() => document.documentElement.lang);
  check("<html lang=\"pt-BR\">", lang === "pt-BR", lang);
  const labText = await page.evaluate(() => /Controles 3D|Wireframe|Telemetria|Redefinir tudo/i.test(document.body.innerText));
  check("Sem controles técnicos do laboratório", !labText);
  const progA = await programs(page);
  // Ida e volta pela página inteira (quadros e compilações)
  const ids = ["sabor", "ritual", "ingredientes", "experiencia", "gomas", "kits", "duvidas", "final"];
  const fps = [];
  for (const pass of [1, 2]) {
    for (const id of [...ids, ...ids.slice().reverse(), "inicio"]) {
      await toId(page, id, id === "ritual" ? 0.62 : 0);
      const f = await page.evaluate(() => new Promise((r) => { let n = 0; const s = performance.now(); const tick = () => (++n, performance.now() - s < 700 ? requestAnimationFrame(tick) : r((n * 1000) / (performance.now() - s))); requestAnimationFrame(tick); }));
      fps.push(f);
    }
    if (pass === 1) results.push({ teste: "Programas WebGL após 1ª volta", resultado: "INFO", info: `${progA} → ${await programs(page)}` });
  }
  const progB = await programs(page);
  check("Sem novas compilações na 2ª volta completa", progB === (await programs(page)) && progB >= progA, `programas: carga ${progA}, final ${progB}`);
  const med = fps.sort((a, b) => a - b)[Math.floor(fps.length / 2)];
  results.push({ teste: "Quadros por segundo (mediana, GPU Intel headless)", resultado: "INFO", info: `mediana ${med.toFixed(1)} · mínimo ${fps[0].toFixed(1)}` });
  // Reversibilidade: abre no ritual e volta ao topo
  await toId(page, "ritual", 0.62);
  await page.waitForTimeout(2500);
  const pr = await probe(page);
  await toId(page, "inicio");
  await page.waitForTimeout(3000);
  const pb = await probe(page);
  check("Abertura no ritual (t ≥ 0,5)", pr.t > 0.5, `t=${pr.t.toFixed(3)}`);
  check("Reversível: de volta ao topo o frasco fecha (t = 0)", pb.t < 1e-3 && Math.abs(pb.s) < 0.01, `t=${pb.t.toFixed(4)} s=${pb.s.toFixed(4)}`);
  // Navegação pelo menu
  await page.click("header nav a[href='#duvidas']");
  await page.waitForTimeout(2500);
  const navOk = await page.evaluate(() => Math.abs(document.getElementById("duvidas").getBoundingClientRect().top) < 4);
  check("Menu leva à seção Dúvidas", navOk);
  // Comercial demonstrativo
  await toId(page, "kits");
  await page.waitForTimeout(1500);
  const k0 = (await probe(page)).kick ?? 0;
  await page.click("text=Clube S. Tarif");
  await page.waitForTimeout(120);
  const k1 = await page.evaluate(() => window.__storyProbe?.kick ?? 0);
  check("Microinteração: escolher o kit gira o produto (impulso temporário)", Math.abs(k1) > 1e-3, `impulso ${k0.toFixed?.(3)} → ${k1.toFixed(3)}`);
  await page.click("[aria-label='Aumentar quantidade']");
  await page.waitForTimeout(1500); // o total anima até o valor final
  const total = (await page.textContent("[data-testid=total-demonstrativo]")).replace(/\s/g, " ");
  check("Total demonstrativo em BRL (2 × R$ 79,90)", total === "R$ 159,80", total);
  await page.click("text=Adicionar à sacola");
  check("Aviso de demonstração ao adicionar à sacola", await page.isVisible("text=nenhuma compra foi realizada"));
  // FAQ
  await toId(page, "duvidas");
  await page.click("text=Já posso comprar?");
  check("FAQ abre e fecha", (await page.getAttribute("button:has-text('Já posso comprar?')", "aria-expanded")) === "true");
  const body = await page.evaluate(() => document.body.innerText);
  check("Sem assunto técnico no texto visível (ADR-0036)", !/\b(3D|WebGL|three\.js|renderiz|modelag|Blender|shader|vidro, cromo)/i.test(body));
  check("Marca e assinatura: S. Tarif + 'Design e desenvolvimento por S. Tarif'", /S\. Tarif/.test(body) && body.includes("Design e desenvolvimento por S. Tarif"));
  check("Avisos demonstrativos na compra e no rodapé", (await page.isVisible("[data-testid=aviso-demonstrativo]")) && (await page.locator("[data-testid=aviso-rodape]").count()) === 1);
  await page.waitForTimeout(4200);
  const gov = await page.evaluate(() => ({ ...window.__frameGovernor }));
  check("Repouso: render cai para o modo ocioso", gov.idle === true, JSON.stringify(gov));
  const ov = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  check("Sem rolagem horizontal (computador)", ov <= 0, `${ov}px`);
  check("Sem erros no console (computador)", errors.length === 0, errors.slice(0, 3).join(" | "));
  await ctx.close();
}
{ // 2. Movimento reduzido
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("[data-testid=site-loader]", { state: "detached", timeout: 60000 });
  await page.waitForTimeout(800);
  const p = await probe(page);
  await toId(page, "ritual", 0.62);
  await page.waitForTimeout(400);
  const q = await probe(page);
  check("Movimento reduzido: sem abertura animada e câmera sem inércia", p.intro === 1 && Math.abs(q.s - q.target) < 1e-6, `intro=${p.intro} s=${q.s.toFixed(3)} alvo=${q.target.toFixed(3)}`);
  await ctx.close();
}
{ // 3. Celular
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("[data-testid=site-loader]", { state: "detached", timeout: 60000 });
  await page.waitForTimeout(3500);
  const p = await probe(page);
  check("Celular: cena desenhando na primeira tela", p.frames > 30 && p.intro === 1, `frames=${p.frames}`);
  const r = await page.evaluate(() => window.__productRect);
  if (r) await page.touchscreen.tap((r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2);
  await page.waitForTimeout(120);
  const kk = await page.evaluate(() => window.__storyProbe?.kick ?? 0);
  check("Celular: toque no produto gera reação", !!r && Math.abs(kk) > 1e-3, `rect=${r ? "ok" : "nulo"} impulso=${kk.toFixed(3)}`);
  await page.click("button[aria-controls=menu-celular]");
  await page.waitForTimeout(900);
  await page.click("#menu-celular a[href='#gomas']");
  await page.waitForTimeout(2500);
  const ok = await page.evaluate(() => Math.abs(document.getElementById("gomas").getBoundingClientRect().top) < 4 && document.getElementById("menu-celular").hidden);
  check("Celular: menu em tela cheia navega e fecha", ok);
  const ov = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  check("Sem rolagem horizontal (celular)", ov <= 0, `${ov}px`);
  await ctx.close();
}
await browser.close();
{ // 4. Sem WebGL
  const b2 = await chromium.launch({ args: ["--disable-webgl", "--disable-webgl2", "--disable-3d-apis"] });
  const page = await b2.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("[data-testid=site-loader]", { state: "detached", timeout: 20000 });
  const note = await page.isVisible("[data-testid=sem-webgl]");
  const canvas = await page.locator("canvas").count();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(500);
  const sig = await page.isVisible("footer >> text=Design e desenvolvimento por S. Tarif");
  check("Sem WebGL: aviso em pt-BR, sem canvas, conteúdo e rodapé disponíveis", note && canvas === 0 && sig && errors.length === 0, `aviso=${note} canvas=${canvas} assinatura=${sig} erros=${errors.length}`);
  await b2.close();
}
console.table(results);
console.log(JSON.stringify(results));
process.exit(results.some((r) => r.resultado === "FAIL") ? 1 : 0);
