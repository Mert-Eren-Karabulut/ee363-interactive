// Conducting sphere (radius b) in a uniform field E0 = a_z E0, held at potential V0
// (V0 = 0: Example 4-10; V0 ≠ 0: Problem P.4-28). Normalised: E0 = 1, b = 1 → v0 = V0/(E0 b).
//
//   V(R,θ)  = v0 b/R − E0 [1 − (b/R)³] R cosθ
//   E_R     = v0 b/R² + E0 [1 + 2(b/R)³] cosθ,   E_θ = −E0 [1 − (b/R)³] sinθ
//   ρs/ε0   = v0/b + 3 E0 cosθ
//
// Field lines are drawn exactly as level curves of the Stokes stream function
//   Ψ(R,θ) = E0 sin²θ (R²/2 + b³/R) − v0 b cosθ,
// (E_R = ∂Ψ/∂θ /(R² sinθ), E_θ = −∂Ψ/∂R /(R sinθ)), with arrowheads placed where they cross
// the circle R = 1.6 b and the line z = 0.
import * as THREE from 'three';
import { COLORS } from '../../engine/colors.js';
import { V, sph } from '../../engine/math.js';

export const L = 2.7; // half-size of the drawn region (in units of b = 1)

export function sphereModel(v0 = 0, parts = { uniform: true, dipole: true, charge: true }) {
  const u = parts.uniform ? 1 : 0, d = parts.dipole ? 1 : 0, c = parts.charge ? v0 : 0;
  const Vf = (R, th) => c / R - u * R * Math.cos(th) + (d * Math.cos(th)) / (R * R);
  const psi = (R, th) => {
    const s = Math.sin(th);
    return s * s * (u * R * R / 2 + d / R) - c * Math.cos(th);
  };
  const E = (p) => {
    const R = p.length();
    if (R < 1e-6) return V();
    const ct = p.z / R;
    const ER = c / (R * R) + u * ct + (2 * d * ct) / (R * R * R);
    const st = Math.hypot(p.x, p.y) / R;
    const Et = -u * st + (d * st) / (R * R * R);
    // a_R and a_θ in the meridian plane of p
    const rho = Math.hypot(p.x, p.y) || 1e-9;
    const cp = p.x / rho, sp = p.y / rho;
    const aR = V(st * cp, st * sp, ct), aT = V(ct * cp, ct * sp, -st);
    return aR.multiplyScalar(ER).addScaledVector(aT, Et);
  };
  return { Vf, psi, E };
}

/** θ, R of a point (x, z) of the xz-plane (x may be negative). */
const polar = (x, z) => ({ R: Math.hypot(x, z), th: Math.atan2(Math.abs(x), z) });

/** Field lines in the xz-plane as level curves of Ψ, plus arrowheads. */
export function streamLines(k, model, levels, { hole = 1, color = COLORS.E, width = 2.6, n = 170, axis = true } = {}) {
  const g = k.group();
  const plane = k.scalarPlane((q) => {
    const { R, th } = polar(q.x, q.z);
    return R < hole ? NaN : model.psi(R, th);
  }, { origin: [-L, 0, -L], u: [2 * L, 0, 0], v: [0, 0, 2 * L], n: [n, n], holes: true, contours: levels, contourColor: color, contourWidth: width, opacity: 0 });
  plane.material.visible = true;
  plane.renderOrder = 3;
  g.add(plane);
  // arrowheads
  const heads = [];
  const addHead = (x, z) => {
    const p = V(x, 0, z), e = model.E(p);
    if (e.length() > 1e-9) heads.push([p, e.normalize()]);
  };
  for (const lv of levels) {
    // crossings of the circle R = 1.6 (θ from 0 to π), and of z = 0 for |x| > 1.6
    const R0 = 1.6;
    let prev = model.psi(R0, 1e-4) - lv, prevTh = 1e-4;
    for (let i = 1; i <= 240; i++) {
      // sample points are offset so that a level never falls exactly on a sample
      const th = i === 240 ? Math.PI - 1e-4 : (Math.PI * (i - 0.371)) / 240;
      const cur = model.psi(R0, th) - lv;
      if (prev * cur < 0) {
        const t = th - (th - prevTh) * (cur / (cur - prev));
        addHead(R0 * Math.sin(t), R0 * Math.cos(t));
        addHead(-R0 * Math.sin(t), R0 * Math.cos(t));
      }
      prev = cur;
      prevTh = th;
    }
    prev = model.psi(R0, Math.PI / 2) - lv;
    for (let i = 1; i <= 120; i++) {
      const x = R0 + ((L - R0) * (i - 0.371)) / 120;
      const cur = model.psi(x, Math.PI / 2) - lv;
      if (prev * cur < 0) { addHead(x, 0); addHead(-x, 0); }
      prev = cur;
    }
  }
  if (heads.length) {
    const geo = new THREE.ConeGeometry(0.055, 0.17, 12);
    const inst = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color }), heads.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion();
    heads.forEach(([p, d], i) => { q.setFromUnitVectors(V(0, 1, 0), d); m.compose(p, q, V(1, 1, 1)); inst.setMatrixAt(i, m); });
    g.add(inst);
  }
  // the z-axis itself is a field line (Ψ is extremal there, so contours miss it)
  if (axis) {
    const up = model.E(V(0, 0, hole + 0.02)).z, down = model.E(V(0, 0, -hole - 0.02)).z;
    g.add(k.line([[0, 0, -L], [0, 0, -hole]], { color, width }));
    g.add(k.line([[0, 0, hole], [0, 0, L]], { color, width }));
    const h = (z, s) => k.arrow([0, 0, z - s * 0.085], [0, 0, s * 0.17], { color, head: 0.17, shaft: 0.001 });
    g.add(h(-1.6, Math.sign(down) || 1), h(1.6, Math.sign(up) || 1));
  }
  return g;
}

/** Ψ-levels for lines that are equally spaced (Δ) far below / far above the sphere. */
export function farLevels(v0, { dx = 0.3, max = L } = {}) {
  const out = [];
  for (let x = dx; x < max - 0.05; x += dx) {
    out.push(x * x / 2 + v0); // lines coming up from z → −∞
    if (Math.abs(v0) > 1e-6) out.push(x * x / 2 - v0); // lines leaving toward z → +∞
  }
  // drop near-duplicates
  out.sort((a, b) => a - b);
  return out.filter((v, i) => i === 0 || v - out[i - 1] > 0.02);
}

/** Equipotential lines in the xz-plane. */
export function equipotentials(k, model, levels, { hole = 1, color = COLORS.equip, width = 1.8, tint = true } = {}) {
  const pl = k.scalarPlane((q) => {
    const { R, th } = polar(q.x, q.z);
    return R < hole ? NaN : model.Vf(R, th);
  }, { origin: [-L, 0, -L], u: [2 * L, 0, 0], v: [0, 0, 2 * L], n: [150, 150], holes: true, map: 'diverging', range: [-L, L], contours: levels, contourColor: color, contourWidth: width, opacity: tint ? 0.28 : 0 });
  return pl;
}

/** Sphere of radius b coloured by ρs/ε0E0 = v0 + 3 cosθ. */
export function chargedSphere(k, v0, b = 1) {
  const s = k.sphere([0, 0, 0], b, { segments: 64, rough: 0.5 });
  const M = 3 + Math.abs(v0);
  k.colorMesh(s, (p) => v0 + 3 * (p.z / p.length()), { map: 'diverging', range: [-M, M] });
  return { mesh: s, range: [-M, M] };
}

/** Short E arrows just outside the sphere in the xz-plane (normal to the surface). */
export function surfaceArrows(k, model, { b = 1, n = 16 } = {}) {
  const g = k.group();
  for (let i = 0; i < n; i++) {
    const th = (Math.PI * (i + 0.5)) / (n / 2);
    const p = V(b * Math.sin(th), 0, b * Math.cos(th));
    const e = model.E(p.clone().multiplyScalar(1.001));
    const len = 0.13 * e.length();
    if (len < 0.03) continue;
    const dir = e.clone().normalize();
    const out = dir.dot(p) > 0;
    const tail = out ? p.clone() : p.clone().addScaledVector(dir, -len);
    g.add(k.arrow(tail, dir.multiplyScalar(len), { color: COLORS.E, head: Math.min(0.12, len * 0.5), shaft: 0.022 }));
  }
  return g;
}

/** Marker for the angle θ on the sphere surface. */
export function thetaProbe(k, thDeg, b = 1, label = '') {
  const th = (thDeg * Math.PI) / 180;
  const P = sph(b, th, 0);
  return k.group(
    k.line([[0, 0, 0], [0, 0, 1.35 * b]], { color: '#444', width: 1.5, dashed: true, dash: 0.05, gap: 0.04 }),
    k.line([[0, 0, 0], P.clone().multiplyScalar(1.35)], { color: '#444', width: 1.5, dashed: true, dash: 0.05, gap: 0.04 }),
    k.angleArc([0, 0, 0], [0, 0, 1], P, 1.22 * b, '\\theta', { color: '#444' }),
    k.sphere(P, 0.05, { color: '#111' }),
    label ? k.label(P.clone().multiplyScalar(1.5), label, { color: '#111' }) : null,
  );
}
