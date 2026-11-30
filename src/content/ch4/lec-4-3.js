// Lecture 4-3 — Uniqueness of electrostatic solutions.
// Numerical illustration: Laplace's equation in a 2-D region (grounded box S0 with two conductors
// S1, S2 at fixed potentials) is relaxed from two very different starting guesses. Both converge to
// the same V; their difference Vd = V1 − V2 obeys Laplace's equation with Vd = 0 on all boundaries.
import { COLORS } from '../../engine/colors.js';
import { fmt } from '../../engine/math.js';
import { relaxLaplace, gridSampler, surfaceGrid } from './_helpers.js';

const L = 2; // box half-size
const NG = 61; // grid points per side
const C1 = { x: -0.8, y: 0.35, r: 0.45, V: 1 };
const C2 = { x: 0.85, y: -0.45, r: 0.38, V: -0.6 };

let cache = null;
function solve(iters) {
  if (cache && cache.iters === iters) return cache.res;
  const h = (2 * L) / (NG - 1);
  const X = (i) => -L + i * h, Y = (j) => -L + j * h;
  const fixed = (i, j) => {
    const x = X(i), y = Y(j);
    if (i === 0 || j === 0 || i === NG - 1 || j === NG - 1) return 0;
    if ((x - C1.x) ** 2 + (y - C1.y) ** 2 <= C1.r ** 2) return C1.V;
    if ((x - C2.x) ** 2 + (y - C2.y) ** 2 <= C2.r ** 2) return C2.V;
    return null;
  };
  // guess 1: zero; guess 2: a wild, smooth-ish function
  const g2 = (i, j) => 1.4 * Math.sin(3.1 * X(i) + 1.3) * Math.cos(2.3 * Y(j) - 0.4) + 0.6 * Math.sin(7 * X(i) * Y(j));
  const V1 = relaxLaplace(NG, NG, fixed, { iters, init: () => 0 });
  const V2 = relaxLaplace(NG, NG, fixed, { iters, init: g2 });
  const Vd = V1.map((v, i) => v - V2[i]);
  let maxd = 0;
  for (const v of Vd) maxd = Math.max(maxd, Math.abs(v));
  cache = { iters, res: { V1, V2, Vd, maxd } };
  return cache.res;
}

export default {
  section: '4-3',
  title: 'Uniqueness of Electrostatic Solutions',
  statement: `**Uniqueness theorem:** a solution of Poisson’s equation (Laplace’s equation is a special case) that satisfies the given boundary conditions is the *only* solution — no matter how it was found, even by intelligent guessing.

Scene: a grounded box $S_o$ encloses two conductors, $S_1$ at $V=1$ and $S_2$ at $V=-0.6$ (cross-section; height = $V$). Laplace’s equation is solved by relaxation from two very different initial guesses. Drag the iteration slider: both converge to the same $V$, and their difference $V_d$ goes to zero.`,
  keyEquations: [
    { tex: 'V_d=V_1-V_2,\\qquad \\nabla^2V_d=0', note: 'difference of two assumed solutions (4-30, 4-31); $V_d=0$ on the conductors' },
    { tex: '\\nabla\\cdot(V_d\\nabla V_d)=V_d\\nabla^2V_d+|\\nabla V_d|^2', note: 'vector identity (4-33)' },
    { tex: '\\oint_S(V_d\\nabla V_d)\\cdot\\mathbf{a}_n\\,ds=\\int_\\tau|\\nabla V_d|^2\\,dv', note: 'divergence theorem (4-34)' },
    { tex: '\\int_\\tau|\\nabla V_d|^2\\,dv=0\\;\\Rightarrow\\;V_1=V_2', note: '(4-35): $V_d$ is constant, and zero on the conductors' },
  ],
  params: [
    { id: 'it', label: '\\text{iterations}', min: 0, max: 300, step: 5, value: 300, format: (v) => String(v) },
  ],
  camera: { position: [4.0, -5.2, 4.0], target: [0, 0, 0] },

  build(k, p) {
    const { V1, V2, Vd } = solve(p.it);
    const zs = 1.1;
    const samp = (G) => gridSampler(G, NG, NG, [-L, L], [-L, L]);
    // opaque surface + a light grid (the V ≈ 0 parts are white and would vanish into the background)
    const surf = (G, map = 'diverging', range = [-1, 1]) => k.group(
      k.surfacePlot(samp(G), { x: [-L, L], y: [-L, L], n: [NG - 1, NG - 1], zScale: zs, map, range, opacity: 1 }),
      surfaceGrid(k, samp(G), { x: [-L, L], y: [-L, L], nx: 12, ny: 12, zScale: zs, z0: 0.008, color: '#495057', opacity: 0.3, width: 1, res: 90 }),
    );
    const outlines = k.group(
      k.line([[-L, -L, 0], [L, -L, 0], [L, L, 0], [-L, L, 0], [-L, -L, 0]], { color: '#495057', width: 3 }),
      k.line(k.circle([C1.x, C1.y, 0], C1.r, [0, 0, 1], 80), { color: '#495057', width: 3 }),
      k.line(k.circle([C2.x, C2.y, 0], C2.r, [0, 0, 1], 80), { color: '#495057', width: 3 }),
      k.label([L - 0.3, -L - 0.25, 0], 'S_o:\\ V=0', { color: '#333' }),
      k.label([C1.x, C1.y - C1.r - 0.25, 0], 'S_1:\\ V=1', { color: '#333' }),
      k.label([C2.x, C2.y - C2.r - 0.25, 0], 'S_2:\\ V=-0.6', { color: '#333' }),
    );
    const posts = k.group(
      // the conductors as solid metal disks resting on the flat part of the V surface, at the height
      // of their potential (S2 sits at the bottom of its dip)
      k.cylinder([C1.x, C1.y, zs * C1.V + 0.004], [C1.x, C1.y, zs * C1.V + 0.08], C1.r, { color: COLORS.conductor, metal: true }),
      k.cylinder([C2.x, C2.y, zs * C2.V + 0.004], [C2.x, C2.y, zs * C2.V + 0.08], C2.r, { color: COLORS.conductor, metal: true }),
    );
    for (const layer of ['V1', 'V2', 'Vd']) k.legend('diverging', [-1, 1], layer === 'Vd' ? 'V_d' : 'V', { layer });
    return {
      axes: k.axes({ length: [L + 0.5, L + 0.5, 1.6], labels: true }),
      outlines, posts,
      V1: surf(V1), V2: surf(V2), Vd: surf(Vd, 'diverging', [-1, 1]),
      Vdlabel: k.label([L - 0.2, L - 0.2, 0.4], 'V_d=V_1-V_2', { color: COLORS.P }),
    };
  },

  steps: [
    {
      title: 'Region $\\tau$ with conducting bodies (Fig. 4-2)',
      text: 'A volume $\\tau$ is bounded outside by $S_o$ (which may be at infinity) and contains conductors $S_1,S_2,\\dots$ held at specified potentials.',
      show: ['axes', 'outlines'],
      view: 'home',
    },
    {
      title: 'Assume two solutions',
      text: 'Suppose, contrary to the theorem, that $V_1$ and $V_2$ both satisfy Poisson’s equation in $\\tau$ and the same boundary conditions. Here: $V_1$ starts from $V=0$, $V_2$ from a wild guess. Drag the iteration slider down to 0, then slowly up again.',
      math: '\\nabla^2V_1=-\\frac{\\rho}{\\epsilon},\\qquad \\nabla^2V_2=-\\frac{\\rho}{\\epsilon}',
      add: ['V1'],
    },
    {
      title: 'The second candidate',
      text: 'The relaxation from the other starting guess. With enough iterations it looks exactly like $V_1$.',
      hide: ['V1'],
      add: ['V2'],
    },
    {
      title: 'The difference potential',
      text: '$V_d=V_1-V_2$ satisfies **Laplace’s** equation in $\\tau$ and is zero on every conductor.',
      math: '\\nabla^2V_d=0\\ \\text{in }\\tau,\\qquad V_d=0\\ \\text{on }S_1,S_2,\\dots',
      hide: ['V2', 'posts'],
      add: ['Vd', 'Vdlabel'],
    },
    {
      title: 'Integrate $|\\nabla V_d|^2$',
      text: 'With $\\nabla\\cdot(f\\mathbf{A})=f\\nabla\\cdot\\mathbf{A}+\\mathbf{A}\\cdot\\nabla f$ ($f=V_d$, $\\mathbf{A}=\\nabla V_d$) and the divergence theorem:',
      math: '\\oint_S(V_d\\nabla V_d)\\cdot\\mathbf{a}_n\\,ds=\\int_\\tau|\\nabla V_d|^2\\,dv',
    },
    {
      title: 'The surface integral vanishes',
      text: 'On the conductors $V_d=0$. On a very large $S_o$, $V_d\\sim1/R$ and $\\nabla V_d\\sim1/R^2$ while the area grows as $R^2$: the integral falls as $1/R\\to0$. So $\\int|\\nabla V_d|^2dv=0$, hence $\\nabla V_d\\equiv0$, $V_d$ is constant — and zero, since it is zero on the conductors.',
      math: 'V_1=V_2',
    },
    {
      title: 'The same holds for given charges',
      text: 'If the surface charges ($\\rho_s=-\\epsilon\\,\\partial V/\\partial n$) are specified instead of the potentials, $\\nabla V_d\\cdot\\mathbf{a}_n=0$ on the conductors and the same argument works. This is why the method of images (next section) is legitimate.',
      show: ['axes', 'outlines', 'posts', 'V1'],
    },
  ],

  results(p) {
    const { maxd } = solve(p.it);
    return [
      { label: '\\text{iterations}', value: String(p.it) },
      { label: '\\max|V_d|', value: fmt(maxd, 3) },
    ];
  },
};
