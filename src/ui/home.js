import { chapters } from '../curriculum.js';
import { lectures, examplesOfChapter } from '../content/index.js';
import { h, gotoBox, themeButton, settingsButton } from './common.js';

export function renderHome(app) {
  const grid = h('div', { class: 'chapter-grid' });
  for (const ch of chapters) {
    const nLec = ch.sections.filter((s) => lectures.has(s.id)).length;
    const nEx = examplesOfChapter(ch.n).length;
    const ready = nLec + nEx > 0;
    grid.append(
      h('a', { class: 'chapter-card' + (ready ? '' : ' disabled'), href: ready ? `#/chapter/${ch.n}` : null },
        h('div', { class: 'ch-num' }, String(ch.n)),
        h('div', { class: 'ch-body' },
          h('div', { class: 'ch-title' }, ch.title),
          h('div', { class: 'ch-blurb' }, ch.blurb),
          h('div', { class: 'ch-meta' },
            ready ? `${nLec} lecture${nLec === 1 ? '' : 's'} · ${nEx} example${nEx === 1 ? '' : 's'}${ch.fromBook ? ' · from the textbook' : ''}` : 'Coming soon',
          ),
        ),
      ),
    );
  }
  app.append(
    h('div', { class: 'home' },
      h('div', { class: 'home-top' }, h('div', { class: 'grow' }), settingsButton(), themeButton()),
      h('header', { class: 'hero' },
        h('div', { class: 'hero-kicker' }, 'EE 363'),
        h('h1', {}, 'Electromagnetic Field Theory'),
        h('p', { class: 'hero-sub' }, 'Interactive 3D lectures and worked examples — following D. K. Cheng, ', h('i', {}, 'Field and Wave Electromagnetics'), '.'),
      ),
      gotoBox({ big: true }),
      grid,
      h('footer', { class: 'home-foot' },
        h('div', {}, h('b', {}, 'How to use: '), 'one finger rotates · two fingers zoom and move · the pen button lets you write on the scene with Apple Pencil · ◀ ▶ step through a solution.'),
      ),
    ),
  );
  return {};
}
