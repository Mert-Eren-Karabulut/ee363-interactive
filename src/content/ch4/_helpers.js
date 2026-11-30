// Shared helpers for Chapter 4 (Solution of Electrostatic Problems).
import * as THREE from 'three';
import { COLORS } from '../../engine/colors.js';
import { colormap, normalize } from '../../engine/colormap.js';
import { V, toV } from '../../engine/math.js';

// ───────────── Cheng's "y up" coordinates ─────────────
// Several of Cheng's figures (Fig. 4-1, 4-3, 4-4) draw the y-axis upward with z out of the page.
// The viewer always has scene-z up, so we map Cheng (x, y, z) → scene (x, −z, y).
// This is a proper rotation (about x by +90°), so the right-hand rule is preserved.
export const cy = (x, y, z = 0) => [x, -z, y];
export const cyV = (x, y, z = 0) => V(x, -z, y);
/** Scene point → Cheng coordinates {x, y, z}. */
export const fromCy = (p) => ({ x: p.x, y: p.z, z: -p.y });

/** Axes labelled in Cheng's y-up convention: x → scene x, y → scene z, z → scene −y. */
export function chengAxes(k, { length = 2, origin = [0, 0, 0], width = 2, negative = false } = {}) {
  const o = toV(origin);
  const L = Array.isArray(length) ? length : [length, length, length];
  const dirs = [['x', V(1, 0, 0), L[0]], ['y', V(0, 0, 1), L[1]], ['z', V(0, -1, 0), L[2]]];
  const g = k.group();
  for (const [name, d, len] of dirs) {
    const start = negative ? o.clone().addScaledVector(d, -len * 0.6) : o.clone();
    const end = o.clone().addScaledVector(d, len);
    g.add(k.line([start, end], { color: COLORS.ax[name], width, opacity: 0.85 }));
    g.add(k.arrow(end.clone().addScaledVector(d, -0.3), d.clone().multiplyScalar(0.3), { color: COLORS.ax[name], head: 0.16, shaft: 0.012 }));
    g.add(k.label(end.clone().addScaledVector(d, 0.2), name, { color: COLORS.ax[name], cls: 'axis' }));
  }
  return g;
}

// ───────────── special functions ─────────────
/** Legendre polynomial P_n(x) by the Bonnet recursion. */
export function legendre(n, x) {
  if (n === 0) return 1;
  let p0 = 1, p1 = x;
  for (let m = 1; m < n; m++) {
    const p2 = ((2 * m + 1) * x * p1 - m * p0) / (m + 1);
    p0 = p1; p1 = p2;
  }
  return p1;
}

// ───────────── surfaces ─────────────
/**
 * Surface plot over a polar grid: height z0 + zScale·f(r, φ), coloured by f.
 * opts: r:[r0,r1], phi:[φ0,φ1], n:[nr,nφ], zScale, z0, map, range, opacity, clip
 */
export function polarSurface(k, f, o = {}) {
  const [r0, r1] = o.r ?? [0, 1];
  const [p0, p1] = o.phi ?? [0, 2 * Math.PI];
  const [nr, np] = o.n ?? [40, 96];
  const zs = o.zScale ?? 1;
  const vals = [];
  let lo = Infinity, hi = -Infinity;
  for (let j = 0; j <= np; j++) for (let i = 0; i <= nr; i++) {
    const r = r0 + ((r1 - r0) * i) / nr, ph = p0 + ((p1 - p0) * j) / np;
    let v = f(r, ph);
    if (!Number.isFinite(v)) v = 0;
    vals.push([r, ph, v]);
    lo = Math.min(lo, v); hi = Math.max(hi, v);
  }
  const range = o.range ?? [lo, hi];
  const pos = [], col = [], idx = [];
  const c = new THREE.Color();
  for (const [r, ph, v] of vals) {
    const vv = o.clip ? Math.min(range[1], Math.max(range[0], v)) : v;
    pos.push(r * Math.cos(ph), r * Math.sin(ph), (o.z0 ?? 0) + vv * zs);
    colormap(o.map ?? 'diverging', normalize(v, range), c);
    col.push(c.r, c.g, c.b);
  }
  for (let j = 0; j < np; j++) for (let i = 0; i < nr; i++) {
    const a = j * (nr + 1) + i, b = a + 1, cc = a + nr + 1, d = cc + 1;
    idx.push(a, b, d, a, d, cc);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return k.mesh(geo, { color: '#ffffff', vertexColors: true, opacity: o.opacity ?? 0.95, rough: 0.7 });
}

/** Lines of a surface z = z0 + zScale·f(x,y) along constant-x and constant-y (a light mesh). */
export function surfaceGrid(k, f, { x = [0, 1], y = [0, 1], nx = 8, ny = 6, zScale = 1, z0 = 0, color = '#000', opacity = 0.25, width = 1, res = 60 } = {}) {
  const g = k.group();
  for (let i = 0; i <= nx; i++) {
    const xx = x[0] + ((x[1] - x[0]) * i) / nx;
    g.add(k.line(k.curve((t) => [xx, t, z0 + zScale * f(xx, t)], y[0], y[1], res), { color, width, opacity }));
  }
  for (let j = 0; j <= ny; j++) {
    const yy = y[0] + ((y[1] - y[0]) * j) / ny;
    g.add(k.line(k.curve((t) => [t, yy, z0 + zScale * f(t, yy)], x[0], x[1], res), { color, width, opacity }));
  }
  return g;
}

// ───────────── 2-D graph drawn in a plane of the 3-D scene ─────────────
/**
 * graph(k, {origin, ex, ey, w, h, x:[x0,x1], y:[y0,y1], xlabel, ylabel, curves, xticks, yticks})
 * ex, ey: unit directions of the graph's horizontal and vertical axes in the scene.
 * curves: [{ f(x) | pts:[[x,y],…], color, width, dashed, n, x:[a,b] }]
 * xticks / yticks: [{ v, tex }]
 * Returns { group, at(x, y) } — `at` maps graph coordinates to scene coordinates.
 */
export function graph(k, o) {
  const O = toV(o.origin ?? [0, 0, 0]);
  const ex = toV(o.ex ?? [1, 0, 0]).normalize(), ey = toV(o.ey ?? [0, 0, 1]).normalize();
  const [x0, x1] = o.x ?? [0, 1];
  const [y0, y1] = o.y ?? [0, 1];
  const w = o.w ?? 2, h = o.h ?? 1;
  const at = (x, y) => O.clone().addScaledVector(ex, ((x - x0) / (x1 - x0)) * w).addScaledVector(ey, ((y - y0) / (y1 - y0)) * h);
  const g = k.group();
  const axc = o.axisColor ?? '#555';
  const yAx = Math.min(Math.max(0, x0), x1), xAx = Math.min(Math.max(0, y0), y1);
  g.add(k.line([at(x0, xAx), at(x1, xAx)], { color: axc, width: 1.6 }));
  g.add(k.line([at(yAx, y0), at(yAx, y1)], { color: axc, width: 1.6 }));
  g.add(k.arrow(at(x1, xAx).addScaledVector(ex, -0.2), ex.clone().multiplyScalar(0.22), { color: axc, head: 0.11, shaft: 0.008 }));
  g.add(k.arrow(at(yAx, y1).addScaledVector(ey, -0.2), ey.clone().multiplyScalar(0.22), { color: axc, head: 0.11, shaft: 0.008 }));
  if (o.xlabel) g.add(k.label(at(x1, xAx).addScaledVector(ex, 0.22), o.xlabel, { color: axc, bg: 'none' }));
  if (o.ylabel) g.add(k.label(at(yAx, y1).addScaledVector(ey, 0.2), o.ylabel, { color: o.ylabelColor ?? axc, bg: 'none' }));
  const tk = 0.05;
  for (const t of o.xticks ?? []) {
    g.add(k.line([at(t.v, xAx).addScaledVector(ey, -tk), at(t.v, xAx).addScaledVector(ey, tk)], { color: axc, width: 1.4 }));
    if (t.tex) g.add(k.label(at(t.v, xAx).addScaledVector(ey, -0.16), t.tex, { color: axc, size: 14, bg: 'none' }));
  }
  for (const t of o.yticks ?? []) {
    g.add(k.line([at(yAx, t.v).addScaledVector(ex, -tk), at(yAx, t.v).addScaledVector(ex, tk)], { color: axc, width: 1.4 }));
    if (t.tex) g.add(k.label(at(yAx, t.v).addScaledVector(ex, -0.2), t.tex, { color: axc, size: 14, bg: 'none' }));
    if (t.grid) g.add(k.line([at(x0, t.v), at(x1, t.v)], { color: axc, width: 1, dashed: true, dash: 0.05, gap: 0.05, opacity: 0.6 }));
  }
  for (const c of o.curves ?? []) {
    let pts;
    if (c.pts) pts = c.pts;
    else {
      const [a, b] = c.x ?? [x0, x1];
      const n = c.n ?? 200;
      pts = [];
      for (let i = 0; i <= n; i++) { const x = a + ((b - a) * i) / n; pts.push([x, c.f(x)]); }
    }
    // split the curve where it is non-finite or leaves the y-range (no flat clipped segments)
    const eps = 1e-9 * (y1 - y0);
    let run = [];
    const flush = () => { if (run.length > 1) g.add(k.line(run, { color: c.color ?? COLORS.E, width: c.width ?? 3, dashed: c.dashed, dash: 0.06, gap: 0.05, opacity: c.opacity })); run = []; };
    for (const [x, y] of pts) {
      if (!Number.isFinite(y) || y > y1 + eps || y < y0 - eps) { flush(); continue; }
      run.push(at(x, y));
    }
    flush();
  }
  return { group: g, at };
}

// ───────────── numerical Laplace solver (2-D, SOR) ─────────────
/**
 * Solve ∇²V = 0 on an nx × ny grid by successive over-relaxation.
 * fixed(i, j) → number (held potential) or null (free node). Edges must be fixed.
 * init(i, j) → initial guess for free nodes. Returns Float64Array (index j*nx + i).
 */
export function relaxLaplace(nx, ny, fixed, { iters = 300, omega = 1.85, init = () => 0 } = {}) {
  const Vg = new Float64Array(nx * ny);
  const isFixed = new Uint8Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const f = i === 0 || j === 0 || i === nx - 1 || j === ny - 1 ? fixed(i, j) ?? 0 : fixed(i, j);
    if (f !== null && f !== undefined) { Vg[j * nx + i] = f; isFixed[j * nx + i] = 1; }
    else Vg[j * nx + i] = init(i, j);
  }
  for (let it = 0; it < iters; it++) {
    for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const id = j * nx + i;
      if (isFixed[id]) continue;
      const avg = 0.25 * (Vg[id - 1] + Vg[id + 1] + Vg[id - nx] + Vg[id + nx]);
      Vg[id] += omega * (avg - Vg[id]);
    }
  }
  return Vg;
}

/** Bilinear sampler for a grid produced by relaxLaplace on [x0,x1]×[y0,y1]. */
export function gridSampler(Vg, nx, ny, [x0, x1], [y0, y1]) {
  return (x, y) => {
    const u = ((x - x0) / (x1 - x0)) * (nx - 1), v = ((y - y0) / (y1 - y0)) * (ny - 1);
    const i = Math.min(nx - 2, Math.max(0, Math.floor(u))), j = Math.min(ny - 2, Math.max(0, Math.floor(v)));
    const s = Math.min(1, Math.max(0, u - i)), t = Math.min(1, Math.max(0, v - j));
    const a = Vg[j * nx + i], b = Vg[j * nx + i + 1], c = Vg[(j + 1) * nx + i], d = Vg[(j + 1) * nx + i + 1];
    return (a * (1 - s) + b * s) * (1 - t) + (c * (1 - s) + d * s) * t;
  };
}

// ───────────── small drawing helpers ─────────────
/** Row of small surface charges (± balls) along points. */
export function chargeRow(k, points, sign, r = 0.055) {
  return k.group(...points.map((p) => k.charge(p, sign, { r })));
}

/** Line-charge marker (a thin coloured rod) from p0 to p1. */
export function lineCharge(k, p0, p1, sign, { radius = 0.035, label, labelOffset } = {}) {
  const col = sign >= 0 ? COLORS.pos : COLORS.neg;
  const g = k.group(k.cylinder(p0, p1, radius, { color: col, rough: 0.4 }));
  if (label) g.add(k.label(toV(p1).add(V(0, 0, 0.18)), label, { color: col, offset: labelOffset }));
  return g;
}

/**
 * Signed image-charge marker: like k.charge but translucent (to tell images apart).
 * `order` (renderOrder): pass a large value (e.g. IMAGE_ORDER) when the image sits in front of the
 * filled cut face of a k.section solid — the caps are drawn late, and a translucent ball drawn
 * before them would be painted over.
 */
export const IMAGE_ORDER = 1e7;
export function imageCharge(k, pos, q, { r = 0.12, label, opacity = 0.55, order } = {}) {
  const col = q >= 0 ? COLORS.pos : COLORS.neg;
  const g = k.group(k.sphere(pos, r, { color: col, opacity, order }));
  g.add(k.label(toV(pos), q >= 0 ? '+' : '−', { plain: true, cls: 'sign', color: '#fff', bg: 'none' }));
  if (label) g.add(k.label(toV(pos).add(V(0, 0, r * 2.2)), label, { color: col }));
  return g;
}

// ───────────── parallel line charges (2-D) ─────────────
/** 2-D field of parallel line charges [{l, x, y}] with ρℓ/2πε0 → 1: E = Σ l (r − r0)/|r − r0|² */
export function linesE(cs) {
  return (p) => {
    const E = V();
    for (const c of cs) {
      const dx = p.x - c.x, dy = p.y - c.y, r2 = dx * dx + dy * dy;
      if (r2 < 1e-8) continue;
      E.x += (c.l * dx) / r2; E.y += (c.l * dy) / r2;
    }
    return E;
  };
}
export const linesV = (cs) => (x, y) => cs.reduce((s, c) => s - c.l * 0.5 * Math.log((x - c.x) ** 2 + (y - c.y) ** 2 + 1e-12), 0);

/** k.axes with only the x- and z-axes (for scenes drawn in the xz-plane; no stray y-arrowhead at the origin). */
export function axesXZ(k, { lx = 2, lz = 2, labels = true } = {}) {
  const g = k.axes({ length: [lx, 0.01, lz], labels });
  // k.axes adds [line, head, label] per axis in the order x, y, z
  const per = labels ? 3 : 2;
  g.children.slice(per, 2 * per).forEach((o) => g.remove(o));
  // axis letters hide behind solids (spheres) when the scene is turned
  g.traverse((o) => { if (o.isCSS2DObject) o.userData.occlude = true; });
  return g;
}

/**
 * Solid conducting half-plane of thickness t in Cheng's xy cross-section (scene xz-plane): it starts
 * at the origin, runs along the angle φ (from Cheng's x toward y) for `len`, spans scene y ∈ [−depth, depth],
 * and lies on the side `side` (+1: counter-clockwise of the line, −1: clockwise) so that its face is
 * exactly on the line φ.
 */
export function halfPlate(k, phi, { len = 2.5, depth = 1.2, t = 0.06, side = -1, ...mat } = {}) {
  const m = k.mesh(new THREE.BoxGeometry(len, 2 * depth, t), { color: COLORS.conductor, metal: true, ...mat });
  const n = V(-Math.sin(phi), 0, Math.cos(phi)); // counter-clockwise normal in the scene xz-plane
  m.position.set((len / 2) * Math.cos(phi), 0, (len / 2) * Math.sin(phi)).addScaledVector(n, (side * t) / 2);
  m.rotation.set(0, -phi, 0);
  if (mat.edges) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: mat.edges })));
  return m;
}

/** Mark every CSS label inside obj as occludable (hidden while an opaque mesh is in front of it). */
export function occludeLabels(obj) {
  obj.traverse((o) => { if (o.isCSS2DObject) o.userData.occlude = true; });
  return obj;
}
