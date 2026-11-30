import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
const dir = process.argv[2], out = process.argv[3], pat = new RegExp(process.argv[4] || '_1\\.png$');
fs.mkdirSync(out, { recursive: true });
const files = fs.readdirSync(dir).filter((f) => pat.test(f)).sort();
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1800, height: 1290 } });
for (let i = 0; i < files.length; i += 9) {
  const cells = files.slice(i, i + 9).map((f) => `<div><img src="file://${path.resolve(dir, f)}"><span>${f}</span></div>`).join('');
  const html = path.resolve(out, 'sheet.html');
  fs.writeFileSync(html, `<style>body{margin:0;display:grid;grid-template-columns:repeat(3,600px);gap:0;font:14px sans-serif}div{position:relative;height:430px}img{width:600px;height:417px;object-fit:cover;object-position:left top}span{position:absolute;left:0;bottom:0;background:#000;color:#fff;padding:1px 4px}</style>${cells}`);
  await p.goto('file://' + html);
  await p.waitForTimeout(300);
  await p.screenshot({ path: `${out}/sheet-${String(i / 9).padStart(2, '0')}.png` });
}
await b.close();
console.log(Math.ceil(files.length / 9), 'sheets');
