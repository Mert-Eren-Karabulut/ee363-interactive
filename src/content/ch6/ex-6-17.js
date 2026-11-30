// Example 6-17 (Cheng) — inductance per unit length of a two-wire transmission line.
import { COLORS } from '../../engine/colors.js';
import { V, fmtSI, MU0, lineCurrentB, sumFields } from '../../engine/math.js';
import { plot2D, fixBuild } from './_b-helpers.js';

const S = 0.3; // scene units per cm
const HALF = 1.5;

export default fixBuild({
  id: '6-17',
  section: '6-11',
  title: 'Inductance of a two-wire transmission line',
  source: 'book',
  statement: `A transmission line consists of two long parallel conducting wires of radius $a$ that carry currents in opposite directions. The axes of the wires are separated by a distance $d$, much larger than $a$.

Calculate the internal and external inductances per unit length of the line.`,
  params: [
    { id: 'a', label: 'a', min: 0.5, max: 15, step: 0.1, value: 3, unit: '\\text{mm}' },
    { id: 'd', label: 'd', min: 3, max: 12, step: 0.1, value: 8, unit: '\\text{cm}' },
  ],
  camera: { position: [3.6, -5.4, 2.6], target: [1.2, 0, 0] },

  build(k, p) {
    const d = p.d * S, a = Math.min(p.a / 10, p.d / 4) * S;
    // wire 1 at x = 0 carries +z, wire 2 at x = d carries −z (μ0/2π → 1)
    const B = sumFields(lineCurrentB(1, [0, 0, 0], [0, 0, 1]), lineCurrentB(-1, [d, 0, 0], [0, 0, 1]));
    const wires = k.group(
      k.cylinder([0, 0, -HALF], [0, 0, HALF], a, { color: '#d39158' }),
      k.cylinder([d, 0, -HALF], [d, 0, HALF], a, { color: '#d39158' }),
      k.flow([[a + 0.02, 0, -HALF], [a + 0.02, 0, HALF]], { I: 1, count: 6, size: 0.035 }),
      k.flow([[-a - 0.02, 0, -HALF], [-a - 0.02, 0, HALF]], { I: 1, count: 6, size: 0.035 }),
      k.flow([[d + a + 0.02, 0, -HALF], [d + a + 0.02, 0, HALF]], { I: -1, count: 6, size: 0.035 }),
      k.flow([[d - a - 0.02, 0, -HALF], [d - a - 0.02, 0, HALF]], { I: -1, count: 6, size: 0.035 }),
      k.arrow([0, -0.35, HALF - 0.6], [0, 0, 0.5], { color: COLORS.J, label: 'I', head: 0.14, shaft: 0.02 }),
      k.arrow([d, -0.35, HALF - 0.1], [0, 0, -0.5], { color: COLORS.J, label: 'I', head: 0.14, shaft: 0.02, labelOffset: [0, -30] }),
    );
    const dims = k.group(
      k.dimension([0, 0, -HALF - 0.15], [d, 0, -HALF - 0.15], 'd', { color: '#444' }),
      k.label([-a, 0, HALF + 0.1], '2a', { color: '#444', size: 15, offset: [-16, 8] }),
    );

    // field lines in two horizontal planes
    const seeds = [];
    for (const z of [-0.9, 0.9]) for (const f of [0.09, 0.18, 0.3]) { seeds.push([f * d, 0, z]); seeds.push([(1 - f) * d, 0, z]); }
    const lines = k.fieldLines(B, seeds, { color: COLORS.B, width: 2.4, step: 0.025, maxSteps: 2000, arrows: 3, bounds: [[-4, -4, -2], [d + 4, 4, 2]] });

    // the strip in the xz-plane between the wires (unit length) and By on it
    const strip = k.group(
      k.rect([a, 0, -0.5], [d - 2 * a, 0, 0], [0, 0, 1], { color: COLORS.diff, opacity: 0.18, edges: COLORS.diff }),
      k.vectorField(B, [-0.25, 0.25].flatMap((z) => [0.1, 0.25, 0.4, 0.5, 0.6, 0.75, 0.9].map((f) => V(a + f * (d - 2 * a), -0.0, z))), { color: COLORS.B, scale: 0.45, mode: 'log', ref: 2 / (0.5 * d) }),
      k.label([d / 2, 0, 0.62], '1\\ \\text{m}\\times(d-2a)', { color: COLORS.diff, size: 15 }),
      k.label([d / 2, -0.1, -0.68], 'B_y=B_{y1}+B_{y2}', { color: COLORS.B, size: 15 }),
    );

    // B_y(x) profile above the wires, in the plane y = 0
    const xs = [], b1 = [], b2 = [], bt = [];
    const ymax = 1 / (0.12 * d) + 1 / (0.88 * d);
    for (let i = 0; i <= 200; i++) {
      const x = a + ((d - 2 * a) * i) / 200;
      xs.push(x); b1.push(1 / x); b2.push(1 / (d - x)); bt.push(1 / x + 1 / (d - x));
    }
    const z0 = HALF + 0.35, hh = 1.0;
    const o = { origin: [0, 0, z0], ex: [1, 0, 0], ey: [0, 0, 1], w: d, h: hh, xr: [0, d], yr: [0, ymax] };
    const P1 = plot2D(k, { ...o, xs, ys: bt, color: COLORS.B, xLabel: 'x', yLabel: '' });
    const P2 = plot2D(k, { ...o, xs, ys: b1, color: '#74a9e8', frame: false, width: 2.2 });
    const P3 = plot2D(k, { ...o, xs, ys: b2, color: '#74a9e8', frame: false, width: 2.2 });
    const profile = k.group(P1.group, P2.group, P3.group,
      k.label(P1.at(0.5 * d, ymax * 0.55), 'B_y', { color: COLORS.B, size: 15 }),
      k.label(P1.at(0.16 * d, 1 / (0.16 * d) * 0.95), 'B_{y1}', { color: '#4a86c8', size: 14, offset: [26, 0] }),
      k.label(P1.at(0.84 * d, 1 / (0.16 * d) * 0.95), 'B_{y2}', { color: '#4a86c8', size: 14, offset: [-26, 0] }),
    );

    return {
      axes: k.axes({ length: [d + 0.8, 1.2, HALF + 0.3], labels: true }),
      wires, dims, lines, strip, profile,
    };
  },

  steps: [
    {
      title: 'Two-wire line',
      text: 'Wires of radius $a$ along $z$, at $x=0$ and $x=d$ ($d\\gg a$), carrying $I$ and $-I$. We want $L\'$ for a unit length.',
      show: ['axes', 'wires', 'dims'],
    },
    {
      title: 'Internal inductance',
      text: 'The internal inductance of each wire, from Eq. (6-140) of Example 6-16, is $\\mu_0/8\\pi$. For two wires:',
      math: "L_i'=2\\times\\frac{\\mu_0}{8\\pi}=\\frac{\\mu_0}{4\\pi}\\quad(\\mathrm{H/m})",
    },
    {
      title: 'B in the plane of the wires',
      text: 'In the $xz$-plane, between the wires, both currents produce **B** along $+\\mathbf{a}_y$ only:',
      math: 'B_{y1}=\\frac{\\mu_0I}{2\\pi x},\\qquad B_{y2}=\\frac{\\mu_0I}{2\\pi(d-x)}',
      add: ['lines', 'profile'],
      view: { position: [3.4, -6.6, 3.4], target: [1.2, 0, 1.1] },
    },
    {
      title: 'Flux linkage per unit length',
      text: 'The external flux crosses the strip between the conductor surfaces, from $x=a$ to $x=d-a$:',
      math: "\\Phi'=\\int_a^{d-a}(B_{y1}+B_{y2})\\,dx=\\frac{\\mu_0I}{\\pi}\\ln\\Big(\\frac{d-a}{a}\\Big)\\cong\\frac{\\mu_0I}{\\pi}\\ln\\frac{d}{a}",
      show: ['axes', 'wires', 'dims', 'strip', 'profile'],
      view: { position: [1.4, -6.2, 1.9], target: [1.2, 0, 0.9] },
    },
    {
      title: 'External inductance',
      math: "L_e'=\\frac{\\Phi'}{I}=\\frac{\\mu_0}{\\pi}\\ln\\frac{d}{a}\\quad(\\mathrm{H/m})",
      text: 'It depends only on the ratio $d/a$.',
    },
    {
      title: 'Total inductance per unit length',
      math: "L'=L_i'+L_e'=\\frac{\\mu_0}{\\pi}\\Big(\\frac14+\\ln\\frac{d}{a}\\Big)\\quad(\\mathrm{H/m})",
      show: ['axes', 'wires', 'dims', 'lines'],
      view: 'home',
    },
  ],

  results(p) {
    const r = p.d * 10 / p.a; // d/a
    const Li = MU0 / (4 * Math.PI), Le = (MU0 / Math.PI) * Math.log(r);
    return [
      { label: 'd/a', value: r.toFixed(1) },
      { label: "L_i'", value: fmtSI(Li, 'H/m') },
      { label: "L_e'", value: fmtSI(Le, 'H/m') },
      { label: "L'", value: fmtSI(Li + Le, 'H/m') },
    ];
  },

  answer: "$$L'=\\frac{\\mu_0}{\\pi}\\Big(\\frac14+\\ln\\frac{d}{a}\\Big)\\quad(\\mathrm{H/m})$$ The term $\\mu_0/4\\pi$ is internal (both wires), $(\\mu_0/\\pi)\\ln(d/a)$ is external.",
});
