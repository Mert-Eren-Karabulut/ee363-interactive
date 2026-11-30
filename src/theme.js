// light = projector friendly (matches the lecture slides); dark = for dim rooms
export function getTheme() {
  return localStorage.getItem('ee363-theme') || 'light';
}
export function setTheme(t) {
  localStorage.setItem('ee363-theme', t);
  document.documentElement.dataset.theme = t;
  window.dispatchEvent(new CustomEvent('themechange', { detail: t }));
}
