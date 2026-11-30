// Example 3-26 (Cheng) — force on the plates of a parallel-plate capacitor by virtual work.
// Follows the slide: (1) fixed charges, F_Q = −∂We/∂x; (2) fixed potential, F_V = +∂We/∂x. Both attractive.
// The separation is Cheng's x, drawn vertically: world z is labelled x (world x → y, world y → z).
import { COLORS } from '../../engine/colors.js';
import { V } from '../../engine/math.js';
import { axesCustom, gridPoints, dots, plateZ, battery, plot2D, sci, EPS0_SI, patchLabels } from './_helpers.js';

const HX = 1.2, HY = 0.85;
const SC = 0.4; // drawn units per mm of separation
const PO = [2.15, 0, -0.35]; // origin of the W_e(x) graphs

export default {
  id: '3-26',
  section: '3-11.2',
  title: 'Force on the plates of a parallel-plate capacitor',
  source: 'slides',
  statement: `Determine the force on the conducting plates of a charged parallel-plate capacitor. The plates have an area $S$ and are separated in air by a distance $x$.

Solve it twice: (1) assuming fixed charges, (2) assuming fixed potentials. Fringing is neglected.`,

  params: [
    { id: 'x', label: 'x', min: 0.5, max: 4, step: 0.05, value: 2, unit: '\\,\\mathrm{mm}' },
    { id: 'V', label: 'V', min: 10, max: 1000, step: 10, value: 500, unit: '\\,\\mathrm{V}', hint: 'voltage at this x' },
    { id: 'S', label: 'S', min: 25, max: 400, step: 5, value: 100, unit: '\\,\\mathrm{cm^2}' },
  ],
  camera: { position: [1.4, -7.6, 2.0], target: [0.85, 0, 0.55] },

  build(k, p) {
    patchLabels(k);
    const g = p.x * SC; // drawn gap
    const t = 0.06;
    const xb = -HX - 0.85;
    const plates = k.group(
      plateZ(k, [0, 0, -t / 2], HX, HY, t),
      plateZ(k, [0, 0, g + t / 2], HX, HY, t),
      k.label([HX - 0.3, HY * 0.8, g + t + 0.14], '\\text{Area } S', { color: '#444' }),
      k.dimension([HX + 0.15, -HY, 0], [HX + 0.15, -HY, g], 'x', { color: '#444' }),
    );
    const top = gridPoints([-HX + 0.12, -HY + 0.12, g - 0.035], [2 * HX - 0.24, 0, 0], [0, 2 * HY - 0.24, 0], 9, 5);
    const charges = k.group(
      dots(top, { r: 0.035, color: COLORS.pos }),
      dots(top.map((q) => q.clone().setZ(0.035)), { r: 0.035, color: COLORS.neg }),
      k.label([-0.7, -HY, g + 0.25], '+Q', { color: COLORS.pos }),
      k.label([-0.3, -HY, -0.25], '-Q', { color: COLORS.neg }),
    );
    const fpts = gridPoints([-HX + 0.3, -HY + 0.3, g - 0.05], [2 * HX - 0.6, 0, 0], [0, 2 * HY - 0.6, 0], 5, 2);
    const field = k.group(
      k.vectorField(() => V(0, 0, -1), fpts, { color: COLORS.E, scale: g - 0.12, max: 5, thickness: 0.5, mode: 'unit' }),
      k.label([0.35, -HY, g * 0.5], 'E_x=\\frac{Q}{\\epsilon_0S}=\\frac Vx', { color: COLORS.E }),
    );
    // virtual displacement dx of the upper plate
    const dxs = 0.18;
    const ghost = k.group(
      k.box([-HX, -HY, g + dxs], [HX, HY, g + dxs + t], { color: COLORS.conductor, opacity: 0.25, depthWrite: false, edges: '#666' }),
      k.arrow([-HX + 0.3, -HY, g + t], [0, 0, dxs + 0.12], { color: COLORS.diff, head: 0.08, shaft: 0.014 }),
      k.label([-HX + 0.62, -HY, g + t + 0.16], 'dx', { color: COLORS.diff }),
    );
    const circuit = k.group(
      k.line([[-HX, 0, g + t / 2], [xb, 0, g + t / 2], [xb, 0, g / 2 + 0.06]], { color: '#333', width: 3 }),
      k.line([[-HX, 0, -t / 2], [xb, 0, -t / 2], [xb, 0, g / 2 - 0.06]], { color: '#333', width: 3 }),
      battery(k, [xb, 0, g / 2], { size: 0.18, label: 'V' }),
    );
    const force = k.group(
      k.arrow([HX * 0.45, -HY, g + t + 0.75], [0, 0, -0.65], { color: COLORS.F, head: 0.16, label: '(F)_x<0', labelOffset: [70, 0] }),
      k.arrow([HX * 0.45, -HY, -t - 0.75], [0, 0, 0.65], { color: COLORS.F, head: 0.16 }),
      k.label([-HX * 0.35, -HY, g + t + 0.55], '\\text{attractive}', { color: COLORS.F, size: 15 }),
    );

    // W_e as a function of x for the two constraints (normalised to the value at the current x)
    const xm = 4.5; // mm range of the graph
    const sx = 1.65 / xm, sy = 0.7;
    const frame = (yLabel, fn, color) => plot2D(k, {
      origin: PO, ex: [1, 0, 0], ey: [0, 0, 1], sx, sy, xRange: [0, xm], yRange: [0, 2.6],
      xLabel: 'x', yLabel, yLabelColor: color,
      xTicks: [{ x: p.x, tex: 'x' }],
      curves: [{ fn, x0: 0.25, x1: xm, color, width: 3.5 }],
    });
    const tangent = (P, fn, color) => {
      const h = 0.01, s = (fn(p.x + h) - fn(p.x - h)) / (2 * h);
      const a = P(p.x - 0.9, fn(p.x) - 0.9 * s), b = P(p.x + 0.9, fn(p.x) + 0.9 * s);
      return k.group(k.line([a, b], { color: '#222', width: 2, dashed: true, dash: 0.05, gap: 0.04 }), k.sphere(P(p.x, fn(p.x)), 0.05, { color }));
    };
    const fQ = (x) => x / p.x; // ∝ x  (Q fixed)
    const fV = (x) => p.x / x; // ∝ 1/x (V fixed)
    const plotQ = frame('W_e\\propto x\\ (Q\\ \\text{fixed})', fQ, COLORS.pos);
    plotQ.add(tangent(plotQ.userData.P, fQ, COLORS.pos));
    const plotV = frame('W_e\\propto 1/x\\ (V\\ \\text{fixed})', fV, COLORS.equip);
    plotV.add(tangent(plotV.userData.P, fV, COLORS.equip));

    return {
      axes: axesCustom(k, [[[0, 0, 1], 'x', COLORS.ax.x, g + 1.1], [[1, 0, 0], 'y', COLORS.ax.y, 0.7], [[0, 1, 0], 'z', COLORS.ax.z, 0.7]], { origin: [-HX - 0.35, -HY - 0.35, 0] }),
      plates, charges, field, ghost, circuit, force, plotQ, plotV,
    };
  },

  steps: [
    {
      title: 'The charged capacitor',
      text: 'Plates of area $S$, separation $x$ in air, charges $\\pm Q$. We find the force by a virtual displacement $dx$ of the upper plate.',
      show: ['axes', 'plates', 'charges', 'field'],
    },
    {
      title: '(1) Assuming fixed charges',
      text: 'The plates are isolated: $Q$ stays the same. The field between the plates does not change when the plate is moved by $dx$:',
      math: 'E_x=\\frac{Q}{\\epsilon_0S}=\\frac Vx',
      add: ['ghost'],
    },
    {
      title: 'Stored energy (fixed $Q$)',
      text: 'With $Q$ and $E_x$ constant, $W_e$ grows linearly with the separation $x$ (graph).',
      math: 'W_e=\\frac12QV=\\frac12QE_x\\,x',
      add: ['plotQ'],
    },
    {
      title: 'Force with fixed charges',
      text: 'The minus sign: the force is opposite to the direction of increasing $x$ — it is **attractive**.',
      math: '\\begin{aligned}(F_Q)_x&=-\\frac{\\partial}{\\partial x}\\Big(\\frac12QE_x\\,x\\Big)=-\\frac12QE_x\\\\&=-\\frac{Q^2}{2\\epsilon_0S}\\end{aligned}',
      hide: ['ghost'],
      add: ['force'],
    },
    {
      title: '(2) Assuming fixed potential',
      text: 'Now a battery holds $V$ constant. Use $W_e=\\frac12CV^2$ with $C=\\epsilon_0S/x$: $W_e$ now *decreases* with $x$ (graph).',
      math: 'W_e=\\frac12CV^2,\\qquad C=\\frac{\\epsilon_0S}{x}',
      show: ['axes', 'plates', 'charges', 'field', 'circuit', 'ghost', 'plotV'],
    },
    {
      title: 'Force with fixed potential',
      text: 'Now with a plus sign. The result is still negative, so the force is still attractive.',
      math: '\\begin{aligned}(F_V)_x&=\\frac{\\partial W_e}{\\partial x}=\\frac{\\partial}{\\partial x}\\Big(\\frac12CV^2\\Big)\\\\&=\\frac{V^2}{2}\\frac{\\partial}{\\partial x}\\Big(\\frac{\\epsilon_0S}{x}\\Big)=-\\frac{\\epsilon_0SV^2}{2x^2}\\end{aligned}',
      hide: ['ghost'],
      add: ['force'],
    },
    {
      title: 'The same force',
      text: 'Substituting $Q=CV=\\epsilon_0SV/x$ shows $(F_Q)_x=(F_V)_x$. The capacitor has one physical force between its plates; the constraint we imagine for the virtual displacement cannot change it. Compare the live values.',
      math: '(F_Q)_x=-\\frac{Q^2}{2\\epsilon_0S}=-\\frac{\\epsilon_0SV^2}{2x^2}=(F_V)_x',
      show: ['axes', 'plates', 'charges', 'field', 'force'],
    },
  ],

  results(p) {
    const S = p.S * 1e-4, x = p.x * 1e-3;
    const C = (EPS0_SI * S) / x, Q = C * p.V;
    const FQ = -(Q * Q) / (2 * EPS0_SI * S);
    const FV = -(EPS0_SI * S * p.V * p.V) / (2 * x * x);
    return [
      { label: 'C=\\epsilon_0S/x', value: sci(C * 1e12, 'pF') },
      { label: 'Q=CV', value: sci(Q * 1e9, 'nC') },
      { label: 'W_e', value: sci(0.5 * C * p.V * p.V, 'J') },
      { label: '(F_Q)_x=-\\tfrac{Q^2}{2\\epsilon_0S}', value: sci(FQ, 'N') },
      { label: '(F_V)_x=-\\tfrac{\\epsilon_0SV^2}{2x^2}', value: sci(FV, 'N') },
    ];
  },

  answer: '$$(F_Q)_x=-\\frac{Q^2}{2\\epsilon_0S},\\qquad (F_V)_x=-\\frac{\\epsilon_0SV^2}{2x^2}$$ They are equal because $Q=\\epsilon_0SV/x$. The force is attractive.',
};
