// Example 4-7 (Cheng) — rectangular channel closed at x = a: sinh series.
// Cross-section in the scene xy-plane (Cheng's x, y); the surface height is V(x, y).
import { COLORS } from '../../engine/colors.js';
import { V, fmt } from '../../engine/math.js';

const B = 1.6; // b in scene units
const ZS = 1.1; // height of V0

// sinh(u)/sinh(w) and cosh(u)/sinh(w) for 0 ≤ u ≤ w, without overflow
const sh = (u, w) => Math.exp(u - w) * (1 - Math.exp(-2 * u)) / (1 - Math.exp(-2 * w));
const ch = (u, w) => Math.exp(u - w) * (1 + Math.exp(-2 * u)) / (1 - Math.exp(-2 * w));

/** Partial sum with N odd terms; x, y, a in units of b; V in units of V0. */
function Vsum(N, A, x, y) {
  let s = 0;
  for (let m = 0; m < N; m++) {
    const n = 2 * m + 1;
    s += (sh(n * Math.PI * (A - x), n * Math.PI * A) * Math.sin(n * Math.PI * y)) / n;
  }
  return (4 / Math.PI) * s;
}
function Esum(N, A, x, y) {
  let ex = 0, ey = 0;
  for (let m = 0; m < N; m++) {
    const n = 2 * m + 1;
    ex += Math.PI * ch(n * Math.PI * (A - x), n * Math.PI * A) * Math.sin(n * Math.PI * y);
    ey -= Math.PI * sh(n * Math.PI * (A - x), n * Math.PI * A) * Math.cos(n * Math.PI * y);
  }
  return [(4 / Math.PI) * ex, (4 / Math.PI) * ey];
}

export default {
  id: '4-7',
  section: '4-5',
  title: 'Rectangular channel: sinh series',
  source: 'slides',
  bookPage: 181,
  statement: `Consider the region enclosed on three sides by grounded conducting planes (Fig. 4-17). The end plate on the left is insulated from the grounded sides and has a constant potential $V_0$. All planes are assumed to be infinite in extent in the $z$-direction. Determine the potential distribution within this region.

The **height** of the surface in the scene is $V(x,y)$. Compare with Example 4-6: the far end is now closed at $x=a$.`,

  params: [
    { id: 'A', label: 'a/b', min: 0.4, max: 2, step: 0.01, value: 1.0 },
    { id: 'N', label: 'N', min: 1, max: 30, step: 1, value: 3, hint: 'terms n = 1, 3, …, 2N−1', format: (v) => `${v}\\ (n_{max}=${2 * v - 1})` },
  ],
  camera: { position: [4.1, -3.0, 2.9], target: [0.9, 0.75, 0.35] },

  build(k, p) {
    const A = p.A, a = A * B, N = p.N;
    const f = (x, y) => Vsum(N, A, x / B, y / B);
    const wall = { color: '#5c636a', metal: true };
    const geometry = k.group(
      k.box([0, -0.06, -0.03], [a + 0.06, 0, 0.03], wall),
      k.box([0, B, -0.03], [a + 0.06, B + 0.06, 0.03], wall),
      k.box([a, 0, -0.03], [a + 0.06, B, 0.03], wall),
      k.box([-0.08, 0.01, -0.03], [-0.02, B - 0.01, ZS], { color: '#c92a2a', opacity: 0.35 }),
      k.line([[-0.02, 0.01, ZS], [-0.02, B - 0.01, ZS]], { color: '#c92a2a', width: 3 }),
      k.label([-0.1, B / 2, ZS + 0.2], 'V=V_0', { color: '#c92a2a' }),
      k.label([a * 0.7, -0.25, 0], 'V=0', { color: '#333' }),
      k.label([a / 2, B + 0.3, 0], 'V=0', { color: '#333' }),
      k.label([a + 0.32, B * 0.3, 0], 'V=0', { color: '#333' }),
      k.dimension([0, -0.6, 0], [a, -0.6, 0], 'a', { color: '#333' }),
      k.dimension([a + 0.7, 0, 0], [a + 0.7, B, 0], 'b', { color: '#333' }),
    );
    const axes = k.group(
      k.axes({ length: [a + 0.7, B + 0.6, ZS + 0.5], labels: false }),
      k.label([a + 0.9, 0, 0], 'x', { color: COLORS.ax.x, cls: 'axis' }),
      k.label([0, B + 0.8, 0], 'y', { color: COLORS.ax.y, cls: 'axis' }),
      k.label([0, 0, ZS + 0.7], 'V', { color: COLORS.ax.z, cls: 'axis' }),
    );

    const nx = Math.max(20, Math.round(60 * A));
    const term1 = k.group(
      k.surfacePlot((x, y) => Vsum(1, A, x / B, y / B), { x: [0, a], y: [0, B], n: [nx, 40], zScale: ZS, map: 'potential', range: [0, 1.15], opacity: 0.9 }),
      k.label([a * 0.55, B * 0.5, ZS * 0.9], 'n=1:\\ \\sinh\\frac{\\pi(x-a)}{b}\\sin\\frac{\\pi y}{b}', { color: COLORS.equip }),
    );
    const surf = k.group(
      k.surfacePlot(f, { x: [0, a], y: [0, B], n: [nx, 80], zScale: ZS, map: 'potential', range: [0, 1.15], opacity: 0.92 }),
      k.line(k.curve((t) => [0.005, t, ZS * f(0, t) + 0.01], 0, B, 300), { color: COLORS.equip, width: 4 }),
      k.line([[0, 0, ZS], [0, B, ZS]], { color: '#c92a2a', width: 2, dashed: true, dash: 0.06, gap: 0.05 }),
    );
    for (const layer of ['term1', 'surf', 'equip']) k.legend('potential', [0, 1.15], 'V/V_0', { layer });

    // X(x) profile: sinh k(x − a) is zero at x = a (drawn on the wall y = 0, scaled)
    const kk = Math.PI / B;
    const Xmax = Math.sinh(kk * a);
    const Xprof = k.group(
      k.line(k.curve((x) => [x, -0.02, ZS * 0.9 * Math.sinh(kk * (a - x)) / Xmax], 0, a, 120), { color: COLORS.D, width: 4 }),
      k.label([a * 0.25, -0.05, ZS * 0.95], '-\\sinh k(x-a)', { color: COLORS.D, offset: [0, -14] }),
    );

    // converged equipotentials and E lines (Fig. 4-17 region)
    const NE = 40;
    const floor = k.scalarPlane((q) => Vsum(NE, A, q.x / B, q.y / B), {
      origin: [0, 0, -0.005], u: [a, 0, 0], v: [0, B, 0], n: [Math.round(100 * A), 80], map: 'potential', range: [0, 1.15],
      contours: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9], contourColor: COLORS.equip, contourWidth: 2.2,
    });
    const Ef = (q) => { const [ex, ey] = Esum(NE, A, q.x / B, q.y / B); return V(ex, ey, 0); };
    const seeds = [0.1, 0.22, 0.36, 0.5, 0.64, 0.78, 0.9].map((t) => [0.03, t * B, 0.01]);
    const Elines = k.fieldLines(Ef, seeds, { color: COLORS.E, width: 2.5, direction: 'forward', step: 0.015, maxSteps: 800, bounds: [[0, 0.004, 0], [a - 0.004, B - 0.004, 0.05]], arrows: 1 });

    return { axes, geometry, term1, Xprof, surf, equip: k.group(floor, Elines) };
  },

  steps: [
    {
      title: 'Geometry (Fig. 4-17)',
      text: 'A channel of cross-section $0\\le x\\le a$, $0\\le y\\le b$, infinite in $z$. The walls $y=0$, $y=b$ and $x=a$ are grounded; the insulated end plate at $x=0$ is at $V_0$.',
      show: ['axes', 'geometry'],
      view: 'home',
    },
    {
      title: 'Boundary conditions',
      text: 'Compared with Example 4-6 only the $x$-condition at the far end changed: $V(a,y)=0$ instead of $V(\\infty,y)=0$.',
      math: '\\begin{aligned}&V(x,y,z)=V(x,y) &&(1)\\\\ &\\text{In the }x\\text{-direction:}\\ \\ V(0,y)=V_0 &&(2)\\\\ &\\phantom{\\text{In the }x\\text{-direction:}}\\ \\ V(a,y)=0 &&(3)\\\\ &\\text{In the }y\\text{-direction:}\\ \\ V(x,0)=0 &&(4)\\\\ &\\phantom{\\text{In the }y\\text{-direction:}}\\ \\ V(x,b)=0 &&(5)\\end{aligned}',
    },
    {
      title: 'Same $Z$ and $Y$ as before',
      text: 'B.C. (1), independence of $z$, gives $k_z=0$. The $y$-conditions (4), (5) are those of Example 4-6, hence $Y(y)=A_1\\sin ky$.',
      math: '\\begin{aligned}&Z(z)=B_0,\\qquad k_y^2=-k_x^2=k^2\\\\ &Y(y)=A_1\\sin ky\\end{aligned}',
    },
    {
      title: '$X(x)$ must vanish at $x=a$',
      text: 'A decaying exponential cannot be zero at $x=a$. Use the hyperbolic form of Table 4-1, $X=A_2\\sinh kx+B_2\\cosh kx$; B.C. (3), $X(a)=0$, gives $B_2=-A_2\\sinh ka/\\cosh ka$, i.e. a shifted sinh.',
      math: 'X(x)=A_3\\sinh k(x-a)',
      add: ['Xprof'],
      view: { position: [1.2, -5.6, 1.6], target: [0.9, 0.8, 0.45] },
    },
    {
      title: 'Product solution',
      text: 'B.C. (5), $V(x,b)=0$, again requires $k=n\\pi/b$. Shown: the $n=1$ term.',
      math: 'V_n(x,y)=C_n\'\\sinh\\frac{n\\pi}{b}(x-a)\\,\\sin\\frac{n\\pi y}{b}',
      hide: ['Xprof'],
      add: ['term1'],
      view: 'home',
    },
    {
      title: 'Fourier series at $x=0$',
      text: 'B.C. (2): at $x=0$ the series must give $V_0$ for $0<y<b$. This is Eq. (4-99) with $C_n$ replaced by $-C_n\'\\sinh(n\\pi a/b)$, so Eq. (4-103) gives the coefficients directly.',
      math: 'C_n\'=\\begin{cases}-\\dfrac{4V_0}{n\\pi\\sinh(n\\pi a/b)}, & n\\ \\text{odd}\\\\[4pt]0, & n\\ \\text{even}\\end{cases}',
    },
    {
      title: 'The potential in the channel',
      text: 'Add terms with $N$ and change $a/b$. For $a\\gg b$ the result near the end plate approaches the semi-infinite slot of Example 4-6.',
      math: 'V=\\frac{4V_0}{\\pi}\\sum_{n\\,\\text{odd}}\\frac{\\sinh[n\\pi(a-x)/b]}{n\\sinh(n\\pi a/b)}\\sin\\frac{n\\pi y}{b}',
      show: ['axes', 'geometry', 'surf'],
    },
    {
      title: 'Equipotentials and $\\mathbf{E}=-\\nabla V$',
      text: 'Seen from above (converged series). The field lines leave the $V_0$ plate and end on all three grounded walls, perpendicular to them.',
      show: ['axes', 'geometry', 'equip'],
      view: 'top',
    },
  ],

  results(p) {
    const n = 2 * p.N - 1;
    return [
      { label: '\\text{terms used}', value: `n=1,3,\\dots,${n}` },
      { label: "C_1'", value: `${fmt(-4 / (Math.PI * Math.sinh(Math.PI * p.A)))}\\,V_0` },
      { label: 'V(a/2,\\,b/2)', value: `${fmt(Vsum(Math.max(p.N, 1), p.A, p.A / 2, 0.5))}\\,V_0` },
      { label: 'V(a/2,\\,b/2)\\ (\\text{converged})', value: `${fmt(Vsum(60, p.A, p.A / 2, 0.5))}\\,V_0` },
    ];
  },

  answer: '$$V(x,y)=\\frac{4V_0}{\\pi}\\sum_{n=1,3,5,\\dots}^{\\infty}\\frac{\\sinh[n\\pi(a-x)/b]}{n\\,\\sinh(n\\pi a/b)}\\sin\\frac{n\\pi y}{b},\\quad 0<x<a,\\ 0<y<b$$ and $\\mathbf{E}=-\\nabla V$.',
};
