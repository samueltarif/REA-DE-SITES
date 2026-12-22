// Mede a piscada no corte: move a camera 0,01 grau por quadro e conta pixels que oscilam (vai e volta) de forma brusca.
const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import { createRequire } from "node:module";
const req = createRequire(RAIZ + "/premium-web-lab/node_modules/x.js"); const { chromium } = req("playwright");
const [slug, pre] = process.argv.slice(2), T = process.env.TEMP + "/";
const b = await chromium.launch({ args: ["--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=d3d11"] });
const pg = await (await b.newContext({ viewport: { width: 1440, height: 860 } })).newPage(); pg.on("pageerror", e => console.log("ERRO", e.message)); pg.on("console", m => m.type() === "error" && console.log("CONSOLE", m.text()));
await pg.goto("http://127.0.0.1:3160/catalogo/" + slug); while (!(await pg.evaluate("!!window.laboratorio?.pronto"))) await pg.waitForTimeout(100);
await pg.evaluate("laboratorio.cortar(true)"); await pg.waitForTimeout(2000);
for (const [nome, az, el, zoom] of [["frente", 0, 3, 1], ["perto", 4, 6, .5], ["lado", 35, 14, 1], ["cima", 15, 40, 1], ["baixo", -20, -15, 1], ["tras", 160, 10, 1]]) {
  const r = await pg.evaluate(async ([az, el, zoom]) => {
    const L = laboratorio, P = L.palco, gl = P.gl, c = gl.domElement, cv = document.createElement("canvas"); cv.width = c.width; cv.height = c.height; const x = cv.getContext("2d", { willReadFrequently: true });
    L.enquadrar?.(); await new Promise(r => setTimeout(r, 900)); const alvo = P.orb.target.clone(), d = P.cam.position.distanceTo(alvo) * zoom; if (zoom < 1) alvo.y -= .1;
    const q = []; for (let i = 0; i < 9; i++) { const a = (az + i * .01) * Math.PI / 180, e = el * Math.PI / 180; P.cam.position.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(d).add(alvo); P.cam.lookAt(alvo); P.cam.updateMatrixWorld(); gl.render(P.cena, P.cam); x.clearRect(0, 0, cv.width, cv.height); x.drawImage(c, 0, 0); q.push(x.getImageData(0, 0, cv.width, cv.height).data); }
    let n = 0; for (let k = 0; k < q[0].length; k += 4) { let t = 0; for (let i = 2; i < 9; i++) { const a = q[i - 1][k + 1] - q[i - 2][k + 1], b = q[i][k + 1] - q[i - 1][k + 1]; if (Math.abs(a) > 24 && Math.abs(b) > 24 && a * b < 0) t++; } if (t) n++; }
    return { n, img: cv.toDataURL("image/png") };
  }, [az, el, zoom]);
  (await import("node:fs")).writeFileSync(T + `${pre}-${nome}.png`, Buffer.from(r.img.split(",")[1], "base64")); console.log(pre, nome, "pixels piscando", r.n);
}
await b.close();
