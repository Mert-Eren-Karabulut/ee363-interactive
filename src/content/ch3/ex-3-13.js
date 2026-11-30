// Example 3-13 (Cheng) — two spherical conductors connected by a wire: charges and surface fields.
import { COLORS } from '../../engine/colors.js';
import { V } from '../../engine/math.js';
import { K_E, sci } from './_helpers.js';

const SC = 0.1; // drawn units per cm
const C1 = V(-1.7, 0, 0.35), C2 = V(1.0, 0, -0.2);

function charges(p) {
  const b1 = p.b1 * 1e-2, b2 = Math.max(p.b2, p.b1) * 1e-2, Q = p.Q * 1e-9;
  const Q1 = (b1 / (b1 + b2)) * Q, Q2 = (b2 / (b1 + b2)) * Q;
  return { b1, b2, Q1, Q2, E1: K_E * Q1 / (b1 * b1), E2: K_E * Q2 / (b2 * b2) };
}

export default {
  id: '3-13',
  section: '3-8.1',
  title: 'Two connected conducting spheres',
  source: 'book',
  statement: `Consider two spherical conductors with radii $b_1$ and $b_2$ ($b_2>b_1$) that are connected by a conducting wire. The distance of separation between the conductors is assumed to be very large in comparison to $b_2$, so that the charges on the spherical conductors may be considered as uniformly distributed. A total charge $Q$ is deposited on the spheres. Find (a) the charges on the two spheres, and (b) the electric field intensities at the sphere surfaces.

(The drawing is not to scale: the spheres are much farther apart than shown.)`,

  params: [
    { id: 'b1', label: 'b_1', min: 0.5, max: 6, step: 0.1, value: 2, unit: '\\,\\mathrm{cm}' },
    { id: 'b2', label: 'b_2', min: 3, max: 12, step: 0.1, value: 8, unit: '\\,\\mathrm{cm}' },
    { id: 'Q', label: 'Q', min: 1, max: 200, step: 1, value: 50, unit: '\\,\\mathrm{nC}' },
  ],
  camera: { position: [-0.2, -6.2, 0.9], target: [-0.3, 0, 0.1] },

  build(k, p) {
    const c = charges(p);
    const r1 = p.b1 * SC, r2 = Math.max(p.b2, p.b1) * SC;
    const polar = (t, r) => V(r * Math.cos(t), 0, r * Math.sin(t)); // point at angle t in the xz-plane
    const spheres = k.group(
      k.sphere(C1, r1, { color: COLORS.conductor, metal: true }),
      k.sphere(C2, r2, { color: COLORS.conductor, metal: true }),
      k.tube([C1, C2], { radius: 0.02, color: '#777' }),
      k.label(C1.clone().add(V(0, 0, -r1 - 0.22)), 'b_1', { color: '#333' }), // straight down: between two E arrows
      k.label(C2.clone().add(polar(-1.77, r2 + 0.2)), 'b_2', { color: '#333' }), // between two E arrows
    );
    const qs = k.group(
      k.label(C1.clone().add(polar(2.83, r1 + 0.42)), 'Q_1', { color: COLORS.pos }),
      k.label(C2.clone().add(polar(2.55, r2 + 0.3)), 'Q_2', { color: COLORS.pos }),
      k.label([-0.3, 0, 1.2], 'V_1=V_2', { color: COLORS.equip }),
    );
    // surface fields: arrows ∝ E_n (normalised to the larger one)
    const Emax = Math.max(c.E1, c.E2);
    const ring = (C, r, E, n) => {
      const L = 0.15 + 0.85 * (E / Emax);
      const g = k.group();
      for (let i = 0; i < n; i++) {
        const t = (2 * Math.PI * i) / n;
        const u = V(Math.cos(t), 0, Math.sin(t));
        g.add(k.arrow(C.clone().addScaledVector(u, r), u.clone().multiplyScalar(L), { color: COLORS.E, head: Math.min(0.15, L * 0.4), shaft: 0.02 }));
      }
      return g;
    };
    const fields = k.group(
      ring(C1, r1, c.E1, 10), ring(C2, r2, c.E2, 16),
      k.label(C1.clone().add(V(0, 0, r1 + 1.15)), 'E_{1n}', { color: COLORS.E }),
      k.label(C2.clone().add(V(r2 * 0.75 + 0.4, 0, r2 * 0.75 + 0.4)), 'E_{2n}', { color: COLORS.E }),
    );
    return { spheres, qs, fields };
  },

  steps: [
    {
      title: 'Two connected spheres',
      text: 'The spheres are far apart, so each charge spreads uniformly over its own sphere. The wire makes them one conductor: an equipotential body.',
      show: ['spheres'],
    },
    {
      title: '(a) Equal potentials',
      math: '\\frac{Q_1}{4\\pi\\epsilon_0b_1}=\\frac{Q_2}{4\\pi\\epsilon_0b_2}\\;\\Rightarrow\\;\\frac{Q_1}{Q_2}=\\frac{b_1}{b_2}',
      text: 'The charges are directly proportional to the radii.',
      add: ['qs'],
    },
    {
      title: 'Share the total charge',
      text: 'Since $Q_1+Q_2=Q$:',
      math: 'Q_1=\\frac{b_1}{b_1+b_2}Q,\\qquad Q_2=\\frac{b_2}{b_1+b_2}Q',
    },
    {
      title: '(b) Fields at the surfaces',
      text: 'The arrows are drawn proportional to $E_n$.',
      math: '\\begin{aligned}E_{1n}&=\\frac{Q_1}{4\\pi\\epsilon_0b_1^2},\\qquad E_{2n}=\\frac{Q_2}{4\\pi\\epsilon_0b_2^2}\\\\ \\frac{E_{1n}}{E_{2n}}&=\\Big(\\frac{b_2}{b_1}\\Big)^2\\frac{Q_1}{Q_2}=\\frac{b_2}{b_1}\\end{aligned}',
      add: ['fields'],
    },
    {
      title: 'Stronger at the smaller sphere',
      text: 'The field intensities are inversely proportional to the radii: higher at the surface with the larger curvature. This is why air breaks down first near sharp points (see 3-8.1) — compare $E_{1n}$ with 3 MV/m in the live values.',
      math: '\\frac{E_{1n}}{E_{2n}}=\\frac{b_2}{b_1}',
    },
  ],

  results(p) {
    const c = charges(p);
    return [
      { label: 'Q_1,\\ Q_2', value: `${sci(c.Q1 * 1e9, 'nC')},\\ ${sci(c.Q2 * 1e9, 'nC')}` },
      { label: 'E_{1n}', value: sci(c.E1 / 1e6, 'MV/m') },
      { label: 'E_{2n}', value: sci(c.E2 / 1e6, 'MV/m') },
      { label: 'E_{1n}/E_{2n}=b_2/b_1', value: (c.E1 / c.E2).toFixed(2) },
      { label: '\\text{air breaks down at } E_{1n}?', value: c.E1 > 3e6 ? '\\text{yes}' : '\\text{no}' },
    ];
  },

  answer: '$$Q_1=\\frac{b_1}{b_1+b_2}Q,\\quad Q_2=\\frac{b_2}{b_1+b_2}Q,\\qquad\\frac{E_{1n}}{E_{2n}}=\\frac{b_2}{b_1}$$ The smaller sphere carries less charge but has the stronger surface field.',
};
