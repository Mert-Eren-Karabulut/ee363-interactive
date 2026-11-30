// Shared helpers for Chapter 5 (steady electric currents). Not a content module.
import * as THREE from 'three';
import { COLORS } from '../../engine/colors.js';
import { toV, V } from '../../engine/math.js';

/** Slider formatter for log10 sliders: value v → "10^{v}". */
export const pow10 = (v) => {
  const s = Number(v).toFixed(1).replace(/\.0$/, '');
  return s === '0' ? '1' : `10^{${s}}`;
};

/** Impressed field E_i colour (not in the global palette: a nonconservative, chemical field). */
export const EI_COLOR = '#2b8a3e';
/** Colours of the two media in boundary-value pictures. */
export const MEDIUM1 = '#a5d8ff';
export const MEDIUM2 = '#ffd8a8';

/**
 * Many small balls drawn as one InstancedMesh.
 * pts: array of [x,y,z] | Vector3; color: single colour or array of colours (one per ball).
 */
export function balls(k, pts, { r = 0.05, color = COLORS.pos, opacity = 1 } = {}) {
  const n = Math.max(1, pts.length);
  const geo = new THREE.SphereGeometry(r, 12, 9);
  const mat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4, metalness: 0.05, transparent: opacity < 1, opacity });
  const inst = new THREE.InstancedMesh(geo, mat, n);
  const m = new THREE.Matrix4();
  const c = new THREE.Color();
  pts.forEach((p, i) => {
    m.makeTranslation(toV(p));
    inst.setMatrixAt(i, m);
    c.set(Array.isArray(color) ? color[i] : color);
    inst.setColorAt(i, c);
  });
  inst.count = pts.length;
  inst.instanceMatrix.needsUpdate = true;
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  return inst;
}

/**
 * Animated particles. pos(i, t, out:Vector3) writes the position of particle i at time t
 * (return false to hide it). Returns the InstancedMesh.
 */
export function particles(k, n, pos, { r = 0.05, color = COLORS.neg } = {}) {
  const geo = new THREE.SphereGeometry(r, 12, 9);
  const mat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4, metalness: 0.05 });
  const inst = new THREE.InstancedMesh(geo, mat, Math.max(1, n));
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) inst.setColorAt(i, c.set(Array.isArray(color) ? color[i] : color));
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  const m = new THREE.Matrix4();
  const p = new THREE.Vector3();
  const hidden = new THREE.Matrix4().makeScale(0, 0, 0);
  const update = (t) => {
    for (let i = 0; i < n; i++) {
      const ok = pos(i, t, p);
      if (ok === false) inst.setMatrixAt(i, hidden);
      else inst.setMatrixAt(i, m.makeTranslation(p));
    }
    inst.instanceMatrix.needsUpdate = true;
  };
  update(0);
  k.tick((dt, t) => update(t));
  return inst;
}

/** Deterministic pseudo-random numbers in [0,1). */
export function rng(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

/**
 * n points spread evenly over a rectangle (centre c, half-sizes hu, hv along unit vectors u, v):
 * a Halton (2,3) sequence, so any count looks evenly spread (used for surface-charge pictures).
 */
export function spreadGrid(c, u, v, hu, hv, n) {
  const C = toV(c), U = toV(u), W = toV(v);
  const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  const out = [];
  for (let s = 1; s <= n; s++) {
    const x = -hu + 2 * hu * (0.04 + 0.92 * halton(s, 2)), y = -hv + 2 * hv * (0.04 + 0.92 * halton(s, 3));
    out.push(C.clone().addScaledVector(U, x).addScaledVector(W, y));
  }
  return out;
}

/**
 * Circuit-symbol battery. c = centre, dir = unit vector from − to + plate, perp = direction
 * of the plates. Returns { group, plus, minus } with the terminal points (ends of the leads).
 */
export function battery(k, c, { dir = [0, 0, 1], perp = [1, 0, 0], size = 0.42, gap = 0.16, lead = 0.25, label, labelOffset = [0, 0, 0], color = '#343a40' } = {}) {
  const C = toV(c), D = toV(dir).normalize(), P = toV(perp).normalize();
  const pPlus = C.clone().addScaledVector(D, gap / 2), pMinus = C.clone().addScaledVector(D, -gap / 2);
  const long = [pPlus.clone().addScaledVector(P, -size / 2), pPlus.clone().addScaledVector(P, size / 2)];
  const short = [pMinus.clone().addScaledVector(P, -size / 4), pMinus.clone().addScaledVector(P, size / 4)];
  const plus = pPlus.clone().addScaledVector(D, lead), minus = pMinus.clone().addScaledVector(D, -lead);
  const g = k.group(
    k.line(long, { color, width: 4 }),
    k.line(short, { color, width: 9 }),
    k.line([pPlus, plus], { color, width: 3 }),
    k.line([pMinus, minus], { color, width: 3 }),
    k.label(pPlus.clone().addScaledVector(P, size * 0.55).addScaledVector(D, 0.06), '+', { color: COLORS.pos, bg: 'none', size: 20 }),
    k.label(pMinus.clone().addScaledVector(P, size * 0.42).addScaledVector(D, -0.06), '-', { color: COLORS.neg, bg: 'none', size: 20 }),
    label ? k.label(C.clone().addScaledVector(P, -size * 0.9).add(toV(labelOffset)), label, { color }) : null,
  );
  return { group: g, plus, minus };
}

/** Zig-zag resistor symbol between points a and b, zig-zags along `perp`. */
export function resistor(k, a, b, { perp = [0, 0, 1], amp = 0.12, n = 6, color = '#343a40', width = 3, label, labelOffset = [0, 0, 0.3], labelColor } = {}) {
  const A = toV(a), B = toV(b), P = toV(perp).normalize();
  const pts = [A];
  const L = A.distanceTo(B);
  const lead = 0.2 * L;
  const d = B.clone().sub(A).normalize();
  const s0 = A.clone().addScaledVector(d, lead), s1 = B.clone().addScaledVector(d, -lead);
  pts.push(s0);
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    pts.push(s0.clone().lerp(s1, u).addScaledVector(P, i % 2 ? -amp : amp));
  }
  pts.push(s1, B);
  return k.group(
    k.line(pts, { color, width }),
    label ? k.label(A.clone().add(B).multiplyScalar(0.5).add(toV(labelOffset)), label, { color: labelColor ?? color }) : null,
  );
}

/**
 * Small 2D plot drawn in 3D: origin o, unit directions ex (abscissa) and ey (ordinate),
 * physical size w × h. curves: [{ pts: [[x,y],…] in [0,1]² (unit box), color, width, dashed }].
 * The axes are drawn; labels: { x, y, xEnd, yEnd } as TeX.
 */
export function plot2D(k, { o, ex = [1, 0, 0], ey = [0, 0, 1], w = 1.6, h = 1.6, curves = [], xLabel, yLabel, ticks = [], color = '#495057' }) {
  const O = toV(o), EX = toV(ex).normalize(), EY = toV(ey).normalize();
  const at = (x, y) => O.clone().addScaledVector(EX, x * w).addScaledVector(EY, y * h);
  const g = k.group(
    k.line([at(0, 0), at(1.08, 0)], { color, width: 1.8 }),
    k.line([at(0, 0), at(0, 1.08)], { color, width: 1.8 }),
  );
  for (const c of curves) {
    const pts = c.pts.map(([x, y]) => at(x, y));
    g.add(k.line(pts, { color: c.color ?? '#333', width: c.width ?? 3.5, dashed: c.dashed, dash: 0.07, gap: 0.05, opacity: c.opacity }));
    if (c.label) g.add(k.label(at(...(c.labelAt ?? c.pts[c.pts.length - 1])), c.label, { color: c.color, offset: c.labelOffset ?? [14, 0], size: c.labelSize ?? 15, occlude: true }));
  }
  // plot labels hide while a solid (plate, conductor) is in front of them
  if (xLabel) g.add(k.label(at(1.16, 0), xLabel, { color, bg: 'none', size: 15, occlude: true }));
  if (yLabel) g.add(k.label(at(0, 1.17), yLabel, { color, bg: 'none', size: 15, occlude: true }));
  for (const t of ticks) g.add(k.label(at(...t.at), t.tex, { color, bg: 'none', size: 13, offset: t.offset ?? [0, 0], occlude: true }));
  g.userData.at = at;
  return g;
}

/** A ribbon ("fence") standing on a polyline: bottom = pts, top = pts + up·h(i). Vertex colours. */
export function fence(pts, heights, colors, { opacity = 0.75, up = [0, 0, 1] } = {}) {
  const U = toV(up);
  const pos = [], col = [], idx = [];
  const c = new THREE.Color();
  pts.forEach((p, i) => {
    const P = toV(p);
    pos.push(P.x, P.y, P.z);
    const T = P.clone().addScaledVector(U, heights[i]);
    pos.push(T.x, T.y, T.z);
    c.set(colors[i]);
    col.push(c.r, c.g, c.b, c.r, c.g, c.b);
  });
  for (let i = 0; i < pts.length - 1; i++) {
    const a = 2 * i, b = a + 1, cc = a + 2, d = a + 3;
    idx.push(a, cc, d, a, d, b);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: opacity < 1, opacity, depthWrite: false });
  const m = new THREE.Mesh(geo, mat);
  m.renderOrder = 3;
  return m;
}

/** Solid of revolution about the z axis from a profile [[r, z], …] (r ≥ 0); φ range in scene azimuth. */
export function lathe(k, profile, mat = {}, segments = 72, phiStart = 0, phiLength = Math.PI * 2) {
  // after the rotation below, lathe angle ψ ends up at scene azimuth ψ − π/2
  const geo = new THREE.LatheGeometry(profile.map(([r, z]) => new THREE.Vector2(r, z)), segments, phiStart + Math.PI / 2, phiLength);
  // Lathe revolves about +Y in (x, y); map (x, y, z) → (x, -z, y) so that the axis is +z.
  geo.rotateX(Math.PI / 2);
  geo.computeVertexNormals();
  return k.mesh(geo, mat);
}

/** Uniform sample of points on a polyline by arc length (n points, including ends). */
export function resample(points, n) {
  const P = points.map(toV);
  const L = [0];
  for (let i = 1; i < P.length; i++) L.push(L[i - 1] + P[i].distanceTo(P[i - 1]));
  const T = L[L.length - 1];
  const out = [];
  let j = 1;
  for (let s = 0; s < n; s++) {
    const d = (T * s) / (n - 1);
    while (j < P.length - 1 && L[j] < d) j++;
    const u = (d - L[j - 1]) / (L[j] - L[j - 1] || 1);
    out.push(P[j - 1].clone().lerp(P[j], u));
  }
  return out;
}

export { V };

/** Refraction of steady current lines at an interface: tan α2 / tan α1 = σ2/σ1. */
export function refract(alpha1, ratio) {
  const a2 = Math.atan(ratio * Math.tan(alpha1));
  const J2 = Math.sqrt((ratio * Math.sin(alpha1)) ** 2 + Math.cos(alpha1) ** 2); // J2/J1
  return { a2, J2 };
}

/** Two media slabs: medium 1 above z = 0, medium 2 below. Half-size Lx, Ly, heights h1, h2. */
export function twoMedia(k, { Lx = 1.8, Ly = 1.4, h1 = 1.4, h2 = 1.4, op1 = 0.22, op2 = 0.3, label1 = '\\sigma_1', label2 = '\\sigma_2' } = {}) {
  return k.group(
    k.box([-Lx, -Ly, 0.004], [Lx, Ly, h1], { color: MEDIUM1, opacity: op1 }),
    k.box([-Lx, -Ly, -h2], [Lx, Ly, -0.004], { color: MEDIUM2, opacity: op2 }),
    k.rect([-Lx, -Ly, 0], [2 * Lx, 0, 0], [0, 2 * Ly, 0], { color: '#868e96', opacity: 0.18, edges: '#868e96' }),
    k.label([Lx * 0.62, -Ly, h1 * 0.85], label1, { color: '#1864ab' }),
    k.label([Lx * 0.62, -Ly, -h2 * 0.85], label2, { color: '#d9480f' }),
  );
}
