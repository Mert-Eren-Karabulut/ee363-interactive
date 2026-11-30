// Example 4-8 (Cheng) — potential between the conductors of a coaxial cable (k = 0 solution).
import { COLORS } from '../../engine/colors.js';
import { V, fmtSI, fmt, EPS0 } from '../../engine/math.js';
import { polarSurface } from './_helpers.js';

const BS = 2.2; // outer radius b in scene units
const ZS = 1.3; // height of V0

export default {
  id: '4-8',
  section: '4-6',
  title: 'Potential in a coaxial cable',
  source: 'book',
  bookPage: 185,
  statement: `Consider a very long coaxial cable. The inner conductor has a radius $a$ and is maintained at a potential $V_0$. The outer conductor has an inner radius $b$ and is grounded. Determine the potential distribution in the space between the conductors.`,

  params: [
    { id: 'a', label: 'a', min: 0.5, max: 8, step: 0.1, value: 2, unit: '\\text{mm}' },
    { id: 'b', label: 'b', min: 3, max: 20, step: 0.1, value: 8, unit: '\\text{mm}' },
    { id: 'V0', label: 'V_0', min: 1, max: 100, step: 1, value: 10, unit: '\\text{V}' },
  ],
  camera: { position: [4.0, -4.6, 3.6], target: [0, 0, 0.4] },

  build(k, p) {
    const b = Math.max(p.b, p.a * 1.15);
    const s = BS / b, a = p.a * s;
    const Vr = (r) => Math.log(BS / r) / Math.log(BS / a); // V/V0
    const conductors = k.group(
      k.cylinder([0, 0, -0.6], [0, 0, ZS], a, { color: '#c8834a', metal: true }),
      k.shell({ a: BS, b: BS + 0.08, phi0: 0, phi1: 1.5 * Math.PI, z0: -0.6, z1: 0.3 }, { color: COLORS.conductor, metal: true, opacity: 0.6 }),
      k.label([a * 0.55, -a * 0.55, ZS + 0.12], 'V_0', { color: '#8a5a2b' }), // off the z-axis (seen from the top in step 5)
      k.label([BS * Math.cos(1.25 * Math.PI), BS * Math.sin(1.25 * Math.PI), 0.42], 'V=0', { color: '#333' }), // on the front-left part of the outer conductor
    );
    const dims = k.group(
      k.dimension([0, 0, -0.62], [a * Math.cos(-0.5), a * Math.sin(-0.5), -0.62], 'a', { color: '#333' }),
      k.dimension([0, 0, -0.62], [BS * Math.cos(-1.3), BS * Math.sin(-1.3), -0.62], 'b', { color: '#333' }),
    );
    const surf = polarSurface(k, (r) => Vr(r), { r: [a, BS], n: [50, 96], zScale: ZS, map: 'potential', range: [0, 1], opacity: 1 });
    k.legend('potential', [0, 1], 'V/V_0', { layer: 'surf' });
    const profile = k.group(
      k.line(k.curve((r) => [r, -0.01, ZS * Vr(r) + 0.01], a, BS, 120), { color: COLORS.equip, width: 4 }),
      k.label([BS * 0.55, 0, ZS * Vr(BS * 0.55) + 0.25], 'V(r)\\propto\\ln\\frac{b}{r}', { color: COLORS.equip }),
    );
    const levels = [0.2, 0.4, 0.6, 0.8];
    const equip = k.group(...levels.map((f) => {
      const r = BS * Math.pow(a / BS, f); // where V/V0 = f
      return k.group(
        k.line(k.circle([0, 0, 0.005], r, [0, 0, 1], 120), { color: COLORS.equip, width: 2.5 }),
        k.line(k.circle([0, 0, ZS * f + 0.006], r, [0, 0, 1], 120), { color: COLORS.equip, width: 1.5, opacity: 0.6 }),
      );
    }));
    const E = (x) => { const r = Math.hypot(x.x, x.y); return V(x.x / r, x.y / r, 0).multiplyScalar(1 / r); };
    const seeds = Array.from({ length: 16 }, (_, i) => { const t = (2 * Math.PI * (i + 0.5)) / 16; return [a * 1.01 * Math.cos(t), a * 1.01 * Math.sin(t), 0.01]; });
    const Elines = k.fieldLines(E, seeds, { color: COLORS.E, width: 2.6, direction: 'forward', step: 0.02, maxSteps: 300, arrows: 1, bounds: [[-5, -5, -1], [5, 5, 1]], stop: (x) => Math.hypot(x.x, x.y) > BS });

    return { axes: k.axes({ length: [BS + 0.6, BS + 0.6, ZS + 0.5], labels: true }), conductors, dims, surf, profile, equip, Elines };
  },

  steps: [
    {
      title: 'Coaxial cable (Fig. 4-18)',
      text: 'Inner conductor of radius $a$ at $V_0$, outer conductor of inner radius $b$ grounded. No $z$-dependence and, by symmetry, no $\\phi$-dependence: $k=0$.',
      math: 'V(r)=C_1\\ln r+C_2',
      show: ['axes', 'conductors', 'dims'],
      view: 'home',
    },
    {
      title: 'Boundary conditions',
      text: 'Substitute into (4-130):',
      math: '\\begin{aligned}V(b)=0:&\\quad C_1\\ln b+C_2=0\\\\ V(a)=V_0:&\\quad C_1\\ln a+C_2=V_0\\end{aligned}',
    },
    {
      title: 'Solve for the constants',
      math: 'C_1=-\\frac{V_0}{\\ln(b/a)},\\qquad C_2=\\frac{V_0\\ln b}{\\ln(b/a)}',
      text: 'Two linear equations, two unknowns.',
    },
    {
      title: 'The potential',
      text: 'The surface shows $V(r)$ between the conductors; it falls logarithmically from $V_0$ to $0$. The equipotential surfaces are coaxial cylinders (purple circles).',
      math: 'V(r)=\\frac{V_0}{\\ln(b/a)}\\ln\\Big(\\frac{b}{r}\\Big),\\qquad a\\le r\\le b',
      // the dimension lines would be under the surface (only their labels would show)
      hide: ['dims'],
      add: ['surf', 'profile', 'equip'],
    },
    {
      title: 'The field',
      text: '$\\mathbf{E}=-\\nabla V$ is radial and falls off as $1/r$ — the same result Gauss’s law gives — and is strongest at the inner conductor.',
      math: '\\mathbf{E}=\\mathbf{a}_r\\frac{V_0}{r\\ln(b/a)}',
      show: ['axes', 'conductors', 'equip', 'Elines'],
      view: 'top',
    },
  ],

  results(p) {
    const b = Math.max(p.b, p.a * 1.15) * 1e-3, a = p.a * 1e-3;
    const ln = Math.log(b / a);
    return [
      { label: 'V((a+b)/2)', value: fmtSI((p.V0 * Math.log(b / ((a + b) / 2))) / ln, 'V') },
      { label: '|\\mathbf{E}(a)|=V_0/a\\ln(b/a)', value: fmtSI(p.V0 / (a * ln), 'V/m') },
      { label: "C'=2\\pi\\epsilon_0/\\ln(b/a)", value: fmtSI((2 * Math.PI * EPS0) / ln, 'F/m') },
      { label: 'b/a', value: fmt(b / a) },
    ];
  },

  answer: '$$V(r)=\\frac{V_0}{\\ln(b/a)}\\ln\\Big(\\frac{b}{r}\\Big),\\qquad a\\le r\\le b$$ Equipotential surfaces are coaxial cylinders.',
};
