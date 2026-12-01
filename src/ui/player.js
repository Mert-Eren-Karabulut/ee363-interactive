import { Viewer } from '../engine/viewer.js';
import { Kit } from '../engine/kit.js';
import { Pen } from '../engine/pen.js';
import { LayerFader } from '../engine/fader.js';
import { rich, tex } from '../engine/tex.js';
import { cssGradient } from '../engine/colormap.js';
import { fmt } from '../engine/math.js';
import { sectionById, chapters } from '../curriculum.js';
import { courseOrder, routeOf, displayName, examplesOfSection, lectures, examples, exampleCallouts } from '../content/index.js';
import { h, topbar } from './common.js';
import { icons } from './icons.js';
import { getTheme } from '../theme.js';

const INK_COLORS = ['#e03131', '#1c7ed6', '#2f9e44', '#212529'];

export function openPlayer(app, item, stepParam) {
  const sec = sectionById.get(item.section);
  const ch = chapters.find((c) => c.n === sec?.chapter);
  const steps = item.steps ?? [];
  const P = Object.fromEntries((item.params ?? []).map((p) => [p.id, p.value]));
  let stepIdx = Math.min(Math.max(0, (Number(stepParam) || 1) - 1), Math.max(0, steps.length - 1));
  let layers = {};
  let kit = null;
  let focus = localStorage.getItem('ee363-focus') === '1';

  // ── neighbours in course order ──
  const idx = courseOrder.indexOf(item);
  const prevItem = courseOrder[idx - 1];
  const nextItem = courseOrder[idx + 1];

  // example call-outs placed in lecture steps (`examples: [...]`), and the way back from an example
  // `examples: ['6-23', '6-23/5']` on a step: id, optionally /step to open the example at that step
  const exRef = (ref) => { const [id, st] = String(ref).split('/'); return { e: examples.get(id), st: Number(st) || 0 }; };
  const exLinks = (s, cls = 'ex-link') => (s?.examples ?? []).map(exRef).filter((r) => r.e).map(({ e, st }) =>
    h('a', { class: cls, href: routeOf(e) + (st ? `/${st}` : ''), onclick: (ev) => {
        ev.stopPropagation();
        try { sessionStorage.setItem('ee363-from', JSON.stringify({ id: e.id, lecture: item.section, step: stepIdx })); } catch {}
      } },
      h('span', { class: 'ex-link-k' }, displayName(e) + (st ? `, step ${st}` : '')), h('span', { class: 'ex-link-t' }, e.title), h('span', { class: 'ex-link-i', html: icons.next })));
  let callout = item.kind === 'example' ? exampleCallouts.get(item.id)?.[0] : null;
  if (item.kind === 'example') {
    try {
      const f = JSON.parse(sessionStorage.getItem('ee363-from') || 'null');
      if (f?.id === item.id && lectures.has(f.lecture)) callout = { lecture: lectures.get(f.lecture), step: f.step };
    } catch {}
  }
  const backToLecture = () => callout
    ? h('a', { class: 'back-lec', href: `${routeOf(callout.lecture)}/${callout.step + 1}`, title: 'Return to the lecture where this example is introduced' },
        h('span', { html: icons.prev }), h('span', {}, `Back to lecture ${callout.lecture.section}, step ${callout.step + 1}`))
    : null;

  // ── layout ──
  const stage = h('div', { class: 'stage' });
  const legendBox = h('div', { class: 'legend-box' });
  const errorBox = h('div', { class: 'error-box' });
  const toolbar = h('div', { class: 'toolbar' });
  const caption = h('div', { class: 'caption' });
  stage.append(toolbar, legendBox, errorBox, caption);

  const panelScroll = h('div', { class: 'panel-scroll' });
  const stepper = h('div', { class: 'stepper' });
  const panel = h('aside', { class: 'panel' }, panelScroll, stepper);

  const crumbs = [
    ch ? { label: `Ch. ${ch.n}`, href: `#/chapter/${ch.n}` } : null,
    sec && item.kind === 'example' && lectures.has(sec.id) ? { label: `${sec.id} ${sec.title}`, href: routeOf(lectures.get(sec.id)) } : null,
    { label: item.kind === 'lecture' ? `${sec?.id ?? ''} ${sec?.title ?? item.title}` : displayName(item) },
  ].filter(Boolean);

  const navBtn = (it, dir) =>
    it
      ? h('a', { class: 'nav-btn', href: routeOf(it), title: `${displayName(it)}${it.kind === 'example' ? ' — ' + it.title : ''}`, 'aria-label': dir === 'prev' ? 'Previous page' : 'Next page' },
          dir === 'prev' ? h('span', { html: icons.prev }) : null,
          h('span', { class: 'nav-txt' }, shortName(it)),
          dir === 'next' ? h('span', { html: icons.next }) : null)
      : h('span', { class: 'nav-btn disabled' });

  const root = h('div', { class: 'player' + (focus ? ' focus' : '') },
    topbar(crumbs, [navBtn(prevItem, 'prev'), navBtn(nextItem, 'next')]),
    h('div', { class: 'stage-wrap' }, stage, panel),
  );
  app.append(root);

  // ── 3D ──
  const viewer = new Viewer(stage, { theme: getTheme() });
  if (item.camera) viewer.setHome(item.camera);
  viewer.flyTo('home', 0);
  const pen = new Pen(stage, { onPencil: () => toolbar.classList.add('inking') });
  const fader = new LayerFader(viewer);
  window.__ee363 && (window.__ee363.viewer = viewer); // for automated screenshots
  const onTheme = (e) => viewer.setTheme(e.detail);
  window.addEventListener('themechange', onTheme);

  // ── toolbar ──
  const tb = (icon, title, fn, cls = '') => h('button', { class: 'tb ' + cls, title, 'aria-label': title, html: icon, onclick: fn });
  const viewBtns = h('div', { class: 'tb-group' },
    ...[['3D', 'home'], ['Top', 'top'], ['Front', 'front'], ['Side', 'side']].map(([t, v]) =>
      h('button', { class: 'tb txt', onclick: () => viewer.flyTo(v), title: `${t} view` }, t)),
  );
  const labelsBtn = tb(icons.label, 'Show / hide labels', () => {
    stage.classList.toggle('no-labels');
    labelsBtn.classList.toggle('on', !stage.classList.contains('no-labels'));
  }, 'on');
  const setTool = (t) => {
    pen.setTool(t);
    eraserBtn.classList.toggle('on', t === 'eraser');
    inkTools.querySelectorAll('.swatch').forEach((sw) => sw.classList.toggle('on', t === 'pen' && sw.dataset.c === pen.color));
  };
  const eraserBtn = tb(icons.eraser, 'Eraser (touch a stroke to remove it)', () => setTool(pen.tool === 'eraser' ? 'pen' : 'eraser'));
  const inkTools = h('div', { class: 'tb-group ink-tools' },
    ...INK_COLORS.map((c, i) => h('button', { class: 'swatch' + (i === 0 ? ' on' : ''), style: `--c:${c}`, 'data-c': c, title: 'Ink colour', onclick: () => {
      pen.color = c; setTool('pen');
    } })),
    eraserBtn,
    tb(icons.undo, 'Undo stroke', () => pen.undo()),
    tb(icons.trash, 'Clear all ink', () => pen.clear()),
  );
  // Apple Pencil always writes. This button shows the ink tools and lets a finger/mouse write too.
  const penBtn = tb(icons.pen, 'Ink: write on the scene (Apple Pencil always writes)', () => {
    pen.setEnabled(!pen.enabled);
    penBtn.classList.toggle('on', pen.enabled);
    toolbar.classList.toggle('inking', pen.enabled || pen.penSeen);
  });
  const focusBtn = tb(icons.panel, 'Presentation mode (hide side panel)', () => setFocus(!focus));
  const fsBtn = document.fullscreenEnabled || document.webkitFullscreenEnabled
    ? tb(icons.full, 'Full screen', () => {
        const d = document;
        if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
        else (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
      })
    : null;
  toolbar.append(viewBtns, h('div', { class: 'tb-group' }, tb(icons.reset, 'Reset view', () => viewer.flyTo('home')), labelsBtn), h('div', { class: 'tb-group' }, penBtn), inkTools, h('div', { class: 'tb-group' }, focusBtn, fsBtn));

  function setFocus(on) {
    focus = on;
    localStorage.setItem('ee363-focus', on ? '1' : '0');
    root.classList.toggle('focus', on);
    focusBtn.classList.toggle('on', on);
    renderCaption();
    requestAnimationFrame(() => root.querySelectorAll('.step.on .step-math, .cap-math').forEach(fitMath));
  }
  focusBtn.classList.toggle('on', focus);

  // ── panel content ──
  const paramsBox = h('div', { class: 'params' });
  const resultsBox = h('div', { class: 'results' });
  const stepsBox = h('ol', { class: 'steps' });

  const head = h('div', { class: 'p-head' },
    h('div', { class: 'p-kicker' },
      h('span', { class: 'pill ' + item.kind }, item.kind === 'lecture' ? 'Lecture' : String(item.id).startsWith('P') ? 'Problem' : 'Example'),
      item.kind === 'example' ? h('span', { class: 'p-id' }, String(item.id).replace(/^P\.?/, 'P.')) : h('span', { class: 'p-id' }, item.section),
      item.source === 'slides' ? h('span', { class: 'src-tag', html: icons.slides + '<span>lecture slides</span>' }) : null,
      sec?.bookPage ? h('span', { class: 'src-tag', html: icons.book + `<span>${ch?.fromBook ? 'from the textbook · ' : ''}Cheng p. ${item.bookPage ?? sec.bookPage}</span>` }) : null,
    ),
    h('h2', {}, item.kind === 'lecture' ? sec?.title ?? item.title : item.title),
    backToLecture(),
  );
  panelScroll.append(head);

  if (item.statement) {
    panelScroll.append(h('section', { class: 'p-sec statement' }, h('h3', {}, item.kind === 'lecture' ? 'Overview' : 'Problem'), h('div', { class: 'rich', html: rich(item.statement) })));
  }
  if (item.keyEquations?.length) {
    panelScroll.append(h('section', { class: 'p-sec' }, h('h3', {}, 'Key equations'),
      h('div', { class: 'key-eqs' }, ...item.keyEquations.map((e) => h('div', { class: 'key-eq' }, h('div', { class: 'ke-math', html: tex(e.tex, true) }), e.note ? h('div', { class: 'ke-note', html: rich(e.note) }) : null)))));
  }
  if (item.params?.length) panelScroll.append(h('section', { class: 'p-sec' }, h('h3', {}, 'Parameters'), paramsBox));
  if (item.results) panelScroll.append(h('section', { class: 'p-sec' }, h('h3', {}, 'Live values'), resultsBox));
  if (steps.length) panelScroll.append(h('section', { class: 'p-sec' }, h('h3', {}, item.kind === 'lecture' ? 'Walk-through' : 'Solution, step by step'), stepsBox));
  if (item.answer) panelScroll.append(h('section', { class: 'p-sec answer' }, h('h3', {}, 'Result'), h('div', { class: 'rich', html: rich(item.answer) })));

  // related examples (for lecture pages)
  if (item.kind === 'lecture') {
    const exs = examplesOfSection(item.section);
    if (exs.length) panelScroll.append(h('section', { class: 'p-sec' }, h('h3', {}, 'Examples in this section'),
      h('div', { class: 'related' }, ...exs.map((e) => h('a', { class: 'rel', href: routeOf(e) }, h('b', {}, displayName(e)), h('span', {}, e.title))))));
  }
  if (nextItem) panelScroll.append(h('a', { class: 'up-next', href: routeOf(nextItem) }, h('span', { class: 'muted' }, 'Up next'), h('b', {}, `${displayName(nextItem)}${nextItem.kind === 'example' ? ' — ' + nextItem.title : ''}`), h('span', { html: icons.next })));

  // params UI
  let rebuildQueued = false;
  const queueRebuild = () => {
    if (rebuildQueued) return;
    rebuildQueued = true;
    requestAnimationFrame(() => { rebuildQueued = false; rebuild(); });
  };
  for (const p of item.params ?? []) {
    const out = h('span', { class: 'pv' });
    const show = () => (out.innerHTML = tex(`${p.label} = ${p.format ? p.format(P[p.id]) : fmt(P[p.id])}${p.unit ? '\\,' + p.unit : ''}`));
    let input;
    if (p.type === 'toggle') {
      input = h('input', { type: 'checkbox', checked: P[p.id] ? true : null });
      input.oninput = () => { P[p.id] = input.checked; queueRebuild(); };
      paramsBox.append(h('label', { class: 'param toggle' }, input, h('span', { html: rich(p.label) })));
      continue;
    }
    if (p.type === 'select') {
      input = h('div', { class: 'seg' }, ...p.options.map((o) => h('button', { class: 'seg-btn' + (o.value === P[p.id] ? ' on' : ''), html: rich(o.label), onclick: (e) => {
        P[p.id] = o.value; input.querySelectorAll('.seg-btn').forEach((b) => b.classList.remove('on')); e.currentTarget.classList.add('on'); queueRebuild();
      } })));
      paramsBox.append(h('div', { class: 'param' }, p.title ? h('div', { class: 'pl', html: rich(p.title) }) : null, input));
      continue;
    }
    input = h('input', { type: 'range', min: p.min, max: p.max, step: p.step ?? (p.max - p.min) / 100, value: P[p.id] });
    input.oninput = () => { P[p.id] = Number(input.value); show(); queueRebuild(); };
    show();
    paramsBox.append(h('div', { class: 'param' }, h('div', { class: 'pl' }, out, p.hint ? h('span', { class: 'muted small', html: rich(p.hint) }) : null), input));
  }

  // steps UI
  steps.forEach((s, i) => {
    const li = h('li', { class: 'step', onclick: () => goStep(i, true) },
      h('div', { class: 'step-title' }, h('span', { class: 'step-n' }, String(i + 1)), h('span', { html: rich(s.title).replace(/^<p>|<\/p>$/g, '') }),
        s.extra ? (ch?.fromBook
          ? h('span', { class: 'extra-tag', title: 'This step is not in the textbook (added for intuition)' }, 'beyond the book')
          : h('span', { class: 'extra-tag', title: 'This step is not in the lecture slides (added from the textbook)' }, 'beyond the slides')) : null),
      h('div', { class: 'step-body' }, s.text ? h('div', { class: 'rich', html: rich(s.text) }) : null, s.math ? h('div', { class: 'step-math', html: tex(s.math, true) }) : null,
        s.examples?.length ? h('div', { class: 'ex-links' }, ...exLinks(s)) : null),
    );
    stepsBox.append(li);
  });

  // stepper
  const backBtn = h('button', { class: 'btn step-btn', onclick: () => goStep(stepIdx - 1, true), 'aria-label': 'Previous step' }, h('span', { html: icons.prev }), 'Back');
  const nextBtn = h('button', { class: 'btn primary step-btn', onclick: () => goStep(stepIdx + 1, true), 'aria-label': 'Next step' }, 'Next', h('span', { html: icons.next }));
  const counter = h('div', { class: 'counter' });
  if (steps.length) stepper.append(backBtn, counter, nextBtn);
  else stepper.remove();

  // ── build / steps logic ──
  function visibleSet(i) {
    const names = Object.keys(layers);
    let set = null;
    for (let j = 0; j <= i && j < steps.length; j++) {
      const s = steps[j];
      if (s.show) set = new Set(s.show === '*' ? names : s.show);
      else if (!set) set = new Set(names);
      for (const n of s.add ?? []) set.add(n);
      for (const n of s.hide ?? []) set.delete(n);
    }
    return set ?? new Set(names);
  }

  /** Opacity factor of every layer in step i: 0 hidden, DIM dimmed, 1 normal (see CONTENT_GUIDE). */
  function targetsAt(i) {
    const vis = visibleSet(i);
    const s = steps[i] ?? {};
    const DIM = item.dimOpacity ?? 0.2;
    const dim = new Set(s.dim ?? []);
    if (s.focus) {
      const keep = new Set([...(s.focus ?? []), ...(s.keep ?? ['axes'])]);
      for (const n of vis) if (!keep.has(n)) dim.add(n);
    }
    const t = new Map();
    for (const name of Object.keys(layers)) {
      if (name.startsWith('_')) { t.set(name, 1); continue; }
      if (!vis.has(name)) { t.set(name, 0); continue; }
      const st = s.style?.[name];
      t.set(name, st?.opacity ?? (dim.has(name) ? DIM : 1));
    }
    return t;
  }

  function applyStep(animate) {
    const targets = targetsAt(stepIdx);
    fader.apply(targets, animate && item.fade !== false);
    for (const el of legendBox.querySelectorAll('.legend[data-layer]')) el.style.display = (targets.get(el.dataset.layer) ?? 0) > 0 ? '' : 'none';
    const s = steps[stepIdx];
    if (s?.onEnter) {
      try { s.onEnter({ layers, k: kit, p: P, viewer, animate }); } catch (e) { showError(e); }
    }
  }

  function goStep(i, animate) {
    if (!steps.length) return;
    i = Math.max(0, Math.min(steps.length - 1, i));
    const changed = i !== stepIdx;
    stepIdx = i;
    applyStep(animate);
    const s = steps[i];
    if (animate && changed && s?.view) viewer.flyTo(s.view);
    renderStepUI(animate);
    history.replaceState(null, '', `${routeOf(item)}/${i + 1}`);
  }

  function renderStepUI(scroll = false) {
    [...stepsBox.children].forEach((li, i) => {
      li.classList.toggle('on', i === stepIdx);
      li.classList.toggle('done', i < stepIdx);
    });
    counter.innerHTML = `Step <b>${stepIdx + 1}</b> / ${steps.length}`;
    backBtn.disabled = stepIdx === 0;
    nextBtn.disabled = stepIdx === steps.length - 1;
    const cur = stepsBox.children[stepIdx];
    if (cur && !focus && scroll) {
      const r = cur.getBoundingClientRect(), pr = panelScroll.getBoundingClientRect();
      if (r.top < pr.top || r.bottom > pr.bottom) cur.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    renderCaption();
    requestAnimationFrame(() => root.querySelectorAll('.step.on .step-math, .cap-math').forEach(fitMath));
  }

  function renderCaption() {
    caption.innerHTML = '';
    if (!focus) return;
    const s = steps[stepIdx];
    caption.append(
      h('div', { class: 'cap-head' },
        h('span', { class: 'cap-name' }, item.kind === 'lecture' ? `${item.section} ${sec?.title ?? ''}` : `${displayName(item)} — ${item.title}`),
        backToLecture(),
      ),
    );
    if (s) {
      caption.append(
        h('div', { class: 'cap-step' }, h('span', { class: 'step-n' }, String(stepIdx + 1)), h('span', { html: rich(s.title).replace(/^<p>|<\/p>$/g, '') })),
        s.math ? h('div', { class: 'cap-math', html: tex(s.math, true) }) : null,
        s.examples?.length ? h('div', { class: 'ex-links cap' }, ...exLinks(s)) : null,
        h('div', { class: 'cap-nav' },
          h('button', { class: 'btn step-btn', disabled: stepIdx === 0 ? true : null, onclick: () => goStep(stepIdx - 1, true), html: icons.prev }),
          h('span', { class: 'counter', html: `Step <b>${stepIdx + 1}</b> / ${steps.length}` }),
          h('button', { class: 'btn primary step-btn', disabled: stepIdx === steps.length - 1 ? true : null, onclick: () => goStep(stepIdx + 1, true), html: icons.next }),
        ),
      );
    }
  }

  function showError(e) {
    console.error(e);
    errorBox.textContent = `Scene error: ${e?.message ?? e}`;
    errorBox.classList.add('show');
  }

  function rebuild() {
    kit?.kill();
    viewer.clearContent();
    errorBox.classList.remove('show');
    kit = new Kit(viewer, legendBox);
    let res = {};
    try {
      res = item.build ? item.build(kit, P) ?? {} : {};
    } catch (e) {
      showError(e);
    }
    const raw = res.layers && !res.layers.isObject3D ? res.layers : res;
    layers = {};
    for (const [name, obj] of Object.entries(raw)) {
      if (!obj) continue;
      const o = Array.isArray(obj) ? kit.group(...obj) : obj;
      if (!o.isObject3D) continue;
      o.name = name;
      layers[name] = o;
      viewer.root.add(o);
    }
    fader.register(layers);
    applyStep(false);
    // legends
    legendBox.innerHTML = '';
    for (const L of kit.legends) {
      legendBox.append(h('div', { class: 'legend', 'data-layer': L.layer ?? null },
        h('div', { class: 'lg-title', html: tex(L.content) }),
        h('div', { class: 'lg-bar', style: `background:${cssGradient(L.map)}` }),
        h('div', { class: 'lg-ticks' }, h('span', { html: tex(fmt(L.range[0])) }), h('span', { html: tex(fmt(L.range[1])) })),
      ));
    }
    { const t = targetsAt(stepIdx); for (const el of legendBox.querySelectorAll('.legend[data-layer]')) el.style.display = (t.get(el.dataset.layer) ?? 0) > 0 ? '' : 'none'; }
    // live values
    if (item.results) {
      resultsBox.innerHTML = '';
      try {
        for (const r of item.results(P) ?? []) resultsBox.append(h('div', { class: 'res', html: tex(`${r.label} = ${r.value}`) }));
      } catch (e) { showError(e); }
    }
  }

  // one-time gesture hint (dismissed by tapping it, or automatically)
  if (!localStorage.getItem('ee363-hint')) {
    const hint = h('div', { class: 'hint', onclick: () => hint.remove() },
      h('div', {}, h('b', {}, 'One finger'), ' rotate'),
      h('div', {}, h('b', {}, 'Two fingers'), ' zoom & move'),
      h('div', {}, h('span', { class: 'hint-ic', html: icons.pen }), ' write with Apple Pencil'),
      h('div', {}, h('span', { class: 'hint-ic', html: icons.panel }), ' presentation mode'),
      h('div', { class: 'muted small' }, 'Tap to close'));
    stage.append(hint);
    localStorage.setItem('ee363-hint', '1');
    setTimeout(() => hint.remove(), 9000);
  }

  rebuild();
  goStep(stepIdx, false);
  // deep link into a step: use the latest camera view defined up to that step
  for (let j = stepIdx; j >= 0; j--) if (steps[j]?.view) { viewer.flyTo(steps[j].view, 0); break; }

  // keyboard (presenter remotes send arrows / PageUp / PageDown)
  const onKey = (e) => {
    if (e.target.matches?.('input, textarea')) return;
    if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); goStep(stepIdx + 1, true); }
    else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); goStep(stepIdx - 1, true); }
    else if (e.key === 'f') setFocus(!focus);
    else if (e.key === 'Escape' && focus) setFocus(false);
    else if (e.key === 'r') viewer.flyTo('home');
  };
  window.addEventListener('keydown', onKey);

  // equations that are wider than the panel are scaled down to fit (instead of scrolling sideways)
  const fitAll = () => root.querySelectorAll('.ke-math, .step.on .step-math, .cap-math').forEach(fitMath);
  const fitRO = new ResizeObserver(() => requestAnimationFrame(fitAll));
  fitRO.observe(panelScroll);
  fitRO.observe(caption);
  requestAnimationFrame(fitAll);
  document.fonts?.ready.then(fitAll);

  return {
    dispose() {
      fitRO.disconnect();
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('themechange', onTheme);
      kit?.kill();
      fader.dispose();
      pen.dispose();
      viewer.dispose();
    },
  };
}

function fitMath(el) {
  el.style.fontSize = '';
  const w = el.clientWidth, sw = el.scrollWidth;
  if (!w || sw <= w + 1) return;
  el.style.fontSize = Math.max(0.6, (w / sw) * 0.98).toFixed(3) + 'em';
}

function shortName(it) {
  if (it.kind === 'lecture') return it.section;
  const id = String(it.id);
  return id.startsWith('P') ? `P.${id.slice(1).replace(/^\./, '')}` : `Ex. ${id}`;
}
