// Shared helpers for Ch. 7, sections 7-1 / 7-2 … 7-2.4 (lec-7-2 … lec-7-2.4, ex-7-1 … ex-7-4).
// Not a content module (the registry ignores files starting with "_").
import * as THREE from 'three';
import { COLORS } from '../../engine/colors.js';
import { V, toV } from '../../engine/math.js';

const Y = new THREE.Vector3(0, 1, 0);

/** Animation clock: one period of ωt takes PERIOD seconds on screen (slowed down). */
export const PERIOD = 6;
export const TAU = 2 * Math.PI;

/** Phase ωt (rad) at viewer time t: running, or frozen at the slider value (deg) when paused. */
export const phaseAt = (t, p) => (p.run === false ? ((p.wt ?? 0) * Math.PI) / 180 : (TAU * t) / PERIOD);

/** Standard pair of params: "animate" toggle + frozen instant ωt. */
export const clockParams = (value = 60) => [
  { id: 'run', type: 'toggle', label: 'Animate (slowed down)', value: true },
  { id: 'wt', label: '\\omega t', min: 0, max: 360, step: 1, value, unit: '^\\circ', hint: 'instant shown when the animation is off' },
];

export const COPPER = '#b5651d';
export const RAIL = '#9aa5b1';

/** Small solid cone (arrowhead) at pos pointing along dir. */
export function cone(k, pos, dir, size, color) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(size * 0.5, size * 1.6, 14), k.material({ color }));
  m.position.copy(toV(pos));
  m.quaternion.setFromUnitVectors(Y, toV(dir).normalize());
  return m;
}

/**
 * An arrow whose origin / vector can be changed every frame (for animations).
 * Returns { obj, set(origin, vec) }. The head has a fixed size; the shaft stretches.
 */
export function dynArrow(k, color, { label, shaft = 0.035, head = 0.2, labelColor, labelOffset } = {}) {
  const mat = k.material({ color });
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(shaft, shaft, 1, 12), mat);
  const hd = new THREE.Mesh(new THREE.ConeGeometry(head * 0.42, head, 18), mat);
  const inner = new THREE.Group();
  inner.add(sh, hd);
  const g = new THREE.Group();
  g.add(inner);
  let lbl = null;
  if (label) { lbl = k.label([0, 0, 0], label, { color: labelColor ?? color, offset: labelOffset }); g.add(lbl); }
  const set = (origin, vec) => {
    const v = toV(vec), L = v.length();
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
    if (lbl) lbl.position.copy(v.clone().multiplyScalar(1 + 0.18 / Math.max(L, 0.3)));
  };
  return { obj: g, set };
}

/**
 * Dots moving along a polyline with a speed that the caller sets every frame (current that
 * varies in time and reverses). Returns { obj, advance(ds) } — ds = distance moved this frame.
 */
export function varFlow(k, points, { count, size = 0.05, color = COLORS.J, closed = true } = {}) {
  const pts = points.map(toV);
  if (closed && pts[0].distanceTo(pts[pts.length - 1]) > 1e-9) pts.push(pts[0].clone());
  const lens = [0];
  for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + pts[i].distanceTo(pts[i - 1]));
  const total = lens[lens.length - 1] || 1;
  const n = count ?? Math.max(4, Math.round(total / 0.3));
  const inst = new THREE.InstancedMesh(new THREE.SphereGeometry(size, 10, 8), new THREE.MeshBasicMaterial({ color }), n);
  const at = (s) => {
    s = ((s % total) + total) % total;
    let i = 1;
    while (i < lens.length - 1 && lens[i] < s) i++;
    const u = (s - lens[i - 1]) / (lens[i] - lens[i - 1] || 1);
    return pts[i - 1].clone().lerp(pts[i], u);
  };
  const m = new THREE.Matrix4();
  let s0 = 0;
  const update = () => {
    for (let j = 0; j < n; j++) { m.makeTranslation(at((j / n) * total + s0)); inst.setMatrixAt(j, m); }
    inst.instanceMatrix.needsUpdate = true;
  };
  update();
  return { obj: inst, advance(ds) { if (ds) { s0 += ds; update(); } } };
}

/** Points of a circle of radius r in the plane z = z0 (counter-clockwise seen from +z). */
export function ring(r, z0 = 0, n = 96, c = [0, 0]) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = (TAU * i) / n;
    out.push(V(c[0] + r * Math.cos(t), c[1] + r * Math.sin(t), z0));
  }
  return out;
}

/**
 * Animated circulation on a circle (radius r, plane z0): a thin circle and `n` tangent arrows.
 * set(a): a > 0 → counter-clockwise seen from +z (+a_φ), a < 0 → clockwise; |a| = arrow length.
 */
export function circulation(k, r, z0, { n = 6, color = COLORS.E, width = 2.5, phase = 0, head = 0.16, shaft = 0.025, opacity = 0.8, circle = true } = {}) {
  const g = k.group(circle ? k.line(ring(r, z0, 120), { color, width, opacity }) : null);
  const arrows = [];
  for (let i = 0; i < n; i++) {
    const a = dynArrow(k, color, { head, shaft });
    g.add(a.obj);
    arrows.push({ a, t: phase + (TAU * i) / n });
  }
  const set = (amp) => {
    for (const { a, t } of arrows) {
      const tan = V(-Math.sin(t), Math.cos(t), 0);
      const P = V(r * Math.cos(t), r * Math.sin(t), z0).addScaledVector(tan, -amp / 2);
      a.set(P, tan.multiplyScalar(amp));
    }
  };
  set(0.3);
  return { obj: g, set };
}

/**
 * A time plot y(ωt) drawn in the plane (ex, ey) at `origin`: two periods, several curves, a moving
 * marker on each curve. curves: [{ f(wt) ∈ [-1,1], color, label }]. Returns { obj, set(wt) }.
 */
export function timePlot(k, { origin = [0, 0, 0], ex = [1, 0, 0], ey = [0, 0, 1], w = 2.2, h = 0.6, curves = [], xLabel = '\\omega t', periods = 2 } = {}) {
  const O = toV(origin), EX = toV(ex).normalize(), EY = toV(ey).normalize();
  const X = periods * TAU;
  const at = (x, y) => O.clone().addScaledVector(EX, (x / X) * w).addScaledVector(EY, y * h);
  const g = k.group(
    k.line([at(0, 0), at(X, 0).addScaledVector(EX, 0.12)], { color: '#555', width: 1.6 }),
    k.line([at(0, -1.1), at(0, 1.15)], { color: '#555', width: 1.6 }),
    k.label(at(X, 0).addScaledVector(EX, 0.12), xLabel, { color: '#555', bg: 'none', size: 14, offset: [14, -12] }),
  );
  for (let m = 1; m <= periods * 2; m++) g.add(k.line([at((m * Math.PI), -0.06), at(m * Math.PI, 0.06)], { color: '#555', width: 1.4 }));
  const markers = [];
  curves.forEach((c, i) => {
    const pts = [];
    for (let j = 0; j <= 160; j++) { const x = (X * j) / 160; pts.push(at(x, c.f(x))); }
    g.add(k.line(pts, { color: c.color, width: c.width ?? 3, dashed: c.dashed, dash: 0.06, gap: 0.04 }));
    if (c.label) {
      // label above the first maximum of the curve (or where the caller says)
      let xm = c.labelAt;
      if (xm == null) { xm = 0; let best = -1e9; for (let j = 0; j <= 80; j++) { const x = (TAU * j) / 80; if (c.f(x) > best + 1e-9) { best = c.f(x); xm = x; } } }
      g.add(k.label(at(xm, c.f(xm)), c.label, { color: c.color, size: 14, offset: c.labelOffset ?? [0, 16] }));
    }
    const dot = k.sphere([0, 0, 0], 0.045, { color: c.color });
    g.add(dot);
    markers.push({ dot, f: c.f });
  });
  const cursor = k.line([V(0, 0, 0), EY.clone().multiplyScalar(2.2 * h)], { color: '#868e96', width: 1.2, opacity: 0.6 });
  g.add(cursor);
  const set = (wt) => {
    const x = ((wt % X) + X) % X;
    for (const m of markers) m.dot.position.copy(at(x, m.f(x)));
    cursor.position.copy(at(x, -1.1));
  };
  set(0);
  return { obj: g, set };
}

/** Straight conductor segments through corner points (crisp corners). */
export function polyWire(k, pts, { radius = 0.03, color = COPPER, closed = false } = {}) {
  const P = pts.map(toV);
  if (closed) P.push(P[0].clone());
  const g = k.group();
  for (let i = 0; i < P.length - 1; i++) g.add(k.cylinder(P[i], P[i + 1], radius, { color, metal: true, segments: 16 }));
  for (const q of P) g.add(k.sphere(q, radius, { color, metal: true, segments: 12 }));
  return g;
}

/** Simple resistor: a cylinder body with coloured bands, from a to b. */
export function resistor(k, a, b, { r = 0.07, label, labelOffset = [22, 0] } = {}) {
  const A = toV(a), B = toV(b);
  const d = B.clone().sub(A);
  const g = k.group(k.cylinder(A, B, r, { color: '#e9d8a6', segments: 20 }));
  for (const f of [0.25, 0.42, 0.59]) {
    g.add(k.cylinder(A.clone().addScaledVector(d, f - 0.04), A.clone().addScaledVector(d, f + 0.04), r * 1.04, { color: f === 0.42 ? '#c92a2a' : '#5c3d2e', segments: 20 }));
  }
  if (label) g.add(k.label(A.clone().add(B).multiplyScalar(0.5), label, { color: '#5c3d2e', offset: labelOffset }));
  return g;
}

/** Terminal: a small brass ball with a number label. */
export function terminal(k, pos, tex, { offset = [-14, 0], color = '#333' } = {}) {
  return k.group(k.sphere(pos, 0.05, { color: '#d4a017', metal: true }), k.label(pos, tex, { color, offset, size: 15, bg: 'none' }));
}

/** Grid of B arrows of fixed direction. */
export function uniformB(k, dir, points, { color = COLORS.B, scale = 0.45, opacity = 0.7 } = {}) {
  return k.vectorField(() => toV(dir), points.map(toV), { color, scale, mode: 'unit', opacity });
}

/** Grid points on a rectangle in the xy-plane. */
export function gridXY(x0, x1, nx, y0, y1, ny, z = 0) {
  const out = [];
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) out.push(V(x0 + ((x1 - x0) * i) / Math.max(1, nx - 1), y0 + ((y1 - y0) * j) / Math.max(1, ny - 1), z));
  return out;
}

/** "Dot" symbol for a field out of the page (a small ring with a centre dot) lying in the xy-plane. */
export function outDot(k, pos, { color = COLORS.B, r = 0.07 } = {}) {
  const P = toV(pos);
  return k.group(k.line(ring(r, P.z, 32, [P.x, P.y]), { color, width: 2 }), k.sphere(P, r * 0.35, { color }));
}

/**
 * Sliding-bar generator of Cheng's Fig. 7-3 (Example 7-2), in the xy-plane.
 * Rails along x at y = 0 (terminal 2) and y = H (terminal 1); the external terminals sit at x = 0.
 * Returns objects that callers place in layers, and setBar(x) that moves the bar.
 */
export function railGeometry(k, { H = 1.2, L = 3.4, x0 = 1.2, withR = true } = {}) {
  const rails = k.group(
    polyWire(k, [[0.1, H, 0], [L, H, 0]], { radius: 0.035, color: RAIL }),
    polyWire(k, [[0.1, 0, 0], [L, 0, 0]], { radius: 0.035, color: RAIL }),
    polyWire(k, [[0.1, H, 0], [-0.3, H, 0], [-0.3, H * 0.62, 0]], { radius: 0.02, color: COPPER }),
    polyWire(k, [[0.1, 0, 0], [-0.3, 0, 0], [-0.3, H * 0.38, 0]], { radius: 0.02, color: COPPER }),
    terminal(k, [-0.3, H * 0.62, 0], '1', { offset: [-12, 12] }),
    terminal(k, [-0.3, H * 0.38, 0], '2', { offset: [-12, -12] }),
  );
  const R = withR ? resistor(k, [-0.3, H * 0.38 + 0.05, 0], [-0.3, H * 0.62 - 0.05, 0], { r: 0.06, label: 'R', labelOffset: [-34, 0] }) : null;
  const bar = k.box([-0.06, -0.12, -0.05], [0.06, H + 0.12, 0.05], { color: '#6c757d', metal: true });
  const barG = k.group(bar,
    k.label([0, H + 0.12, 0], "1'", { color: '#333', offset: [14, 10], size: 15, bg: 'none' }),
    k.label([0, -0.12, 0], "2'", { color: '#333', offset: [14, -10], size: 15, bg: 'none' }));
  const setBar = (x) => { barG.position.set(x, 0, 0); };
  setBar(x0);
  return { rails, R, bar: barG, setBar, H, L };
}

/** Rectangle surface between the resistor end (x = 0) and the bar (x), in the xy-plane. */
export function sweptArea(k, H, { color = COLORS.gauss, opacity = 0.25 } = {}) {
  const m = k.rect([0, 0, 0], [1, 0, 0], [0, H, 0], { color, opacity, polygonOffset: 1 });
  const g = k.group(m);
  return { obj: g, set(x) { m.scale.set(Math.max(1e-3, x), 1, 1); } };
}

/**
 * Growing circular sector (wedge) in the plane z = z0 from angle a0, counter-clockwise.
 * set(angle) shows the sector a0 … a0 + angle (0 ≤ angle ≤ 2π).
 */
export function wedge(k, r, z0, { a0 = 0, color = COLORS.gauss, opacity = 0.35, n = 144 } = {}) {
  const pos = [];
  for (let i = 0; i < n; i++) {
    const t0 = a0 + (TAU * i) / n, t1 = a0 + (TAU * (i + 1)) / n;
    pos.push(0, 0, z0, r * Math.cos(t0), r * Math.sin(t0), z0, r * Math.cos(t1), r * Math.sin(t1), z0);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals();
  const m = k.mesh(geo, { color, opacity, polygonOffset: -1 });
  const set = (ang) => { const c = Math.max(0, Math.min(n, Math.round((ang / TAU) * n))); geo.setDrawRange(0, 3 * c); };
  set(0);
  return { obj: m, set };
}

/**
 * Faraday disk generator (Cheng Fig. 7-4): disk of radius b in the xy-plane rotating about z,
 * axle along z, brush 1' on top of the axle, brush 2' on the rim at φ = π, terminals 1, 2 on the left.
 * Returns { fixed, rotor, radial, wedge, setAngle(ωt) }: `radial` is the line 3-4 painted on the disk
 * (3 on the rim, 4 at the centre), starting at 2' when ωt = 0.
 */
export function faradayDisk(k, b = 1.1, { zTop = 0.9, xT = -2.0 } = {}) {
  const T = 0.05;
  const rotor = k.group(
    k.cylinder([0, 0, -T], [0, 0, T], b, { color: '#ced4da', metal: true, segments: 72 }),
    k.cylinder([0, 0, -0.9], [0, 0, zTop], 0.07, { color: '#868e96', metal: true }),
  );
  // marks on the disk so that the rotation is visible
  const marks = k.group();
  for (let i = 0; i < 6; i++) {
    const t = (TAU * i) / 6 + 0.5;
    marks.add(k.line([V(0.25 * Math.cos(t), 0.25 * Math.sin(t), T + 0.004), V(0.85 * b * Math.cos(t), 0.85 * b * Math.sin(t), T + 0.004)], { color: '#adb5bd', width: 1.5 }));
  }
  rotor.add(marks);
  const radialLine = k.group(
    k.cylinder([0, 0, T + 0.01], [b, 0, T + 0.01], 0.022, { color: '#c92a2a', segments: 10 }),
    k.label([b, 0, T], '3', { color: '#c92a2a', offset: [12, -10], size: 15, bg: 'none' }),
  );
  const w = wedge(k, b * 0.995, T + 0.006, { a0: Math.PI, opacity: 0.4 });
  const fixed = k.group(
    polyWire(k, [[xT, 0, zTop + 0.15], [0, 0, zTop + 0.15], [0, 0, zTop]], { radius: 0.02 }),
    polyWire(k, [[xT, 0, -0.35], [-b - 0.25, 0, -0.35], [-b - 0.25, 0, 0], [-b, 0, 0]], { radius: 0.02 }),
    k.box([-b - 0.06, -0.06, -0.08], [-b + 0.02, 0.06, 0.08], { color: '#343a40' }),
    k.sphere([0, 0, zTop], 0.06, { color: '#343a40' }),
    k.label([0, 0, zTop + 0.15], "1'", { color: '#333', offset: [16, 8], size: 15, bg: 'none' }),
    k.label([-b, 0, 0], "2'", { color: '#333', offset: [-12, 18], size: 15, bg: 'none' }),
    k.label([0, 0, T], '4', { color: '#c92a2a', offset: [-14, -12], size: 15, bg: 'none' }),
    terminal(k, [xT, 0, zTop + 0.15], '1', {}), terminal(k, [xT, 0, -0.35], '2', {}),
  );
  const setAngle = (a) => {
    rotor.rotation.z = a;
    radialLine.rotation.z = Math.PI + a;
    w.set(((a % TAU) + TAU) % TAU);
  };
  setAngle(0);
  return { fixed, rotor, radial: radialLine, wedge: w.obj, setAngle };
}

/**
 * Current dots on a closed polyline that changes every frame (e.g. a circuit closed by a sliding bar).
 * Returns { obj, update(points, ds) }: points = current corner points (closed), ds = distance moved.
 */
export function liveFlow(k, { count = 24, size = 0.045, color = COLORS.J } = {}) {
  const inst = new THREE.InstancedMesh(new THREE.SphereGeometry(size, 10, 8), new THREE.MeshBasicMaterial({ color }), count);
  const m = new THREE.Matrix4();
  let s0 = 0;
  const update = (points, ds = 0) => {
    const pts = points.map(toV);
    if (pts[0].distanceTo(pts[pts.length - 1]) > 1e-9) pts.push(pts[0].clone());
    const lens = [0];
    for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + pts[i].distanceTo(pts[i - 1]));
    const total = lens[lens.length - 1] || 1;
    s0 += ds;
    const spacing = 0.28;
    for (let j = 0; j < count; j++) {
      let s = (((j * spacing + s0) % total) + total) % total;
      let i = 1;
      while (i < lens.length - 1 && lens[i] < s) i++;
      const u = (s - lens[i - 1]) / (lens[i] - lens[i - 1] || 1);
      const q = pts[i - 1].clone().lerp(pts[i], u);
      m.makeTranslation(q.x, q.y, q.z);
      if (j * spacing > total) m.makeScale(0, 0, 0);
      inst.setMatrixAt(j, m);
    }
    inst.instanceMatrix.needsUpdate = true;
  };
  return { obj: inst, update };
}
