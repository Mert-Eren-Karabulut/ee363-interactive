// Shared helpers for Ch. 6, sections 6-10 … 6-13 (files ex-6-12 … ex-6-24, lec-6-10 … lec-6-13.4).
// Not a content module (the registry ignores files starting with "_").
import * as THREE from 'three';
import { COLORS } from '../../engine/colors.js';
import { V, toV, MU0 } from '../../engine/math.js';

const Y = new THREE.Vector3(0, 1, 0);

// ───────────── complete elliptic integrals (AGM) ─────────────
/** Returns [K(k), E(k)] for modulus k (0 ≤ k < 1). */
export function ellipKE(k) {
  let a = 1, b = Math.sqrt(Math.max(0, 1 - k * k)), c = k;
  let sum = 0.5 * c * c, pow = 0.5;
  for (let i = 0; i < 12 && Math.abs(c) > 1e-14; i++) {
    const an = (a + b) / 2;
    c = (a - b) / 2;
    b = Math.sqrt(a * b);
    a = an;
    pow *= 2;
    sum += pow * c * c;
  }
  const K = Math.PI / (2 * a);
  return [K, K * (1 - sum)];
}

/**
 * Field of a circular loop (radius a, centred on the z-axis at height z0, current 1),
 * in units of μ0·I: returns [Br, Bz] at (r, z). B at the loop centre is 1/(2a).
 */
export function loopBrz(a, z0, r, z) {
  const dz = z - z0;
  if (r < 1e-7) return [0, (a * a) / (2 * Math.pow(a * a + dz * dz, 1.5))];
  const q = (a + r) * (a + r) + dz * dz;
  const m = (a - r) * (a - r) + dz * dz;
  const k = Math.sqrt(Math.min(0.999999999, (4 * a * r) / q));
  const [K, E] = ellipKE(k);
  const sq = Math.sqrt(q);
  const c = 1 / (2 * Math.PI * sq);
  const Bz = c * (K + ((a * a - r * r - dz * dz) / Math.max(m, 1e-12)) * E);
  const Br = c * (dz / r) * (-K + ((a * a + r * r + dz * dz) / Math.max(m, 1e-12)) * E);
  return [Br, Bz];
}

/** Exact mutual inductance (H) of two coaxial circular filaments, radii a, b, axial distance d. */
export function mutualCoax(a, b, d) {
  const k = Math.sqrt((4 * a * b) / ((a + b) * (a + b) + d * d));
  const [K, E] = ellipKE(Math.min(k, 0.999999999));
  return MU0 * Math.sqrt(a * b) * ((2 / k - k) * K - (2 / k) * E);
}

/** Self-inductance (H) of a circular loop of radius b made of wire of radius a (a ≪ b). */
export const loopSelfL = (b, a) => MU0 * b * (Math.log((8 * b) / a) - 1.75);

/**
 * Axisymmetric field of a set of coaxial rings [{a, z, I}] (units μ0·I), precomputed on an (r, z) grid
 * and bilinearly interpolated. Returns { Brz(r,z), B(Vector3) → Vector3, mag(r,z) }.
 */
export function ringGrid(rings, { rmax = 3, zmin = -3, zmax = 3, nr = 90, nz = 120 } = {}) {
  const dr = rmax / nr, dz = (zmax - zmin) / nz;
  const gr = new Float32Array((nr + 1) * (nz + 1));
  const gz = new Float32Array((nr + 1) * (nz + 1));
  for (let j = 0; j <= nz; j++) {
    const z = zmin + j * dz;
    for (let i = 0; i <= nr; i++) {
      const r = i * dr;
      let br = 0, bz = 0;
      for (const g of rings) {
        // avoid the singular filament itself: evaluate a hair off the wire
        const rr = Math.abs(r - g.a) < 1e-4 && Math.abs(z - g.z) < 1e-4 ? r + 1e-3 : r;
        const [a1, b1] = loopBrz(g.a, g.z, rr, z);
        br += g.I * a1; bz += g.I * b1;
      }
      gr[j * (nr + 1) + i] = br;
      gz[j * (nr + 1) + i] = bz;
    }
  }
  const Brz = (r, z) => {
    const fi = Math.min(nr - 1e-6, Math.max(0, r / dr));
    const fj = Math.min(nz - 1e-6, Math.max(0, (z - zmin) / dz));
    const i = Math.floor(fi), j = Math.floor(fj), u = fi - i, w = fj - j;
    const id = (ii, jj) => jj * (nr + 1) + ii;
    const L = (g) => (1 - u) * (1 - w) * g[id(i, j)] + u * (1 - w) * g[id(i + 1, j)] + (1 - u) * w * g[id(i, j + 1)] + u * w * g[id(i + 1, j + 1)];
    return [L(gr), L(gz)];
  };
  const B = (p) => {
    const r = Math.hypot(p.x, p.y);
    if (r > rmax || p.z < zmin || p.z > zmax) return V();
    const [br, bz] = Brz(r, p.z);
    return r < 1e-9 ? V(0, 0, bz) : V((br * p.x) / r, (br * p.y) / r, bz);
  };
  return { Brz, B, mag: (r, z) => Math.hypot(...Brz(r, z)), dr, dz, nr, nz, rmax, zmin, zmax };
}

/** Rings approximating a solenoid: radius a, from z0 to z1, n rings, total current NI spread evenly. */
export function solenoidRings(a, z0, z1, n, NI = 1) {
  const out = [];
  for (let i = 0; i < n; i++) out.push({ a, z: z0 + ((i + 0.5) * (z1 - z0)) / n, I: NI / n });
  return out;
}

// ───────────── geometry ─────────────
export function circlePts(c, r, normal, n = 96) {
  const C = toV(c), nz = toV(normal).normalize();
  const a = Math.abs(nz.x) < 0.9 ? V(1, 0, 0) : V(0, 1, 0);
  const u = a.addScaledVector(nz, -a.dot(nz)).normalize(), w = nz.clone().cross(u);
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = (2 * Math.PI * i) / n;
    out.push(C.clone().addScaledVector(u, r * Math.cos(t)).addScaledVector(w, r * Math.sin(t)));
  }
  return out;
}

/** Neumann formula μ0/4π ∮∮ dl1·dl2/R for two closed polylines (H). */
export function neumann(c1, c2) {
  let s = 0;
  for (let i = 0; i < c1.length - 1; i++) {
    const d1 = c1[i + 1].clone().sub(c1[i]);
    const m1 = c1[i].clone().add(c1[i + 1]).multiplyScalar(0.5);
    for (let j = 0; j < c2.length - 1; j++) {
      const d2 = c2[j + 1].clone().sub(c2[j]);
      const m2 = c2[j].clone().add(c2[j + 1]).multiplyScalar(0.5);
      s += d1.dot(d2) / Math.max(1e-6, m1.distanceTo(m2));
    }
  }
  return (MU0 / (4 * Math.PI)) * s;
}

/** Helix along z: radius a, from z0 to z1 with `turns` turns. */
export function helixPts(a, z0, z1, turns, perTurn = 40) {
  const n = Math.max(2, Math.round(turns * perTurn));
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const ph = 2 * Math.PI * turns * t;
    out.push(V(a * Math.cos(ph), a * Math.sin(ph), z0 + (z1 - z0) * t));
  }
  return out;
}

// ───────────── animated arrow ─────────────
/**
 * An arrow whose origin / vector can be changed every frame (for animations).
 * Returns { obj, set(origin, vec) }. The head has a fixed size; the shaft stretches.
 */
export function dynArrow(k, color, { label, shaft = 0.035, head = 0.2, labelColor, opacity } = {}) {
  const mat = k.material({ color, opacity });
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(shaft, shaft, 1, 12), mat);
  const hd = new THREE.Mesh(new THREE.ConeGeometry(head * 0.42, head, 18), mat);
  const inner = new THREE.Group();
  inner.add(sh, hd);
  const g = new THREE.Group();
  g.add(inner);
  let lbl = null;
  if (label) { lbl = k.label([0, 0, 0], label, { color: labelColor ?? color }); g.add(lbl); }
  const set = (origin, vec) => {
    const v = toV(vec), L = v.length();
    g.position.copy(toV(origin));
    if (L < 1e-6) { inner.visible = false; if (lbl) lbl.visible = false; return; }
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

// ───────────── simple 2-D plot drawn in a plane of the scene ─────────────
/**
 * Draw y = f(x) in the plane spanned by unit vectors ex (horizontal) and ey (vertical) at `origin`.
 * xs/ys: data; w,h: size in scene units; xr/yr: data ranges. Returns { group, at(x,y) → Vector3 }.
 */
export function plot2D(k, { origin = [0, 0, 0], ex = [1, 0, 0], ey = [0, 0, 1], w = 2, h = 1.2, xs, ys, xr, yr, color = COLORS.B, xLabel = '', yLabel = '', width = 3.5, frame = true }) {
  const O = toV(origin), EX = toV(ex).normalize(), EY = toV(ey).normalize();
  const [x0, x1] = xr ?? [Math.min(...xs), Math.max(...xs)];
  const [y0, y1] = yr ?? [Math.min(0, ...ys), Math.max(...ys)];
  const at = (x, y) => O.clone().addScaledVector(EX, ((x - x0) / (x1 - x0)) * w).addScaledVector(EY, ((y - y0) / (y1 - y0 || 1)) * h);
  const g = k.group();
  if (frame) {
    const yZero = Math.min(y1, Math.max(y0, 0));
    g.add(k.line([at(x0, yZero), at(x1, yZero).addScaledVector(EX, 0.15)], { color: '#555', width: 1.6 }));
    g.add(k.line([at(x0, y0), at(x0, y1).addScaledVector(EY, 0.15)], { color: '#555', width: 1.6 }));
    if (xLabel) g.add(k.label(at(x1, yZero).addScaledVector(EX, 0.3), xLabel, { color: '#555', bg: 'none' }));
    if (yLabel) g.add(k.label(at(x0, y1).addScaledVector(EY, 0.32), yLabel, { color, bg: 'none' }));
  }
  const pts = xs.map((x, i) => at(x, Math.min(y1, Math.max(y0, ys[i]))));
  g.add(k.line(pts, { color, width }));
  return { group: g, at };
}

// ───────────── energy bars ─────────────
/**
 * Vertical bars standing on a baseline in the plane (ex, ez) at `origin`.
 * items: [{ value, color, label }]; scale: scene units per unit value. Negative values hang down.
 */
export function bars(k, items, { origin = [0, 0, 0], ex = [1, 0, 0], ez = [0, 0, 1], spacing = 0.55, width = 0.32, depth = 0.12, scale = 1, labelBelow = true } = {}) {
  const O = toV(origin), EX = toV(ex).normalize(), EZ = toV(ez).normalize();
  const EY = EZ.clone().cross(EX).normalize();
  const g = k.group();
  const n = items.length;
  g.add(k.line([O.clone().addScaledVector(EX, -0.3), O.clone().addScaledVector(EX, (n - 1) * spacing + 0.3)], { color: '#555', width: 2 }));
  items.forEach((it, i) => {
    const c = O.clone().addScaledVector(EX, i * spacing);
    const hgt = it.value * scale;
    if (Math.abs(hgt) > 1e-4) {
      const geo = new THREE.BoxGeometry(width, Math.abs(hgt), depth);
      const m = k.mesh(geo, { color: it.color, opacity: 0.9 });
      const basis = new THREE.Matrix4().makeBasis(EX, EZ, EY.clone().negate());
      m.quaternion.setFromRotationMatrix(basis);
      m.position.copy(c.clone().addScaledVector(EZ, hgt / 2));
      g.add(m);
    }
    if (it.label) {
      const below = labelBelow ? (hgt >= 0 ? -0.2 : 0.2) : hgt + Math.sign(hgt || 1) * 0.2;
      g.add(k.label(c.clone().addScaledVector(EZ, below), it.label, { color: it.color, size: 15 }));
    }
    if (it.valueLabel) g.add(k.label(c.clone().addScaledVector(EZ, hgt + (hgt >= 0 ? 0.18 : -0.18)), it.valueLabel, { color: it.color, size: 14, bg: 'none' }));
  });
  return g;
}

/** Rectangular current loop (polyline) through corner points, with flow dots. */
export function loopWire(k, pts, { radius = 0.03, I = 1, color = '#b08d57', speed = 0.6, count } = {}) {
  const P = pts.map(toV);
  if (P[0].distanceTo(P[P.length - 1]) > 1e-9) P.push(P[0].clone());
  // tube per straight side (crisp corners) + flow over the whole loop
  const g = k.group();
  for (let i = 0; i < P.length - 1; i++) g.add(k.cylinder(P[i], P[i + 1], radius, { color, metal: true }));
  for (const p of P) g.add(k.sphere(p, radius, { color, metal: true, segments: 12 }));
  if (I !== 0) g.add(k.flow(P, { I, speed, count, size: radius * 1.6, closed: true }));
  return g;
}

export { MU0 };

// ───────────── work-around: labels with `offset` ─────────────
// kit.label() translates an inner <span> for the pixel offset but leaves the background on the outer
// element, so the label box stays behind at the anchor. Move the background onto the translated span.
export function fixLabels(layers) {
  for (const o of Object.values(layers ?? {})) {
    o?.traverse?.((c) => {
      if (!c.isCSS2DObject) return;
      const el = c.element, sp = el.firstElementChild;
      if (!sp || sp.tagName !== 'SPAN' || !sp.style.transform || el.classList.contains('nobg')) return;
      sp.style.background = 'var(--lbl-bg)';
      sp.style.padding = '3px 6px';
      sp.style.borderRadius = '6px';
      el.classList.add('nobg');
    });
  }
  return layers;
}
/** Wrap a content item so that its build() output goes through fixLabels(). */
export function fixBuild(item) {
  const b = item.build;
  if (b) item.build = (k, p) => fixLabels(b(k, p));
  return item;
}
