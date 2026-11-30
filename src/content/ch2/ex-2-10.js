// Example 2-10 (Cheng) — a point given in spherical coordinates, located in Cartesian and cylindrical coordinates.
import { COLORS } from '../../engine/colors.js';
import { V, fmt } from '../../engine/math.js';
import { paramSurface, deg } from './_helpers.js';

const SC = 0.25; // scene units per metre (R = 8 → 2)

function coords(p) {
  const t = deg(p.th), f = deg(p.ph);
  const x = p.R * Math.sin(t) * Math.cos(f), y = p.R * Math.sin(t) * Math.sin(f), z = p.R * Math.cos(t);
  return { t, f, x, y, z, r: p.R * Math.sin(t) };
}
const isBook = (p) => p.R === 8 && p.th === 120 && p.ph === 330;

export default {
  id: '2-10',
  section: '2-4',
  title: 'A point in spherical, Cartesian and cylindrical coordinates',
  source: 'book',
  bookPage: 34,
  statement: `The position of a point $P$ in spherical coordinates is $(8,\\,120^\\circ,\\,330^\\circ)$.

Specify its location (a) in Cartesian coordinates, and (b) in cylindrical coordinates.`,
  params: [
    { id: 'R', label: 'R', min: 1, max: 9, step: 0.5, value: 8 },
    { id: 'th', label: '\\theta', min: 0, max: 180, step: 5, value: 120, unit: '^\\circ' },
    { id: 'ph', label: '\\phi', min: 0, max: 360, step: 5, value: 330, unit: '^\\circ' },
  ],
  camera: { position: [-2.6, -5.4, 2.2], target: [0.4, -0.2, -0.4] },

  build(k, p) {
    const { t, f, x, y, z, r } = coords(p);
    const P = V(x, y, z).multiplyScalar(SC);
    const Rs = p.R * SC, rs = r * SC;
    const S = (RR, tt, ff) => V(RR * Math.sin(tt) * Math.cos(ff), RR * Math.sin(tt) * Math.sin(ff), RR * Math.cos(tt));
    const surf = (c, o = 0.14) => ({ color: c, opacity: o, depthWrite: false });

    const pt = k.group(k.sphere(P, 0.07, { color: '#222' }), k.label(P, 'P', { offset: [22, 14] }));
    const sph = k.group(
      paramSurface(k, (tt, ff) => S(Rs, tt, ff), [0, Math.PI], [0, 2 * Math.PI], [32, 64], surf('#1c7ed6', 0.08)),
      paramSurface(k, (s, ff) => S(s, t, ff), [0, Rs + 0.4], [0, 2 * Math.PI], [3, 64], surf('#f08c00', 0.16)),
      paramSurface(k, (s, tt) => S(s, tt, f), [0, Rs + 0.4], [0, Math.PI], [2, 36], surf('#2f9e44', 0.16)),
      k.line(k.curve((tt) => S(Rs + 0.4, tt, f), 0, Math.PI, 40), { color: '#2f9e44', width: 1.5 }),
      k.line(k.circle([0, 0, (Rs + 0.4) * Math.cos(t)], (Rs + 0.4) * Math.sin(t)), { color: '#e67700', width: 1.5 }),
      k.line([V(0, 0, 0), P], { color: '#444', width: 2 }),
      k.angleArc(V(0, 0, 0), V(0, 0, 1), P, 0.45, '\\theta', { color: '#444' }),
      k.line(k.curve((u) => V(0.55 * Math.cos(u * f), 0.55 * Math.sin(u * f), 0), 0, 1, 72), { color: '#444', width: 2 }),
      k.line([V(0, 0, 0), V(Rs * Math.cos(f), Rs * Math.sin(f), 0)], { color: '#444', width: 1.2, dashed: true, dash: 0.06, gap: 0.05 }),
      k.label(V(0.75 * Math.cos(f / 2), 0.75 * Math.sin(f / 2), 0), '\\phi', { color: '#444' }),
      k.label(P.clone().multiplyScalar(0.55), 'R', { color: '#444', offset: [-16, -10] }),
      k.label(S(Rs + 0.4, t, f + 2.4), '\\theta=' + p.th + '^\\circ', { color: '#e67700', size: 15 }),
      k.label(S(Rs + 0.4, 1.0, f), '\\phi=' + p.ph + '^\\circ', { color: '#2f9e44', size: 15 }),
    );

    const dash = { color: '#555', width: 1.8, dashed: true, dash: 0.07, gap: 0.05 };
    const xs = x * SC, ys = y * SC, zs = z * SC;
    const B = isBook(p);
    const cart = k.group(
      k.line([P, V(xs, ys, 0)], dash), k.line([V(xs, ys, 0), V(xs, 0, 0)], dash), k.line([V(xs, ys, 0), V(0, ys, 0)], dash),
      k.line([P, V(0, 0, zs)], dash),
      k.label(V(xs, 0, 0), 'x=' + (B ? '6' : fmt(x)), { color: COLORS.ax.x, offset: [0, 18] }),
      k.label(V(0, ys, 0), 'y=' + (B ? '-2\\sqrt3' : fmt(y)), { color: COLORS.ax.y, offset: [-26, 10] }),
      k.label(V(0, 0, zs), 'z=' + (B ? '-4' : fmt(z)), { color: COLORS.ax.z, offset: [-30, 0] }),
    );

    const cyl = k.group(
      k.cylinder([0, 0, Math.min(0, zs) - 0.3], [0, 0, Math.max(0, zs) + 0.3], rs, { open: true, ...surf('#7048e8', 0.12), segments: 72 }),
      k.line(k.circle([0, 0, zs], rs), { color: '#7048e8', width: 1.5 }),
      k.line([V(0, 0, zs), P], { color: '#7048e8', width: 3 }),
      k.label(V(xs / 2, ys / 2, zs), 'r=' + (B ? '4\\sqrt3' : fmt(r)), { color: '#7048e8', offset: [0, 18] }),
      k.label(V(0, 0, zs), 'z=' + (B ? '-4' : fmt(z)), { color: COLORS.ax.z, offset: [-30, 0] }),
    );

    const ar = V(Math.cos(f), Math.sin(f), 0);
    const aR = P.clone().normalize();
    const vec = k.group(
      k.arrow(V(0, 0, 0), P, { color: COLORS.E, shaft: 0.035 }),
      k.label(P.clone().multiplyScalar(0.5), '\\overrightarrow{OP}', { color: COLORS.E, offset: [24, 12] }),
      k.arrow(P, aR.clone().multiplyScalar(0.7), { color: COLORS.ax.x, shaft: 0.025, head: 0.14, label: '\\mathbf{a}_R' }),
      k.arrow(P, ar.clone().multiplyScalar(0.7), { color: '#7048e8', shaft: 0.025, head: 0.14, label: '\\mathbf{a}_r' }),
    );

    return { axes: k.axes({ length: 2.4, negative: true }), pt, sph, cart, cyl, vec };
  },

  steps: [
    {
      title: 'The given point',
      text: '$R=8$: a sphere about the origin. $\\theta=120^\\circ$: a cone opening *downward* about the $z$-axis. $\\phi=330^\\circ$: a half-plane, $30^\\circ$ below the $xz$-plane. $P$ is where they meet. (Drawn at 1/4 scale.)',
      show: ['axes', 'pt', 'sph'],
    },
    {
      title: '(a) Cartesian coordinates',
      text: 'Project $P$ onto the axes with Eqs. (2-69):',
      math: '\\begin{gathered}x=8\\sin120^\\circ\\cos330^\\circ=6\\\\ y=8\\sin120^\\circ\\sin330^\\circ=-2\\sqrt3\\\\ z=8\\cos120^\\circ=-4\\end{gathered}',
      show: ['axes', 'pt', 'cart'],
      view: { position: [-1.6, -4.6, 1.8], target: [0.6, -0.3, -0.5] },
    },
    {
      title: '(b) Cylindrical coordinates',
      text: 'Directly from the spherical values (Eqs. 2-71): the distance from the $z$-axis is $r=R\\sin\\theta$, the angle $\\phi$ is the same, and $z=R\\cos\\theta$.',
      math: '\\begin{gathered}r=R\\sin\\theta=8\\sin120^\\circ=4\\sqrt3\\\\ \\phi=330^\\circ,\\qquad z=R\\cos\\theta=-4\\end{gathered}',
      show: ['axes', 'pt', 'cyl'],
      view: 'home',
    },
    {
      title: 'The position vector',
      text: 'The same vector $\\overrightarrow{OP}$ in the three systems. In cylindrical coordinates $\\phi=330^\\circ$ does not appear explicitly — it is hidden in the direction of $\\mathbf{a}_r$; in spherical coordinates both angles are hidden in $\\mathbf{a}_R$.',
      math: '\\begin{gathered}\\overrightarrow{OP}=\\mathbf{a}_x6-\\mathbf{a}_y2\\sqrt3-\\mathbf{a}_z4\\\\=\\mathbf{a}_r4\\sqrt3-\\mathbf{a}_z4=\\mathbf{a}_R8\\end{gathered}',
      show: ['axes', 'pt', 'vec', 'cart'],
    },
  ],

  results(p) {
    const { x, y, z, r } = coords(p);
    return [
      { label: '(x,y,z)', value: `(${fmt(x)},\\,${fmt(y)},\\,${fmt(z)})` },
      { label: '(r,\\phi,z)', value: `(${fmt(r)},\\,${p.ph}^\\circ,\\,${fmt(z)})` },
      { label: '(R,\\theta,\\phi)', value: `(${p.R},\\,${p.th}^\\circ,\\,${p.ph}^\\circ)` },
    ];
  },

  answer: '(a) $P(6,\\,-2\\sqrt3,\\,-4)$, i.e. $\\overrightarrow{OP}=\\mathbf{a}_x6-\\mathbf{a}_y2\\sqrt3-\\mathbf{a}_z4$.\n\n(b) $P(4\\sqrt3,\\,330^\\circ,\\,-4)$, i.e. $\\overrightarrow{OP}=\\mathbf{a}_r4\\sqrt3-\\mathbf{a}_z4$.',
};
