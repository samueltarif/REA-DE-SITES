const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(RAIZ + '/premium-web-lab/package.json');
const { chromium } = require('playwright');

const BASE = path.resolve(RAIZ + '/docs/missao-f3-1-direcao-artistica');
const SRC = path.join(BASE, 'propostas-visuais');
const OUT = path.join(BASE, 'capturas');

const jobs = [
  { file: 'proposta-d-desktop.html', vp: { width: 2000, height: 1160 }, targets: [
    ['#d-1920', 'd-hero-1920x1080.png'],
    ['#d-1440', 'd-hero-1440x900.png'],
    ['#d-1366', 'd-hero-1366x768.png'],
    ['#d-02-aproximacao', 'd-02-aproximacao.png'],
    ['#d-03-abertura', 'd-03-abertura.png'],
    ['#d-04-dispersao', 'd-04-dispersao.png'],
    ['#d-05-frutas', 'd-05-frutas.png'],
    ['#d-06-liquido', 'd-06-liquido.png'],
    ['#d-08-recomposicao', 'd-08-recomposicao.png'],
    ['#d-09-kits', 'd-09-kits.png'],
    ['#d-10-encerramento', 'd-10-encerramento.png'],
  ]},
  { file: 'proposta-d-mobile.html', vp: { width: 920, height: 960 }, targets: [
    ['#dm-390', 'd-mob-01-hero-390x844.png'],
    ['#dm-360', 'd-mob-02-hero-360x800.png'],
    ['#dm-abertura', 'd-mob-03-abertura-390x844.png'],
    ['#dm-frutas', 'd-mob-04-frutas-390x844.png'],
    ['#dm-liquidos', 'd-mob-05-liquidos-390x844.png'],
    ['#dm-encerramento', 'd-mob-06-encerramento-390x844.png'],
  ]},
  { file: 'comparativo-rodada-02.html', vp: { width: 1760, height: 1080 }, targets: [
    ['#comp-abcd', 'final-comparativo-a-b-c-d.png'],
    ['#antes-depois', 'antes-depois-integracao-ambiente.png'],
    ['#sb-d', 'storyboard-d-10-cenas.png'],
  ]},
];

const browser = await chromium.launch({ headless: true });
const metrics = [];
for (const job of jobs) {
  const page = await browser.newPage({ viewport: job.vp });
  await page.goto('file:///' + path.join(SRC, job.file).replace(/\\/g, '/'), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  for (const [sel, outName] of job.targets) {
    const loc = page.locator(sel);
    await loc.screenshot({ path: path.join(OUT, outName) });
    const box = await loc.boundingBox();
    const jarCount = await loc.locator('.jar-wrap svg').count();
    metrics.push({ outName, w: Math.round(box.width), h: Math.round(box.height), hasLayeredJar: jarCount > 0 });
  }
  await page.close();
}
await browser.close();
console.log(JSON.stringify(metrics, null, 2));
