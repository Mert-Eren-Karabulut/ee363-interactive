// Example 4-4 (Cheng) — capacitance per unit length of a two-wire line, via equivalent line charges.
import { COLORS } from '../../engine/colors.js';
import { fmt, fmtSI, EPS0 } from '../../engine/math.js';
import { lineCharge, linesE, linesV } from './_helpers.js';

const DS = 3.2; // axis separation D in scene units
const H = 0.8;

export default {
  id: '4-4',
  section: '4-4.2',
  title: 'Capacitance of a two-wire transmission line',
  source: 'book',
  bookPage: 164,
  statement: `Determine the capacitance per unit length between two long, parallel, circular conducting wires of radius $a$. The axes of the wires are separated by a distance $D$.`,

  params: [
    { id: 'a', label: 'a', min: 0.2, max: 5, step: 0.05, value: 1.5, unit: '\\text{mm}' },
    { id: 'D', label: 'D', min: 2, max: 30, step: 0.1, value: 6, unit: '\\text{mm}' },
  ],
  camera: { position: [0.8, -6.0, 5.4], target: [0, 0, 0] },

  build(k, p) {
    const D = Math.max(p.D, 2.05 * p.a);
    const s = DS / D; // scene units per mm
    const a = p.a * s, c = DS / 2;
    const d = 0.5 * (DS + Math.sqrt(DS * DS - 4 * a * a)), di = (a * a) / d, b = c - di;
    const cs = [{ l: 1, x: b, y: 0 }, { l: -1, x: -b, y: 0 }];
    const E = linesE(cs), Vf = linesV(cs);

    // cut-away wires: solid below the cross-section plane z = 0, a faint ghost above it (the
    // equivalent line charges inside stay visible)
    const wire = (x) => k.cylinder([x, 0, -H], [x, 0, 0], a, { color: COLORS.conductor, metal: true, segments: 96 });
    const ghost = (x) => k.cylinder([x, 0, 0], [x, 0, H], a, { color: COLORS.conductor, opacity: 0.16, depthWrite: false, segments: 96 });
    const wireGhost = k.group(ghost(c), ghost(-c));
    const wires = k.group(
      wire(c), wire(-c),
      k.line(k.circle([c, 0, 0.003], a, [0, 0, 1], 100), { color: '#495057', width: 3 }),
      k.line(k.circle([-c, 0, 0.003], a, [0, 0, 1], 100), { color: '#495057', width: 3 }),
      k.label([c + 0.75 * a, a * 0.75 + 0.15, 0.02], '1', { color: '#333' }),
      k.label([-c - 0.75 * a, a * 0.75 + 0.15, 0.02], '2', { color: '#333' }),
    );
    const dims = k.group(
      k.dimension([-c, -a - 0.45, 0], [c, -a - 0.45, 0], 'D', { color: '#333' }),
      k.dimension([c, 0, 0.01], [c + a * Math.cos(0.9), a * Math.sin(0.9), 0.01], 'a', { color: '#333' }),
    );
    const charges = k.group(
      lineCharge(k, [b, 0, -H], [b, 0, H], +1, { label: '+\\rho_\\ell', labelOffset: [-26, 22] }),
      lineCharge(k, [-b, 0, -H], [-b, 0, H], -1, { label: '-\\rho_\\ell', labelOffset: [26, 22] }),
      k.dimension([b, -0.22, 0.01], [c, -0.22, 0.01], 'd_i', { color: COLORS.pos }),
      k.dimension([-b, -a - 0.95, 0.01], [c, -a - 0.95, 0.01], 'd', { color: '#333' }),
    );

    const outside = (q) => (q.x - c) ** 2 + q.y * q.y >= a * a && (q.x + c) ** 2 + q.y * q.y >= a * a;
    const V1 = Vf(c - a, 0);
    const levels = [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1].map((f) => f * V1);
    const field = k.group(
      k.scalarPlane((q) => (outside(q) ? Vf(q.x, q.y) : NaN), {
        origin: [-c - 1.6, -2.0, -0.003], u: [2 * c + 3.2, 0, 0], v: [0, 4.0, 0], n: [160, 110], holes: true, map: 'diverging', range: [-1.3 * V1, 1.3 * V1], opacity: 0.7,
        contours: levels, contourColor: COLORS.equip, contourWidth: 2,
      }),
      k.fieldLines(E, Array.from({ length: 16 }, (_, i) => { const t = (2 * Math.PI * (i + 0.5)) / 16; return [c + a * 1.01 * Math.cos(t), a * 1.01 * Math.sin(t), 0.005]; }), {
        color: COLORS.E, width: 2.5, direction: 'forward', step: 0.012, maxSteps: 2500, arrows: 1, bounds: [[-6, -5, -1], [6, 5, 1]],
        stop: (q) => (q.x + c) ** 2 + q.y * q.y < a * a,
      }),
      k.label([c, -a - 0.2, 0.01], 'V_1', { color: COLORS.pos }),
      k.label([-c, -a - 0.2, 0.01], 'V_2', { color: COLORS.neg }),
    );
    k.legend('diverging', [-1.3 * V1, 1.3 * V1], 'V\\,/\\,(\\rho_\\ell/2\\pi\\epsilon_0)', { layer: 'field' });

    return { axes: k.axes({ length: [c + a + 0.6, a + 1.2, H + 0.3], labels: true }), wires, wireGhost, dims, charges, field };
  },

  steps: [
    {
      title: 'Two-wire line (Fig. 4-6)',
      text: 'Two long parallel wires of radius $a$; their axes are $D$ apart. We need the potential difference produced by charges $\\pm\\rho_\\ell$ per unit length on the wires.',
      show: ['axes', 'wires', 'wireGhost', 'dims'],
      view: 'home',
    },
    {
      title: 'Equivalent line charges',
      text: 'Each wire surface is one of the equipotential circles of a pair of line charges $+\\rho_\\ell$ and $-\\rho_\\ell$ (Section 4-4.2). The line charges sit at the inverse points, $d_i=a^2/d$ from the wire axes, so they are $d-d_i$ apart, with $d=D-d_i$.',
      add: ['charges'],
      view: 'top',
    },
    {
      title: 'Potentials of the wires',
      text: 'From Eqs. (4-40) and (4-42), evaluated on each wire surface ($r_i/r=a/d$). $V_1>0$ and $V_2<0$ because $a<d$.',
      math: '\\begin{aligned}V_1&=-\\frac{\\rho_\\ell}{2\\pi\\epsilon_0}\\ln\\frac{a}{d}\\\\ V_2&=\\frac{\\rho_\\ell}{2\\pi\\epsilon_0}\\ln\\frac{a}{d}\\end{aligned}',
      // the field is drawn in the cross-section plane z = 0: drop the ghost upper halves of the wires
      hide: ['dims', 'wireGhost'],
      add: ['field'],
    },
    {
      title: 'Capacitance per unit length',
      math: 'C=\\frac{\\rho_\\ell}{V_1-V_2}=\\frac{\\pi\\epsilon_0}{\\ln(d/a)}',
      text: 'The field lines run from wire 1 to wire 2 and meet both surfaces normally.',
    },
    {
      title: 'Eliminate $d$',
      text: 'From $d=D-a^2/d$: $d=\\tfrac12\\big(D+\\sqrt{D^2-4a^2}\\big)$ (the other root is discarded). Since $\\ln[x+\\sqrt{x^2-1}]=\\cosh^{-1}x$:',
      math: '\\begin{aligned}C&=\\frac{\\pi\\epsilon_0}{\\ln\\big[(D/2a)+\\sqrt{(D/2a)^2-1}\\big]}\\\\ &=\\frac{\\pi\\epsilon_0}{\\cosh^{-1}(D/2a)}\\ \\ (\\mathrm{F/m})\\end{aligned}',
      show: ['axes', 'wires', 'charges', 'field', 'dims'],
    },
  ],

  results(p) {
    const D = Math.max(p.D, 2.05 * p.a), a = p.a;
    const d = 0.5 * (D + Math.sqrt(D * D - 4 * a * a));
    const C = (Math.PI * EPS0) / Math.acosh(D / (2 * a));
    return [
      { label: 'D/2a', value: fmt(D / (2 * a)) },
      { label: 'd_i=a^2/d', value: `${fmt((a * a) / d)}\\,\\mathrm{mm}` },
      { label: "C=\\pi\\epsilon_0/\\cosh^{-1}(D/2a)", value: fmtSI(C, 'F/m') },
      { label: '\\approx\\pi\\epsilon_0/\\ln(D/a)\\ (D\\gg a)', value: fmtSI((Math.PI * EPS0) / Math.log(D / a), 'F/m') },
    ];
  },

  answer: '$$C=\\frac{\\pi\\epsilon_0}{\\ln\\big[(D/2a)+\\sqrt{(D/2a)^2-1}\\big]}=\\frac{\\pi\\epsilon_0}{\\cosh^{-1}(D/2a)}\\quad(\\mathrm{F/m})$$',
};
