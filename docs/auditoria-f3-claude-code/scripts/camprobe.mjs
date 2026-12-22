// Sonda da câmera real renderizada em várias resoluções (somente leitura).
import { launch, open, sleep, OUT } from "./lib.mjs";
import fs from "node:fs";
const sizes = [[1920,1080],[1440,900],[1366,768],[768,1024],[390,844],[360,800]];
const b = await launch(); const res = {};
for (const [w,h] of sizes) {
  const { page, ctx } = await open(b, { width: w, height: h, mobile: w < 640 });
  await sleep(3500);
  res[`${w}x${h}`] = await page.evaluate(() => {
    const sc = [...window.__aud.seen].reverse().find((o) => o.isScene && o.getObjectByName("Pivot_Tampa_Rosca"));
    const st = sc.__r3f.root.getState(), c = st.camera, cv = st.gl.domElement.getBoundingClientRect();
    const V = sc.position.constructor;
    const lid = sc.getObjectByName("Pivot_Tampa_Rosca"); sc.updateMatrixWorld(true);
    const top = new V(0, 1.394, 0).project(c), base = new V(0, 0, 0).project(c);
    const px = (v) => Math.round(cv.top + (1 - v.y) / 2 * cv.height);
    return { fov: c.fov, aspect: +c.aspect.toFixed(3), pos: c.position.toArray().map((n) => +n.toFixed(3)), up: c.up.toArray(),
      quatW: +c.quaternion.w.toFixed(4), canvas: [Math.round(cv.top), Math.round(cv.width), Math.round(cv.height)],
      lidTopNdcY: +top.y.toFixed(3), baseNdcY: +base.y.toFixed(3), lidTopPx: px(top), basePx: px(base),
      header: Math.round(document.querySelector("header, nav")?.getBoundingClientRect().bottom || 0), size: st.size };
  });
  await page.screenshot({ path: `${OUT}/capturas/repouso-${w}x${h}.png` });
  await ctx.close();
}
fs.writeFileSync(`${OUT}/medicoes/camera-repouso.json`, JSON.stringify(res, null, 1));
console.log(JSON.stringify(res, null, 1)); await b.close();
