// Shared helpers for Ch. 7, sections 7-6 … 7-7.4 (lec-7-6 … lec-7-7.4, ex-7-6 … ex-7-8).
// Not a content module (the registry ignores files starting with "_").
import * as THREE from 'three';
import { COLORS } from '../../engine/colors.js';
import { V, toV } from '../../engine/math.js';

/** TeX without doubled backslashes: T`\nabla\times\mathbf{E}`. */
export const T = String.raw;

export const TAU = 2 * Math.PI;
/** One period of ωt takes PERIOD seconds on screen (slowed down). */
export const PERIOD = 5;

/** "Animate" toggle + frozen instant ωt (degrees). */
export const clockParams = (value = 60) => [
  { id: 'run', type: 'toggle', label: 'Animate (slowed down)', value: true },
  { id: 'wt', label: '\\omega t', min: 0, max: 360, step: 1, value, unit: '^\\circ', hint: 'instant shown when the animation is off' },
];

/** Phase ωt (rad) at viewer time t: running, or frozen at the slider value when paused. */
export const phaseAt = (t, p) => (p.run === false ? ((p.wt ?? 0) * Math.PI) / 180 : (TAU * t) / PERIOD);

/** Colours used on these pages beyond COLORS. */
export const PH = {
  phasor: '#7048e8',   // a generic phasor (violet)
  ref: '#343a40',      // reference phasor / e(t)
  R: '#2f9e44',        // resistor drop
  L: COLORS.B,         // inductor drop
  C: COLORS.P,         // capacitor drop
  grid: '#adb5bd',
  front: '#7950f2',    // wave fronts
};

const Y = new THREE.Vector3(0, 1, 0);
const tq = new THREE.Quaternion();
const tm = new THREE.Matrix4();
const ts = new THREE.Vector3();
const tp = new THREE.Vector3();

// ───────────── cheap animated primitives ─────────────

/**
 * n arrows drawn with two InstancedMeshes (shafts + heads), updated every frame without
 * allocations. set(i, origin, vec) then commit(). Head length is fixed (shrinks for short arrows).
 */
export function arrowSet(k, n, { color = COLORS.E, shaft = 0.03, head = 0.16, opacity } = {}) {
  const mat = k.material({ color, opacity });
  const sg = new THREE.CylinderGeometry(1, 1, 1, 10, 1);
  sg.translate(0, 0.5, 0);
  const hg = new THREE.ConeGeometry(0.42, 1, 16, 1);
  hg.translate(0, 0.5, 0);
  const S = new THREE.InstancedMesh(sg, mat, n);
  const H = new THREE.InstancedMesh(hg, mat, n);
  S.frustumCulled = H.frustumCulled = false;
  if ((opacity ?? 1) < 1) S.renderOrder = H.renderOrder = 2;
  const zero = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < n; i++) { S.setMatrixAt(i, zero); H.setMatrixAt(i, zero); }
  const g = new THREE.Group();
  g.add(S, H);
  const dir = new THREE.Vector3();
  const set = (i, o, v) => {
    const ox = o.x ?? o[0], oy = o.y ?? o[1], oz = o.z ?? o[2];
    const vx = v.x ?? v[0], vy = v.y ?? v[1], vz = v.z ?? v[2];
    const L = Math.hypot(vx, vy, vz);
    if (L < 1e-4) { S.setMatrixAt(i, zero); H.setMatrixAt(i, zero); return; }
    dir.set(vx / L, vy / L, vz / L);
    tq.setFromUnitVectors(Y, dir);
    const hL = Math.min(head, L * 0.5);
    tp.set(ox, oy, oz);
    ts.set(shaft, L - hL, shaft);
    tm.compose(tp, tq, ts);
    S.setMatrixAt(i, tm);
    tp.set(ox + dir.x * (L - hL), oy + dir.y * (L - hL), oz + dir.z * (L - hL));
    ts.set(hL, hL, hL);
    tm.compose(tp, tq, ts);
    H.setMatrixAt(i, tm);
  };
  const commit = () => { S.instanceMatrix.needsUpdate = true; H.instanceMatrix.needsUpdate = true; };
  return { obj: g, set, commit };
}

/** A fat polyline with n points whose positions can be rewritten every frame: set(fn(i) → [x,y,z]). */
export function dynLine(k, n, opts = {}) {
  const pts = Array.from({ length: n }, (_, i) => V(i * 1e-3, 0, 0));
  const line = k.line(pts, opts);
  line.frustumCulled = false;
  const attr = line.geometry.attributes.instanceStart;
  const arr = attr.data.array; // [x0 y0 z0 x1 y1 z1] per segment
  const set = (fn) => {
    let px, py, pz;
    for (let i = 0; i < n; i++) {
      const q = fn(i);
      const x = q.x ?? q[0], y = q.y ?? q[1], z = q.z ?? q[2];
      if (i > 0) { const j = (i - 1) * 6; arr[j] = px; arr[j + 1] = py; arr[j + 2] = pz; arr[j + 3] = x; arr[j + 4] = y; arr[j + 5] = z; }
      px = x; py = y; pz = z;
    }
    attr.data.needsUpdate = true;
  };
  return { obj: line, set };
}

/** A thin straight connector (cylinder) between two points, movable every frame. */
export function dynSegment(k, { color = '#555', radius = 0.008, opacity = 0.8 } = {}) {
  const g = new THREE.CylinderGeometry(1, 1, 1, 8, 1);
  g.translate(0, 0.5, 0);
  const m = k.mesh(g, { color, opacity });
  const d = new THREE.Vector3();
  const set = (a, b) => {
    const A = toV(a), B = toV(b);
    d.subVectors(B, A);
    const L = d.length();
    if (L < 1e-5) { m.visible = false; return; }
    m.visible = true;
    m.position.copy(A);
    m.quaternion.setFromUnitVectors(Y, d.divideScalar(L));
    m.scale.set(radius, L, radius);
  };
  return { obj: m, set };
}

/**
 * One arrow whose origin / vector can be changed every frame, with an optional label at its tip.
 * Returns { obj, set(origin, vec) }.
 */
export function dynArrow(k, color, { label, shaft = 0.035, head = 0.2, labelColor, labelOffset, opacity } = {}) {
  const mat = k.material({ color, opacity });
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(shaft, shaft, 1, 12), mat);
  const hd = new THREE.Mesh(new THREE.ConeGeometry(head * 0.42, head, 18), mat);
  const inner = new THREE.Group();
  inner.add(sh, hd);
  const g = new THREE.Group();
  g.add(inner);
  let lbl = null;
  if (label) { lbl = k.label([0, 0, 0], label, { color: labelColor ?? color, offset: labelOffset }); g.add(lbl); }
  const v = new THREE.Vector3();
  const set = (origin, vec) => {
    v.copy(toV(vec));
    const L = v.length();
    g.position.copy(toV(origin));
    if (L < 1e-4) { inner.visible = false; if (lbl) lbl.visible = false; return; }
    inner.visible = true;
    if (lbl) lbl.visible = true;
    const hL = Math.min(head, L * 0.5);
    sh.scale.set(1, Math.max(1e-4, L - hL), 1);
    sh.position.y = (L - hL) / 2;
    hd.scale.setScalar(hL / head);
    hd.position.y = L - hL / 2;
    inner.quaternion.setFromUnitVectors(Y, v.clone().normalize());
    if (lbl) lbl.position.copy(v.multiplyScalar(1 + 0.2 / Math.max(L, 0.3)));
  };
  return { obj: g, set };
}

// ───────────── complex numbers ─────────────
export const cx = (re, im = 0) => ({ re, im });
export const cpolar = (m, a) => ({ re: m * Math.cos(a), im: m * Math.sin(a) });
export const cadd = (a, b) => ({ re: a.re + b.re, im: a.im + b.im });
export const cmul = (a, b) => ({ re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re });
export const cdiv = (a, b) => { const d = b.re * b.re + b.im * b.im; return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d }; };
export const cabs = (a) => Math.hypot(a.re, a.im);
export const carg = (a) => Math.atan2(a.im, a.re);
export const deg = (rad) => (rad * 180) / Math.PI;

/**
 * Complex plane drawn in the x–z plane at `center` (Re → +x, Im → +z), seen face-on from the front.
 * ext = half length of the axes.
 */
export function complexPlane(k, { center = [0, 0, 0], ext = 1.3, circle = 0, labels = true } = {}) {
  const C = toV(center);
  const g = k.group(
    k.line([C.clone().add(V(-ext, 0, 0)), C.clone().add(V(ext, 0, 0))], { color: '#555', width: 1.6 }),
    k.line([C.clone().add(V(0, 0, -ext)), C.clone().add(V(0, 0, ext))], { color: '#555', width: 1.6 }),
  );
  if (labels) {
    g.add(k.label(C.clone().add(V(ext + 0.05, 0, 0)), '\\mathcal{R}e', { color: '#555', bg: 'none', offset: [16, 0] }));
    g.add(k.label(C.clone().add(V(0, 0, ext + 0.05)), '\\mathcal{I}m', { color: '#555', bg: 'none', offset: [0, 12] }));
  }
  if (circle > 0) g.add(k.line(k.circle(C, circle, [0, 1, 0], 120), { color: PH.grid, width: 1.4, dashed: true, dash: 0.06, gap: 0.05 }));
  return g;
}

/** Arc of radius r from angle a0 to a1 (rad) in the x–z plane at center (for phase angles). */
export function arcXZ(k, center, r, a0, a1, color = '#444', width = 2) {
  const C = toV(center);
  const n = Math.max(8, Math.ceil(Math.abs(a1 - a0) * 24));
  const pts = [];
  for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; pts.push(C.clone().add(V(r * Math.cos(a), 0, r * Math.sin(a)))); }
  return k.line(pts, { color, width });
}

// ───────────── layers that animate only while visible ─────────────
/** k.tick that is skipped while `obj` (a layer group) is hidden. */
export function tickWhile(k, obj, fn) {
  k.tick((dt, t) => { if (obj.visible) fn(dt, t); });
}

export { COLORS, V, toV };

/**
 * A uniform plane wave travelling along +x between x0 and x1: E along +z, H along −y
 * (E × H along +x). Returns { E, H, update(wt) } where E/H are groups (arrows + outline curve)
 * and update(ωt) redraws E = E0 cos(ωt − kx), H = H0 cos(ωt − kx).
 */
export function planeWave(k, { x0 = -2.4, x1 = 2.4, n = 25, E0 = 0.85, H0 = 0.6, lam = 2.2, y = 0, z = 0 } = {}) {
  const ea = arrowSet(k, n, { color: COLORS.E, shaft: 0.022, head: 0.12 });
  const ha = arrowSet(k, n, { color: COLORS.H, shaft: 0.022, head: 0.12 });
  const NL = 120;
  const el = dynLine(k, NL, { color: COLORS.E, width: 3 });
  const hl = dynLine(k, NL, { color: COLORS.H, width: 3 });
  const kk = TAU / lam;
  const xs = Array.from({ length: n }, (_, i) => x0 + ((x1 - x0) * i) / (n - 1));
  const xl = Array.from({ length: NL }, (_, i) => x0 + ((x1 - x0) * i) / (NL - 1));
  const update = (wt) => {
    for (let i = 0; i < n; i++) {
      const c = Math.cos(wt - kk * xs[i]);
      ea.set(i, [xs[i], y, z], [0, 0, E0 * c]);
      ha.set(i, [xs[i], y, z], [0, -H0 * c, 0]);
    }
    ea.commit(); ha.commit();
    el.set((i) => [xl[i], y, z + E0 * Math.cos(wt - kk * xl[i])]);
    hl.set((i) => [xl[i], y - H0 * Math.cos(wt - kk * xl[i]), z]);
  };
  return { E: k.group(ea.obj, el.obj), H: k.group(ha.obj, hl.obj), update };
}

/**
 * Time traces of rotating phasors in the x–z complex plane (centre at the origin):
 * the real part hangs below (time downward from z = ZG), the imaginary part runs to the right
 * (time to the right from x = XG); LP = length of one period on the time axis.
 * trace(F, color, 're'|'im', width, label, side) draws Re/Im[F e^{jωτ}] (F in scene units) over two
 * periods with a moving dot and a projection connector; update(ωt) moves them.
 */
export function phasorTraces(k, { ZG = -1.55, XG = 2.0, LP = 1.2, NP = 200 } = {}) {
  const traces = [];
  const trace = (F, color, which, width = 3, label, side = 1, period = 1) => {
    const m = Math.hypot(F.re, F.im), a0 = Math.atan2(F.im, F.re);
    const pts = [];
    for (let i = 0; i < NP; i++) {
      const tau = (2 * TAU * i) / (NP - 1);
      pts.push(which === 're'
        ? V(m * Math.cos(tau + a0), 0, ZG - (LP * tau) / TAU)
        : V(XG + (LP * tau) / TAU, 0, m * Math.sin(tau + a0)));
    }
    const dot = k.sphere([0, 0, 0], 0.05, { color });
    const seg = dynSegment(k, { color, radius: 0.007, opacity: 0.7 });
    const g = k.group(k.line(pts, { color, width }), dot, seg.obj);
    if (label) {
      // label at an extreme of the curve in the second period (side −1: the other extreme)
      const tau = period * TAU + (((((which === 're' ? 0 : Math.PI / 2) + (side > 0 ? 0 : Math.PI) - a0) % TAU) + TAU) % TAU);
      const at = which === 're' ? V(side * m, 0, ZG - (LP * tau) / TAU) : V(XG + (LP * tau) / TAU, 0, side * m);
      g.add(k.label(at, label, { color, offset: which === 're' ? [34 * side, 0] : [0, 16 * side] }));
    }
    traces.push({ g, dot, seg, m, a0, which });
    return g;
  };
  const update = (wt) => {
    const w2 = ((wt % (2 * TAU)) + 2 * TAU) % (2 * TAU);
    for (const q of traces) {
      if (!q.g.visible || !q.g.parent?.visible) continue;
      const x = q.m * Math.cos(wt + q.a0), z = q.m * Math.sin(wt + q.a0);
      if (q.which === 're') {
        const zz = ZG - (LP * w2) / TAU;
        q.dot.position.set(x, 0, zz);
        q.seg.set([x, 0, z], [x, 0, zz]);
      } else {
        const xx = XG + (LP * w2) / TAU;
        q.dot.position.set(xx, 0, z);
        q.seg.set([x, 0, z], [xx, 0, z]);
      }
    }
  };
  return { trace, update };
}
