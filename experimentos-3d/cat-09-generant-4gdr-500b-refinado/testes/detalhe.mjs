const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { createRequire } from "node:module";
const { chromium } = createRequire(RAIZ + "/premium-web-lab/node_modules/x.js")("playwright");
const D = process.env.TEMP + "/lab/";
const b = await chromium.launch({ args: ["--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=d3d11"] });
const pg = await (await b.newContext({ viewport: { width: 1536, height: 868 }, deviceScaleFactor: 4 })).newPage();
await pg.goto("http://127.0.0.1:3160/catalogo/generant-gdr"); while (!(await pg.evaluate("!!window.laboratorio?.pronto"))) await pg.waitForTimeout(100);
await pg.evaluate("laboratorio.comparar(laboratorio.p.referencias.find(r=>r.id==='foto'))"); await pg.waitForTimeout(2500);
await pg.locator("#palco").screenshot({ path: D + "close.png" }); await b.close();
