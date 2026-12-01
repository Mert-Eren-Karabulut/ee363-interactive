// Auto-discovers every content module under src/content/**.
//   lec-<section>.js  → lecture page for that section   (e.g. ch6/lec-6-11.js)
//   ex-<number>.js    → worked example / problem       (e.g. ch6/ex-6-16.js, ch4/ex-P4-28.js)
// See CONTENT_GUIDE.md for the module format.
import { chapters, sectionById } from '../curriculum.js';

const modules = import.meta.glob('./ch*/*.js', { eager: true });

export const lectures = new Map(); // sectionId → item
export const examples = new Map(); // exampleId → item
export const problems = [];

for (const [path, mod] of Object.entries(modules)) {
  const item = mod.default;
  if (!item) continue;
  const file = path.split('/').pop();
  if (file.startsWith('lec-')) {
    item.kind = 'lecture';
    item.section ??= item.id;
    item.id = item.section;
    lectures.set(item.section, item);
  } else if (file.startsWith('ex-')) {
    item.kind = 'example';
    examples.set(item.id, item);
  } else continue;
  item.file = path;
  if (!sectionById.has(item.section)) console.warn(`[content] ${path}: unknown section "${item.section}"`);
}

const exKey = (id) => {
  const m = String(id).match(/^(P)?\.?(\d+)-(\d+)/);
  return m ? (m[1] ? 1000 : 0) + Number(m[3]) : 9999;
};

export function examplesOfSection(sectionId) {
  return [...examples.values()].filter((e) => e.section === sectionId).sort((a, b) => exKey(a.id) - exKey(b.id));
}

export function examplesOfChapter(n) {
  return [...examples.values()]
    .filter((e) => Number(String(e.section).split('-')[0]) === n)
    .sort((a, b) => exKey(a.id) - exKey(b.id));
}

/** Linear course order, like flipping through the slides: section lecture, then its examples. */
export const courseOrder = [];
for (const ch of chapters) {
  for (const s of ch.sections) {
    if (lectures.has(s.id)) courseOrder.push(lectures.get(s.id));
    for (const e of examplesOfSection(s.id)) courseOrder.push(e);
  }
}

/** Lecture steps that point to an example (`examples: ['6-23']` on a step), example id → [{ lecture, step }]. */
export const exampleCallouts = new Map();
for (const lec of lectures.values()) {
  (lec.steps ?? []).forEach((s, i) => {
    for (const ref of s.examples ?? []) {
      const id = String(ref).split('/')[0];
      if (!examples.has(id)) console.warn(`[content] ${lec.file}: step ${i + 1} points to unknown example "${id}"`);
      if (!exampleCallouts.has(id)) exampleCallouts.set(id, []);
      exampleCallouts.get(id).push({ lecture: lec, step: i });
    }
  });
}

export const routeOf = (item) => (item.kind === 'lecture' ? `#/lecture/${item.id}` : `#/example/${item.id}`);

export function displayName(item) {
  if (item.kind === 'lecture') return `${item.section} ${sectionById.get(item.section)?.title ?? item.title}`;
  const id = String(item.id);
  return id.startsWith('P') ? `Problem ${id.slice(1).replace(/^\./, '')}` : `Example ${id}`;
}

/** Search for the "Go to" box: matches numbers ("6-16", "616") and words. */
export function search(q) {
  q = q.trim().toLowerCase();
  if (!q) return [];
  const norm = (s) => s.toLowerCase().replace(/[–—]/g, '-');
  const qd = q.replace(/\s+/g, '');
  const out = [];
  for (const it of courseOrder) {
    const name = norm(displayName(it) + ' ' + (it.title ?? ''));
    const id = String(it.id).toLowerCase();
    let score = 0;
    if (id === qd || id === qd.replace(/^p\.?/, 'p')) score = 100;
    else if (id.replace('-', '') === qd.replace('-', '')) score = 90;
    else if (id.startsWith(qd)) score = 60;
    else if (q.split(/\s+/).every((w) => name.includes(w))) score = 30;
    if (score) out.push({ it, score: score + (it.kind === 'example' ? 1 : 0) });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, 8).map((x) => x.it);
}
