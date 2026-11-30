// Example 4-9 (Cheng) — split circular tube: V(b, φ) = +V0 (upper half), −V0 (lower half).
// Cross-section in the scene xy-plane; surface height = V(r, φ).
import { COLORS } from '../../engine/colors.js';
import { fmt } from '../../engine/math.js';
import { polarSurface, graph } from './_helpers.js';

const BS = 1.1; // b in scene units
const RO = 2.6 * BS;
const ZS = 0.9;

/** V/V0 with N odd terms; r in units of b. */
function Vsum(N, r, ph) {
  let s = 0;
  for (let m = 0; m < N; m++) {
    const n = 2 * m + 1;
    s += (Math.pow(r <= 1 ? r : 1 / r, n) * Math.sin(n * ph)) / n;
  }
  return (4 / Math.PI) * s;
}
const square = (ph) => { const t = ((ph % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); return t === 0 || t === Math.PI ? 0 : t < Math.PI ? 1 : -1; };

export default {
  id: '4-9',
  section: '4-6',
  title: 'Split circular tube: potential inside and outside',
  source: 'book',
  bookPage: 185,
  statement: `An infinitely long, thin, conducting circular tube of radius $b$ is split in two halves. The upper half is kept at a potential $V=V_0$ and the lower half at $V=-V_0$. Determine the potential distribution both inside and outside the tube.

The **height** of the surface is $V$. Add Fourier terms with $N$.`,

  params: [
    { id: 'N', label: 'N', min: 1, max: 30, step: 1, value: 3, hint: 'terms n = 1, 3, …, 2N−1', format: (v) => `${v}\\ (n_{max}=${2 * v - 1})` },
  ],
  camera: { position: [4.2, -4.4, 3.4], target: [0, 0, 0] },

  build(k, p) {
    const N = p.N;
    const gap = 0.04;
    const tube = k.group(
      k.shell({ a: BS, b: BS + 0.05, phi0: gap, phi1: Math.PI - gap, z0: -0.5, z1: 0.05 }, { color: '#e03131', metal: true, opacity: 0.55 }),
      k.shell({ a: BS, b: BS + 0.05, phi0: Math.PI + gap, phi1: 2 * Math.PI - gap, z0: -0.5, z1: 0.05 }, { color: '#3b5bdb', metal: true, opacity: 0.55 }),
      k.label([0, BS + 0.3, 0.1], 'V=V_0', { color: '#c92a2a' }),
      k.label([0, -BS - 0.3, 0.1], 'V=-V_0', { color: '#364fc7' }),
      k.dimension([0, 0, 0], [BS * Math.cos(0.5), BS * Math.sin(0.5), 0], 'b', { color: '#333' }),
    );
    const inside = polarSurface(k, (r, ph) => Vsum(N, r / BS, ph), { r: [0, BS], n: [30, 160], zScale: ZS, map: 'diverging', range: [-1.15, 1.15], opacity: 1 });
    const outside = polarSurface(k, (r, ph) => Vsum(N, r / BS, ph), { r: [BS, RO], n: [40, 160], zScale: ZS, map: 'diverging', range: [-1.15, 1.15], opacity: 1 });
    for (const layer of ['inside', 'equip']) k.legend('diverging', [-1.15, 1.15], 'V/V_0', { layer });
    const rim = k.group(
      k.line(k.curve((t) => [BS * Math.cos(t), BS * Math.sin(t), ZS * Vsum(N, 1, t) + 0.01], 0, 2 * Math.PI, 600), { color: COLORS.equip, width: 3.5 }),
      k.line(k.curve((t) => [BS * Math.cos(t), BS * Math.sin(t), ZS * square(t)], 0.001, Math.PI - 0.001, 200), { color: '#c92a2a', width: 2, dashed: true, dash: 0.06, gap: 0.05 }),
      k.line(k.curve((t) => [BS * Math.cos(t), BS * Math.sin(t), ZS * square(t)], Math.PI + 0.001, 2 * Math.PI - 0.001, 200), { color: '#364fc7', width: 2, dashed: true, dash: 0.06, gap: 0.05 }),
    );

    // Fig. 4-20: V(b, φ) against φ
    const G = graph(k, {
      origin: [-Math.PI * 0.55, 0, -1.25 * ZS], ex: [1, 0, 0], ey: [0, 0, 1], w: Math.PI * 1.1, h: 2.5 * ZS, x: [0, 2 * Math.PI], y: [-1.25, 1.25],
      xlabel: '\\phi', ylabel: 'V(b,\\phi)', xticks: [{ v: Math.PI, tex: '\\pi' }, { v: 2 * Math.PI, tex: '2\\pi' }], yticks: [{ v: 1, tex: 'V_0' }, { v: -1, tex: '-V_0' }],
      curves: [
        { f: square, n: 400, color: '#c92a2a', width: 2, dashed: true },
        { f: (t) => Vsum(N, 1, t), n: 800, color: COLORS.equip, width: 3.5 },
      ],
    });

    // equipotentials (converged series), Fig. 4-19
    const NE = 40;
    const equip = k.group(
      k.scalarPlane((q) => Vsum(NE, Math.hypot(q.x, q.y) / BS, Math.atan2(q.y, q.x)), {
        origin: [-RO, -RO, -0.004], u: [2 * RO, 0, 0], v: [0, 2 * RO, 0], n: [150, 150], map: 'diverging', range: [-1.15, 1.15],
        contours: [-0.8, -0.6, -0.4, -0.2, 0.2, 0.4, 0.6, 0.8], contourColor: COLORS.equip, contourWidth: 2.2,
      }),
      k.line(k.circle([0, 0, 0.004], BS, [0, 0, 1], 160), { color: '#222', width: 3 }),
    );

    return { axes: k.axes({ length: [RO + 0.3, RO + 0.3, 1.5], labels: true }), tube, inside, outside, rim, bcgraph: G.group, equip };
  },

  steps: [
    {
      title: 'Split tube (Fig. 4-19)',
      text: 'Thin tube of radius $b$, infinitely long: the 2-D Laplace equation (4-116) applies. The two halves are insulated from each other.',
      math: 'V(b,\\phi)=\\begin{cases}V_0, & 0<\\phi<\\pi\\\\ -V_0, & \\pi<\\phi<2\\pi\\end{cases}',
      show: ['axes', 'tube'],
      view: 'home',
    },
    {
      title: 'An odd function of $\\phi$ (Fig. 4-20)',
      text: 'The boundary condition is a rectangular wave of period $2\\pi$ in $\\phi$, odd about $\\phi=0$, so only $\\sin n\\phi$ terms appear.',
      show: ['bcgraph'],
      view: 'front',
    },
    {
      title: '(a) Inside, $r<b$',
      text: 'The region contains $r=0$, so no $r^{-n}$ terms. A single term cannot satisfy (4-134), so form a series.',
      math: 'V(r,\\phi)=\\sum_{n=1}^{\\infty}A_nr^n\\sin n\\phi',
      show: ['axes', 'tube', 'rim'],
      view: 'home',
    },
    {
      title: 'Fourier coefficients',
      text: 'At $r=b$ the series must reproduce the rectangular wave: the same expansion as Eq. (4-103) of Example 4-6.',
      math: '\\sum_{n=1}^{\\infty}A_nb^n\\sin n\\phi=\\pm V_0\\;\\Rightarrow\\;A_n=\\frac{4V_0}{n\\pi b^n}\\ \\ (n\\ \\text{odd})',
    },
    {
      title: 'The potential inside',
      text: 'Each term is smaller by $(r/b)^n$: deep inside only the $n=1$ term survives, $V\\approx(4V_0/\\pi)(r/b)\\sin\\phi=(4V_0/\\pi b)\\,y$ — a uniform field. Add terms with $N$.',
      math: 'V(r,\\phi)=\\frac{4V_0}{\\pi}\\sum_{n\\,\\text{odd}}\\frac{1}{n}\\Big(\\frac{r}{b}\\Big)^n\\sin n\\phi',
      add: ['inside'],
      // the potential surface passes through the tube wall: fade the tube
      style: { tube: { opacity: 0.3 } },
    },
    {
      title: '(b) Outside, $r>b$',
      text: '$V\\to0$ as $r\\to\\infty$, so no $r^n$ terms. Matching at $r=b$ gives $B_n\'=4V_0b^n/n\\pi$ (odd $n$).',
      math: 'V(r,\\phi)=\\frac{4V_0}{\\pi}\\sum_{n\\,\\text{odd}}\\frac{1}{n}\\Big(\\frac{b}{r}\\Big)^n\\sin n\\phi',
      add: ['outside'],
      style: { tube: { opacity: 0.3 } },
    },
    {
      title: 'Equipotentials (Fig. 4-19)',
      text: 'Seen from above (converged series). The equipotentials are circular arcs that all pass through the two gaps at $\\phi=0$ and $\\pi$. Near the axis they are almost straight (a nearly uniform field); far outside they approach those of a line dipole (the $n=1$ term).',
      show: ['axes', 'equip'],
      view: 'top',
    },
  ],

  results(p) {
    const n = 2 * p.N - 1;
    return [
      { label: '\\text{terms used}', value: `n=1,3,\\dots,${n}` },
      { label: 'V(b/2,\\,\\pi/2)', value: `${fmt(Vsum(p.N, 0.5, Math.PI / 2))}\\,V_0` },
      { label: 'V(2b,\\,\\pi/2)', value: `${fmt(Vsum(p.N, 2, Math.PI / 2))}\\,V_0` },
      { label: 'V(b/2,\\pi/2)\\ (\\text{converged})', value: `${fmt(Vsum(200, 0.5, Math.PI / 2))}\\,V_0` },
    ];
  },

  answer: '$$V(r,\\phi)=\\frac{4V_0}{\\pi}\\sum_{n=1,3,5,\\dots}\\frac{1}{n}\\Big(\\frac{r}{b}\\Big)^n\\sin n\\phi\\ \\ (r<b),\\qquad V(r,\\phi)=\\frac{4V_0}{\\pi}\\sum_{n=1,3,5,\\dots}\\frac{1}{n}\\Big(\\frac{b}{r}\\Big)^n\\sin n\\phi\\ \\ (r>b)$$',
};
