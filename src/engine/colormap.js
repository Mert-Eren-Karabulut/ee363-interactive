import * as THREE from 'three';

// Perceptual-ish colour maps as control-point tables (t in [0,1]).
const MAPS = {
  // signed quantities (potential, surface charge): blue – white – red
  diverging: ['#2b59c3', '#7aa6e8', '#f4f1ea', '#f08c6c', '#c92a2a'],
  // magnitudes: dark violet → yellow
  magnitude: ['#2d1e4f', '#5b2a86', '#b33f8a', '#f0724a', '#fbd35a'],
  // single-hue for potentials ≥ 0
  potential: ['#f4f1ea', '#c5d8f5', '#7aa6e8', '#3b6fd1', '#1d3a8a'],
  heat: ['#fff5e0', '#ffd08a', '#ff9a4a', '#e8590c', '#8f2d00'],
};

const cache = {};
function table(name) {
  if (!cache[name]) cache[name] = (MAPS[name] || MAPS.magnitude).map((h) => new THREE.Color(h));
  return cache[name];
}

/** Colour for t∈[0,1] from a named map. Writes into `out` if given. */
export function colormap(name, t, out = new THREE.Color()) {
  const tb = table(name);
  t = Math.min(1, Math.max(0, Number.isFinite(t) ? t : 0));
  const x = t * (tb.length - 1);
  const i = Math.min(tb.length - 2, Math.floor(x));
  return out.copy(tb[i]).lerp(tb[i + 1], x - i);
}

/** Map a value to [0,1] given a range; for diverging maps use a symmetric range. */
export function normalize(v, [lo, hi]) {
  return hi === lo ? 0.5 : (v - lo) / (hi - lo);
}

/** CSS gradient string for legends. */
export function cssGradient(name) {
  return `linear-gradient(90deg, ${(MAPS[name] || MAPS.magnitude).join(', ')})`;
}
