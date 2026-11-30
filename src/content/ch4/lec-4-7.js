// Lecture 4-7 — Boundary-value problems in spherical coordinates (no φ-variation): Legendre polynomials.
import { COLORS } from '../../engine/colors.js';
import { V, fmt } from '../../engine/math.js';
import { legendre, graph, axesXZ } from './_helpers.js';

const PTEX = ['1', '\\cos\\theta', '\\tfrac12(3\\cos^2\\theta-1)', '\\tfrac12(5\\cos^3\\theta-3\\cos\\theta)', '\\tfrac18(35\\cos^4\\theta-30\\cos^2\\theta+3)', '\\tfrac18(63\\cos^5\\theta-70\\cos^3\\theta+15\\cos\\theta)'];

/** zeros of P_n(x) in (−1, 1) by bisection */
function zeros(n) {
  const out = [];
  const N = 2000;
  let x0 = -1, f0 = legendre(n, x0);
  for (let i = 1; i <= N; i++) {
    const x1 = -1 + (2 * i) / N, f1 = legendre(n, x1);
    if (f0 * f1 < 0) {
      let a = x0, b = x1;
      for (let j = 0; j < 40; j++) { const m = (a + b) / 2; if (legendre(n, a) * legendre(n, m) <= 0) b = m; else a = m; }
      out.push((a + b) / 2);
    }
    x0 = x1; f0 = f1;
  }
  return out;
}

export default {
  section: '4-7',
  title: 'Boundary-Value Problems in Spherical Coordinates',
  statement: `When $V$ does not depend on the azimuthal angle $\\phi$, separating $V(R,\\theta)=\\Gamma(R)\\Theta(\\theta)$ in Laplace’s equation gives powers of $R$ and the **Legendre polynomials** $P_n(\\cos\\theta)$.

Change $n$ to see $P_n(\\cos\\theta)$ painted on a sphere (red $>0$, blue $<0$; black circles are its zeros) and plotted against $\\theta$.`,
  keyEquations: [
    { tex: '\\begin{aligned}&\\frac{1}{R^2}\\frac{\\partial}{\\partial R}\\Big(R^2\\frac{\\partial V}{\\partial R}\\Big)\\\\&+\\frac{1}{R^2\\sin\\theta}\\frac{\\partial}{\\partial\\theta}\\Big(\\sin\\theta\\frac{\\partial V}{\\partial\\theta}\\Big)=0\\end{aligned}', note: 'Laplace, no $\\phi$-variation (4-144)' },
    { tex: '\\Gamma_n(R)=A_nR^n+B_nR^{-(n+1)},\\qquad n(n+1)=k^2', note: 'radial solutions (4-150, 4-151)' },
    { tex: '\\frac{d}{d\\theta}\\Big[\\sin\\theta\\frac{d\\Theta}{d\\theta}\\Big]+n(n+1)\\Theta\\sin\\theta=0', note: "Legendre's equation (4-152); $\\Theta_n(\\theta)=P_n(\\cos\\theta)$" },
    { tex: '\\begin{array}{c|l}n&P_n(\\cos\\theta)\\\\\\hline 0&1\\\\1&\\cos\\theta\\\\2&\\tfrac12(3\\cos^2\\theta-1)\\\\3&\\tfrac12(5\\cos^3\\theta-3\\cos\\theta)\\end{array}', note: 'Table 4-2: Legendre polynomials' },
    { tex: 'V_n(R,\\theta)=\\big[A_nR^n+B_nR^{-(n+1)}\\big]P_n(\\cos\\theta)', note: '(4-154)' },
  ],
  params: [
    { id: 'n', label: 'n', min: 0, max: 5, step: 1, value: 2 },
  ],
  camera: { position: [2.0, -8.6, 1.4], target: [1.45, 0, 0] },

  build(k, p) {
    const n = p.n;
    const s = k.sphere([0, 0, 0], 1, { segments: 96, rough: 0.55 });
    k.colorMesh(s, (x) => legendre(n, x.z / x.length()), { map: 'diverging', range: [-1, 1] });
    k.legend('diverging', [-1, 1], 'P_n(\\cos\\theta)', { layer: 'legSphere' });
    k.legend('diverging', [-1, 1], 'V_n', { layer: 'slice' });
    const zs = zeros(n);
    const nodal = k.group(...zs.map((c) => {
      const th = Math.acos(c);
      return k.line(k.circle([0, 0, Math.cos(th) * 1.004], Math.sin(th) * 1.004, [0, 0, 1], 120), { color: '#111', width: 3 });
    }));
    const legSphere = k.group(s, nodal, k.label([0, 0, 1.3], '\\theta=0', { color: '#333', size: 14 }), k.label([0, 0, -1.3], '\\theta=\\pi', { color: '#333', size: 14 }));

    const G = graph(k, {
      origin: [1.6, 0, -1.1], ex: [1, 0, 0], ey: [0, 0, 1], w: 3.0, h: 2.2, x: [0, Math.PI], y: [-1.1, 1.1],
      xlabel: '\\theta', ylabel: `P_${n}(\\cos\\theta)`,
      xticks: [{ v: Math.PI / 2, tex: '\\pi/2' }, { v: Math.PI, tex: '\\pi' }], yticks: [{ v: 1, tex: '1', grid: true }, { v: -1, tex: '-1', grid: true }],
      curves: [
        ...[0, 1, 2, 3, 4, 5].filter((m) => m !== n).map((m) => ({ f: (t) => legendre(m, Math.cos(t)), color: '#adb5bd', width: 1.5 })),
        { f: (t) => legendre(n, Math.cos(t)), color: COLORS.P, width: 4.5 },
      ],
    });
    const legGraph = k.group(G.group, k.label(G.at(Math.PI / 2, 1.45), `P_${n}=${PTEX[n]}`, { color: COLORS.P }));

    // V_n in the xz-plane: R^n P_n inside R = 1, R^−(n+1) P_n outside
    const L = 2.2;
    const Vn = (q) => {
      const R = Math.hypot(q.x, q.z), c = R > 0 ? q.z / R : 1;
      const rad = R <= 1 ? Math.pow(R, n) : Math.pow(R, -(n + 1));
      return rad * legendre(n, c);
    };
    const slice = k.group(
      k.scalarPlane(Vn, { origin: [-L, 0, -L], u: [2 * L, 0, 0], v: [0, 0, 2 * L], n: [140, 140], map: 'diverging', range: [-1, 1], contours: [-0.6, -0.3, -0.12, 0.12, 0.3, 0.6], contourColor: COLORS.equip, contourWidth: 2 }),
      k.line(k.circle([0, -0.01, 0], 1, [0, 1, 0], 120), { color: '#222', width: 2.5, dashed: true, dash: 0.06, gap: 0.05 }),
      k.label([0.55, -0.02, 0.25], 'R^nP_n', { color: '#222' }),
      k.label([1.5, -0.02, 1.55], 'R^{-(n+1)}P_n', { color: '#222' }),
    );

    return { axes: axesXZ(k, { lx: 1.25, lz: 1.6 }), legSphere, legGraph, slice };
  },

  steps: [
    {
      title: 'Laplace’s equation without $\\phi$',
      text: 'The general spherical case is involved, so we restrict ourselves to potentials independent of $\\phi$ (axial symmetry about $z$).',
      math: '\\begin{aligned}&\\frac{1}{R^2}\\frac{\\partial}{\\partial R}\\Big(R^2\\frac{\\partial V}{\\partial R}\\Big)\\\\&+\\frac{1}{R^2\\sin\\theta}\\frac{\\partial}{\\partial\\theta}\\Big(\\sin\\theta\\frac{\\partial V}{\\partial\\theta}\\Big)=0\\end{aligned}',
      show: ['axes', 'legSphere'],
      // the graph comes in step 4; until then frame the sphere
      view: { position: [0.5, -6.4, 1.3], target: [0, 0, 0] },
    },
    {
      title: 'Separate: $V=\\Gamma(R)\\Theta(\\theta)$',
      text: 'The first term depends on $R$ only, the second on $\\theta$ only: each is a constant.',
      math: '\\begin{aligned}\\frac{1}{\\Gamma}\\frac{d}{dR}\\Big[R^2\\frac{d\\Gamma}{dR}\\Big]&=k^2\\\\ \\frac{1}{\\Theta\\sin\\theta}\\frac{d}{d\\theta}\\Big[\\sin\\theta\\frac{d\\Theta}{d\\theta}\\Big]&=-k^2\\end{aligned}',
    },
    {
      title: 'Radial factor',
      text: '$R^2\\Gamma\'\'+2R\\Gamma\'-k^2\\Gamma=0$ is solved by powers of $R$, provided $n(n+1)=k^2$ with $n=0,1,2,\\dots$',
      math: '\\Gamma_n(R)=A_nR^n+B_nR^{-(n+1)}',
    },
    {
      title: 'Legendre’s equation',
      text: 'With $k^2=n(n+1)$ the $\\theta$-equation is Legendre’s equation. For the full range $0\\le\\theta\\le\\pi$ its solutions are the Legendre polynomials in $\\cos\\theta$. $P_n$ has $n$ zeros (black circles on the sphere). Change $n$.',
      math: '\\begin{aligned}&\\frac{d}{d\\theta}\\Big[\\sin\\theta\\frac{d\\Theta}{d\\theta}\\Big]+n(n+1)\\Theta\\sin\\theta=0\\\\&\\Rightarrow\\ \\Theta_n(\\theta)=P_n(\\cos\\theta)\\end{aligned}',
      show: ['axes', 'legSphere', 'legGraph'],
      view: 'home',
    },
    {
      title: 'Product solutions',
      text: 'Inside a sphere only $R^n$ is allowed (finite at $R=0$); outside, only $R^{-(n+1)}$ if $V\\to0$ at infinity. Shown: the $xz$-plane, with the two joined on $R=1$.',
      math: 'V_n=\\big[A_nR^n+B_nR^{-(n+1)}\\big]P_n(\\cos\\theta)',
      show: ['axes', 'slice'],
      view: { position: [0.2, -7.2, 0.6], target: [0, 0, 0] },
    },
    {
      title: 'Familiar members',
      extra: true,
      text: '- $n=0$: $B_0/R$ — a point charge (or charged sphere).\n- $n=1$: $A_1R\\cos\\theta=A_1z$ — a uniform field; $B_1\\cos\\theta/R^2$ — a dipole.\n\nThese are exactly the terms needed for the sphere in a uniform field (Example 4-10).',
      show: ['axes', 'legSphere', 'legGraph'],
      view: 'home',
    },
  ],

  results(p) {
    const z = zeros(p.n).map((c) => (Math.acos(c) * 180) / Math.PI).sort((a, b) => a - b);
    return [
      { label: 'n(n+1)=k^2', value: String(p.n * (p.n + 1)) },
      { label: '\\text{zeros of }P_n', value: z.length ? z.map((t) => `${fmt(t, 3)}^\\circ`).join(',\\ ') : '\\text{none}' },
    ];
  },
};
