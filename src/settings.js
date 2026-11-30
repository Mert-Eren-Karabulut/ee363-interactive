// Display settings (persisted): text size of the labels inside the 3D scene and of the side panel.
const KEY = 'ee363-settings';
const DEFAULTS = { label: 1, panel: 1 };
export const LIMITS = { label: [0.7, 2.2], panel: [0.8, 1.6] };

export function getSettings() {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { ...DEFAULTS }; }
}

export function setSetting(k, v) {
  const s = getSettings();
  const [lo, hi] = LIMITS[k] ?? [0, 10];
  s[k] = Math.round(Math.min(hi, Math.max(lo, v)) * 100) / 100;
  localStorage.setItem(KEY, JSON.stringify(s));
  applySettings(s);
  return s[k];
}

export function resetSettings() {
  localStorage.removeItem(KEY);
  applySettings(getSettings());
}

export function applySettings(s = getSettings()) {
  const r = document.documentElement.style;
  r.setProperty('--lbl-scale', s.label);
  r.setProperty('--ui-scale', s.panel);
}
