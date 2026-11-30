// Screenshot pages in headless Chromium (WebGL via SwiftShader) and report console errors.
// usage: node scripts/shots.mjs [baseUrl] route1 route2 ...   e.g.  "#/example/6-16/3"
//   env: W, H (viewport), OUT (dir), WAIT (ms)
import { chromium } from 'playwright';
import fs from 'node:fs';
const args = process.argv.slice(2);
const base = args[0]?.startsWith('http') ? args.shift() : 'http://localhost:5199/';
const routes = args.length ? args : ['#/'];
const out = process.env.OUT || 'shots';
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: +(process.env.W || 1180), height: +(process.env.H || 820) }, deviceScaleFactor: 1 });
await page.addInitScript(() => { try { localStorage.setItem('ee363-hint', '1'); } catch {} });
let errors = [];
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`[${m.type()}] ${m.text()}`); });
page.on('pageerror', (e) => errors.push(`[pageerror] ${e.message}`));
for (const r of routes) {
  errors = [];
  await page.goto(base + r, { waitUntil: 'load' });
  await page.waitForTimeout(+(process.env.WAIT || 1500));
  const name = r.replace(/^#\/?/, '').replace(/[^\w.-]+/g, '_') || 'home';
  const file = `${out}/${name}.png`;
  await page.screenshot({ path: file });
  const sceneErr = await page.$eval('.error-box.show', (e) => e.textContent).catch(() => null);
  console.log(`${file}${sceneErr ? '  SCENE ERROR: ' + sceneErr : ''}${errors.length ? '\n  ' + errors.join('\n  ') : ''}`);
}
await browser.close();
