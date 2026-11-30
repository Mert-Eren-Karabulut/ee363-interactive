// Example 5-5 (Cheng) — leakage resistance per unit length of a coaxial cable and of a two-wire line.
import { COLORS } from '../../engine/colors.js';
import { V, cyl, fmtSI } from '../../engine/math.js';
import { particles, pow10, rng } from './_helpers.js';

const HALF = 1.5; // half-length of the piece of line we draw
const OUT = 1.25; // outer radius of the coax in the scene
const AW = 0.22; // wire radius of the two-wire line in the scene

export default {
  id: '5-5',
  section: '5-7',
  title: 'Leakage resistance of a coaxial cable and a two-wire line',
  source: 'book',
  bookPage: 216,
  statement: `Find the leakage resistance per unit length

(a) between the inner and outer conductors of a coaxial cable with inner radius $a$ and outer radius $b$, filled with a medium of conductivity $\\sigma$;

(b) of a parallel-wire transmission line made of wires of radius $a$ separated by a distance $D$ in a medium of conductivity $\\sigma$.`,

  params: [
    { id: 'ba', label: 'b/a', min: 1.5, max: 8, step: 0.1, value: 3, hint: 'coaxial cable' },
    { id: 'Da', label: 'D/2a', min: 1.2, max: 6, step: 0.1, value: 3, hint: 'two-wire line' },
    { id: 'ls', label: '\\sigma', min: -6, max: -1, step: 0.1, value: -4, format: pow10, unit: '\\text{S/m}' },
  ],
  camera: { position: [3.9, -5.3, 3.3], target: [0, 0, -0.05] },

  build(k, p) {
    // ── (a) coaxial cable ──
    const b = OUT, a = OUT / p.ba;
    const coax = k.group(
      k.cylinder([0, 0, -HALF], [0, 0, HALF], a, { color: '#c8834a', metal: true }),
      // outer conductor: solid metal, cut away over a quarter turn (closed shell sector)
      k.shell({ a: b, b: b + 0.06, phi0: 0, phi1: 1.5 * Math.PI, z0: -HALF, z1: HALF }, { color: COLORS.conductor, metal: true }),
      k.shell({ a, b, phi0: 0, phi1: 1.5 * Math.PI, z0: -HALF, z1: HALF }, { color: COLORS.dielectric, opacity: 0.12 }),
      k.dimension([0, 0, HALF + 0.02], cyl(a, 1.75 * Math.PI, HALF + 0.02), 'a', { color: '#444' }),
      k.dimension([0, 0, -HALF - 0.02], cyl(b, 1.75 * Math.PI, -HALF - 0.02), 'b', { color: '#444' }),
      k.label(cyl((a + b) / 2, 1.15 * Math.PI, HALF + 0.15), '\\sigma', { color: '#0b7285' }),
    );
    // radial leakage current, dr/dt ∝ 1/r  ⇒  r(τ) = sqrt(a² + (b²−a²)τ)
    const rnd = rng(3);
    const paths = [];
    for (const z of [-0.95, 0, 0.95]) for (let j = 0; j < 8; j++) paths.push([(j * Math.PI) / 4 + (z === 0 ? Math.PI / 8 : 0), z]);
    const per = 5;
    const N = paths.length * per;
    const ph = Array.from({ length: N }, (_, i) => (i % per) / per + 0.15 * rnd());
    const leak = particles(k, N, (i, t, out) => {
      const [phi, z] = paths[Math.floor(i / per)];
      const tau = (t / 3 + ph[i]) % 1;
      const r = Math.sqrt(a * a + (b * b - a * a) * tau);
      out.set(r * Math.cos(phi), r * Math.sin(phi), z);
    }, { r: 0.035, color: COLORS.J });
    const coaxCurrent = k.group(
      leak,
      ...paths.map(([phi, z]) => k.line([cyl(a, phi, z), cyl(b, phi, z)], { color: COLORS.J, width: 2, opacity: 0.6 })),
      k.label(cyl(b * 0.7, -0.35, 1.3), '\\mathbf{J}=\\mathbf{a}_r\\,J_r(r)', { color: '#b35900' }),
    );
    const slices = k.group(
      ...[-1, 0, 1].map((z) => k.line(k.circle([0, 0, z * 0.999], b + 0.06), { color: COLORS.diff, width: 3, dashed: true })),
      k.label(cyl(b + 0.35, -1.1, 0.5), '1\\,\\text{m}', { color: COLORS.diff }),
      k.label(cyl(b + 0.35, -1.1, -0.5), '1\\,\\text{m}', { color: COLORS.diff }),
    );

    // ── (b) two-wire line (wires along z at x = ±D/2) ──
    const h = AW * p.Da; // D/2
    const c = Math.sqrt(h * h - AW * AW); // equivalent line charges at x = ±c
    const E2 = (x) => {
      const dxp = x.x + c, dxn = x.x - c;
      const rp = dxp * dxp + x.y * x.y, rn = dxn * dxn + x.y * x.y;
      return V(dxp / rp - dxn / rn, x.y / rp - x.y / rn, 0);
    };
    const wires = k.group(
      k.cylinder([-h, 0, -HALF], [-h, 0, HALF], AW, { color: '#f08c8c', rough: 0.4 }),
      k.cylinder([h, 0, -HALF], [h, 0, HALF], AW, { color: '#8ca0f0', rough: 0.4 }),
      k.label([-h, 0, HALF + 0.22], '+', { color: COLORS.pos }),
      k.label([h, 0, HALF + 0.22], '-', { color: COLORS.neg }),
      k.dimension([-h, -0.02, -HALF - 0.05], [h, -0.02, -HALF - 0.05], 'D', { color: '#444' }),
      k.label([-h - AW - 0.25, 0, HALF], 'a', { color: '#444' }),
    );
    const seeds = [];
    for (const z of [-0.9, 0.3]) for (const th of [0, 30, 60, 95, 130, -30, -60, -95, -130]) {
      const t = (th * Math.PI) / 180;
      seeds.push([-h + AW * 1.01 * Math.cos(t), AW * 1.01 * Math.sin(t), z]);
    }
    const wireCurrent = k.group(
      k.fieldLines(E2, seeds, { color: COLORS.J, width: 2.6, step: 0.025, maxSteps: 900, direction: 'forward', arrows: 1,
        bounds: [[-4, -3.2, -2], [4, 3.2, 2]], stop: (x) => Math.hypot(x.x - h, x.y) < AW }),
      k.label([0, -0.15, 0.55], '\\mathbf{J}=\\sigma\\mathbf{E}', { color: '#b35900' }),
    );

    return { coax, coaxCurrent, slices, wires, wireCurrent };
  },

  steps: [
    {
      title: '(a) Coaxial cable: leakage current',
      text: 'The imperfect insulation lets a small current leak radially from the inner to the outer conductor. $J_r\\propto1/r$: the charges slow down as they move out.',
      show: ['coax', 'coaxCurrent'],
      view: { position: [3.9, -5.3, 3.3], target: [0, 0, -0.05] },
    },
    {
      title: 'Use the capacitance',
      text: 'From Example 3-18, the capacitance per unit length of the coaxial cable is',
      math: 'C_1=\\frac{2\\pi\\epsilon}{\\ln(b/a)}\\quad(\\mathrm{F/m})',
    },
    {
      title: 'Leakage resistance per unit length',
      text: 'With $RC=\\epsilon/\\sigma$ (Eq. 5-81) no new field calculation is needed:',
      math: '\\begin{gathered}R_1=\\frac{\\epsilon}{\\sigma}\\Big(\\frac{1}{C_1}\\Big)=\\frac{1}{2\\pi\\sigma}\\ln\\frac{b}{a}\\quad(\\Omega\\cdot\\mathrm{m})\\\\[4pt] G_1=1/R_1\\end{gathered}',
    },
    {
      title: 'A length $\\ell$ of cable',
      text: 'Each metre of cable is a leakage path **in parallel** with the others. So the resistance between the conductors of a length $\\ell$ is $R_1/\\ell$, not $\\ell R_1$.',
      math: 'R=\\frac{R_1}{\\ell},\\qquad G=G_1\\ell',
      add: ['slices'],
      view: { position: [4.2, -4.0, 1.6], target: [0, 0, 0] },
    },
    {
      title: '(b) Two-wire line',
      text: 'Current leaks from one wire to the other along the field lines. From Example 4-4, the capacitance per unit length is',
      math: "C_1'=\\frac{\\pi\\epsilon}{\\cosh^{-1}(D/2a)}\\quad(\\mathrm{F/m})",
      show: ['wires', 'wireCurrent'],
      view: { position: [0.3, -3.0, 5.6], target: [0, 0, 0] },
    },
    {
      title: 'Leakage resistance of the two-wire line',
      text: '“Without further ado”, from $R_1'+"'"+'C_1'+"'"+'=\\epsilon/\\sigma$ (in $\\Omega\\cdot$m):',
      math: "\\begin{aligned}R_1'&=\\frac{1}{\\pi\\sigma}\\cosh^{-1}\\Big(\\frac{D}{2a}\\Big)\\\\ &=\\frac{1}{\\pi\\sigma}\\ln\\Big[\\frac{D}{2a}+\\sqrt{\\Big(\\frac{D}{2a}\\Big)^2-1}\\Big]\\end{aligned}",
    },
  ],

  results(p) {
    const s = 10 ** p.ls;
    const R1 = Math.log(p.ba) / (2 * Math.PI * s);
    const R1p = Math.acosh(p.Da) / (Math.PI * s);
    return [
      { label: 'R_1\\ (\\text{coax})', value: fmtSI(R1, '\\Omega\\cdot m') },
      { label: "R_1'\\ (\\text{two-wire})", value: fmtSI(R1p, '\\Omega\\cdot m') },
      { label: "R\\ \\text{for}\\ \\ell=1\\,\\text{km (coax)}", value: fmtSI(R1 / 1000, '\\Omega') },
    ];
  },

  answer: "$$R_1=\\frac{1}{2\\pi\\sigma}\\ln\\frac{b}{a},\\qquad R_1'=\\frac{1}{\\pi\\sigma}\\cosh^{-1}\\Big(\\frac{D}{2a}\\Big)\\quad(\\Omega\\cdot\\mathrm{m})$$ For a length $\\ell$ the leakage resistance is $R_1/\\ell$ (paths in parallel).",
};
