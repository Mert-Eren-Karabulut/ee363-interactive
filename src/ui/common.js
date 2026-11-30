import { icons } from './icons.js';
import { search, displayName, routeOf } from '../content/index.js';
import { sectionById } from '../curriculum.js';
import { getTheme, setTheme } from '../theme.js';

export const h = (tag, attrs = {}, ...children) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(c));
  return el;
};

export function themeButton() {
  const b = h('button', { class: 'icon-btn', title: 'Light / dark', 'aria-label': 'Toggle light or dark theme' });
  const paint = () => (b.innerHTML = getTheme() === 'light' ? icons.moon : icons.sun);
  paint();
  b.onclick = () => { setTheme(getTheme() === 'light' ? 'dark' : 'light'); paint(); };
  return b;
}

/** "Go to" box: type 6-16, 3-9, "toroid"… */
export function gotoBox({ big = false } = {}) {
  const wrap = h('div', { class: 'goto' + (big ? ' big' : '') });
  const input = h('input', {
    type: 'search', placeholder: big ? 'Go to a section or example — e.g. 6-16, 3-9, toroid' : 'Go to… (e.g. 6-16)',
    autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'go', 'aria-label': 'Go to section or example',
  });
  const list = h('div', { class: 'goto-list' });
  wrap.append(h('span', { class: 'goto-icon', html: icons.search }), input, list);
  let results = [];
  const render = () => {
    results = search(input.value);
    list.innerHTML = '';
    list.classList.toggle('open', results.length > 0);
    for (const it of results) {
      const sec = sectionById.get(it.section);
      list.append(
        h('a', { href: routeOf(it), class: 'goto-item' },
          h('span', { class: 'pill ' + it.kind }, it.kind === 'lecture' ? 'Lecture' : it.id.startsWith('P') ? 'Problem' : 'Example'),
          h('span', { class: 'goto-name' }, it.kind === 'lecture' ? displayName(it) : `${displayName(it)} — ${it.title}`),
          it.kind === 'example' ? h('span', { class: 'goto-sec' }, sec ? `${sec.id}` : '') : null,
        ),
      );
    }
  };
  input.addEventListener('input', render);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && results[0]) location.hash = routeOf(results[0]);
    if (e.key === 'Escape') { input.value = ''; render(); input.blur(); }
  });
  input.addEventListener('blur', () => setTimeout(() => list.classList.remove('open'), 200));
  input.addEventListener('focus', render);
  return wrap;
}

export function topbar(crumbs = [], right = []) {
  return h('header', { class: 'topbar' },
    h('a', { class: 'icon-btn', href: '#/', title: 'Home', 'aria-label': 'Home', html: icons.home }),
    h('nav', { class: 'crumbs' }, ...crumbs.map((c, i) => [i ? h('span', { class: 'sep' }, '›') : null, c.href ? h('a', { href: c.href }, c.label) : h('span', { class: 'here' }, c.label)])),
    h('div', { class: 'grow' }),
    gotoBox(),
    ...right,
    themeButton(),
  );
}
