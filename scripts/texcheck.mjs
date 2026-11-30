// Check content TeX for characters lost to JS string escapes.  usage: node scripts/texcheck.mjs
// Load every content module in Node and look for TeX broken by JS escapes:
// control characters (\t \f \b \v \r from \theta \frac \beta \vec \right), and lost spacing commands.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const root = new URL('../src/content', import.meta.url).pathname;
globalThis.document = { createElement: () => ({ style: {}, classList: { add() {} } }) };
const bad = [];
const walk = (v, where, file) => {
  if (typeof v === 'string') {
    const m = v.match(/[\t\f\b\v\r]|\x07/);
    if (m) bad.push(`${file} ${where}: control char ${JSON.stringify(m[0])} near ${JSON.stringify(v.slice(Math.max(0, m.index - 15), m.index + 15))}`);
    // newline inside a $...$ math span is suspicious (\nabla, \neq, \nu → newline)
    for (const span of v.match(/\$[^$]*\$/g) ?? []) if (/\n[a-z]/.test(span)) bad.push(`${file} ${where}: newline inside math ${JSON.stringify(span.slice(0, 50))}`);
  } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${where}[${i}]`, file));
  else if (v && typeof v === 'object' && !v.isObject3D) for (const [k, x] of Object.entries(v)) if (typeof x !== 'function') walk(x, `${where}.${k}`, file);
};
for (const ch of fs.readdirSync(root).filter((d) => d.startsWith('ch'))) {
  for (const f of fs.readdirSync(path.join(root, ch)).filter((f) => /^(lec|ex)-.*\.js$/.test(f))) {
    try {
      const mod = await import(pathToFileURL(path.join(root, ch, f)).href);
      const it = mod.default;
      walk({ statement: it.statement, keyEquations: it.keyEquations, steps: it.steps, answer: it.answer, params: it.params?.map((p) => ({ label: p.label, hint: p.hint, title: p.title })) }, '', `${ch}/${f}`);
      // math fields are pure TeX: a newline there is always a broken \n… command
      (it.steps ?? []).forEach((s, i) => { if (s.math && /\n/.test(s.math)) bad.push(`${ch}/${f} steps[${i}].math: newline in math`); });
      (it.keyEquations ?? []).forEach((e, i) => { if (/\n/.test(e.tex)) bad.push(`${ch}/${f} keyEquations[${i}].tex: newline`); });
    } catch (e) { bad.push(`${ch}/${f}: import failed ${e.message.split('\n')[0]}`); }
  }
}
// static scan: a single backslash before ; , ! : in a normal JS string is silently dropped by JS
for (const ch of fs.readdirSync(root).filter((d) => d.startsWith('ch'))) {
  for (const f of fs.readdirSync(path.join(root, ch)).filter((f) => f.endsWith('.js'))) {
    fs.readFileSync(path.join(root, ch, f), 'utf8').split('\n').forEach((line, i) => {
      if (!line.includes('String.raw') && /(^|[^\\])\\[;,!:]/.test(line)) bad.push(`${ch}/${f}:${i + 1}: single backslash before ;,!: (write \\\\;)`);
    });
  }
}
console.log(bad.length ? bad.join('\n') : 'no broken escapes found');
process.exitCode = bad.length ? 1 : 0;
