// Medições injetadas no navegador (somente leitura da cena). Derivado da auditoria F3 (measure.mjs),
// agora com colisão por esfera interna × caixa da tampa, gomas em movimento × parede do vidro e UI × produto.
export const MEASURE_SRC = () => {
  const findScene = () => [...window.__aud.seen].reverse().find((o) => o.isScene && o.getObjectByName && o.getObjectByName("Pivot_Tampa_Rosca"));
  const M = {};
  M.state = () => findScene().__r3f.root.getState();
  M.scene = () => findScene();
  M.snapshot = () => {
    const out = [];
    M.scene().getObjectByName("Produto_S_Tarif_Root").traverse((o) =>
      out.push([o.name, ...o.position.toArray(), o.rotation.x, o.rotation.y, o.rotation.z, ...o.scale.toArray()]));
    return out;
  };
  M.diff = (a, b) => {
    let dp = 0, dr = 0, ds = 0, worst = "";
    const n = Math.min(a.length, b.length);
    for (let i = 0; i < n; i++) {
      const p = Math.hypot(a[i][1] - b[i][1], a[i][2] - b[i][2], a[i][3] - b[i][3]);
      const r = Math.max(...[4, 5, 6].map((k) => Math.abs(a[i][k] - b[i][k])));
      const s = Math.max(...[7, 8, 9].map((k) => Math.abs(a[i][k] - b[i][k])));
      if (p > dp) { dp = p; worst = a[i][0]; }
      dr = Math.max(dr, r); ds = Math.max(ds, s);
    }
    return { nodes: n, countMismatch: a.length !== b.length, maxPos: +dp.toFixed(6), maxRot: +dr.toFixed(6), maxScale: +ds.toFixed(6), worst };
  };
  M.profile = null;
  M.glassProfile = () => {
    const g = M.scene().getObjectByName("Frasco_Vidro");
    const p = g.geometry.attributes.position, bins = new Map();
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i), r = Math.hypot(p.getX(i), p.getZ(i)), k = Math.round(y / 0.02);
      const b = bins.get(k) || { lo: Infinity, hi: 0 };
      if (r > 0.08) b.lo = Math.min(b.lo, r);
      b.hi = Math.max(b.hi, r);
      bins.set(k, b);
    }
    M.profile = bins;
    return true;
  };
  M.base = null;
  M.rects = () => {
    const c = document.querySelector("canvas").getBoundingClientRect();
    const t = document.querySelector("h1.font-serif")?.parentElement?.getBoundingClientRect();
    const pnl = document.querySelector('[aria-label="Controles do Laboratório 3D"]')?.getBoundingClientRect() ?? null;
    return { c, t, pnl };
  };
  const inter = (a, b) => (!a || !b ? 0 : Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)));
  M.frame = () => {
    const sc = M.scene(), st = M.state(), cam = st.camera;
    if (!M.profile) M.glassProfile();
    sc.updateMatrixWorld(true);
    const B = sc.getObjectByName("Frasco_Vidro").geometry.boundingBox.constructor;
    const V = sc.position.constructor;
    const box = new B(), lidBox = new B();
    let top = -9, bot = 9, left = 9, right = -9, lidTop = -9;
    const lidPx = { left: 1e9, right: -1e9, top: 1e9, bottom: -1e9 };
    const { c, t, pnl } = M.rects();
    sc.getObjectByName("Produto_S_Tarif_Root").traverse((o) => {
      if (!o.isMesh || !o.visible || o.name === "Agua_Superficie_Ondas") return;
      box.setFromObject(o);
      for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) {
        const v = new V(x, y, z).project(cam);
        top = Math.max(top, v.y); bot = Math.min(bot, v.y); left = Math.min(left, v.x); right = Math.max(right, v.x);
        if (o.name.startsWith("Tampa_")) {
          lidTop = Math.max(lidTop, v.y);
          const px = c.left + ((v.x + 1) / 2) * c.width, py = c.top + ((1 - v.y) / 2) * c.height;
          lidPx.left = Math.min(lidPx.left, px); lidPx.right = Math.max(lidPx.right, px);
          lidPx.top = Math.min(lidPx.top, py); lidPx.bottom = Math.max(lidPx.bottom, py);
        }
      }
    });
    const prodPx = { left: c.left + ((left + 1) / 2) * c.width, right: c.left + ((right + 1) / 2) * c.width, top: c.top + ((1 - top) / 2) * c.height, bottom: c.top + ((1 - bot) / 2) * c.height };
    lidBox.setFromObject(sc.getObjectByName("Tampa_Frasco"));
    const glass = sc.getObjectByName("Pivot_Frasco_Vidro");
    const inv = glass.matrixWorld.clone().invert();
    const jarTop = 1.223;
    let lidHits = 0, lidAabb = 0, wall = 0, gumTop = -9;
    const wallWho = [];
    const gb = new B(), gc = new V(), gs = new V();
    sc.getObjectByName("Grupo_Gomas_Internas").children.forEach((g) => {
      gb.setFromObject(g); gb.getCenter(gc); gb.getSize(gs);
      const rIn = Math.min(gs.x, gs.y, gs.z) / 2;
      const base = M.base && M.base.get(g.name);
      const moved = base && Math.hypot(g.position.x - base[0], g.position.y - base[1], g.position.z - base[2]) > 1e-3;
      gumTop = Math.max(gumTop, gb.max.y);
      if (moved) {
        if (lidBox.distanceToPoint(gc) < rIn) lidHits++;
        if (gb.intersectsBox(lidBox)) lidAabb++;
        // Só conta penetração NOVA: maior do que a que a goma já tinha na pose original do modelo.
        // Origem da goma (invariante à rotação) e raio interno medido na pose original.
        const pen = M.penetration(g.getWorldPosition(new V()).applyMatrix4(inv), M.baseR.get(g.name) ?? rIn);
        if (pen > (M.basePen.get(g.name) ?? 0) + 0.004) { wall++; wallWho.push([g.name, +pen.toFixed(3), +(M.basePen.get(g.name) ?? 0).toFixed(3)]); }
      }
    });
    const water = sc.getObjectByName("Agua_Superficie_Ondas");
    box.setFromObject(water);
    const tgt = st.controls ? st.controls.target : new V();
    return {
      ndc: { top: +top.toFixed(3), bottom: +bot.toFixed(3), left: +left.toFixed(3), right: +right.toFixed(3), lidTop: +lidTop.toFixed(3) },
      cutTop: top > 1, cutBottom: bot < -1, cutSide: left < -1 || right > 1,
      lidOverTitlePx: Math.round(inter(lidPx, t && t.width ? t : null)),
      productUnderPanelPx: Math.round(inter(prodPx, pnl)),
      lidY: +sc.getObjectByName("Pivot_Tampa_Rosca").position.y.toFixed(3),
      gumTopY: +gumTop.toFixed(3), gummiesInsideLid: lidHits, gummyLidAabbOverlaps: lidAabb, movingGummiesCrossingWall: wall, wallWho,
      waterYRange: +(box.max.y - box.min.y).toFixed(4),
      jarTilt: +glass.rotation.z.toFixed(4), rootTilt: +sc.getObjectByName("Produto_S_Tarif_Root").rotation.z.toFixed(4),
      cam: cam.position.toArray().map((x) => +x.toFixed(3)), target: tgt.toArray().map((x) => +x.toFixed(3)),
      camDist: +cam.position.distanceTo(tgt).toFixed(3), fov: cam.fov,
    };
  };
  M.penetration = (l, rIn) => {
    const b = M.profile.get(Math.round(l.y / 0.02));
    if (!b || l.y >= 1.223) return 0;
    return Math.max(0, Math.hypot(l.x, l.z) + rIn - b.lo);
  };
  M.captureBase = () => {
    if (!M.profile) M.glassProfile();
    const sc = M.scene();
    sc.updateMatrixWorld(true);
    const inv = sc.getObjectByName("Pivot_Frasco_Vidro").matrixWorld.clone().invert();
    const B = sc.getObjectByName("Frasco_Vidro").geometry.boundingBox.constructor;
    const gb = new B();
    M.base = new Map();
    M.basePen = new Map();
    M.baseR = new Map();
    sc.getObjectByName("Grupo_Gomas_Internas").children.forEach((g) => {
      M.base.set(g.name, g.position.toArray());
      gb.setFromObject(g);
      const sz = gb.getSize(sc.position.clone()), r = Math.min(sz.x, sz.y, sz.z) / 2;
      M.baseR.set(g.name, r);
      M.basePen.set(g.name, M.penetration(g.getWorldPosition(sc.position.clone()).applyMatrix4(inv), r));
    });
    return { gummies: M.base.size, alreadyPenetratingAtRest: [...M.basePen.values()].filter((v) => v > 0.004).length };
  };
  window.__audM = M;
  return true;
};

export const pctOf = (page) => page.evaluate(() => +document.querySelector('[data-testid="demo-progress"]').textContent.replace("%", ""));
export const M = (page, fn, ...a) => page.evaluate(([f, x]) => window.__audM[f](...x), [fn, a]);

/** Amostra cada quadro de uma reprodução completa (ida ou volta) e agrega os piores casos. */
export async function sampleRun(page, startFn, untilFn) {
  await page.evaluate(() => {
    window.__tl = [];
    const loop = () => {
      const el = document.querySelector('[data-testid="demo-progress"]');
      const nm = document.querySelector('[data-testid="demo-stage-name"]');
      window.__tl.push({ p: el ? +el.textContent.replace("%", "") : -1, stage: nm ? nm.textContent : "", ...window.__audM.frame() });
      if (window.__tlOn) requestAnimationFrame(loop);
    };
    window.__tlOn = true; requestAnimationFrame(loop);
  });
  await startFn();
  await page.waitForFunction(untilFn, null, { timeout: 40000 });
  await new Promise((r) => setTimeout(r, 900));
  const tl = await page.evaluate(() => { window.__tlOn = false; return window.__tl; });
  const mx = (k) => Math.max(...tl.map((s) => s[k]));
  return {
    samples: tl.length,
    framesCutTop: tl.filter((s) => s.cutTop).length, framesCutBottom: tl.filter((s) => s.cutBottom).length,
    framesCutSide: tl.filter((s) => s.cutSide).length,
    maxNdc: { top: Math.max(...tl.map((s) => s.ndc.top)), side: Math.max(...tl.map((s) => Math.max(-s.ndc.left, s.ndc.right))), bottom: Math.min(...tl.map((s) => s.ndc.bottom)) },
    maxGummiesInsideLid: mx("gummiesInsideLid"), maxGummyLidAabb: mx("gummyLidAabbOverlaps"), maxWallCross: mx("movingGummiesCrossingWall"),
    maxWaterYRange: mx("waterYRange"), maxRootTilt: Math.max(...tl.map((s) => Math.abs(s.rootTilt))), maxJarTilt: Math.max(...tl.map((s) => Math.abs(s.jarTilt))),
    maxGumTopY: mx("gumTopY"), maxLidOverTitlePx: mx("lidOverTitlePx"), maxProductUnderPanelPx: mx("productUnderPanelPx"),
    stagesSeen: [...new Set(tl.map((s) => s.stage))],
    firstLidHitPct: tl.find((s) => s.gummiesInsideLid > 0)?.p ?? null,
    wallEvents: tl.filter((s) => s.movingGummiesCrossingWall > 0).slice(0, 4).map((s) => [s.p, s.wallWho]),
  };
}
