// Código injetado no navegador (somente leitura da cena): instantâneos, projeção em tela e colisões.
export const MEASURE_SRC = () => {
  const findScene = () => [...window.__aud.seen].reverse().find((o) => o.isScene && o.getObjectByName("Pivot_Tampa_Rosca"));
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
    let dp = 0, dr = 0, worst = "";
    const n = Math.min(a.length, b.length);
    for (let i = 0; i < n; i++) {
      const p = Math.hypot(a[i][1] - b[i][1], a[i][2] - b[i][2], a[i][3] - b[i][3]);
      const r = Math.max(...[4, 5, 6].map((k) => Math.abs(a[i][k] - b[i][k])));
      if (p > dp) { dp = p; worst = a[i][0]; }
      dr = Math.max(dr, r);
    }
    return { nodes: n, countMismatch: a.length !== b.length, maxPos: +dp.toFixed(5), maxRot: +dr.toFixed(5), worst };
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
    return [...bins.entries()].sort((a, b) => a[0] - b[0]).map(([k, b]) => [+(k * 0.02).toFixed(2), +b.lo.toFixed(3), +b.hi.toFixed(3)]);
  };
  const V = () => M.scene().position.clone();
  M.frame = () => {
    const sc = M.scene(), st = M.state(), cam = st.camera;
    if (!M.profile) M.glassProfile();
    const glass = sc.getObjectByName("Pivot_Frasco_Vidro"), lid = sc.getObjectByName("Pivot_Tampa_Rosca");
    sc.updateMatrixWorld(true);
    const box = new (sc.getObjectByName("Frasco_Vidro").geometry.boundingBox.constructor)();
    // 1) enquadramento: projeta cada malha visível (exceto piso de água) e mede a extensão em NDC
    let top = -9, bot = 9, left = 9, right = -9, lidTop = -9;
    sc.getObjectByName("Produto_S_Tarif_Root").traverse((o) => {
      if (!o.isMesh || !o.visible || o.name === "Agua_Superficie_Ondas") return;
      box.setFromObject(o);
      for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) {
        const v = V().set(x, y, z).project(cam);
        top = Math.max(top, v.y); bot = Math.min(bot, v.y); left = Math.min(left, v.x); right = Math.max(right, v.x);
        if (o.name.startsWith("Tampa_")) lidTop = Math.max(lidTop, v.y);
      }
    });
    // 2) gomas x tampa e gomas x parede do vidro (no espaço local do frasco)
    box.setFromObject(lid);
    const lidC = box.getCenter(V()), lidR = (box.max.x - box.min.x) / 2;
    const inv = glass.matrixWorld.clone().invert();
    let inLid = 0, inWall = 0, gumTop = -9, gumMaxR = 0;
    sc.getObjectByName("Grupo_Gomas_Internas").children.forEach((g) => {
      const w = g.getWorldPosition(V());
      if (Math.hypot(w.x - lidC.x, w.z - lidC.z) < lidR && w.y > box.min.y && w.y < box.max.y) inLid++;
      const l = w.clone().applyMatrix4(inv), r = Math.hypot(l.x, l.z);
      const b = M.profile.get(Math.round(l.y / 0.02));
      if (b && l.y < 1.04 && r > b.lo - 0.02 && r < b.hi + 0.02) inWall++;
      gumTop = Math.max(gumTop, w.y); gumMaxR = Math.max(gumMaxR, r);
    });
    const water = sc.getObjectByName("Agua_Superficie_Ondas");
    box.setFromObject(water);
    return {
      ndc: { top: +top.toFixed(3), bottom: +bot.toFixed(3), left: +left.toFixed(3), right: +right.toFixed(3), lidTop: +lidTop.toFixed(3) },
      cutTop: top > 1, cutBottom: bot < -1, cutSide: left < -1 || right > 1,
      lidY: +lid.position.y.toFixed(3), gumTopY: +gumTop.toFixed(3), gumMaxR: +gumMaxR.toFixed(3),
      gummiesInsideLid: inLid, gummiesCrossingGlassWall: inWall,
      waterYRange: +(box.max.y - box.min.y).toFixed(3),
      tilt: +sc.getObjectByName("Produto_S_Tarif_Root").rotation.z.toFixed(4),
      camDist: +cam.position.distanceTo(st.controls ? st.controls.target : V()).toFixed(3),
    };
  };
  window.__audM = M;
  return true;
};
