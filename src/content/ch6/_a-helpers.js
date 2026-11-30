// Shared helpers for Chapter 6 (sections 6-2 … 6-9).
// Exact magnetostatic fields (current loop, finite solenoid / magnetized cylinder),
// 2-D plots and circuit symbols drawn in the xz-plane (seen in the 'front' view), coils.
import { COLORS } from '../../engine/colors.js';
import { V, toV } from '../../engine/math.js';

export const COPPER = '#b08d57';
export const COPPER_DARK = '#8a5a2b';

// ───────────────────────── elliptic integrals ─────────────────────────
/** Complete elliptic integrals K(m), E(m), parameter m = k² (AGM). */
export function ellipKE(m) {
  let a = 1, b = Math.sqrt(Math.max(0, 1 - m)), c = Math.sqrt(Math.max(0, m));
  let sum = 0.5 * c * c, pow = 0.5;
  for (let i = 0; i < 30 && Math.abs(c) > 1e-15; i++) {
    const an = (a + b) / 2;
    const bn = Math.sqrt(a * b);
    c = (a - b) / 2;
    pow *= 2;
    sum += pow * c * c;
    a = an; b = bn;
  }
  const K = Math.PI / (2 * a);
  return { K, E: K * (1 - sum) };
}

/** Bulirsch's generalized complete elliptic integral cel(kc, p, c, s). */
export function cel(kc, p, c, s) {
  if (kc === 0) return NaN;
  const errtol = 1e-7;
  let k = Math.abs(kc), pp = p, cc = c, ss = s, em = 1, f, g, q;
  if (p > 0) {
    pp = Math.sqrt(p);
    ss = s / pp;
  } else {
    f = kc * kc;
    q = 1 - f;
    g = 1 - pp;
    f = f - pp;
    q = q * (ss - c * pp);
    pp = Math.sqrt(f / g);
    cc = (c - ss) / g;
    ss = -q / (g * g * pp) + cc * pp;
  }
  f = cc;
  cc = cc + ss / pp;
  g = k / pp;
  ss = 2 * (ss + f * g);
  pp = g + pp;
  g = em;
  em = k + em;
  let kk = k;
  for (let i = 0; i < 40 && Math.abs(g - k) > g * errtol; i++) {
    k = 2 * Math.sqrt(kk);
    kk = k * em;
    f = cc;
    cc = cc + ss / pp;
    g = kk / pp;
    ss = 2 * (ss + f * g);
    pp = g + pp;
    g = em;
    em = k + em;
  }
  return (Math.PI / 2) * (ss + cc * em) / (em * (em + pp));
}

// ───────────────────────── exact fields (μ0 → 1) ─────────────────────────
/** [Bρ, Bz] of a circular loop of radius b in the plane z = 0, current I (μ0 = 1). Centre value I/(2b). */
export function loopBrz(b, rho, z, I = 1) {
  const s = b * b + rho * rho + z * z;
  const a2 = s - 2 * b * rho;
  const b2 = s + 2 * b * rho;
  if (a2 < 1e-10) return [0, 0];
  const beta = Math.sqrt(b2);
  const m = 1 - a2 / b2;
  const { K, E } = ellipKE(m);
  const C = I / Math.PI;
  const Bz = (C / (2 * a2 * beta)) * ((b * b - rho * rho - z * z) * E + a2 * K);
  const Br = rho < 1e-9 ? 0 : ((C * z) / (2 * a2 * beta * rho)) * (s * E - a2 * K);
  return [Br, Bz];
}

/** Field of a loop of radius b centred at (0,0,z0) with normal +z, as fn(Vector3) → Vector3. */
export function loopField(b, z0 = 0, I = 1) {
  return (x) => {
    const rho = Math.hypot(x.x, x.y);
    const [Br, Bz] = loopBrz(b, rho, x.z - z0, I);
    if (rho < 1e-9) return V(0, 0, Bz);
    return V((Br * x.x) / rho, (Br * x.y) / rho, Bz);
  };
}

/**
 * [Bρ, Bz] of a finite solenoid (current sheet) of radius a, from z = zc − L/2 to zc + L/2,
 * with sheet current density K = 1 (A/m) and μ0 = 1, i.e. in units of μ0 K (Derby & Olbert 2010).
 * Inside a long solenoid Bz → 1.  A uniformly magnetized cylinder M = a_z M0 is the same with K = M0.
 */
export function solenoidBrz(a, L, rho, z, zc = 0) {
  const B0 = 1 / Math.PI;
  const zp = z - zc + L / 2, zm = z - zc - L / 2;
  const gam = (a - rho) / (a + rho);
  const term = (xi) => {
    const d = Math.sqrt(xi * xi + (rho + a) * (rho + a));
    const alpha = a / d, beta = xi / d;
    const kc = Math.sqrt((xi * xi + (a - rho) * (a - rho)) / (xi * xi + (a + rho) * (a + rho)));
    if (kc < 1e-9) return [0, 0];
    return [alpha * cel(kc, 1, 1, -1), beta * cel(kc, gam * gam, 1, gam)];
  };
  const [rp, zP] = term(zp), [rm, zM] = term(zm);
  return [B0 * (rp - rm), B0 * (a / (a + rho)) * (zP - zM)];
}

/** Uniformly magnetized cylinder (radius b, length L, centred at zc) — B and H, in units μ0M0 = 1 and M0 = 1. */
export function magnetizedCylinder(b, L, zc = 0) {
  const inside = (x) => Math.hypot(x.x, x.y) < b && Math.abs(x.z - zc) < L / 2;
  const B = (x) => {
    const rho = Math.hypot(x.x, x.y);
    const [Br, Bz] = solenoidBrz(b, L, rho, x.z, zc);
    if (rho < 1e-9) return V(0, 0, Bz);
    return V((Br * x.x) / rho, (Br * x.y) / rho, Bz);
  };
  const H = (x) => {
    const v = B(x);
    if (inside(x)) v.z -= 1;
    return v;
  };
  return { B, H, inside };
}

/** Infinite-wire B along +z through (x0, y0), in units μ0 I / 2π = 1. */
export function wireB(x0 = 0, y0 = 0, I = 1) {
  return (x) => {
    const dx = x.x - x0, dy = x.y - y0;
    const r2 = dx * dx + dy * dy;
    if (r2 < 1e-10) return V();
    return V((-I * dy) / r2, (I * dx) / r2, 0);
  };
}

// ───────────────────────── drawing helpers ─────────────────────────
/** Dashed Ampèrian path. */
export function ampPath(k, pts, o = {}) {
  return k.line(pts, { color: COLORS.amp, width: o.width ?? 4, dashed: true, dash: o.dash ?? 0.09, gap: o.gap ?? 0.06 });
}

/** Points of a helix around the segment p0 → p1 (radius r, `turns` turns). Right-handed about p1 − p0. */
export function helix(p0, p1, r, turns, perTurn = 20) {
  const a = toV(p0), b = toV(p1);
  const ax = b.clone().sub(a);
  const len = ax.length();
  const n = ax.clone().normalize();
  const t0 = Math.abs(n.x) < 0.9 ? V(1, 0, 0) : V(0, 1, 0);
  const u = t0.addScaledVector(n, -t0.dot(n)).normalize();
  const w = n.clone().cross(u);
  const N = Math.max(2, Math.round(turns * perTurn));
  const out = [];
  for (let i = 0; i <= N; i++) {
    const s = i / N, t = 2 * Math.PI * turns * s;
    out.push(a.clone().addScaledVector(n, s * len).addScaledVector(u, r * Math.cos(t)).addScaledVector(w, r * Math.sin(t)));
  }
  return out;
}

/** A 2-D plot drawn in the vertical plane y = y0 (seen in the front view). */
export function plot2D(k, o) {
  const [ox, oz] = o.origin; // lower-left corner in scene coordinates (x, z)
  const y0 = o.y ?? 0;
  const { w, h } = o;
  const [x0, x1] = o.x, [v0, v1] = o.v;
  const col = o.axisColor ?? '#555';
  const P = (x, v) => V(ox + ((x - x0) / (x1 - x0)) * w, y0, oz + ((v - v0) / (v1 - v0)) * h);
  const g = k.group();
  // axes through the origin of data if inside the range, otherwise along the borders
  const xa = x0 <= 0 && x1 >= 0 ? 0 : x0;
  const va = v0 <= 0 && v1 >= 0 ? 0 : v0;
  g.add(k.line([P(x0, va), P(x1, va)], { color: col, width: 2 }));
  g.add(k.line([P(xa, v0), P(xa, v1)], { color: col, width: 2 }));
  if (o.xlabel) g.add(k.label(P(x1, va).add(V(0.12, 0, 0)), o.xlabel, { color: col, offset: [14, 0] }));
  if (o.vlabel) g.add(k.label(P(xa, v1).add(V(0, 0, 0.1)), o.vlabel, { color: o.vlabelColor ?? col, offset: [0, -8] }));
  const api = {
    group: g,
    P,
    curve(f, a, b, opts = {}) {
      const n = opts.n ?? 160;
      const pts = [];
      for (let i = 0; i <= n; i++) {
        const x = a + ((b - a) * i) / n;
        const v = f(x);
        if (Number.isFinite(v)) pts.push(P(x, Math.max(v0 - 0.05 * (v1 - v0), Math.min(v1, v))));
      }
      const l = k.line(pts, { color: opts.color ?? COLORS.B, width: opts.width ?? 4, dashed: opts.dashed, dash: opts.dash ?? 0.06, gap: opts.gap ?? 0.04 });
      g.add(l);
      return l;
    },
    poly(pts, opts = {}) {
      const l = k.line(pts.map(([x, v]) => P(x, v)), { color: opts.color ?? COLORS.B, width: opts.width ?? 4, dashed: opts.dashed, dash: opts.dash ?? 0.06, gap: opts.gap ?? 0.04 });
      g.add(l);
      return l;
    },
    tickX(x, tex, opts = {}) {
      g.add(k.line([P(x, va), P(x, va).add(V(0, 0, -0.05))], { color: col, width: 2 }));
      if (tex) g.add(k.label(P(x, va).add(V(0, 0, -0.13)), tex, { color: opts.color ?? col, size: opts.size ?? 15, bg: 'none' }));
    },
    tickV(v, tex, opts = {}) {
      g.add(k.line([P(xa, v), P(xa, v).add(V(-0.05, 0, 0))], { color: col, width: 2 }));
      if (tex) g.add(k.label(P(xa, v).add(V(-0.1, 0, 0)), tex, { color: opts.color ?? col, size: opts.size ?? 15, offset: [-16, 0], bg: 'none' }));
    },
    dot(x, v, color = '#222', r = 0.035) {
      const s = k.sphere(P(x, v), r, { color });
      g.add(s);
      return s;
    },
  };
  return api;
}

/** Zig-zag resistor (reluctance) symbol between a and b, drawn in the xz-plane. */
export function resistor(k, a, b, o = {}) {
  const A = toV(a), B = toV(b);
  const d = B.clone().sub(A);
  const len = d.length();
  const t = d.clone().normalize();
  const nrm = V(-t.z, 0, t.x); // perpendicular in the xz-plane
  const lead = len * 0.22, zl = len - 2 * lead, nz = 6, amp = o.amp ?? 0.09;
  const pts = [A.clone(), A.clone().addScaledVector(t, lead)];
  for (let i = 0; i < nz; i++) pts.push(A.clone().addScaledVector(t, lead + ((i + 0.5) / nz) * zl).addScaledVector(nrm, (i % 2 ? -1 : 1) * amp));
  pts.push(A.clone().addScaledVector(t, lead + zl), B.clone());
  const g = k.group(k.line(pts, { color: o.color ?? '#333', width: o.width ?? 3 }));
  if (o.label) g.add(k.label(A.clone().add(B).multiplyScalar(0.5).addScaledVector(nrm, o.labelSide ?? 0.32), o.label, { color: o.labelColor ?? '#333', bg: o.bg }));
  return g;
}

/** Source symbol (circle with + and −) centred at c in the xz-plane; `up` = + on top. */
export function source(k, c, r = 0.16, o = {}) {
  const C = toV(c);
  const s = o.up === false ? -1 : 1;
  const g = k.group(k.line(k.circle(C, r, [0, 1, 0], 48), { color: o.color ?? '#333', width: o.width ?? 3 }));
  g.add(k.label(C.clone().add(V(0, 0, s * r * 0.48)), '+', { plain: true, bg: 'none', color: o.color ?? '#333', size: 17 }));
  g.add(k.label(C.clone().add(V(0, 0, -s * r * 0.5)), '−', { plain: true, bg: 'none', color: o.color ?? '#333', size: 17 }));
  if (o.label) g.add(k.label(C.clone().add(V(o.labelSide ?? -0.42, 0, 0)), o.label, { color: o.labelColor ?? '#333', bg: o.bg }));
  return g;
}

/** Circular arrow (loop flux / current) in the xz-plane, centred at c, radius r, counter-clockwise if ccw (seen from front). */
export function circArrow(k, c, r, o = {}) {
  const C = toV(c);
  const a0 = o.from ?? 0.35 * Math.PI, a1 = o.to ?? 2.15 * Math.PI;
  const dir = o.ccw === false ? -1 : 1;
  const pts = [];
  for (let i = 0; i <= 60; i++) {
    const t = a0 + ((a1 - a0) * i) / 60;
    pts.push(C.clone().add(V(r * Math.cos(dir * t), 0, r * Math.sin(dir * t))));
  }
  const col = o.color ?? '#333';
  const last = pts[pts.length - 1], prev = pts[pts.length - 3];
  const g = k.group(k.line(pts, { color: col, width: o.width ?? 3 }));
  g.add(k.arrow(prev, last.clone().sub(prev).normalize().multiplyScalar(0.16), { color: col, head: 0.16, shaft: 0.001 }));
  if (o.label) g.add(k.label(C, o.label, { color: col, bg: o.bg }));
  return g;
}

/** Subdivide a polyline so that tubes/wires through it keep straight sides and sharp corners. */
export function densify(pts, perSeg = 24) {
  const P = pts.map(toV);
  const out = [];
  for (let i = 0; i < P.length - 1; i++) {
    for (let j = 0; j < perSeg; j++) out.push(P[i].clone().lerp(P[i + 1], j / perSeg));
  }
  out.push(P[P.length - 1].clone());
  return out;
}
