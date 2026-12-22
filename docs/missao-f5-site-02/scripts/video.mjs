// Video do percurso real no navegador (quadros via CDP, sem edicao). uso: node video.mjs <pc|cel> <saida.mp4>
const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
const { chromium } = createRequire(import.meta.url)(RAIZ + "/premium-web-lab/node_modules/playwright");
const FF = path.join(process.env.APPDATA, "Python/Python314/Scripts/ffmpeg.exe");
const [dev, out] = process.argv.slice(2), cel = dev === "cel";
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "vid-"));
const b = await chromium.launch({ args: ["--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=d3d11"] });
const c = await b.newContext(cel ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1440, height: 900 } });
const p = await c.newPage(), cdp = await c.newCDPSession(p), frames = [];
cdp.on("Page.screencastFrame", (f) => { const n = `${tmp}/${String(frames.length).padStart(5, "0")}.jpg`; fs.writeFileSync(n, Buffer.from(f.data, "base64")); frames.push([n, f.metadata.timestamp]); cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {}); });
await p.goto("http://127.0.0.1:3150/industrial");
await p.waitForFunction(() => window.__industrial, null, { timeout: 60000 });
await cdp.send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: cel ? 780 : 1440, maxHeight: cel ? 1688 : 900 });
await p.waitForFunction(() => window.__industrial.intro >= 1, null, { timeout: 60000 });
await p.waitForTimeout(1800);
const IDS = ["presenca", "materia", "gesto", "orvalho", "congelamento", "menos-196", "interior", "fluxo", "anatomia", "retorno", "dados", "contato"];
const scroll = (to, ms) => p.evaluate(async ([ids, to, ms]) => {
  const i = Math.min(11, Math.floor(to)), r = document.getElementById(ids[i]).getBoundingClientRect(), a = scrollY;
  const y = Math.min(document.documentElement.scrollHeight - innerHeight, r.top + scrollY + (to - i) * r.height), t0 = performance.now();
  await new Promise((ok) => { const f = (n) => { const k = Math.min(1, (n - t0) / ms); scrollTo({ top: a + (y - a) * (k * k * (3 - 2 * k) * 0.35 + k * 0.65), behavior: "instant" }); k < 1 ? requestAnimationFrame(f) : ok(); }; requestAnimationFrame(f); });
}, [IDS, to, ms]);
await scroll(1.45, 4500); await scroll(2.5, 3500); await scroll(3.6, 4000); await scroll(4.55, 4500); await scroll(5.6, 4500);
await p.waitForTimeout(500);
if (!cel) { for (let i = 0; i <= 60; i++) { await p.mouse.move(900 + i * 6.5, 600 - Math.sin(i / 9) * 90); await p.waitForTimeout(28); } await p.waitForTimeout(1500); }
await scroll(6.8, 5000); await scroll(7.15, 1500); await scroll(7.62, 6500); await scroll(7.85, 1500); await p.waitForTimeout(900);
await scroll(8.34, 3500); await scroll(8.94, 13000); await scroll(9.5, 4500); await p.waitForTimeout(1200); await scroll(10.4, 4500); await scroll(11.99, 5000); await p.waitForTimeout(1800);
// Volta: o mesmo percurso ao contrario
await scroll(5.5, 9000); await scroll(0, 8000); await p.waitForTimeout(1200);
await cdp.send("Page.stopScreencast"); await b.close();
const t0 = frames.findIndex(([, t]) => t > 0), L = frames.slice(t0).map(([n, t], i, a) => `file '${n.replaceAll("\\", "/")}'\nduration ${Math.max(0.001, (a[i + 1]?.[1] ?? t + 0.04) - t).toFixed(4)}`);
fs.writeFileSync(`${tmp}/l.txt`, L.join("\n"));
const r = spawnSync(FF, ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", `${tmp}/l.txt`, "-vf", "fps=30,scale=trunc(iw/2)*2:trunc(ih/2)*2", "-c:v", "libx264", "-crf", "20", "-preset", "medium", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out], { encoding: "utf8" });
const dur = frames.at(-1)[1] - frames[0][1];
console.log(dev, "quadros", frames.length, "seg", dur.toFixed(1), "captura fps", (frames.length / dur).toFixed(1), "MB", (fs.statSync(out).size / 1048576).toFixed(1), r.stderr);
fs.rmSync(tmp, { recursive: true, force: true });
