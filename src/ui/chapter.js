import { chapters } from '../curriculum.js';
import { lectures, examplesOfSection, examplesOfChapter, routeOf } from '../content/index.js';
import { h, topbar } from './common.js';
import { icons } from './icons.js';

export function renderChapter(app, n, tab = 'sections') {
  const ch = chapters.find((c) => c.n === n);
  if (!ch) { location.hash = '#/'; return {}; }

  const tabs = h('div', { class: 'tabs', role: 'tablist' },
    h('a', { class: 'tab' + (tab !== 'examples' ? ' on' : ''), href: `#/chapter/${n}` }, 'Lectures & examples'),
    h('a', { class: 'tab' + (tab === 'examples' ? ' on' : ''), href: `#/chapter/${n}/examples` }, 'All examples'),
  );

  const body = h('div', { class: 'chapter-body' });
  if (tab === 'examples') {
    const list = h('div', { class: 'ex-grid' });
    for (const e of examplesOfChapter(n)) list.append(exampleCard(e));
    if (!list.children.length) list.append(h('p', { class: 'muted' }, 'No examples yet.'));
    body.append(list);
  } else {
    for (const s of ch.sections) {
      const lec = lectures.get(s.id);
      const exs = examplesOfSection(s.id);
      const row = h('div', { class: 'sec-row' + (s.sub ? ' sub' : '') + (lec || exs.length ? '' : ' empty') },
        h(lec ? 'a' : 'div', { class: 'sec-head', href: lec ? routeOf(lec) : null },
          h('span', { class: 'sec-num' }, s.id),
          h('span', { class: 'sec-title' }, s.title),
          lec?.has3D !== false && lec ? h('span', { class: 'sec-go', html: icons.next }) : null,
        ),
        exs.length ? h('div', { class: 'sec-examples' }, ...exs.map(exampleChip)) : null,
      );
      body.append(row);
    }
  }

  const prevCh = chapters.find((c) => c.n === n - 1);
  const nextCh = chapters.find((c) => c.n === n + 1);
  app.append(
    topbar([{ label: `Chapter ${n} · ${ch.title}` }]),
    h('main', { class: 'chapter' },
      h('div', { class: 'chapter-head' },
        h('div', { class: 'ch-num big' }, String(n)),
        h('div', {}, h('h1', {}, ch.title), h('p', { class: 'muted' }, ch.blurb),
          ch.fromBook ? h('p', { class: 'book-note', html: icons.book + '<span>Not yet covered in the lectures — prepared from the textbook (Cheng), following the order of the book.</span>' }) : null),
      ),
      tabs,
      body,
      h('div', { class: 'chapter-nav' },
        prevCh ? h('a', { class: 'btn ghost', href: `#/chapter/${prevCh.n}` }, `‹ Chapter ${prevCh.n}`) : h('span'),
        nextCh ? h('a', { class: 'btn ghost', href: `#/chapter/${nextCh.n}` }, `Chapter ${nextCh.n} ›`) : h('span'),
      ),
    ),
  );
  return {};
}

function badge(e) {
  return e.source === 'slides'
    ? h('span', { class: 'src slides', title: 'Solved in the lecture slides', html: icons.slides })
    : h('span', { class: 'src book', title: 'From the textbook', html: icons.book });
}

function exampleChip(e) {
  const isP = String(e.id).startsWith('P');
  return h('a', { class: 'ex-chip', href: routeOf(e) },
    badge(e),
    h('span', { class: 'ex-id' }, isP ? `P.${e.id.slice(1).replace(/^\./, '')}` : `Ex. ${e.id}`),
    h('span', { class: 'ex-title' }, e.title),
  );
}

function exampleCard(e) {
  const isP = String(e.id).startsWith('P');
  return h('a', { class: 'ex-card', href: routeOf(e) },
    h('div', { class: 'ex-card-top' }, badge(e), h('span', { class: 'ex-id' }, isP ? `Problem ${e.id.slice(1)}` : `Example ${e.id}`), h('span', { class: 'muted' }, e.section)),
    h('div', { class: 'ex-card-title' }, e.title),
  );
}
