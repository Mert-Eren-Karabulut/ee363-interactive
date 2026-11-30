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
for (const r0 of routes) {
  errors = [];
  // optional "@az,el" suffix: orbit the camera az° about the vertical axis and el° up/down
  const [r, orbit] = r0.split('@');
  await page.goto('about:blank'); // force a fresh page even when only the hash differs
  await page.goto(base + r, { waitUntil: 'load' });
  await page.waitForTimeout(+(process.env.WAIT || 1500));
  if (orbit) {
    const [az, el] = orbit.split(',').map(Number);
    await page.evaluate(([az, el]) => {
      const v = window.__ee363?.viewer; if (!v) return;
      if (v.camTween) { v.camera.position.copy(v.camTween.p1); v.controls.target.copy(v.camTween.t1); v.camTween = null; }
      const c = v.camera, t = v.controls.target;
      const d = c.position.clone().sub(t);
      const R = d.length();
      let th = Math.atan2(d.y, d.x) + (az * Math.PI) / 180;
      let ph = Math.acos(Math.max(-1, Math.min(1, d.z / R))) - ((el || 0) * Math.PI) / 180;
      ph = Math.max(0.05, Math.min(Math.PI - 0.05, ph));
      c.position.set(t.x + R * Math.sin(ph) * Math.cos(th), t.y + R * Math.sin(ph) * Math.sin(th), t.z + R * Math.cos(ph));
      v.controls.update();
    }, [az || 0, el || 0]);
    await page.waitForTimeout(400);
  }
  const name = (r.replace(/^#\/?/, '').replace(/[^\w.-]+/g, '_') || 'home') + (orbit ? `@${orbit.replace(',', '_')}` : '');
  const file = `${out}/${name}.png`;
  await page.screenshot({ path: file });
  const sceneErr = await page.$eval('.error-box.show', (e) => e.textContent).catch(() => null);
  console.log(`${file}${sceneErr ? '  SCENE ERROR: ' + sceneErr : ''}${errors.length ? '\n  ' + errors.join('\n  ') : ''}`);
}
await browser.close();
