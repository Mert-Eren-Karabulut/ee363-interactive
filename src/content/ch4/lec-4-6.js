// Lecture 4-6 — Boundary-value problems in cylindrical coordinates (z-independent).
// Scene: the circular harmonics r^n cos nφ (inside r = b) joined to r^−n cos nφ (outside), and ln r.
import { COLORS } from '../../engine/colors.js';
import { fmt } from '../../engine/math.js';
import { polarSurface } from './_helpers.js';

const Bb = 1.0; // the circle r = b where the inner and outer solutions meet
const RO = 2.6;

export default {
  section: '4-6',
  title: 'Boundary-Value Problems in Cylindrical Coordinates',
  statement: `For long cylindrical geometries $V$ is (approximately) independent of $z$ and Laplace’s equation becomes two-dimensional in $r$ and $\\phi$. Separating $V=R(r)\\Phi(\\phi)$ gives harmonic functions $\\sin n\\phi$, $\\cos n\\phi$ in $\\phi$ — $n$ must be an integer because $V$ is periodic in $\\phi$ — and powers $r^{\\pm n}$ in $r$. With no $\\phi$-variation ($n=0$) the solution is $C_1\\ln r+C_2$.

Change $n$: inside the circle $r=b$ only $r^n$ is allowed (finite at $r=0$), outside only $r^{-n}$ (zero at infinity).`,
  keyEquations: [
    { tex: '\\frac{1}{r}\\frac{\\partial}{\\partial r}\\Big(r\\frac{\\partial V}{\\partial r}\\Big)+\\frac{1}{r^2}\\frac{\\partial^2V}{\\partial\\phi^2}=0', note: 'z-independent Laplace equation (4-116)' },
    { tex: '\\frac{d^2\\Phi(\\phi)}{d\\phi^2}+k^2\\Phi(\\phi)=0', note: 'separation, $V=R(r)\\Phi(\\phi)$, with $\\frac{r}{R}\\frac{d}{dr}[r\\frac{dR}{dr}]=k^2$ (4-119, 4-120)' },
    { tex: '\\Phi(\\phi)=A_\\phi\\sin n\\phi+B_\\phi\\cos n\\phi', note: '$\\phi$ unrestricted: $k=n$ integer (4-122)' },
    { tex: 'R(r)=A_rr^n+B_rr^{-n}', note: '(4-124)' },
    { tex: '\\begin{aligned}V_n(r,\\phi)=\\;&r^n(A_n\\sin n\\phi+B_n\\cos n\\phi)\\\\&+r^{-n}(A_n\'\\sin n\\phi+B_n\'\\cos n\\phi)\\end{aligned}', note: 'general solution, $n\\neq0$ (4-125)' },
    { tex: '\\Phi(\\phi)=B_0,\\qquad R(r)=C_0\\ln r+D_0', note: '$k=0$, no circumferential variation' },
    { tex: 'V(r)=C_1\\ln r+C_2', note: '$C_1$, $C_2$ from the boundary conditions (4-130)' },
  ],
  params: [
    { id: 'n', label: 'n', min: 1, max: 5, step: 1, value: 2 },
    { id: 'sc', type: 'select', title: 'Angular factor', value: 'cos', options: [{ value: 'cos', label: '$\\cos n\\phi$' }, { value: 'sin', label: '$\\sin n\\phi$' }] },
  ],
  camera: { position: [4.2, -4.6, 3.6], target: [0, 0, 0] },

  build(k, p) {
    const n = p.n;
    const ang = p.sc === 'sin' ? (ph) => Math.sin(n * ph) : (ph) => Math.cos(n * ph);
    const zs = 0.9;
    const inner = polarSurface(k, (r, ph) => Math.pow(r / Bb, n) * ang(ph), { r: [0, Bb], n: [30, 120], zScale: zs, map: 'diverging', range: [-1, 1], opacity: 1 });
    const outer = polarSurface(k, (r, ph) => Math.pow(Bb / r, n) * ang(ph), { r: [Bb, RO], n: [40, 120], zScale: zs, map: 'diverging', range: [-1, 1], opacity: 1 });
    const ring = k.group(
      k.line(k.curve((t) => [Bb * Math.cos(t), Bb * Math.sin(t), zs * ang(t) + 0.01], 0, 2 * Math.PI, 240), { color: '#222', width: 3.5 }),
      k.line(k.circle([0, 0, 0], Bb, [0, 0, 1], 120), { color: '#888', width: 1.5, dashed: true, dash: 0.06, gap: 0.05 }),
      k.label([Bb * 0.75, -Bb * 0.75, -0.05], 'r=b', { color: '#333' }),
    );
    const labels = k.group(
      k.label([0, 0, zs * 1.35], `r^{${n}}\\,${p.sc === 'sin' ? '\\sin' : '\\cos'}${n === 1 ? '' : n}\\phi`, { color: '#222' }),
      k.label([RO * 0.8, RO * 0.55, zs * 0.55], `r^{-${n}}\\,${p.sc === 'sin' ? '\\sin' : '\\cos'}${n === 1 ? '' : n}\\phi`, { color: '#222' }),
    );
    k.legend('diverging', [-1, 1], 'V', { layer: 'inner' });
    k.legend('potential', [0, 1], 'V/V_0', { layer: 'lnSurf' });

    // the angular factor alone on the circle r = b, and the radial factors
    const phiOnly = k.group(
      k.line(k.curve((t) => [Bb * Math.cos(t), Bb * Math.sin(t), zs * ang(t) + 0.01], 0, 2 * Math.PI, 240), { color: COLORS.H, width: 4 }),
      k.line(k.circle([0, 0, 0], Bb, [0, 0, 1], 120), { color: '#888', width: 1.5 }),
      k.label([Bb * 1.15, 0, zs + 0.15], '\\Phi(\\phi)', { color: COLORS.H }),
    );
    const radial = k.group(
      k.line(k.curve((r) => [r, 0, zs * (r < Bb ? Math.pow(r / Bb, n) : Math.pow(Bb / r, n))], 0, RO, 200), { color: COLORS.D, width: 4 }),
      k.line([[0, 0, 0], [RO, 0, 0]], { color: '#888', width: 1.2 }),
      k.label([0.45, 0, zs * 0.75], 'r^n', { color: COLORS.D, offset: [-16, 0] }),
      k.label([1.9, 0, zs * 0.4], 'r^{-n}', { color: COLORS.D }),
    );

    // k = 0: V = C1 ln r + C2 between two coaxial cylinders (a = 0.5, b = 2.2)
    const a0 = 0.45, b0 = 2.4;
    const lnSurf = k.group(
      polarSurface(k, (r) => Math.log(b0 / r) / Math.log(b0 / a0), { r: [a0, b0], n: [40, 96], zScale: zs * 1.2, map: 'potential', range: [0, 1], opacity: 1 }),
      k.cylinder([0, 0, 0], [0, 0, zs * 1.2], a0, { color: COLORS.conductor, metal: true }),
      k.line(k.circle([0, 0, 0.002], b0, [0, 0, 1], 160), { color: '#495057', width: 3 }),
      k.label([0, 0, zs * 1.2 + 0.25], 'V_0', { color: '#333' }),
      k.label([b0 * 0.72, -b0 * 0.72, 0.1], 'V=0', { color: '#333' }),
    );

    return { axes: k.axes({ length: [RO + 0.3, RO + 0.3, 1.5], labels: true }), inner, outer, ring, labels, phiOnly, radial, lnSurf };
  },

  steps: [
    {
      title: 'Laplace’s equation, no $z$-dependence',
      text: 'The general solution of (4-115) needs Bessel functions (Chapter 10). When the cylinder is long compared with its radius, $\\partial^2V/\\partial z^2\\approx0$ and we solve (4-116).',
      math: '\\frac{1}{r}\\frac{\\partial}{\\partial r}\\Big(r\\frac{\\partial V}{\\partial r}\\Big)+\\frac{1}{r^2}\\frac{\\partial^2V}{\\partial\\phi^2}=0',
      show: ['axes', 'inner', 'outer', 'ring'],
      view: 'home',
    },
    {
      title: 'Separate: $V=R(r)\\Phi(\\phi)$',
      text: 'Multiply by $r^2/R\\Phi$: the first term is a function of $r$ only, the second a function of $\\phi$ only. The equation holds for all values of $r$ and $\\phi$, so each term must be a constant and the negative of the other ($k$ = separation constant).',
      math: '\\begin{aligned}&\\frac{r}{R}\\frac{d}{dr}\\Big[r\\frac{dR}{dr}\\Big]+\\frac{1}{\\Phi}\\frac{d^2\\Phi}{d\\phi^2}=0\\\\ &\\frac{r}{R}\\frac{d}{dr}\\Big[r\\frac{dR}{dr}\\Big]=k^2,\\quad \\frac{1}{\\Phi}\\frac{d^2\\Phi}{d\\phi^2}=-k^2\\\\ &\\frac{d^2\\Phi(\\phi)}{d\\phi^2}+k^2\\Phi(\\phi)=0\\end{aligned}',
    },
    {
      title: '$\\Phi(\\phi)$: periodic, so $k=n$',
      text: 'For circular cylindrical configurations the potential functions, and therefore $\\Phi(\\phi)$, are periodic in $\\phi$: the hyperbolic functions do not apply. If $\\phi$ is unrestricted, $k$ must be an integer: let $k=n$. On the circle the factor oscillates $n$ times around.',
      math: '\\Phi(\\phi)=A_\\phi\\sin n\\phi+B_\\phi\\cos n\\phi',
      show: ['axes', 'phiOnly'],
    },
    {
      title: '$R(r)$: powers of $r$',
      text: 'With the integer $n$ written for $k$ (a $2\\pi$ range for $\\phi$), direct substitution verifies the solution. If the region contains $r=0$, $r^{-n}$ is excluded; if it extends to infinity, $r^n$ is excluded.',
      math: '\\begin{aligned}&r^2\\frac{d^2R}{dr^2}+r\\frac{dR}{dr}-n^2R=0\\\\&\\Rightarrow\\ R(r)=A_rr^n+B_rr^{-n}\\end{aligned}',
      hide: ['phiOnly'],
      add: ['radial'],
      view: 'front',
    },
    {
      title: 'Product solutions',
      text: 'Inside $r=b$: $r^n\\cos n\\phi$; outside: $r^{-n}\\cos n\\phi$. Both equal $\\cos n\\phi$ on $r=b$, so they join continuously (this is how Example 4-9 is built). Change $n$.',
      math: '\\begin{aligned}V_n=\\;&r^n(A_n\\sin n\\phi+B_n\\cos n\\phi)\\\\&+r^{-n}(A_n\'\\sin n\\phi+B_n\'\\cos n\\phi)\\end{aligned}',
      show: ['axes', 'inner', 'outer', 'ring', 'labels'],
      view: 'home',
    },
    {
      title: 'No circumferential variation: $k=0$',
      text: 'When $k=0$, $d^2\\Phi/d\\phi^2=0$ and $\\Phi=A_0\\phi+B_0$. With no circumferential variation ($V$ independent of $\\phi$), $A_0=0$. $C_1$ and $C_2$ are determined from the boundary conditions — e.g. the coaxial cable of Example 4-8 (inner conductor at $V_0$, outer grounded).',
      math: '\\begin{aligned}&\\Phi(\\phi)=B_0,\\qquad \\frac{d}{dr}\\Big[r\\frac{dR(r)}{dr}\\Big]=0\\\\ &R(r)=C_0\\ln r+D_0\\\\ &V(r)=C_1\\ln r+C_2\\end{aligned}',
      show: ['axes', 'lnSurf'],
    },
  ],

  results(p) {
    return [
      { label: 'n', value: String(p.n) },
      { label: '\\text{zeros of }\\Phi\\text{ around the circle}', value: String(2 * p.n) },
      { label: 'V\\ \\text{at }r=b/2\\ (\\text{relative})', value: fmt(Math.pow(0.5, p.n)) },
      { label: 'V\\ \\text{at }r=2b\\ (\\text{relative})', value: fmt(Math.pow(0.5, p.n)) },
    ];
  },
};
