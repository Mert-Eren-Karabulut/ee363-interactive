// Shared helpers for the Chapter 3 pages (static electric fields).
// Everything here only builds Three.js objects through the kit or raw THREE; no engine changes.
import * as THREE from 'three';
import * as BufferGeometryUtils from 'three/addons/utils/BufferGeometryUtils.js';
import { COLORS } from '../../engine/colors.js';
import { V, toV } from '../../engine/math.js';

/** 1/(4πε0) in SI units. */
export const K_E = 8.98755e9;
export const EPS0_SI = 8.854e-12;

/**
 * Axes with custom labels, for problems where Cheng's figure uses a different vertical axis
 * (e.g. y up in Ex. 3-17). `dirs` = [[worldDir, label, color, length], ...].
 */
export function axesCustom(k, dirs, { origin = [0, 0, 0], negative = 0 } = {}) {
  const o = toV(origin);
  const g = new THREE.Group();
  for (const [d0, lab, col, L] of dirs) {
    const d = toV(d0).normalize();
    const start = o.clone().addScaledVector(d, -negative * L);
    const end = o.clone().addScaledVector(d, L);
    g.add(k.line([start, end], { color: col, width: 2, opacity: 0.85 }));
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 12), new THREE.MeshBasicMaterial({ color: col }));
    head.position.copy(end);
    head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
    g.add(head);
    g.add(k.label(end.clone().addScaledVector(d, 0.2), lab, { color: col, cls: 'axis' }));
  }
  return g;
}

/** Many small spheres in one draw call (surface charges, electron clouds, …). */
export function dots(points, { r = 0.035, color = COLORS.pos, opacity = 1 } = {}) {
  const geo = new THREE.SphereGeometry(r, 10, 8);
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.4, transparent: opacity < 1, opacity });
  const inst = new THREE.InstancedMesh(geo, mat, Math.max(1, points.length));
  const m = new THREE.Matrix4();
  points.forEach((p, i) => { m.makeTranslation(toV(p)); inst.setMatrixAt(i, m); });
  inst.count = points.length;
  inst.instanceMatrix.needsUpdate = true;
  return inst;
}

/** Quasi-uniform points on a sphere (Fibonacci lattice). */
export function spherePoints(n, r = 1, center = [0, 0, 0], filter = null) {
  const c = toV(center);
  const out = [];
  const ga = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const z = 1 - (2 * (i + 0.5)) / n;
    const s = Math.sqrt(1 - z * z);
    const p = V(s * Math.cos(ga * i), s * Math.sin(ga * i), z);
    if (filter && !filter(p)) continue;
    out.push(p.multiplyScalar(r).add(c));
  }
  return out;
}

/** Points on a rectangle (grid), origin + i/(nu-1)·u + j/(nv-1)·v. */
export function gridPoints(origin, u, v, nu, nv, jitter = 0) {
  const O = toV(origin), U = toV(u), W = toV(v);
  const out = [];
  let s = 1;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647 - 0.5; };
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = nu === 1 ? 0.5 : i / (nu - 1), b = nv === 1 ? 0.5 : j / (nv - 1);
    out.push(O.clone().addScaledVector(U, a + jitter * rnd() / nu).addScaledVector(W, b + jitter * rnd() / nv));
  }
  return out;
}

/** Deterministic pseudo-random generator. */
export function rng(seed = 1) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

/**
 * Surface of revolution about the z-axis from a profile [[r, z], ...].
 * phi0/phiLen allow cut-away views.
 */
export function revolve(k, profile, mat = {}, { phi0 = 0, phiLen = Math.PI * 2, segments = 64 } = {}) {
  const pts = profile.map(([r, z]) => new THREE.Vector2(Math.max(0, r), z));
  // LatheGeometry revolves about +Y; rotate so that Y → Z.
  const geo = new THREE.LatheGeometry(pts, segments, phi0, phiLen);
  geo.rotateX(Math.PI / 2);
  // after rotateX(+90°): (x, y, z) → (x, -z, y). Lathe point (r sinφ, y, r cosφ) → (r sinφ, -r cosφ, y)
  // rotate about z by +90° so that φ is measured from +x like the physics convention
  geo.rotateZ(Math.PI / 2);
  return k.mesh(geo, { side: 'double', ...mat });
}

/** Sphere with an optional cut-away wedge (φ from phi0 to phi0 + phiLen is drawn). */
export function cutSphere(k, r, mat = {}, { phi0 = 0, phiLen = Math.PI * 2, center = [0, 0, 0], segments = 64 } = {}) {
  const prof = [];
  for (let i = 0; i <= 48; i++) {
    const th = Math.PI - (Math.PI * i) / 48;
    prof.push([r * Math.sin(th), r * Math.cos(th)]);
  }
  const m = revolve(k, prof, mat, { phi0, phiLen, segments });
  m.position.copy(toV(center));
  return m;
}

/** Thick spherical shell a ≤ R ≤ b with a cut-away wedge, closed solid. */
export function cutShell(k, a, b, mat = {}, { phi0 = 0, phiLen = 1.5 * Math.PI } = {}) {
  const prof = [];
  const n = 48;
  for (let i = 0; i <= n; i++) { const th = Math.PI - (Math.PI * i) / n; prof.push([b * Math.sin(th), b * Math.cos(th)]); }
  for (let i = 0; i <= n; i++) { const th = (Math.PI * i) / n; prof.push([a * Math.sin(th), a * Math.cos(th)]); }
  prof.push(prof[0].slice());
  const g = k.group(revolve(k, prof, mat, { phi0, phiLen }));
  // flat faces of the cut (two half-annuli)
  for (const ph of [phi0, phi0 + phiLen]) {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, b, -Math.PI / 2, Math.PI / 2, false);
    shape.absarc(0, 0, a, Math.PI / 2, -Math.PI / 2, true);
    const geo = new THREE.ShapeGeometry(shape, 48);
    // shape in (u, v) plane → u along (cos φ, sin φ, 0), v along z
    const M = new THREE.Matrix4().makeBasis(V(Math.cos(ph), Math.sin(ph), 0), V(0, 0, 1), V(-Math.sin(ph), Math.cos(ph), 0));
    geo.applyMatrix4(M);
    g.add(k.mesh(geo, { side: 'double', ...mat }));
  }
  return g;
}

/**
 * A small 2-D graph drawn in 3-D space (like the B(r) profile in Ex. 6-16).
 * origin: world position of (0,0); ex, ey: world directions of the graph's x and y axes;
 * sx, sy: world units per graph unit.
 */
export function plot2D(k, o) {
  const O = toV(o.origin), ex = toV(o.ex ?? [1, 0, 0]).normalize(), ey = toV(o.ey ?? [0, 0, 1]).normalize();
  const sx = o.sx ?? 1, sy = o.sy ?? 1;
  const P = (x, y) => O.clone().addScaledVector(ex, x * sx).addScaledVector(ey, y * sy);
  const g = new THREE.Group();
  const axCol = o.axisColor ?? '#555';
  const [x0, x1] = o.xRange ?? [0, 1];
  const [y0, y1] = o.yRange ?? [0, 1];
  g.add(k.line([P(x0, 0), P(x1, 0)], { color: axCol, width: 1.6 }));
  g.add(k.line([P(0, y0), P(0, y1)], { color: axCol, width: 1.6 }));
  if (o.xLabel) g.add(k.label(P(x1, 0).addScaledVector(ex, 0.18), o.xLabel, { color: axCol, size: o.labelSize ?? 15 }));
  if (o.yLabel) g.add(k.label(P(0, y1).addScaledVector(ey, 0.16), o.yLabel, { color: o.yLabelColor ?? axCol, size: o.labelSize ?? 15 }));
  for (const t of o.xTicks ?? []) {
    g.add(k.line([P(t.x, 0).addScaledVector(ey, -0.04), P(t.x, 0).addScaledVector(ey, 0.04)], { color: axCol, width: 1.6 }));
    if (t.tex) g.add(k.label(P(t.x, 0).addScaledVector(ey, t.below === false ? 0.14 : -0.14), t.tex, { color: axCol, size: 14, bg: 'none' }));
  }
  for (const t of o.yTicks ?? []) {
    g.add(k.line([P(0, t.y).addScaledVector(ex, -0.04), P(0, t.y).addScaledVector(ex, 0.04)], { color: axCol, width: 1.6 }));
    if (t.tex) g.add(k.label(P(0, t.y).addScaledVector(ex, -0.22), t.tex, { color: t.color ?? axCol, size: 14, bg: 'none' }));
  }
  for (const c of o.curves ?? []) {
    const pts = [];
    const n = c.n ?? 160;
    for (let i = 0; i <= n; i++) {
      const x = c.x0 + ((c.x1 - c.x0) * i) / n;
      const y = c.fn(x);
      if (Number.isFinite(y)) pts.push(P(x, Math.max(y0, Math.min(y1, y))));
    }
    g.add(k.line(pts, { color: c.color ?? COLORS.E, width: c.width ?? 3.5, dashed: c.dashed, dash: 0.06, gap: 0.04, opacity: c.opacity }));
  }
  g.userData.P = P;
  return g;
}

/** Filled area under y = fn(x) on [xa, xb], in a plot2D frame (P = plot.userData.P). */
export function fillUnder(k, P, fn, xa, xb, { color = COLORS.diff, opacity = 0.35, n = 80 } = {}) {
  const pos = [];
  const idx = [];
  for (let i = 0; i <= n; i++) {
    const x = xa + ((xb - xa) * i) / n;
    const a = P(x, 0), b = P(x, fn(x));
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z);
    if (i < n) { const j = 2 * i; idx.push(j, j + 2, j + 1, j + 1, j + 2, j + 3); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const m = k.mesh(geo, { color, opacity, side: 'double', depthWrite: false });
  return m;
}

/** Polygon (convex or star-shaped about its centroid) filled as a triangle fan. */
export function fan(k, points, mat = {}) {
  const pts = points.map(toV);
  const c = pts.reduce((a, p) => a.add(p), V()).multiplyScalar(1 / pts.length);
  const pos = [c.x, c.y, c.z];
  for (const p of pts) pos.push(p.x, p.y, p.z);
  const idx = [];
  for (let i = 1; i <= pts.length; i++) idx.push(0, i, (i % pts.length) + 1);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return k.mesh(geo, { side: 'double', ...mat });
}

/** Battery symbol (long + plate, short − plate) centred at `pos`, plates ⟂ `axis` (world). */
export function battery(k, pos, { axis = [0, 0, 1], across = [1, 0, 0], size = 0.22, label = 'V', color = '#333' } = {}) {
  const c = toV(pos), a = toV(axis).normalize(), w = toV(across).normalize();
  const gap = size * 0.35;
  const plus = c.clone().addScaledVector(a, gap / 2), minus = c.clone().addScaledVector(a, -gap / 2);
  return k.group(
    k.line([plus.clone().addScaledVector(w, -size), plus.clone().addScaledVector(w, size)], { color, width: 4 }),
    k.line([minus.clone().addScaledVector(w, -size * 0.5), minus.clone().addScaledVector(w, size * 0.5)], { color, width: 7 }),
    k.label(plus.clone().addScaledVector(w, size + 0.12).addScaledVector(a, 0.05), '+', { color, size: 16, bg: 'none' }),
    label ? k.label(c.clone().addScaledVector(w, -size - 0.22), label, { color, size: 18 }) : null,
  );
}

/** Zig-zag "spark" between a and b (for breakdown). */
export function sparkPoints(a, b, seed = 3, n = 9, amp = 0.08) {
  const A = toV(a), B = toV(b);
  const d = B.clone().sub(A);
  const perp1 = Math.abs(d.clone().normalize().z) < 0.9 ? d.clone().cross(V(0, 0, 1)).normalize() : d.clone().cross(V(1, 0, 0)).normalize();
  const perp2 = d.clone().cross(perp1).normalize();
  const r = rng(seed);
  const out = [A.clone()];
  for (let i = 1; i < n; i++) {
    out.push(A.clone().addScaledVector(d, i / n).addScaledVector(perp1, (r() - 0.5) * 2 * amp).addScaledVector(perp2, (r() - 0.5) * 2 * amp));
  }
  out.push(B.clone());
  return out;
}

/** Bar for an energy / flux gauge: a box growing along +z from `base`. Call bar.userData.set(h). */
export function gaugeBar(k, base, { w = 0.22, color = COLORS.E, max = 2 } = {}) {
  const b = toV(base);
  const m = k.box([-w / 2, -w / 2, -0.5], [w / 2, w / 2, 0.5], { color, rough: 0.5 });
  m.geometry.translate(0, 0, 0.5); // grow from the base
  m.position.set(0, 0, 0);
  const g = new THREE.Group();
  g.add(m);
  g.position.copy(b);
  const set = (h) => {
    const hh = Math.max(1e-3, Math.min(max, Math.abs(h)));
    m.scale.set(1, 1, hh);
    m.rotation.x = h < 0 ? Math.PI : 0;
  };
  set(0.001);
  g.userData.set = set;
  return g;
}

/** Thin conducting plate centred at c with half-sizes hx, hy and thickness t (normal along z). */
export function plateZ(k, c, hx, hy, t = 0.05, mat = {}) {
  const C = toV(c);
  return k.box([C.x - hx, C.y - hy, C.z - t / 2], [C.x + hx, C.y + hy, C.z + t / 2], { color: COLORS.conductor, metal: true, ...mat });
}

/** Points of a straight segment a→b with n samples (for k.flow, k.line …). */
export function seg(a, b, n = 2) {
  const A = toV(a), B = toV(b);
  return Array.from({ length: n }, (_, i) => A.clone().lerp(B, n === 1 ? 0 : i / (n - 1)));
}

/** Map a value in SI to a short TeX string with 3 significant digits and unit. */
export function sci(x, unit = '', digits = 3) {
  if (!Number.isFinite(x)) return '—';
  if (x === 0) return `0\\,\\mathrm{${unit}}`;
  const a = Math.abs(x);
  const e = Math.floor(Math.log10(a));
  if (e >= -2 && e < 4) return `${Number(x.toPrecision(digits))}\\,\\mathrm{${unit}}`;
  const m = x / 10 ** e;
  return `${Number(m.toPrecision(digits))}\\times10^{${e}}\\,\\mathrm{${unit}}`;
}

/**
 * Closed thick spherical shell a ≤ R ≤ b (outer sphere + inward-facing inner sphere) — a proper
 * closed solid for k.section (cut faces are filled by the engine). Use a = 0 for a full ball.
 */
export function ballShell(k, a, b, mat = {}, { center = [0, 0, 0], seg = 64 } = {}) {
  const outer = new THREE.SphereGeometry(b, seg, Math.round(seg / 2));
  let geo = outer;
  if (a > 0) {
    const inner = new THREE.SphereGeometry(a, seg, Math.round(seg / 2));
    const idx = inner.index.array;
    for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 2]; idx[i + 2] = t; }
    const nrm = inner.attributes.normal.array;
    for (let i = 0; i < nrm.length; i++) nrm[i] = -nrm[i];
    geo = BufferGeometryUtils.mergeGeometries([outer, inner]);
  }
  geo.rotateX(Math.PI / 2); // poles on z
  const m = k.mesh(geo, mat);
  m.position.copy(toV(center));
  return m;
}

/** k.section with the removed half-spaces given as an array (kept for the ch3 pages). */
export function cutOpen(k, obj, remove, o = {}) {
  const { occluder, ...rest } = o;
  return k.section(obj, { remove, ...rest });
}
