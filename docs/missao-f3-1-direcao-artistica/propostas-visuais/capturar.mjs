const RAIZ = process.env.REA_WORKSPACE_ROOT ?? decodeURIComponent(new URL("../../../", import.meta.url).pathname).replace(/^\/(?=[A-Za-z]:)/, "").replace(/\/$/, "");
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(RAIZ + '/premium-web-lab/package.json');
const { chromium } = require('playwright');

const BASE = path.resolve(RAIZ + '/docs/missao-f3-1-direcao-artistica');
const SRC = path.join(BASE, 'propostas-visuais');
const OUT = path.join(BASE, 'capturas');

const jobs = [
  { file: 'proposta-a-pureza.html', vp: { width: 1520, height: 980 }, targets: [
    ['#a1', 'final-a1-pureza-hero-1440x900.png'],
    ['#a2', 'final-a2-pureza-anatomia-1440x900.png'],
    ['#a3', 'final-a3-pureza-abertura-1440x900.png'],
    ['#a4', 'final-a4-pureza-encerramento-1440x900.png'],
    ['#a5', 'final-a5-pureza-mobile-390x844.png'],
    ['#a6', 'final-a6-pureza-mobile-360x800.png'],
  ]},
  { file: 'proposta-b-prisma.html', vp: { width: 1520, height: 980 }, targets: [
    ['#b1', 'final-b1-prisma-hero-1440x900.png'],
    ['#b2', 'final-b2-prisma-optica-1440x900.png'],
    ['#b3', 'final-b3-prisma-dispersao-1440x900.png'],
    ['#b4', 'final-b4-prisma-encerramento-1440x900.png'],
    ['#b5', 'final-b5-prisma-mobile-390x844.png'],
    ['#b6', 'final-b6-prisma-mobile-360x800.png'],
  ]},
  { file: 'proposta-c-fluidez.html', vp: { width: 1520, height: 980 }, targets: [
    ['#c1', 'final-c1-fluidez-hero-1440x900.png'],
    ['#c2', 'final-c2-fluidez-frutas-1440x900.png'],
    ['#c3', 'final-c3-fluidez-liquido-1440x900.png'],
    ['#c4', 'final-c4-fluidez-encerramento-1440x900.png'],
    ['#c5', 'final-c5-fluidez-mobile-390x844.png'],
    ['#c6', 'final-c6-fluidez-mobile-360x800.png'],
  ]},
  { file: 'comparativo-e-storyboard.html', vp: { width: 1640, height: 1000 }, targets: [
    ['#comparativo', 'final-comparativo-a-b-c.png'],
    ['#storyboard', 'final-storyboard-10-cenas.png'],
  ]},
];

const browser = await chromium.launch({ headless: true });
const report = [];
for (const job of jobs) {
  const page = await browser.newPage({ viewport: job.vp });
  await page.goto('file:///' + path.join(SRC, job.file).replace(/\\/g, '/'), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  for (const [sel, outName] of job.targets) {
    const loc = page.locator(sel);
    await loc.screenshot({ path: path.join(OUT, outName) });
    const box = await loc.boundingBox();
    const imgBox = await loc.locator('img').first().boundingBox();
    report.push({ sel, outName, box, imgInsideFirstFold: Boolean(imgBox && imgBox.y - box.y + imgBox.height <= box.height) });
  }
  await page.close();
}
await browser.close();
console.log(JSON.stringify(report, null, 2));
