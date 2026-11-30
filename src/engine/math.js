import * as THREE from 'three';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const toV = (a) => (a instanceof THREE.Vector3 ? a.clone() : V(a[0], a[1], a[2] ?? 0));

export const PI = Math.PI;
export const EPS0 = 8.854e-12;
export const MU0 = 4e-7 * Math.PI;

/** linspace(a, b, n) inclusive */
export const linspace = (a, b, n) => Array.from({ length: n }, (_, i) => (n === 1 ? a : a + ((b - a) * i) / (n - 1)));

// ── coordinate conversions (physics convention: θ from +z, φ from +x) ──
export const cyl = (r, phi, z) => V(r * Math.cos(phi), r * Math.sin(phi), z);
export const sph = (R, theta, phi) =>
  V(R * Math.sin(theta) * Math.cos(phi), R * Math.sin(theta) * Math.sin(phi), R * Math.cos(theta));
export const toCyl = (p) => ({ r: Math.hypot(p.x, p.y), phi: Math.atan2(p.y, p.x), z: p.z });
export const toSph = (p) => {
  const R = p.length();
  return { R, theta: R === 0 ? 0 : Math.acos(THREE.MathUtils.clamp(p.z / R, -1, 1)), phi: Math.atan2(p.y, p.x) };
};

/** Unit vectors at point p. Returns {a_r, a_phi, a_z} or {a_R, a_theta, a_phi}. */
export function cylUnits(p) {
  const phi = Math.atan2(p.y, p.x);
  return { a_r: V(Math.cos(phi), Math.sin(phi), 0), a_phi: V(-Math.sin(phi), Math.cos(phi), 0), a_z: V(0, 0, 1) };
}
export function sphUnits(p) {
  const { theta, phi } = toSph(p);
  const st = Math.sin(theta), ct = Math.cos(theta), sp = Math.sin(phi), cp = Math.cos(phi);
  return { a_R: V(st * cp, st * sp, ct), a_theta: V(ct * cp, ct * sp, -st), a_phi: V(-sp, cp, 0) };
}

/** Build a cartesian vector from cylindrical components at p. */
export const fromCyl = (p, Er, Ephi, Ez) => {
  const u = cylUnits(p);
  return u.a_r.multiplyScalar(Er).add(u.a_phi.multiplyScalar(Ephi)).add(V(0, 0, Ez));
};
/** Build a cartesian vector from spherical components at p. */
export const fromSph = (p, ER, Etheta, Ephi) => {
  const u = sphUnits(p);
  return u.a_R.multiplyScalar(ER).add(u.a_theta.multiplyScalar(Etheta)).add(u.a_phi.multiplyScalar(Ephi));
};

// ── common fields (normalised constants: k = 1/(4πε0) → 1, μ0/4π → 1 unless stated) ──

/** E of point charges [{q, p:[x,y,z]}], with k = 1. */
export function pointChargesE(charges) {
  const cs = charges.map((c) => ({ q: c.q, p: toV(c.p) }));
  return (x) => {
    const E = V();
    for (const c of cs) {
      const d = x.clone().sub(c.p);
      const r = d.length();
      if (r < 1e-6) continue;
      E.addScaledVector(d, c.q / (r * r * r));
    }
    return E;
  };
}
export function pointChargesV(charges) {
  const cs = charges.map((c) => ({ q: c.q, p: toV(c.p) }));
  return (x) => cs.reduce((s, c) => s + c.q / Math.max(1e-6, x.distanceTo(c.p)), 0);
}

/** B of an infinite straight wire along direction `dir` through `p0`, current I (μ0/2π → 1). */
export function lineCurrentB(I, p0 = [0, 0, 0], dir = [0, 0, 1]) {
  const o = toV(p0), d = toV(dir).normalize();
  return (x) => {
    const rel = x.clone().sub(o);
    const perp = rel.clone().addScaledVector(d, -rel.dot(d));
    const r2 = perp.lengthSq();
    if (r2 < 1e-8) return V();
    return d.clone().cross(perp).multiplyScalar(I / r2);
  };
}

/** Numerical Biot–Savart for a polyline current path (closed or open), μ0/4π → 1. */
export function biotSavartPolyline(points, I = 1, closed = true) {
  const P = points.map(toV);
  const segs = [];
  const n = closed ? P.length : P.length - 1;
  for (let i = 0; i < n; i++) segs.push([P[i], P[(i + 1) % P.length]]);
  return (x) => {
    const B = V();
    for (const [a, b] of segs) {
      const dl = b.clone().sub(a);
      const mid = a.clone().add(b).multiplyScalar(0.5);
      const R = x.clone().sub(mid);
      const r = R.length();
      if (r < 1e-4) continue;
      B.add(dl.cross(R).multiplyScalar(I / (r * r * r)));
    }
    return B;
  };
}

/** Field of a magnetic (or electric) dipole moment m at origin, constants → 1. */
export function dipoleField(m = [0, 0, 1]) {
  const mv = toV(m);
  return (x) => {
    const r = x.length();
    if (r < 1e-6) return V();
    const rh = x.clone().divideScalar(r);
    return rh.multiplyScalar(3 * mv.dot(rh)).sub(mv).divideScalar(r * r * r);
  };
}

/** Sum several vector field functions. */
export const sumFields = (...fs) => (x) => fs.reduce((acc, f) => acc.add(f(x)), V());

/** Simple numeric integration (Simpson) of f on [a,b] with n (even) intervals. */
export function integrate(f, a, b, n = 200) {
  if (n % 2) n++;
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
}

/** Format a number for display: 3 significant digits, engineering-friendly. */
export function fmt(x, digits = 3) {
  if (!Number.isFinite(x)) return '—';
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a >= 1e-3 && a < 1e5) return Number(x.toPrecision(digits)).toString();
  const e = Math.floor(Math.log10(a));
  const m = x / 10 ** e;
  return `${Number(m.toPrecision(digits))}\\times10^{${e}}`;
}

/** Format with SI prefix, returns TeX, e.g. fmtSI(2.3e-7,'H/m') → '0.23\,\mu\text{H/m}' */
export function fmtSI(x, unit = '', digits = 3) {
  if (!Number.isFinite(x)) return '—';
  const pre = [
    [1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, '\\mu '], [1e-9, 'n'], [1e-12, 'p'], [1e-15, 'f'],
  ];
  const a = Math.abs(x);
  let [s, p] = [1, ''];
  for (const [sc, pr] of pre) if (a >= sc * 0.9999) { s = sc; p = pr; break; }
  if (a < 1e-15) { s = 1; p = ''; }
  const v = Number((x / s).toPrecision(digits));
  return `${v}\\,\\mathrm{${p}${unit}}`.replace('\\mathrm{\\mu ', '\\mu\\mathrm{');
}
