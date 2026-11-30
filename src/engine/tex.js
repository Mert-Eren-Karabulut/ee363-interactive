import katex from 'katex';

const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);

/** Render TeX to an HTML string (never throws). */
export function tex(src, display = false) {
  try {
    return katex.renderToString(src, { displayMode: display, throwOnError: false, strict: 'ignore', trust: false });
  } catch (e) {
    return `<code>${esc(src)}</code>`;
  }
}

/**
 * Rich text: supports $$display$$, $inline$, **bold**, *italic*, blank-line paragraphs,
 * and lines starting with "- " as bullet lists. Everything else is escaped.
 */
export function rich(src = '') {
  if (!src) return '';
  const blocks = String(src).trim().split(/\n\s*\n/);
  return blocks
    .map((b) => {
      const lines = b.split('\n');
      if (lines.every((l) => /^\s*- /.test(l))) {
        return `<ul>${lines.map((l) => `<li>${inline(l.replace(/^\s*- /, ''))}</li>`).join('')}</ul>`;
      }
      return `<p>${inline(b)}</p>`;
    })
    .join('');
}

function inline(s) {
  const out = [];
  let i = 0;
  while (i < s.length) {
    if (s.startsWith('$$', i)) {
      const j = s.indexOf('$$', i + 2);
      if (j < 0) { out.push(esc(s.slice(i))); break; }
      out.push(`<span class="dmath">${tex(s.slice(i + 2, j), true)}</span>`);
      i = j + 2;
    } else if (s[i] === '$') {
      const j = s.indexOf('$', i + 1);
      if (j < 0) { out.push(esc(s.slice(i))); break; }
      out.push(tex(s.slice(i + 1, j), false));
      i = j + 1;
    } else {
      let j = s.indexOf('$', i);
      if (j < 0) j = s.length;
      let t = esc(s.slice(i, j));
      t = t.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\s][^*]*?)\*/g, '$1<i>$2</i>').replace(/\n/g, '<br>');
      out.push(t);
      i = j;
    }
  }
  return out.join('');
}
