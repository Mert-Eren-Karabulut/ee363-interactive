// Shared scene parts for Examples 3-11 (conducting shell) and 3-12 (dielectric shell):
// a point charge +Q at the centre of a spherical shell Ri ≤ R ≤ Ro.
import { COLORS } from '../../engine/colors.js';
import { V } from '../../engine/math.js';
import { ballShell, cutOpen, dots, spherePoints, plot2D } from './_helpers.js';

export const ROUT = 1.6; // outer end of the drawn field lines
export const CUT = { phi0: 0, phiLen: Math.PI }; // keep the back half (y > 0); the cut face is the plane y = 0

/** Radial field-line segments in the plane y = 0 between r0 and r1, for direction indices `idx` of n. */
export function radial(k, n, r0, r1, idx, { width = 2.4, color = COLORS.E } = {}) {
  const g = k.group();
  for (const i of idx) {
    const t = (2 * Math.PI * (i + 0.5)) / n;
    const u = V(Math.cos(t), 0, Math.sin(t));
    const y = V(0, -0.03, 0);
    g.add(k.line([u.clone().multiplyScalar(r0).add(y), u.clone().multiplyScalar(r1).add(y)], { color, width }));
    const m = (r0 + r1) / 2;
    g.add(k.arrow(u.clone().multiplyScalar(m - 0.06).add(y), u.clone().multiplyScalar(0.14), { color, head: 0.1, shaft: 0.01 }));
  }
  return g;
}

/** Charges on a sphere of radius r, only where the cut-away shell would not hide them. */
export function shellDots(r, n, color, size = 0.028) {
  return dots(spherePoints(n, r, [0, 0, 0], (q) => q.y > 0.04), { r: size, color });
}

export function shellBody(k, Ri, Ro, mat, edge = '#1c7c63', cap) {
  // closed shell, cut by the plane y = 0 (front half removed) — the cut face is drawn filled
  const body = cutOpen(k, ballShell(k, Ri, Ro, mat), [{ normal: [0, -1, 0], point: [0, 0, 0] }], cap ? { cap } : {});
  return k.group(body,
    k.line(k.circle([0, -0.015, 0], Ri, [0, 1, 0], 120), { color: edge, width: 2.5 }),
    k.line(k.circle([0, -0.015, 0], Ro, [0, 1, 0], 120), { color: edge, width: 2.5 }));
}

/** Dashed Gaussian circle in the plane y = 0 with a label. */
export function gaussCircle(k, r, name, ang = -0.5) {
  return k.group(
    k.line(k.circle([0, -0.05, 0], r, [0, 1, 0], 120), { color: COLORS.gauss, width: 3, dashed: true, dash: 0.08, gap: 0.05 }),
    k.label([r * Math.cos(ang), -0.05, r * Math.sin(ang)], name, { color: COLORS.gauss }),
  );
}

/** A small graph to the right of the shell. */
export function graph(k, origin, yLabel, curves, ticks, yRange = [0, 1.45], sy = 0.55) {
  return plot2D(k, {
    origin, ex: [1, 0, 0], ey: [0, 0, 1], sx: 0.62, sy, xRange: [0, 2.3], yRange,
    xLabel: 'R', yLabel, yLabelColor: curves[0].color, labelSize: 14,
    xTicks: ticks, curves: curves.map((c) => ({ x0: 0.02, x1: 2.3, n: 300, ...c })),
  });
}
