// Example 4-6 (Cheng) — semi-infinite slot: separation of variables + Fourier sine series.
// The slot cross-section lies in the scene xy-plane (Cheng's x, y); the height of the surface is V(x, y).
import { COLORS } from '../../engine/colors.js';
import { V, fmt } from '../../engine/math.js';
import { graph } from './_helpers.js';

const B = 1.6; // slot width b in scene units
const X = 2.6; // drawn length of the slot (x from 0 to X)
const ZS = 1.1; // height of V0 in scene units

/** Partial sum with N non-zero terms (n = 1, 3, …, 2N−1), V in units of V0, x and y in units of b. */
function Vsum(N, x, y) {
  let s = 0;
  for (let m = 0; m < N; m++) {
    const n = 2 * m + 1;
    s += (Math.exp(-n * Math.PI * x) * Math.sin(n * Math.PI * y)) / n;
  }
  return (4 / Math.PI) * s;
}
/** −∇V for the partial sum (units V0/b). */
function Esum(N, x, y) {
  let ex = 0, ey = 0;
  for (let m = 0; m < N; m++) {
    const n = 2 * m + 1, e = Math.exp(-n * Math.PI * x);
    ex += Math.PI * e * Math.sin(n * Math.PI * y);
    ey -= Math.PI * e * Math.cos(n * Math.PI * y);
  }
  return [(4 / Math.PI) * ex, (4 / Math.PI) * ey];
}
const square = (y) => { const t = ((y % 2) + 2) % 2; return t === 0 || t === 1 ? 0 : t < 1 ? 1 : -1; };

export default {
  id: '4-6',
  section: '4-5',
  title: 'Semi-infinite slot: Fourier sine series',
  source: 'slides',
  bookPage: 177,
  statement: `Two grounded, semi-infinite, parallel-plane electrodes are separated by a distance $b$. A third electrode perpendicular to and insulated from both is maintained at a constant potential $V_0$ (Fig. 4-15). Determine the potential distribution in the region enclosed by the electrodes.

In the scene the **height** of the surface is $V(x,y)$. Add Fourier terms with the slider $N$.`,

  params: [
    { id: 'N', label: 'N', min: 1, max: 30, step: 1, value: 1, hint: 'terms n = 1, 3, …, 2N−1', format: (v) => `${v}\\ (n_{max}=${2 * v - 1})` },
    { id: 'px', label: 'x/b', min: 0, max: 1.5, step: 0.01, value: 0.25, hint: 'probe point' },
    { id: 'py', label: 'y/b', min: 0, max: 1, step: 0.01, value: 0.5 },
  ],
  camera: { position: [4.7, -2.9, 3.0], target: [1.25, 0.8, 0.35] },

  build(k, p) {
    const N = p.N;
    const f = (x, y) => Vsum(N, x / B, y / B);
    const plate = { color: '#5c636a', metal: true };
    const geometry = k.group(
      k.box([0, -0.06, -0.03], [X, 0, 0.03], plate),
      k.box([0, B, -0.03], [X, B + 0.06, 0.03], plate),
      k.box([-0.08, 0.01, -0.03], [-0.02, B - 0.01, ZS], { color: '#c92a2a', opacity: 0.35 }),
      k.line([[-0.02, 0.01, ZS], [-0.02, B - 0.01, ZS]], { color: '#c92a2a', width: 3 }),
      k.label([-0.1, B / 2, ZS + 0.2], 'V=V_0', { color: '#c92a2a' }),
      k.label([X * 0.6, -0.3, 0], 'V=0', { color: '#333' }),
      k.label([X * 0.6, B + 0.3, 0], 'V=0', { color: '#333' }),
      k.label([X + 0.55, B * 0.2, 0], 'x\\to\\infty', { color: '#333' }),
      k.dimension([X + 0.1, 0, 0], [X + 0.1, B, 0], 'b', { color: '#333' }),
    );
    const axes = k.group(
      k.axes({ length: [X + 0.7, B + 0.6, ZS + 0.5], labels: false }),
      k.label([X + 0.9, 0, 0], 'x', { color: COLORS.ax.x, cls: 'axis' }),
      k.label([0, B + 0.8, 0], 'y', { color: COLORS.ax.y, cls: 'axis' }),
      k.label([0, 0, ZS + 0.7], 'V', { color: COLORS.ax.z, cls: 'axis' }),
    );

    // first term only (n = 1)
    const term1 = k.group(
      k.surfacePlot((x, y) => Vsum(1, x / B, y / B), { x: [0, X], y: [0, B], n: [50, 40], zScale: ZS, map: 'potential', range: [0, 1.15], opacity: 0.9 }),
      k.label([1.1, B * 0.45, ZS * 0.95], 'n=1:\\ C_1e^{-\\pi x/b}\\sin\\frac{\\pi y}{b}', { color: COLORS.equip }),
    );

    // partial sum surface + its edge V(0, y)
    const edge = k.curve((t) => [0.005, t, ZS * f(0, t) + 0.01], 0, B, 300);
    const surf = k.group(
      k.surfacePlot(f, { x: [0, X], y: [0, B], n: [70, 80], zScale: ZS, map: 'potential', range: [0, 1.15], opacity: 0.92 }),
      k.line(edge, { color: COLORS.equip, width: 4 }),
      k.line([[0, 0, ZS], [0, B, ZS]], { color: '#c92a2a', width: 2, dashed: true, dash: 0.06, gap: 0.05 }),
    );
    for (const layer of ['term1', 'surf', 'equip']) k.legend('potential', [0, 1.15], 'V/V_0', { layer });

    // probe
    const qx = p.px * B, qy = p.py * B, qv = f(qx, qy);
    const probe = k.group(
      k.sphere([qx, qy, ZS * qv], 0.05, { color: '#111' }),
      k.line([[qx, qy, 0], [qx, qy, ZS * qv]], { color: '#111', width: 1.5, dashed: true, dash: 0.04, gap: 0.04 }),
      k.label([qx, qy, ZS * qv], `V=${fmt(qv, 3)}V_0`, { color: '#111', offset: [0, -26] }),
    );

    // Fourier panel (Fig. 4-16): V(0, y) for −b < y < 2b, drawn beyond the far end of the slot
    const G = graph(k, {
      origin: [X + 0.9, -B, -1.3 * ZS], ex: [0, 1, 0], ey: [0, 0, 1], w: 3 * B, h: 2.6 * ZS,
      x: [-1, 2], y: [-1.3, 1.3], xlabel: 'y', ylabel: 'V(0,y)',
      xticks: [{ v: -1, tex: '-b' }, { v: 1, tex: 'b' }, { v: 2, tex: '2b' }],
      yticks: [{ v: 1, tex: 'V_0' }, { v: -1, tex: '-V_0' }],
      curves: [
        { f: square, x: [-1, 2], n: 600, color: '#c92a2a', width: 2, dashed: true },
        { f: (y) => Vsum(N, 0, y), x: [-1, 2], n: 900, color: COLORS.equip, width: 3.5 },
      ],
    });
    const fourier = k.group(G.group, k.label(G.at(-0.5, -1.25), '\\text{odd extension}', { color: '#c92a2a', size: 14 }));

    // equipotentials and E lines on the floor (Fig. 4-15)
    const levels = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];
    const NE = 40; // the converged solution
    const floor = k.scalarPlane((q) => Vsum(NE, q.x / B, q.y / B), {
      origin: [0, 0, -0.005], u: [X, 0, 0], v: [0, B, 0], n: [120, 80], map: 'potential', range: [0, 1.15], contours: levels, contourColor: COLORS.equip, contourWidth: 2.2,
    });
    const Ef = (q) => { const [ex, ey] = Esum(NE, q.x / B, q.y / B); return V(ex, ey, 0); };
    const seeds = [0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88].map((t) => [0.03, t * B, 0.01]);
    const Elines = k.fieldLines(Ef, seeds, { color: COLORS.E, width: 2.5, direction: 'forward', step: 0.02, maxSteps: 600, bounds: [[0, 0.004, 0], [X, B - 0.004, 0.05]], arrows: 1 });
    const equip = k.group(floor, Elines);

    return { axes, geometry, term1, surf, probe, fourier, equip };
  },

  steps: [
    {
      title: 'Geometry (Fig. 4-15)',
      text: 'Grounded plates at $y=0$ and $y=b$ run from $x=0$ to $x\\to\\infty$. The insulated end electrode at $x=0$ is held at $V_0$. Everything is infinite in $z$, so this is a 2-D problem. The vertical axis of the scene shows $V$.',
      show: ['axes', 'geometry'],
      view: 'home',
    },
    {
      title: 'Boundary conditions',
      text: 'With $V$ independent of $z$ (numbering as on the slide; Cheng’s Eqs. 4-90a–e):',
      math: '\\begin{aligned}&V(x,y,z)=V(x,y) &&(1)\\\\ &V(0,y)=V_0\\ \\ \\text{left electrode} &&(2)\\\\ &V(x,0)=0\\ \\ \\text{lower electrode} &&(3)\\\\ &V(x,b)=0\\ \\ \\text{upper electrode} &&(4)\\\\ &V(\\infty,y)=0 &&(5)\\end{aligned}',
    },
    {
      title: 'Separation of variables',
      text: 'B.C. (1) gives $k_z=0$, $Z(z)=B_0$, so $k_y^2=-k_x^2=k^2$. $k_x=jk$ with B.C. (5) requires the decaying exponential in $x$; B.C. (3) requires $\\sin ky$ in $y$.',
      math: '\\begin{aligned}&X=D_2e^{-kx},\\quad Y=A_1\\sin ky\\\\ &\\Rightarrow\\;V_n(x,y)=C_ne^{-kx}\\sin ky\\end{aligned}',
    },
    {
      title: 'Upper plate fixes $k$',
      text: 'From B.C. (4): $V_n(x,b)=C_ne^{-kx}\\sin kb=0$ for all $x$. ($n=0$ gives $Y(y)=0$, i.e. $V(x,y)=0$.) Each term decays like $e^{-n\\pi x/b}$; here is the $n=1$ term.',
      math: '\\begin{aligned}&\\sin kb=0\\;\\Rightarrow\\;kb=n\\pi\\\\ &k=\\frac{n\\pi}{b},\\quad n=1,2,3,\\dots\\\\ &V_n(x,y)=C_n\\,e^{-n\\pi x/b}\\sin\\frac{n\\pi y}{b}\\end{aligned}',
      add: ['term1'],
    },
    {
      title: 'Superposition at $x=0$',
      text: 'B.C. (2): one term cannot satisfy $V(0,y)=V_0$. Laplace’s equation is linear, so a sum of terms is also a solution. At $x=0$, for $0<y<b$, the sum must equal $V_0$: a Fourier sine series of the square wave of Fig. 4-16 (the odd periodic extension of $V_0$).',
      math: '\\begin{aligned}V(0,y)&=\\sum_{n=1}^{\\infty}V_n(0,y)\\\\&=\\sum_{n=1}^{\\infty}C_n\\sin\\frac{n\\pi y}{b}=V_0,\\quad 0<y<b\\end{aligned}',
      show: ['fourier'],
      view: { position: [9.6, 0.8, 0.6], target: [X, 0.8, 0] },
    },
    {
      title: 'Multiply by $\\sin(m\\pi y/b)$ and integrate',
      text: 'Multiply both sides by $\\sin(m\\pi y/b)$ and integrate from $0$ to $b$. The right-hand side (RHS):',
      math: '\\begin{aligned}&\\sum_{n=1}^{\\infty}\\int_0^bC_n\\sin\\frac{n\\pi y}{b}\\sin\\frac{m\\pi y}{b}\\,dy\\\\ &\\qquad=\\int_0^bV_0\\sin\\frac{m\\pi y}{b}\\,dy\\\\ &\\text{RHS}=\\begin{cases}\\dfrac{2bV_0}{m\\pi}, & m\\ \\text{odd}\\\\[4pt] 0, & m\\ \\text{even}\\end{cases}\\end{aligned}',
    },
    {
      title: 'Left-hand side: orthogonality',
      text: 'Using $\\sin a\\sin b=\\frac12[\\cos(a-b)-\\cos(a+b)]$, only the term with $n=m$ survives the integration.',
      math: '\\begin{aligned}\\text{LHS}&=\\frac{C_n}{2}\\int_0^b\\Big[\\cos\\tfrac{(n-m)\\pi y}{b}-\\cos\\tfrac{(n+m)\\pi y}{b}\\Big]dy\\\\&=\\begin{cases}\\dfrac{C_n}{2}b, & m=n\\\\[4pt] 0, & m\\ne n\\end{cases}\\end{aligned}',
    },
    {
      title: 'Fourier coefficients',
      text: 'Equate LHS and RHS for $m=n$. Add terms with $N$ and watch the sum approach the square wave.',
      math: '\\frac{C_n}{2}b=\\frac{2bV_0}{n\\pi}\\;\\Rightarrow\\;C_n=\\begin{cases}\\dfrac{4V_0}{n\\pi}, & n\\ \\text{odd}\\\\[4pt] 0, & n\\ \\text{even}\\end{cases}',
    },
    {
      title: 'The potential in the slot',
      text: 'Superposing the terms gives $V(x,y)$. Increase $N$: the edge at $x=0$ flattens toward $V_0$ (with a small overshoot near the corners), while away from the electrode only the first few terms matter because $e^{-n\\pi x/b}$ dies fast. Move the probe point.',
      math: '\\begin{aligned}V(x,y)&=\\sum_{n=1}^{\\infty}C_ne^{-n\\pi x/b}\\sin\\frac{n\\pi y}{b}\\\\&=\\frac{4V_0}{\\pi}\\sum_{n=1,3,5,\\dots}^{\\infty}\\frac{1}{n}\\,e^{-n\\pi x/b}\\sin\\frac{n\\pi y}{b}\\end{aligned}',
      show: ['axes', 'geometry', 'surf', 'probe'],
      view: 'home',
    },
    {
      title: 'Equipotentials and field lines',
      text: 'Seen from above (converged series): the equipotential lines (purple) bulge out of the electrode and crowd toward the corners; the $\\mathbf{E}$ lines (orange) run from the $V_0$ electrode to the grounded plates, crossing the equipotentials at right angles.',
      show: ['axes', 'geometry', 'equip'],
      view: 'top',
    },
  ],

  results(p) {
    const n = 2 * p.N - 1;
    let over = 0;
    for (let i = 1; i < 400; i++) over = Math.max(over, Vsum(p.N, 0, i / 400));
    return [
      { label: '\\text{terms used}', value: `n=1,3,\\dots,${n}` },
      { label: 'C_1=4V_0/\\pi', value: `${fmt(4 / Math.PI)}\\,V_0` },
      ...(n > 1 ? [{ label: `C_{${n}}=4V_0/${n}\\pi`, value: `${fmt(4 / (n * Math.PI))}\\,V_0` }] : []),
      { label: '\\max V_N(0,y)', value: `${fmt(over)}\\,V_0` },
      { label: `V(${fmt(p.px)}b,\\,${fmt(p.py)}b)`, value: `${fmt(Vsum(p.N, p.px, p.py))}\\,V_0` },
    ];
  },

  answer: '$$V(x,y)=\\frac{4V_0}{\\pi}\\sum_{n=1,3,5,\\dots}^{\\infty}\\frac{1}{n}\\,e^{-n\\pi x/b}\\sin\\frac{n\\pi y}{b},\\qquad x>0,\\ 0<y<b$$',
};
