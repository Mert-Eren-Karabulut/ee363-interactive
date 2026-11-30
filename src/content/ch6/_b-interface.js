// Shared scene for the magnetostatic boundary conditions (lec-6-10, ex-6-12).
// Interface z = 0; medium 1 above (z > 0), medium 2 below. a_n2 = +a_z points from medium 2 into medium 1.
// Fields lie in the xz-plane; the tangential direction is a_x, a surface current flows along a_y.
import { COLORS } from '../../engine/colors.js';
import * as THREE from 'three';
import { V } from '../../engine/math.js';

export function cone(k, pos, dir, size, color) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(size * 0.5, size * 1.6, 14), new THREE.MeshBasicMaterial({ color }));
  m.position.copy(pos);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  return m;
}

export const W = 2.4; // half-width of the media blocks (x)
export const D = 1.0; // half-depth (y)
export const T = 1.7; // thickness of each medium (z)

/** Physics with H1 = 1 (normalised). mu1, mu2 relative permeabilities, a1 in degrees, Jsn in units of H1. */
export function refract(mu1, mu2, a1deg, Jsn = 0) {
  const a1 = (a1deg * Math.PI) / 180;
  const H1t = Math.sin(a1), H1n = Math.cos(a1);
  const H2t = H1t - Jsn;               // H1t − H2t = Jsn
  const H2n = (mu1 / mu2) * H1n;       // μ1H1n = μ2H2n
  const H2 = Math.hypot(H2t, H2n);
  const a2 = Math.atan2(H2t, H2n);
  return { a1, a2, H1t, H1n, H2t, H2n, H2, B1: mu1, B2: mu2 * H2, Bn: mu1 * H1n };
}

/** log-scale permeability slider helpers */
export const muParam = (id, label, value) => ({
  id, label, min: 0, max: 3, step: 0.01, value: Math.log10(value),
  format: (v) => { const m = 10 ** v; return m < 10 ? m.toFixed(2) : m < 100 ? m.toFixed(1) : m.toFixed(0); },
  hint: 'relative permeability (log scale)',
});
export const mu = (v) => 10 ** v;

/** Build the common layers. P = point on the interface where H1/H2 are drawn. */
export function interfaceLayers(k, { mu1, mu2, a1deg, Jsn = 0, Px = 0, lineY = [0, 0.75] }) {
  const f = refract(mu1, mu2, a1deg, Jsn);
  const d1 = V(Math.sin(f.a1), 0, Math.cos(f.a1));
  const d2 = V(f.H2t, 0, f.H2n).normalize();

  // ── media ──
  const media = k.group(
    // only the far walls of each block are drawn (side: 'back'), so the fields inside are never
    // washed out by a translucent near wall, from any viewing angle; the edges outline the blocks
    k.box([-W, -D, 0], [W, D, T], { color: '#b7cfee', opacity: 0.4, side: 'back', edges: '#9fb6d3', order: 0 }),
    k.box([-W, -D, -T], [W, D, 0], { color: '#b9a37a', opacity: 0.55, side: 'back', edges: '#a08a62', order: 0 }),
    k.rect([-W, -D, 0], [2 * W, 0, 0], [0, 2 * D, 0], { color: '#7a6a4f', opacity: 0.12, edges: '#6b5b3e', order: 1 }),
    k.label([-W + 0.75, -D, T - 0.25], '\\text{Medium 1: } \\mu_1', { color: '#1c4f8a' }),
    k.label([-W + 0.75, -D, -T + 0.25], '\\text{Medium 2: } \\mu_2', { color: '#5c4a2a' }),
  );
  const normal = k.group(
    k.arrow([-W + 0.35, 0, 0], [0, 0, 0.75], { color: COLORS.normal, label: '\\mathbf{a}_{n2}', head: 0.16, shaft: 0.02 }),
  );

  // ── B lines across the interface (refracted), clipped to the blocks ──
  const Blines = k.group();
  const cones = [];
  const clip = (o, dir, zlo, zhi) => {
    // segment o + t·dir, t ≥ 0, clipped to [-W,W]×[zlo,zhi] (Liang–Barsky in x,z)
    let t0 = 0, t1 = 20;
    for (const [pp, qq] of [[-dir.x, o.x + W], [dir.x, W - o.x], [-dir.z, o.z - zlo], [dir.z, zhi - o.z]]) {
      if (Math.abs(pp) < 1e-12) { if (qq < 0) return null; continue; }
      const r = qq / pp;
      if (pp < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r);
    }
    return t1 > t0 + 0.05 ? [o.clone().addScaledVector(dir, t0), o.clone().addScaledVector(dir, t1)] : null;
  };
  const spacing = 0.46;
  for (const y of lineY) {
    for (let x0 = -W - 8; x0 <= W + 8; x0 += spacing) {
      const o = V(x0 + (y ? spacing / 2 : 0), y, 0);
      const s1 = clip(o, d1, 0, T);
      const s2 = clip(o, d2.clone().negate(), -T, 0);
      const op = y ? 0.3 : 1;
      for (const [seg, dir] of [[s1, d1], [s2, d2]]) {
        if (!seg) continue;
        Blines.add(k.line(seg, { color: COLORS.B, width: y ? 1.8 : 2.6, opacity: op }));
        if (seg[0].distanceTo(seg[1]) > 0.35) cones.push([seg[0].clone().lerp(seg[1], 0.5), dir]);
      }
    }
  }
  for (const [pos, dir] of cones) Blines.add(cone(k, pos, dir, 0.1, COLORS.B));

  // ── H1, H2 at P ──
  const sH = 1.15;
  const clampL = (L) => Math.min(L, 1.6);
  const L1 = sH, L2 = clampL(sH * f.H2);
  const P = V(Px, 0, 0);
  const H = k.group(
    k.arrow(P.clone().add(V(0, 0, 0.03)), d1.clone().multiplyScalar(L1), { color: COLORS.H, label: '\\mathbf{H}_1', head: 0.2, shaft: 0.03 }),
    k.arrow(P.clone().add(V(0, 0, -0.03)).addScaledVector(d2, -L2), d2.clone().multiplyScalar(L2), { color: COLORS.H, label: '', head: 0.2, shaft: 0.03 }),
    k.label(P.clone().addScaledVector(d2, -L2 - 0.18), '\\mathbf{H}_2', { color: COLORS.H }),
    k.sphere(P, 0.04, { color: '#222' }),
    k.label(P.clone().add(V(-0.2, 0, 0.13)), 'P_1', { color: '#222', bg: 'none', size: 15 }),
    k.label(P.clone().add(V(-0.2, 0, -0.13)), 'P_2', { color: '#222', bg: 'none', size: 15 }),
  );
  // normal line through P and angle arcs
  const angles = k.group(
    k.line([P.clone().add(V(0, 0, -1.5)), P.clone().add(V(0, 0, 1.5))], { color: '#444', width: 1.5, dashed: true, dash: 0.07, gap: 0.05 }),
    f.a1 > 0.02 ? k.angleArc(P, [0, 0, 1], d1, 0.55, '\\alpha_1', { color: '#1c4f8a' }) : null,
    Math.abs(f.a2) > 0.02 ? k.angleArc(P, [0, 0, -1], d2.clone().negate(), 0.55, '\\alpha_2', { color: '#5c4a2a' }) : null,
  );

  // components: tangential along x (just above / below the interface), normal along z
  const comp = (o, v, col, lbl, off) => k.arrow(o, v, { color: col, label: lbl, head: 0.14, shaft: 0.02, labelOffset: off });
  const Ct = '#0b7285';
  const t1 = sH * f.H1t, t2 = clampL(sH * Math.abs(f.H2t)) * Math.sign(f.H2t);
  const Ht = k.group(
    Math.abs(t1) > 1e-3 ? comp(P.clone().add(V(0, 0, 0.1)), V(t1, 0, 0), Ct, 'H_{1t}') : null,
    Math.abs(t2) > 1e-3 ? comp(P.clone().add(V(0, 0, -0.1)), V(t2, 0, 0), Ct, '') : null,
    Math.abs(t2) > 1e-3 ? k.label(P.clone().add(V(t2 + 0.3 * Math.sign(t2), 0, -0.16)), 'H_{2t}', { color: Ct }) : null,
  );
  const n2 = clampL(sH * f.H2n);
  const Hn = k.group(
    comp(P.clone().add(V(0, 0, 0.03)), V(0, 0, sH * f.H1n), Ct, 'H_{1n}'),
    comp(P.clone().add(V(0, 0, -0.03 - n2)), V(0, 0, n2), Ct, ''),
    k.label(P.clone().add(V(0.0, 0, -n2 - 0.2)), 'H_{2n}', { color: Ct }),
  );
  // normal component of B (same on both sides), drawn in its own column left of P
  const Bmax = Math.max(f.B1, f.B2);
  const sB = 1.3 / Bmax;
  const Q = V(Px - 0.85, 0, 0);
  const Bn = k.group(
    k.sphere(Q, 0.035, { color: '#222' }),
    comp(Q.clone().add(V(0, 0, 0.03)), V(0, 0, sB * f.Bn), COLORS.B, 'B_{1n}'),
    comp(Q.clone().add(V(0, 0, -0.03 - sB * f.Bn)), V(0, 0, sB * f.Bn), COLORS.B, ''),
    k.label(Q.clone().add(V(0, 0, -sB * f.Bn - 0.2)), 'B_{2n}', { color: COLORS.B }),
  );
  const Bvec = k.group(
    k.arrow(P.clone().add(V(0, 0, 0.03)), d1.clone().multiplyScalar(sB * f.B1), { color: COLORS.B, label: '\\mathbf{B}_1', head: 0.2, shaft: 0.03 }),
    k.arrow(P.clone().add(V(0, 0, -0.03)).addScaledVector(d2, -sB * f.B2), d2.clone().multiplyScalar(sB * f.B2), { color: COLORS.B, head: 0.2, shaft: 0.03 }),
    k.label(P.clone().addScaledVector(d2, -sB * f.B2 - 0.18), '\\mathbf{B}_2', { color: COLORS.B }),
  );

  return { f, d1, d2, media, normal, Blines, H, angles, Ht, Hn, Bn, Bvec };
}

/** Pillbox straddling the interface at x = cx. */
export function pillbox(k, cx = -1.35) {
  const r = 0.42, h = 0.28;
  return k.group(
    k.cylinder([cx, 0, -h / 2], [cx, 0, h / 2], r, { color: COLORS.gauss, opacity: 0.35 }),
    k.line(k.circle([cx, 0, h / 2], r), { color: COLORS.gauss, width: 2.5 }),
    k.line(k.circle([cx, 0, -h / 2], r), { color: COLORS.gauss, width: 2.5 }),
    k.arrow([cx - r * 0.7, 0, h / 2], [0, 0, 0.5], { color: COLORS.normal, label: '\\mathbf{a}_{n2}', head: 0.12, shaft: 0.014 }),
    k.arrow([cx - r * 0.7, 0, -h / 2], [0, 0, -0.5], { color: COLORS.normal, label: '\\mathbf{a}_{n1}', head: 0.12, shaft: 0.014 }),
    k.label([cx + 0.15, 0, h / 2 + 0.02], '\\Delta S', { color: COLORS.gauss, offset: [30, 14] }),
    k.dimension([cx + r + 0.1, 0, -h / 2], [cx + r + 0.1, 0, h / 2], '', { color: '#444' }),
    k.label([cx + r + 0.38, 0, 0.0], '\\Delta h\\to 0', { color: '#444', size: 15 }),
  );
}

/** Rectangular path abcda in the xz-plane at x = cx (top side traversed along +x). */
export function pathABCD(k, cx = 1.35, Jsn = 0) {
  const w = 0.8, h = 0.32;
  const a = V(cx - w / 2, 0, h / 2), b = V(cx + w / 2, 0, h / 2), c = V(cx + w / 2, 0, -h / 2), d = V(cx - w / 2, 0, -h / 2);
  const col = COLORS.amp;
  const g = k.group(
    k.line([a, b, c, d, a], { color: col, width: 4, dashed: true, dash: 0.07, gap: 0.04 }),
    k.arrow(a.clone().lerp(b, 0.3), V(0.3, 0, 0), { color: col, head: 0.12, shaft: 0.015 }),
    k.arrow(c.clone().lerp(d, 0.3), V(-0.3, 0, 0), { color: col, head: 0.12, shaft: 0.015 }),
    k.label(a.clone().add(V(-0.12, 0, 0.12)), 'a', { color: col, bg: 'none' }),
    k.label(b.clone().add(V(0.12, 0, 0.12)), 'b', { color: col, bg: 'none' }),
    k.label(c.clone().add(V(0.12, 0, -0.12)), 'c', { color: col, bg: 'none' }),
    k.label(d.clone().add(V(-0.12, 0, -0.12)), 'd', { color: col, bg: 'none' }),
    k.label(a.clone().lerp(b, 0.5).add(V(0, 0, 0.2)), '\\Delta w', { color: col, size: 15 }),
    k.label(c.clone().add(V(0.42, 0, 0.16)), '\\Delta h\\to0', { color: col, size: 14 }),
  );
  return g;
}

/** Surface current sheet Js = a_y Jsn on the interface (moving dots along ±y). */
export function surfaceCurrent(k, Jsn) {
  if (Math.abs(Jsn) < 0.02) return k.group(k.label([W - 0.5, -D, 0.0], '\\mathbf{J}_s=0', { color: COLORS.J, offset: [0, -14] }));
  const g = k.group();
  for (let x = -W + 0.3; x < W; x += 0.4) {
    g.add(k.flow([[x, -D, 0.005], [x, D, 0.005]], { I: Math.sign(Jsn), count: 5, size: 0.035, speed: 0.25 + 0.5 * Math.abs(Jsn) }));
  }
  g.add(k.arrow([-1.3, -0.4, 0.02], [0, 0.7 * Math.sign(Jsn), 0], { color: COLORS.J, label: '\\mathbf{J}_s', head: 0.15, shaft: 0.025 }));
  return g;
}
