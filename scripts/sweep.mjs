// Visit every page and every step; report console errors and scene errors.
// usage: node scripts/sweep.mjs [baseUrl] [--shots]   (shots of first+last step go to shots/sweep)
import { chromium } from 'playwright';
import fs from 'node:fs';
const args = process.argv.slice(2);
const base = args.find((a) => a.startsWith('http')) || 'http://localhost:5199/';
const shots = args.includes('--shots');
if (shots) fs.mkdirSync('shots/sweep', { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 } });
await ctx.addInitScript(() => { try { localStorage.setItem('ee363-hint', '1'); } catch {} });
let page = await ctx.newPage();
await page.goto(base, { waitUntil: 'load' });
const routes = await page.evaluate(() => window.__ee363.routes());
const problems = [];
let n = 0;
for (const { route, steps } of routes) {
  const errs = [];
  page.removeAllListeners('console'); page.removeAllListeners('pageerror');
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  try {
    await page.goto(base + route + '/1', { waitUntil: 'load', timeout: 30000 });
    await page.waitForTimeout(700);
    if (shots) await page.screenshot({ path: `shots/sweep/${route.replace(/[^\w.-]+/g, '_')}_1.png` });
    for (let s = 2; s <= steps; s++) {
      await page.keyboard.press('ArrowRight');
      await page.waitForTimeout(250);
    }
    await page.waitForTimeout(500);
    if (shots && steps > 1) await page.screenshot({ path: `shots/sweep/${route.replace(/[^\w.-]+/g, '_')}_${steps}.png` });
    const sceneErr = await page.$eval('.error-box.show', (e) => e.textContent).catch(() => null);
    if (sceneErr) errs.push('SCENE: ' + sceneErr);
  } catch (e) {
    errs.push('NAV: ' + e.message.split('\n')[0]);
    await page.close().catch(() => {});
    page = await ctx.newPage();
  }
  n++;
  if (errs.length) problems.push({ route, errs: [...new Set(errs)].filter((e) => !/GL Driver|GPU stall/.test(e)) });
}
await browser.close();
const real = problems.filter((p) => p.errs.length);
console.log(`checked ${n} pages`);
for (const p of real) console.log(p.route + '\n  ' + p.errs.join('\n  '));
console.log(real.length ? `${real.length} pages with problems` : 'no problems');
