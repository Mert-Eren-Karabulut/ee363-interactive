import 'katex/dist/katex.min.css';
import './styles.css';
import { renderHome } from './ui/home.js';
import { renderChapter } from './ui/chapter.js';
import { openPlayer } from './ui/player.js';
import { lectures, examples, courseOrder, routeOf } from './content/index.js';
import { getTheme } from './theme.js';
import { applySettings } from './settings.js';

const app = document.getElementById('app');
let current = null; // active view with optional dispose()

// iOS: block page pinch-zoom / double-tap zoom so gestures go to the 3D view
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });

document.documentElement.dataset.theme = getTheme();
applySettings();

function route() {
  const hash = location.hash || '#/';
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  current?.dispose?.();
  current = null;
  app.innerHTML = '';
  window.scrollTo(0, 0);
  if (parts[0] === 'chapter') current = renderChapter(app, Number(parts[1]), parts[2]);
  else if (parts[0] === 'lecture' && lectures.has(parts[1])) current = openPlayer(app, lectures.get(parts[1]), parts[2]);
  else if (parts[0] === 'example' && examples.has(parts[1])) current = openPlayer(app, examples.get(parts[1]), parts[2]);
  else current = renderHome(app);
}

// for automated checks (scripts/sweep.mjs)
window.__ee363 = { routes: () => courseOrder.map((it) => ({ route: routeOf(it), steps: it.steps?.length ?? 0 })) };

window.addEventListener('hashchange', route);
route();
