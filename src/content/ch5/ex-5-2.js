// Example 5-2 (Cheng) — d-c resistance of 1 km of copper / aluminum wire of 1 mm radius.
import { COLORS } from '../../engine/colors.js';
import { fmt } from '../../engine/math.js';

const SIG = { cu: 5.8e7, al: 3.54e7 };
const HALF = 2.2;

export default {
  id: '5-2',
  section: '5-2',
  title: 'Resistance of a copper and an aluminum wire',
  source: 'book',
  bookPage: 205,
  statement: `Determine the d-c resistance of 1 (km) of wire having a 1-(mm) radius (a) if the wire is made of copper, and (b) if the wire is made of aluminum.

Use $\\sigma_{cu}=5.80\\times10^7$ (S/m) and $\\sigma_{al}=3.54\\times10^7$ (S/m).`,

  params: [
    { id: 'mat', type: 'select', title: 'Material', options: [{ value: 'cu', label: 'Copper' }, { value: 'al', label: 'Aluminum' }], value: 'cu' },
    { id: 'a', label: 'a', min: 0.25, max: 3, step: 0.05, value: 1, unit: '\\text{mm}' },
    { id: 'L', label: '\\ell', min: 0.1, max: 5, step: 0.1, value: 1, unit: '\\text{km}' },
  ],
  camera: { position: [-3.3, -7.0, 2.4], target: [0.1, 0, -0.15] }, // from the left-front, so the end face S is seen

  build(k, p) {
    const r = 0.22 + 0.13 * p.a;
    const color = p.mat === 'cu' ? '#c8834a' : '#b8c0c8';
    // two pieces of wire with a "break" in the middle: the wire is 1 km long
    const g = 0.18;
    const wire = k.group(
      k.cylinder([-HALF, 0, 0], [-g, 0, 0], r, { color, rough: 0.4, opacity: 0.55 }),
      k.cylinder([g, 0, 0], [HALF, 0, 0], r, { color, rough: 0.4, opacity: 0.55 }),
      ...[-g, g].map((x) => k.line(k.curve((t) => [x + 0.06 * Math.sin(6 * t), r * 1.15 * Math.cos(t), r * 1.15 * Math.sin(t)], 0, 2 * Math.PI, 60), { color: '#495057', width: 2 })),
      k.label([0, 0, r + 0.35], p.mat === 'cu' ? '\\sigma_{cu}' : '\\sigma_{al}', { color: '#8a5a2b' }),
    );
    const flows = [];
    for (const [y, z] of [[0, 0], [0, 0.55], [0.5, -0.3], [-0.5, -0.3]]) {
      for (const [x0, x1] of [[-HALF, -g], [g, HALF]]) {
        const pts = [[x0, y * r, z * r], [x1, y * r, z * r]];
        flows.push(k.flow(pts, { color: '#e67700', size: 0.035, speed: 0.4, count: 5 }));
      }
    }
    const current = k.group(...flows, k.arrow([HALF + 0.1, 0, 0], [0.5, 0, 0], { color: COLORS.J, label: 'I', head: 0.16, shaft: 0.03 }));
    const dims = k.group(
      k.disk([-HALF - 0.005, 0, 0], r, [-1, 0, 0], { color: COLORS.gauss, opacity: 0.7 }),
      k.label([-HALF - 0.1, 0, r + 0.3], 'S=\\pi a^2', { color: COLORS.gauss }),
      k.dimension([-HALF, 0, 0], [-HALF, 0, -r], 'a', { offset: [-0.05, -0.05, 0], color: '#444' }),
      k.dimension([-HALF, 0, -r - 0.3], [HALF, 0, -r - 0.3], '\\ell', { color: '#444' }),
    );
    return { wire, current, dims };
  },

  steps: [
    {
      title: 'Uniform cross-section',
      text: 'The wire is a straight homogeneous conductor of uniform cross-section, so Eq. (5-27), $R=\\ell/\\sigma S$, applies.',
      math: '\\ell=10^3\\ (\\mathrm{m}),\\qquad S=\\pi(10^{-3})^2=10^{-6}\\pi\\ (\\mathrm{m^2})',
      show: ['wire', 'current', 'dims'],
    },
    {
      title: '(a) Copper',
      text: 'With $\\sigma_{cu}=5.80\\times10^7$ (S/m):',
      math: '\\begin{aligned}R_{cu}&=\\frac{\\ell}{\\sigma_{cu}S}=\\frac{10^3}{5.80\\times10^7\\times10^{-6}\\pi}\\\\ &=5.49\\ (\\Omega)\\end{aligned}',
    },
    {
      title: '(b) Aluminum',
      text: 'Same geometry, so $R$ scales as $1/\\sigma$. Switch the material above to compare.',
      math: '\\begin{aligned}R_{al}&=\\frac{\\ell}{\\sigma_{al}S}=\\frac{\\sigma_{cu}}{\\sigma_{al}}R_{cu}\\\\ &=\\frac{5.80}{3.54}\\times5.49=8.99\\ (\\Omega)\\end{aligned}',
    },
    {
      title: 'Conductance; series and parallel',
      text: 'The reciprocal of resistance is the conductance (siemens). From circuit theory: resistances in series add; conductances in parallel add.',
      math: '\\begin{gathered}G=\\frac1R=\\sigma\\frac{S}{\\ell}\\ (\\mathrm{S})\\\\[4pt] R_{sr}=R_1+R_2,\\qquad \\frac{1}{R_{\\parallel}}=\\frac{1}{R_1}+\\frac{1}{R_2}\\end{gathered}',
    },
  ],

  results(p) {
    const s = SIG[p.mat];
    const S = Math.PI * (p.a * 1e-3) ** 2;
    const R = (p.L * 1e3) / (s * S);
    return [
      { label: 'S', value: `${fmt(S)}\\ \\mathrm{m^2}` },
      { label: p.mat === 'cu' ? 'R_{cu}' : 'R_{al}', value: `${fmt(R)}\\ \\Omega` },
      { label: 'G', value: `${fmt(1 / R)}\\ \\mathrm{S}` },
    ];
  },

  answer: '$R_{cu}=5.49\\ \\Omega$ and $R_{al}=8.99\\ \\Omega$ for 1 km of wire of 1 mm radius.',
};
