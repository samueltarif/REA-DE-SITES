// Verificador EM EXECUÇÃO dos requisitos universais de todo site REA SITES (ADR-0025, PRM-0012).
// Abre a página real (servidor LOCAL ou arquivo) em computador 1440x900 e celular 390x844 e confere:
//   1. document.documentElement.lang === "pt-BR"                       (REQ-IDI-02)
//   2. texto exato "Design e desenvolvimento por S. Tarif" dentro de <footer> ou [role=contentinfo]
//      (REQ-ASS-01/02), visível depois de rolar até ele (REQ-ASS-03)
//   3. legibilidade: fonte >= 11 px, opacidade > 0.6 e contraste >= 4.5:1 (REQ-ASS-04)
// Uso: node verificar_execucao.mjs <url> [--saida <pasta-para-capturas>] [--json]
// Saída 0 = sem FAIL; 1 = algum requisito falhou; 2 = Playwright indisponível. Somente leitura.
const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const SIGNATURE = "Design e desenvolvimento por S. Tarif";
const VIEWPORTS = [
  { nome: "computador", width: 1440, height: 900 },
  { nome: "celular", width: 390, height: 844, isMobile: true, hasTouch: true },
];
const FALLBACKS = [RAIZ + "/premium-web-lab/node_modules/playwright"];

function loadPlaywright() {
  const require = createRequire(import.meta.url);
  for (const id of [process.env.PLAYWRIGHT_PATH, "playwright", ...FALLBACKS].filter(Boolean)) {
    try {
      return require(id);
    } catch {
      /* tenta o próximo caminho */
    }
  }
  return null;
}

// Executado dentro da página: localiza a assinatura e mede visibilidade, tamanho e contraste.
function inspect(sig) {
  const lum = (rgb) => {
    const c = rgb.map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const parse = (str) => (str.match(/[\d.]+/g) || []).map(Number);
  const bgOf = (el) => {
    for (let n = el; n; n = n.parentElement) {
      const c = parse(getComputedStyle(n).backgroundColor);
      if (c.length >= 3 && (c.length < 4 || c[3] > 0.5)) return c.slice(0, 3);
    }
    return [255, 255, 255];
  };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT);
  let el = null;
  for (let n = walker.currentNode; n; n = walker.nextNode()) {
    if ((n.textContent || "").replace(/\s+/g, " ").includes(sig)) el = n; // o mais profundo vence
  }
  if (!el) return { found: false, lang: document.documentElement.lang };
  el.scrollIntoView({ block: "center" });
  const st = getComputedStyle(el);
  const r = el.getBoundingClientRect();
  let opacity = 1;
  for (let n = el; n; n = n.parentElement) opacity *= Number(getComputedStyle(n).opacity);
  const fg = parse(st.color).slice(0, 3);
  const [l1, l2] = [lum(fg), lum(bgOf(el))].sort((a, b) => b - a);
  return {
    found: true,
    lang: document.documentElement.lang,
    inFooter: Boolean(el.closest("footer, [role='contentinfo']")),
    visible: st.visibility !== "hidden" && st.display !== "none" && r.width > 0 && r.height > 0,
    inViewport: r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth,
    fontPx: parseFloat(st.fontSize),
    opacity: Number(opacity.toFixed(2)),
    contrast: Number(((l1 + 0.05) / (l2 + 0.05)).toFixed(2)),
    text: el.textContent.replace(/\s+/g, " ").trim().slice(0, 120),
  };
}

function judge(vp, info) {
  const out = [];
  const add = (req, ok, detail, warn = false) =>
    out.push({ viewport: vp.nome, requisito: req, status: ok ? "PASS" : warn ? "WARN" : "FAIL", detalhe: detail });
  add("REQ-IDI-02", info.lang === "pt-BR", `lang="${info.lang || ""}"`);
  if (!info.found) {
    add("REQ-ASS-01", false, `texto exato "${SIGNATURE}" ausente na página renderizada`);
    return out;
  }
  add("REQ-ASS-02", info.inFooter, info.inFooter ? "dentro do rodapé" : "fora de <footer>/[role=contentinfo]");
  add("REQ-ASS-03", info.visible && info.inViewport, `visível=${info.visible}, na tela após rolar=${info.inViewport}`);
  add("REQ-ASS-04", info.fontPx >= 11 && info.opacity > 0.6, `fonte ${info.fontPx}px, opacidade ${info.opacity}`);
  add("REQ-ASS-04", info.contrast >= 4.5, `contraste ${info.contrast}:1 (mínimo 4.5:1)`, info.contrast >= 3);
  return out;
}

async function main() {
  const args = process.argv.slice(2);
  const url = args.find((a) => !a.startsWith("--"));
  const outDir = args.includes("--saida") ? args[args.indexOf("--saida") + 1] : null;
  if (!url) {
    console.error("Uso: node verificar_execucao.mjs <url> [--saida <pasta>] [--json]");
    return 2;
  }
  const pw = loadPlaywright();
  if (!pw) {
    console.error("Playwright indisponível (defina PLAYWRIGHT_PATH). Nenhuma verificação executada.");
    return 2;
  }
  const browser = await pw.chromium.launch();
  const results = [];
  try {
    for (const vp of VIEWPORTS) {
      const { nome, ...opts } = vp;
      const ctx = await browser.newContext({ viewport: { width: opts.width, height: opts.height }, ...opts });
      const page = await ctx.newPage();
      await page.goto(url, { waitUntil: "load", timeout: 60000 });
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(800);
      const info = await page.evaluate(inspect, SIGNATURE);
      results.push(...judge(vp, info));
      if (outDir) {
        fs.mkdirSync(outDir, { recursive: true });
        await page.screenshot({ path: path.join(outDir, `assinatura-${nome}.png`) });
      }
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
  const status = results.some((r) => r.status === "FAIL") ? "FAIL" : results.some((r) => r.status === "WARN") ? "WARN" : "PASS";
  if (args.includes("--json")) console.log(JSON.stringify({ url, status, resultados: results }, null, 2));
  else {
    console.log(`VERIFICAÇÃO EM EXECUÇÃO DOS REQUISITOS UNIVERSAIS — ${url}\nResultado geral: ${status}`);
    for (const r of results) console.log(`[${r.status}] ${r.viewport} ${r.requisito}: ${r.detalhe}`);
  }
  return status === "FAIL" ? 1 : 0;
}

main().then((code) => process.exit(code), (err) => {
  console.error(`ERRO: ${err.message}`);
  process.exit(1);
});
