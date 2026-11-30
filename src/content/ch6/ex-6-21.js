// Example 6-21 (Cheng) — force per unit length between two long parallel current-carrying wires.
import { COLORS } from '../../engine/colors.js';
import { V, fmt, fmtSI, MU0, lineCurrentB, sumFields } from '../../engine/math.js';
import { cone } from './_b-interface.js';

const HALF = 1.5;

export default {
  id: '6-21',
  section: '6-13.2',
  title: 'Force between two parallel wires',
  source: 'slides',
  statement: `Determine the force per unit length between two infinitely long parallel conducting wires carrying currents $I_1$ and $I_2$ in the same direction. The wires are separated by a distance $d$.

Make $I_2$ negative to see the case of opposite currents.`,
  params: [
    { id: 'I1', label: 'I_1', min: 0.2, max: 2, step: 0.05, value: 1, unit: '\\text{A}' },
    { id: 'I2', label: 'I_2', min: -2, max: 2, step: 0.05, value: 1, unit: '\\text{A}' },
    { id: 'd', label: 'd', min: 0.5, max: 2.5, step: 0.01, value: 1, unit: '\\text{m}' },
  ],
  camera: { position: [4.8, -3.2, 2.3], target: [0, 0.5, -0.15] },

  build(k, p) {
    const d = p.d, I1 = p.I1, I2 = Math.abs(p.I2) < 0.025 ? 0 : p.I2;
    const wire = (y, I) => k.group(
      k.cylinder([0, y, -HALF], [0, y, HALF], 0.04, { color: '#d39158' }),
      I !== 0 ? k.flow([[0.045, y, -HALF], [0.045, y, HALF]], { I: Math.sign(I), count: 7, size: 0.04, speed: 0.4 + 0.3 * Math.abs(I) }) : null,
    );
    const wires = k.group(
      wire(0, I1), wire(d, I2),
      k.arrow([0, -0.22, HALF - 0.7], [0, 0, 0.5], { color: COLORS.J, label: 'I_1', head: 0.13, shaft: 0.018 }),
      I2 !== 0 ? k.arrow([0, d + 0.22, I2 > 0 ? HALF - 0.7 : HALF - 0.2], [0, 0, 0.5 * Math.sign(I2)], { color: COLORS.J, label: 'I_2', head: 0.13, shaft: 0.018, labelOffset: I2 > 0 ? undefined : [0, -30] }) : k.label([0, d + 0.2, HALF - 0.4], 'I_2=0', { color: COLORS.J }),
      k.label([0, 0, -HALF - 0.15], '1', { color: '#555', size: 14, bg: 'none' }),
      k.label([0, d, -HALF - 0.15], '2', { color: '#555', size: 14, bg: 'none' }),
    );
    const dims = k.dimension([0, 0, -HALF - 0.35], [0, d, -HALF - 0.35], 'd', { color: '#444' });

    // field of wire 1: circles through wire 2 and a few others
    const circ = k.group();
    for (const z of [-0.9, 0.55]) for (const r of [0.45 * d, d, 1.5 * d]) {
      circ.add(k.line(k.circle([0, 0, z], r, [0, 0, 1], 140), { color: COLORS.B, width: r === d ? 3 : 2, opacity: r === d ? 1 : 0.55 }));
    }
    // arrowheads (counter-clockwise about +z for I1 > 0)
    for (const z of [-0.9, 0.55]) for (const t of [Math.PI / 2 + 0.6, Math.PI + 0.8, -0.5]) {
      circ.add(cone(k, V(d * Math.cos(t), d * Math.sin(t), z), V(-Math.sin(t), Math.cos(t), 0), 0.12, COLORS.B));
    }
    const Bs = 0.55 * I1 / d; // display length of B12
    const B12 = k.group(
      k.arrow([0, d, 0.0], [-Math.max(0.25, Bs), 0, 0], { color: COLORS.B, label: '\\mathbf{B}_{12}', head: 0.16, shaft: 0.028 }),
    );
    const az = I2 !== 0 ? k.arrow([0, d, 0], [0, 0, 0.55 * Math.sign(I2)], { color: '#555', label: Math.sign(I2) > 0 ? '\\mathbf{a}_z' : '-\\mathbf{a}_z', head: 0.12, shaft: 0.015, labelOffset: [18, 0] }) : k.group();

    // forces per unit length (display ∝ I1 I2 / d)
    const Fs = Math.max(-0.42 * d, Math.min(0.42 * d, (0.4 * I1 * I2) / d));
    const F12 = Math.abs(Fs) > 0.01 ? k.arrow([0.0, d, -0.35], [0, -Fs, 0], { color: COLORS.F, label: "\\mathbf{F}'_{12}", head: 0.18, shaft: 0.035, labelOffset: [0, -16] }) : k.group();
    const F21 = Math.abs(Fs) > 0.01 ? k.arrow([0.0, 0, -0.35], [0, Fs, 0], { color: COLORS.F, label: "\\mathbf{F}'_{21}", head: 0.18, shaft: 0.035, labelOffset: [0, -16] }) : k.group();

    // total field lines of both wires, in the plane z = 0.15
    const B = sumFields(lineCurrentB(I1, [0, 0, 0]), lineCurrentB(I2, [0, d, 0]));
    const seeds = [];
    for (const f of [0.15, 0.3, 0.42]) { seeds.push([0, f * d, 0.15]); seeds.push([0, d - f * d, 0.15]); }
    for (const f of [1.25, 1.7, 2.3]) seeds.push([0, d / 2 + f * d * 0.5, 0.15]);
    const total = k.fieldLines(B, seeds, { color: COLORS.B, width: 2.4, step: 0.02, maxSteps: 2500, arrows: 3, bounds: [[-4, -4, -1], [4, d + 4, 1]] });

    return {
      axes: k.axes({ length: [1.0, d + 1.0, HALF + 0.3], labels: true }),
      wires, dims, circ, B12, az, F12, F21, total,
    };
  },

  steps: [
    {
      title: 'Two parallel wires',
      text: 'The wires lie in the $yz$-plane, parallel to the $z$-axis: wire 1 ($I_1$) at $y=0$, wire 2 ($I_2$) at $y=d$.',
      show: ['axes', 'wires', 'dims'],
    },
    {
      title: 'Force on a unit length of wire 2',
      text: 'Apply $\\mathbf{F}=I\\oint d\\boldsymbol{\\ell}\\times\\mathbf{B}$ to a unit length of wire 2, where $\\mathbf{B}_{12}$ is the flux density at wire 2 set up by $I_1$. It is constant along wire 2.',
      math: "\\mathbf{F}'_{12}=I_2(\\mathbf{a}_z\\times\\mathbf{B}_{12})",
      add: ['az'],
    },
    {
      title: '$\\mathbf{B}_{12}$ from Ampère’s law',
      text: 'The wires are infinitely long and $\\mathbf{B}$ is cylindrically symmetric about wire 1 — no need for the Biot–Savart law. At wire 2 the field circles point in $-\\mathbf{a}_x$.',
      math: '\\mathbf{B}_{12}=-\\mathbf{a}_x\\frac{\\mu_0I_1}{2\\pi d}',
      add: ['circ', 'B12'],
      view: { position: [4.4, -1.6, 4.4], target: [0, 0.5, 0] },
    },
    {
      title: 'The force on wire 2',
      text: 'Since $\\mathbf{a}_z\\times(-\\mathbf{a}_x)=-\\mathbf{a}_y$, wire 2 is pulled toward wire 1.',
      math: "\\mathbf{F}'_{12}=-\\mathbf{a}_y\\frac{\\mu_0I_1I_2}{2\\pi d}\\quad(\\mathrm{N/m})",
      add: ['F12'],
      dim: ['circ'],
      view: 'home',
    },
    {
      title: 'Newton’s third law',
      text: 'In the same way the force on wire 1 is equal and opposite. Currents in the **same** direction **attract** — unlike charges of the same sign, which repel.',
      math: "\\mathbf{F}'_{21}=-\\mathbf{F}'_{12}=\\mathbf{a}_y\\frac{\\mu_0I_1I_2}{2\\pi d}",
      hide: ['az'],
      add: ['F21'],
      dim: ['circ', 'B12'],
    },
    {
      title: 'Opposite currents repel',
      extra: true,
      text: 'Drag $I_2$ below zero: both forces reverse. The total field lines show it — for attraction they wrap around both wires; for repulsion they crowd between them.',
      show: ['axes', 'wires', 'dims', 'F12', 'F21', 'total'],
      view: { position: [3.1, 0.5, 4.5], target: [0, 0.5, -0.25] },
    },
  ],

  results(p) {
    const B12 = (MU0 * p.I1) / (2 * Math.PI * p.d);
    const F = (MU0 * p.I1 * p.I2) / (2 * Math.PI * p.d);
    return [
      { label: 'B_{12}', value: fmtSI(B12, 'T') },
      { label: "|F'_{12}|", value: fmtSI(Math.abs(F), 'N/m') },
      { label: '\\text{force}', value: Math.abs(F) < 1e-12 ? '0' : F > 0 ? '\\text{attraction}' : '\\text{repulsion}' },
      { label: 'I_1I_2/d', value: fmt((p.I1 * p.I2) / p.d) },
    ];
  },

  answer: "$$\\mathbf{F}'_{12}=-\\mathbf{a}_y\\frac{\\mu_0I_1I_2}{2\\pi d}=-\\mathbf{F}'_{21}\\quad(\\mathrm{N/m})$$ Attraction for currents in the same direction, repulsion for opposite currents. With $I_1=I_2=1$ A and $d=1$ m the force is $2\\times10^{-7}$ N/m — the classical definition of the ampere.",
};
