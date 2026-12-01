// Shared helpers for Ch. 7, sections 7-3 … 7-5.2 (lec-7-3, lec-7-3.1, lec-7-4, lec-7-5, lec-7-5.1, lec-7-5.2, ex-7-5).
// Not a content module (the registry ignores files starting with "_").
//
// Time-harmonic animation: every source varies as sin ωt / cos ωt with the period PERIOD (seconds of
// animation time). Objects are built once in build(); a k.tick callback only moves / rescales them.
// Boundary-condition pages: interface z = 0, medium 1 above, medium 2 below, a_n2 = +a_z points from
// medium 2 into medium 1 (same convention as ch3/lec-3-9.js and ch6/lec-6-10.js).
import * as THREE from 'three';
import { COLORS } from '../../engine/colors.js';
import { V, toV } from '../../engine/math.js';

const Y = new THREE.Vector3(0, 1, 0);

export const PERIOD = 6;
/** ωt for viewer time t (radians); frozen at ωt = 0 when `run` is false. */
export const omegaT = (t, run = true) => (run ? (2 * Math.PI * t) / PERIOD : 0);

/** Toggle shared by the animated pages. */
export const animParam = { id: 'anim', type: 'toggle', label: 'Animate in time', value: true };

/**
 * Arrow whose origin and vector can be changed every frame (no new geometry).
 * Returns { obj, set(origin, vec) }. The label (at the tip, or behind the tail with labelTail) hides while the arrow is shorter than `minLabel`.
 */
export function dynArrow(k, color, { label, shaft = 0.028, head = 0.17, labelColor, labelOffset, labelSize, minLabel = 0.1, glow = false, labelTail = false } = {}) {
  const mat = k.material({ color, emissive: glow ? color : undefined });
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(shaft, shaft, 1, 12), mat);
  const hd = new THREE.Mesh(new THREE.ConeGeometry(head * 0.42, head, 18), mat);
  const inner = new THREE.Group();
  inner.add(sh, hd);
  const g = new THREE.Group();
  g.add(inner);
  let lbl = null;
  if (label) { lbl = k.label([0, 0, 0], label, { color: labelColor ?? color, offset: labelOffset, size: labelSize }); g.add(lbl); }
  const set = (origin, vec) => {
    const v = toV(vec), L = v.length();
    g.position.copy(toV(origin));
    if (L < 1e-4) { inner.visible = false; if (lbl) lbl.visible = false; return; }
    inner.visible = true;
    if (lbl) lbl.visible = L >= minLabel;
    const hL = Math.min(head, L * 0.5);
    sh.scale.set(1, Math.max(1e-4, L - hL), 1);
    sh.position.y = (L - hL) / 2;
    hd.scale.setScalar(hL / head);
    hd.position.y = L - hL / 2;
    inner.quaternion.setFromUnitVectors(Y, v.clone().divideScalar(L));
    if (lbl) lbl.position.copy(v.clone().multiplyScalar(labelTail ? -0.2 / Math.max(L, 0.3) : 1 + 0.16 / Math.max(L, 0.3)));
  };
  return { obj: g, set };
}

/**
 * A field arrow with a fixed amplitude vector: set(s) draws s·vec. Placement: tail at `at` (default),
 * centred on `at` (centred: true), or confined to one side of `at` whatever the sign of s
 * (seg: +1 → the segment at … at + |s|·vec, seg: −1 → at − |s|·vec … at; e.g. a field arrow that must stay in medium 1 or 2).
 */
export function oscArrow(k, at, vec, color, o = {}) {
  const a = dynArrow(k, color, o);
  const P = toV(at), U = toV(vec);
  const set = (s) => {
    const v = U.clone().multiplyScalar(s);
    let org;
    if (o.centred) org = P.clone().addScaledVector(v, -0.5);
    else if (o.seg > 0) org = P.clone().addScaledVector(U, Math.max(0, -s));
    else if (o.seg < 0) org = P.clone().addScaledVector(U, -Math.max(0, s));
    else org = P;
    a.set(org, v);
  };
  set(1);
  return { obj: a.obj, set };
}

/** Tangential arrows on a circle (counter-clockwise about `normal`); set(s) scales them by s (sign flips). */
export function ringArrows(k, center, r, normal, color, { n = 6, len = 0.35, phase = 0, label, labelAt = 0, ...o } = {}) {
  const c = toV(center), nz = toV(normal).normalize();
  const a = Math.abs(nz.x) < 0.9 ? V(1, 0, 0) : V(0, 1, 0);
  const u = a.clone().addScaledVector(nz, -a.dot(nz)).normalize(), w = nz.clone().cross(u);
  const g = new THREE.Group();
  const arrows = [];
  for (let i = 0; i < n; i++) {
    const t = phase + (2 * Math.PI * i) / n;
    const p = c.clone().addScaledVector(u, r * Math.cos(t)).addScaledVector(w, r * Math.sin(t));
    const tan = u.clone().multiplyScalar(-Math.sin(t)).addScaledVector(w, Math.cos(t));
    const A = dynArrow(k, color, { ...o, label: i === labelAt ? label : undefined });
    g.add(A.obj);
    arrows.push([p, tan, A]);
  }
  const set = (s) => {
    for (const [p, tan, A] of arrows) {
      const v = tan.clone().multiplyScalar(len * s);
      A.set(p.clone().addScaledVector(v, -0.5), v); // centred on the circle
    }
  };
  set(1);
  return { obj: g, set };
}

/**
 * Charge carriers drawn as dots spaced along a polyline; set(d) shifts them by the displacement d
 * (scene units, along the polyline; wraps around at the ends).
 */
export function carriers(k, points, { spacing = 0.22, size = 0.036, color = COLORS.J } = {}) {
  const pts = points.map(toV);
  const lens = [0];
  for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + pts[i].distanceTo(pts[i - 1]));
  const total = lens[lens.length - 1];
  const count = Math.max(2, Math.round(total / spacing));
  const step = total / count;
  const inst = new THREE.InstancedMesh(new THREE.SphereGeometry(size, 10, 8), new THREE.MeshBasicMaterial({ color }), count);
  const at = (s) => {
    s = ((s % total) + total) % total;
    let i = 1;
    while (i < lens.length - 1 && lens[i] < s) i++;
    const u = (s - lens[i - 1]) / (lens[i] - lens[i - 1] || 1);
    return pts[i - 1].clone().lerp(pts[i], u);
  };
  const m = new THREE.Matrix4();
  const set = (d) => {
    for (let j = 0; j < count; j++) {
      m.makeTranslation(at((j + 0.5) * step + d));
      inst.setMatrixAt(j, m);
    }
    inst.instanceMatrix.needsUpdate = true;
  };
  set(0);
  return { obj: inst, set };
}

/** Surface-charge dots at the given points; set(q) colours them by the sign of q and scales them by |q| (≤ 1). */
export function chargeDots(k, points, { r = 0.05 } = {}) {
  const mat = k.material({ color: COLORS.pos, rough: 0.4 });
  const geo = new THREE.SphereGeometry(r, 16, 12);
  const g = new THREE.Group();
  const meshes = points.map((p) => { const m = new THREE.Mesh(geo, mat); m.position.copy(toV(p)); g.add(m); return m; });
  const pos = new THREE.Color(COLORS.pos), neg = new THREE.Color(COLORS.neg);
  const set = (q) => {
    mat.color.copy(q >= 0 ? pos : neg);
    const s = Math.max(0.02, Math.min(1, Math.abs(q)));
    for (const m of meshes) { m.scale.setScalar(s); m.visible = Math.abs(q) > 0.03; }
  };
  set(1);
  return { obj: g, set };
}

/**
 * Closed solid between two curves z = bottom(x) and z = top(x), x0 ≤ x ≤ x1, extruded over y0 ≤ y ≤ y1.
 * (For the curved dielectric/conductor interface of 7-5.2.)
 */
export function profileSolid(k, { x0, x1, bottom, top, y0, y1, n = 64 }, mat = {}) {
  const shape = new THREE.Shape();
  shape.moveTo(x0, bottom(x0));
  for (let i = 1; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; shape.lineTo(x, bottom(x)); }
  for (let i = n; i >= 0; i--) { const x = x0 + ((x1 - x0) * i) / n; shape.lineTo(x, top(x)); }
  const geo = new THREE.ExtrudeGeometry(shape, { depth: y1 - y0, bevelEnabled: false, curveSegments: 4 });
  geo.rotateX(Math.PI / 2); // local y → world z, extrusion (local z) → world −y
  geo.translate(0, y1, 0);
  const m = k.mesh(geo, mat);
  if (mat.edges) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), new THREE.LineBasicMaterial({ color: mat.edges })));
  return m;
}

/** Surface of revolution about the x-axis through the profile points [[x, r], …] (for the surface S2 of Fig. 7-7). */
export function latheX(k, profile, mat = {}, { y = 0, z = 0 } = {}) {
  // LatheGeometry revolves (r, y) about the y-axis; map local y → world x
  const geo = new THREE.LatheGeometry(profile.map(([x, r]) => new THREE.Vector2(r, x)), 64);
  geo.rotateZ(-Math.PI / 2); // local +y → world +x
  geo.translate(0, y, z);     // axis of revolution: the line (y, z) parallel to x
  return k.mesh(geo, mat);
}

// ───────────── two media with a plane interface (7-5, 7-5.1) ─────────────
export const W = 2.4; // half-width of the media blocks (x)
export const D = 1.0; // half-depth (y)
export const T = 1.6; // thickness of each medium (z)

/** Medium 1 (z > 0) and medium 2 (z < 0) blocks, interface plane, and a_n2. Same look as ch6/lec-6-10. */
export function mediaLayers(k, { label1 = '\\text{Medium 1}', label2 = '\\text{Medium 2}', normalX = -W + 0.3 } = {}) {
  const media = k.group(
    // only the far walls are drawn (side: 'back'), so the fields inside are never washed out
    k.box([-W, -D, 0], [W, D, T], { color: '#b7cfee', opacity: 0.4, side: 'back', edges: '#9fb6d3', order: 0 }),
    k.box([-W, -D, -T], [W, D, 0], { color: '#b9a37a', opacity: 0.55, side: 'back', edges: '#a08a62', order: 0 }),
    k.rect([-W, -D, 0], [2 * W, 0, 0], [0, 2 * D, 0], { color: '#7a6a4f', opacity: 0.12, edges: '#6b5b3e', order: 1 }),
  );
  // separate layer, so that close-up steps can leave the corner labels out
  const mlabels = k.group(
    k.label([-W + 0.95, -D, T - 0.25], label1, { color: '#1c4f8a' }),
    k.label([-W + 0.95, -D, -T + 0.25], label2, { color: '#5c4a2a' }),
  );
  const normal = k.arrow([normalX, 0, 0], [0, 0, 0.75], { color: COLORS.normal, label: '\\mathbf{a}_{n2}', head: 0.16, shaft: 0.02 });
  return { media, normal, mlabels };
}

/** Pillbox straddling the interface at x = cx (top face in medium 1, bottom face in medium 2). */
export function pillbox(k, cx, { r = 0.42, h = 0.28 } = {}) {
  return k.group(
    k.cylinder([cx, 0, -h / 2], [cx, 0, h / 2], r, { color: COLORS.gauss, opacity: 0.3 }),
    k.line(k.circle([cx, 0, h / 2], r), { color: COLORS.gauss, width: 2.5 }),
    k.line(k.circle([cx, 0, -h / 2], r), { color: COLORS.gauss, width: 2.5 }),
    k.arrow([cx - r * 0.72, 0, h / 2], [0, 0, 0.42], { color: COLORS.normal, head: 0.11, shaft: 0.013 }),
    k.label([cx - r * 0.72, 0, h / 2 + 0.42], '\\mathbf{a}_{n2}', { color: COLORS.normal, offset: [-24, 0] }),
    k.arrow([cx - r * 0.72, 0, -h / 2], [0, 0, -0.42], { color: COLORS.normal, head: 0.11, shaft: 0.013 }),
    k.label([cx - r * 0.72, 0, -h / 2 - 0.42], '\\mathbf{a}_{n1}', { color: COLORS.normal, offset: [-24, 0] }),
    k.label([cx + 0.1, -r, -h / 2], '\\Delta S', { color: COLORS.gauss, size: 15, offset: [0, -14] }),
  );
}

/**
 * Flat closed path abcda in the xz-plane centred at x = cx: ab (length Δw) in medium 1 traversed along +x,
 * cd in medium 2 along −x. setH(h) changes the height Δh (the corner labels follow).
 */
export function pathABCD(k, cx, { w = 0.9, h = 0.36 } = {}) {
  const col = COLORS.amp;
  const rect = k.line([[-w / 2, 0, 0.5], [w / 2, 0, 0.5], [w / 2, 0, -0.5], [-w / 2, 0, -0.5], [-w / 2, 0, 0.5]], { color: col, width: 4 });
  const rectG = new THREE.Group();
  rectG.add(rect);
  rectG.position.set(cx, 0, 0);
  const top = k.arrow([0, 0, 0], [0.32, 0, 0], { color: col, head: 0.12, shaft: 0.016 });
  const bot = k.arrow([0, 0, 0], [-0.32, 0, 0], { color: col, head: 0.12, shaft: 0.016 });
  const la = k.label([0, 0, 0], 'a', { color: col, bg: 'none' });
  const lb = k.label([0, 0, 0], 'b', { color: col, bg: 'none' });
  const lc = k.label([0, 0, 0], 'c', { color: col, bg: 'none' });
  const ld = k.label([0, 0, 0], 'd', { color: col, bg: 'none' });
  const lw = k.label([0, 0, 0], '\\Delta w', { color: col, size: 15 });
  const lh = k.label([0, 0, 0], '\\Delta h', { color: col, size: 15 });
  const g = k.group(rectG, top, bot, la, lb, lc, ld, lw, lh);
  const setH = (hh) => {
    rectG.scale.set(1, 1, Math.max(1e-3, hh));
    top.position.set(cx - 0.16, 0, hh / 2);
    bot.position.set(cx + 0.16, 0, -hh / 2);
    la.position.set(cx - w / 2 - 0.1, 0, hh / 2 + 0.1);
    lb.position.set(cx + w / 2 + 0.1, 0, hh / 2 + 0.1);
    lc.position.set(cx + w / 2 + 0.1, 0, -hh / 2 - 0.1);
    ld.position.set(cx - w / 2 - 0.1, 0, -hh / 2 - 0.1);
    lw.position.set(cx, 0, hh / 2 + 0.2);
    lh.position.set(cx + w / 2 + 0.32, 0, 0);
  };
  setH(h);
  return { obj: g, setH, w, h };
}
