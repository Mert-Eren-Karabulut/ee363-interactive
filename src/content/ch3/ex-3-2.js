// Example 3-2 (Cheng) — the field inside a uniformly charged thin spherical shell is zero:
// (a) by Gauss's law, (b) by pairs of elementary cones (solid angle argument).
import { COLORS } from '../../engine/colors.js';
import { V } from '../../engine/math.js';
import { fan, spherePoints, dots } from './_helpers.js';

const B = 1.3; // shell radius
const BETA = 0.13; // half-angle of the (exaggerated) elementary cone

function geom(p) {
  const P = V(p.d * B * Math.cos(0.5), 0, p.d * B * Math.sin(0.5) * 0.6);
  const a = (p.ang * Math.PI) / 180;
  const u = V(Math.cos(a), 0, Math.sin(a));
  const hit = (dir) => {
    const pu = P.dot(dir);
    const t = -pu + Math.sqrt(pu * pu - P.lengthSq() + B * B);
    return { t, X: P.clone().addScaledVector(dir, t) };
  };
  const h1 = hit(u), h2 = hit(u.clone().negate());
  const cosA = Math.abs(h1.X.clone().normalize().dot(u)); // same at both ends of the chord
  return { P, u, h1, h2, cosA };
}

export default {
  id: '3-2',
  section: '3-3',
  title: 'Field inside a charged spherical shell',
  source: 'book',
  statement: `A total charge $Q$ is put on a thin spherical shell of radius $b$. Determine the electric field intensity at an arbitrary point inside the shell.

Solve it in two ways: (a) with Gauss's law, (b) with Coulomb's law and pairs of elementary cones. Move the point $P$ and turn the cones with the sliders.`,

  params: [
    { id: 'd', label: 'OP/b', min: 0, max: 0.85, step: 0.01, value: 0.55, hint: 'position of P' },
    { id: 'ang', label: '\\text{cone axis}', min: -80, max: 80, step: 1, value: 20, unit: '^\\circ' },
  ],
  camera: { position: [0.5, -5.4, 1.1], target: [0, 0, 0] },

  build(k, p) {
    const { P, u, h1, h2, cosA } = geom(p);
    const shell = k.group(
      k.sphere([0, 0, 0], B, { color: COLORS.pos, opacity: 0.1, depthWrite: false }),
      k.line(k.circle([0, 0, 0], B, [0, 1, 0], 140), { color: COLORS.pos, width: 2.2 }),
      dots(spherePoints(120, B, [0, 0, 0], (q) => q.y > 0.15), { r: 0.025, color: COLORS.pos, opacity: 0.7 }),
      k.label([-B * 0.75, 0, B * 0.82], '\\rho_s=\\frac{Q}{4\\pi b^2}', { color: COLORS.pos }),
      k.sphere([0, 0, 0], 0.035, { color: '#222' }), k.label([0, 0, 0], 'O', { color: '#222', offset: [-14, 12] }),
      k.dimension([0, 0, 0], [B * Math.cos(-2.3), 0, B * Math.sin(-2.3)], 'b', { color: '#444' }),
    );
    const pt = k.group(k.sphere(P, 0.05, { color: '#222' }), k.label(P, 'P', { color: '#222', offset: [14, -14] }));
    const gauss = k.group(
      k.sphere(P, 0.42, { color: COLORS.gauss, opacity: 0.25, depthWrite: false }),
      k.line(k.circle(P, 0.42, [0, 1, 0], 80), { color: COLORS.gauss, width: 2.5 }),
      k.label(P.clone().add(V(-0.3, 0, -0.42)), 'S', { color: COLORS.gauss, offset: [-12, 12] }),
    );

    // elementary double cone: generators and the patches ds1, ds2 on the shell
    const e1 = Math.abs(u.z) < 0.9 ? u.clone().cross(V(0, 0, 1)).normalize() : u.clone().cross(V(1, 0, 0)).normalize();
    const e2 = u.clone().cross(e1).normalize();
    const ring = (sgn) => {
      const pts = [];
      for (let i = 0; i < 24; i++) {
        const t = (2 * Math.PI * i) / 24;
        const dir = u.clone().multiplyScalar(sgn * Math.cos(BETA)).addScaledVector(e1, Math.sin(BETA) * Math.cos(t)).addScaledVector(e2, Math.sin(BETA) * Math.sin(t)).normalize();
        const pu = P.dot(dir);
        pts.push(P.clone().addScaledVector(dir, -pu + Math.sqrt(pu * pu - P.lengthSq() + B * B)));
      }
      return pts;
    };
    const r1 = ring(1), r2 = ring(-1);
    const gen = (pts) => [0, 6, 12, 18].map((i) => k.line([P, pts[i]], { color: COLORS.diff, width: 1.6, opacity: 0.8 }));
    const cones = k.group(
      fan(k, r1, { color: COLORS.diff, opacity: 0.85 }), fan(k, r2, { color: COLORS.diff, opacity: 0.85 }),
      k.line([...r1, r1[0]], { color: COLORS.diff, width: 2 }), k.line([...r2, r2[0]], { color: COLORS.diff, width: 2 }),
      ...gen(r1), ...gen(r2),
      k.line([h1.X, h2.X], { color: '#666', width: 1.5, dashed: true, dash: 0.06, gap: 0.05 }),
      k.label(h1.X.clone().multiplyScalar(1.1), 'ds_1', { color: COLORS.diff }),
      k.label(h2.X.clone().multiplyScalar(1.1), 'ds_2', { color: COLORS.diff }),
      // r and dΩ labels above the chord, the dE labels (next step) below it
      k.label(P.clone().lerp(h1.X, 0.6), 'r_1', { color: '#444', offset: [0, 20] }),
      k.label(P.clone().lerp(h2.X, 0.55), 'r_2', { color: '#444', offset: [0, 20] }),
      k.label(P.clone().addScaledVector(u, -0.24), 'd\\Omega', { color: COLORS.diff, offset: [0, 22] }),
    );
    // contributions at P: equal and opposite
    const L = 0.45;
    const dE = k.group(
      k.arrow(P, u.clone().multiplyScalar(-L), { color: COLORS.E, glow: true, head: 0.14, shaft: 0.03, label: 'd\\mathbf{E}_1', labelOffset: [0, -22] }),
      k.arrow(P, u.clone().multiplyScalar(L), { color: COLORS.E, glow: true, head: 0.14, shaft: 0.03, label: 'd\\mathbf{E}_2', labelOffset: [0, -22] }),
    );
    // angle α between the chord and the normal at ds1
    const n1 = h1.X.clone().normalize();
    const alpha = k.group(
      k.line([h1.X, h1.X.clone().addScaledVector(n1, 0.45)], { color: COLORS.normal, width: 2 }),
      k.angleArc(h1.X, n1, u, 0.3, '\\alpha', { color: COLORS.normal }),
      k.line([h2.X, h2.X.clone().addScaledVector(h2.X.clone().normalize(), 0.45)], { color: COLORS.normal, width: 2 }),
      k.angleArc(h2.X, h2.X.clone().normalize(), u.clone().negate(), 0.3, '\\alpha', { color: COLORS.normal }),
    );
    void cosA;
    return { axes: k.axes({ length: 0.5, origin: [-B - 0.5, 0, -B] }), shell, pt, gauss, cones, dE, alpha };
  },

  steps: [
    {
      title: 'A charged thin shell',
      text: 'The charge spreads uniformly over the shell. What is $\\mathbf{E}$ at a point $P$ inside?',
      math: '\\rho_s=\\frac{Q}{4\\pi b^2}',
      show: ['axes', 'shell', 'pt'],
    },
    {
      title: "(a) Gauss's law",
      text: 'Draw any closed surface $S$ inside the hollow shell. It encloses no charge, and since the surface is arbitrary, $\\mathbf{E}=0$ everywhere inside.',
      math: '\\oint_S\\mathbf{E}\\cdot d\\mathbf{s}=\\frac{Q_{\\text{enc}}}{\\epsilon_0}=0\\;\\Rightarrow\\;\\mathbf{E}=0',
      add: ['gauss'],
      style: { shell: { opacity: 0.6 } },
    },
    {
      title: '(b) A pair of elementary cones',
      text: 'Cones of solid angle $d\\Omega$ with vertex at $P$ extend both ways and cut the shell in $ds_1$ and $ds_2$, at distances $r_1$ and $r_2$ (the cones are exaggerated here).',
      show: ['axes', 'shell', 'pt', 'cones'],
      style: { shell: { opacity: 0.6 } },
    },
    {
      title: 'Their fields at $P$',
      text: 'The two patches push a positive test charge in opposite directions:',
      math: 'dE=\\frac{\\rho_s}{4\\pi\\epsilon_0}\\Big(\\frac{ds_1}{r_1^2}-\\frac{ds_2}{r_2^2}\\Big)',
      add: ['dE'],
      style: { shell: { opacity: 0.5 }, cones: { opacity: 0.55 } },
    },
    {
      title: 'Same solid angle on both sides',
      text: 'The chord makes the same angle $\\alpha$ with the normal at both ends. So the two terms are equal and the pair contributes nothing. Every pair cancels: $\\mathbf{E}=0$.',
      math: '\\begin{aligned}d\\Omega&=\\frac{ds_1}{r_1^2}\\cos\\alpha=\\frac{ds_2}{r_2^2}\\cos\\alpha\\\\ dE&=\\frac{\\rho_s}{4\\pi\\epsilon_0}\\Big(\\frac{d\\Omega}{\\cos\\alpha}-\\frac{d\\Omega}{\\cos\\alpha}\\Big)=0\\end{aligned}',
      add: ['alpha'],
      style: { shell: { opacity: 0.5 } },
    },
    {
      title: 'It works only for $1/R^2$',
      text: 'If the exponent in Coulomb\'s law were not exactly 2, the geometric relation would not cancel the distances and $\\mathbf{E}$ inside would not vanish (see the live values). Measuring the field inside a charged shell is how the inverse-square law has been tested.',
      math: '\\frac{dE_1}{dE_2}=\\frac{ds_1/r_1^{n}}{ds_2/r_2^{n}}=\\Big(\\frac{r_1}{r_2}\\Big)^{2-n}',
    },
  ],

  results(p) {
    const { h1, h2 } = geom(p);
    const r1 = h1.t / B, r2 = h2.t / B;
    return [
      { label: 'r_1/b,\\ r_2/b', value: `${r1.toFixed(3)},\\ ${r2.toFixed(3)}` },
      { label: 'ds_1/ds_2=r_1^2/r_2^2', value: ((r1 * r1) / (r2 * r2)).toFixed(3) },
      { label: 'dE_1/dE_2\\ (n=2)', value: '1' },
      { label: 'dE_1/dE_2\\ (n=2.1)', value: Math.pow(r1 / r2, -0.1).toFixed(4) },
    ];
  },

  answer: '$\\mathbf{E}=0$ everywhere inside the shell — by Gauss\'s law in one line, or because the contributions of every pair of elementary cones cancel exactly (a consequence of the inverse-square law).',
};
