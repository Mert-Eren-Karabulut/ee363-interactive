// Lecture 3-11 — Electrostatic energy of a system of discrete charges, assembled one at a time.
import { COLORS } from '../../engine/colors.js';
import { V } from '../../engine/math.js';
import { K_E, sci } from './_helpers.js';

const A = V(-0.85, 0, -0.45), B = V(0.85, 0, -0.45), C = V(0.1, 0, 0.95); // positions (m)
const FAR2 = V(2.25, 0, -0.45), FAR3 = V(-1.7, 0, 1.85); // "infinity" for Q2 and Q3
const R12 = A.distanceTo(B), R13 = A.distanceTo(C), R23 = B.distanceTo(C);

function energies(p) {
  const q1 = p.Q1 * 1e-9, q2 = p.Q2 * 1e-9, q3 = p.Q3 * 1e-9;
  const W2 = K_E * q1 * q2 / R12;
  const dW = q3 * K_E * (q1 / R13 + q2 / R23);
  const V1 = K_E * (q2 / R12 + q3 / R13), V2 = K_E * (q1 / R12 + q3 / R23), V3 = K_E * (q1 / R13 + q2 / R23);
  return { W2, dW, W3: W2 + dW, V1, V2, V3, half: 0.5 * (q1 * V1 + q2 * V2 + q3 * V3) };
}

export default {
  section: '3-11',
  title: 'Electrostatic Energy and Forces',
  statement: `The potential at a point is the work needed to bring a unit positive charge from infinity to that point. Bringing charges in one after another against the fields of those already present stores **potential energy** in the assembly. The field is conservative, so the energy does not depend on the paths taken.

Set the three charges (nC; distances in m) and step through the assembly.`,
  keyEquations: [
    { tex: 'W_2=Q_2V_2=Q_2\\frac{Q_1}{4\\pi\\epsilon_0R_{12}}=Q_1V_1', note: 'two charges (3-159, 3-160)' },
    { tex: 'W_2=\\tfrac12(Q_1V_1+Q_2V_2)', note: '(3-161)' },
    { tex: '\\begin{aligned}W_3&=\\frac{1}{4\\pi\\epsilon_0}\\Big(\\frac{Q_1Q_2}{R_{12}}+\\frac{Q_1Q_3}{R_{13}}+\\frac{Q_2Q_3}{R_{23}}\\Big)\\\\&=\\tfrac12(Q_1V_1+Q_2V_2+Q_3V_3)\\end{aligned}', note: 'three charges (3-163, 3-164)' },
    { tex: 'W_e=\\frac12\\sum_{k=1}^NQ_kV_k\\quad(\\mathrm{J})', note: '$N$ discrete charges (3-165), with $V_k=\\frac{1}{4\\pi\\epsilon_0}\\sum_{j\\ne k}\\frac{Q_j}{R_{jk}}$ (3-166)' },
    { tex: 'W_e=\\frac12\\int_{V\'}\\rho V\\,dv\\quad(\\mathrm{J})', note: 'continuous distribution (3-170)' },
  ],
  params: [
    { id: 'Q1', label: 'Q_1', min: -5, max: 5, step: 0.1, value: 2, unit: '\\,\\mathrm{nC}' },
    { id: 'Q2', label: 'Q_2', min: -5, max: 5, step: 0.1, value: 3, unit: '\\,\\mathrm{nC}' },
    { id: 'Q3', label: 'Q_3', min: -5, max: 5, step: 0.1, value: -1.5, unit: '\\,\\mathrm{nC}' },
  ],
  camera: { position: [0.3, -5.4, 0.9], target: [0.1, 0, 0.3] },

  build(k, p) {
    const chg = (q, name) => {
      const g = k.charge([0, 0, 0], q, { r: 0.09 + 0.02 * Math.min(4, Math.abs(q)), label: name });
      return g;
    };
    const q1 = chg(p.Q1, 'Q_1'); q1.position.copy(A);
    const q2 = chg(p.Q2, 'Q_2'); q2.position.copy(B);
    const q3 = chg(p.Q3, 'Q_3'); q3.position.copy(C);
    const dash = { width: 2, dashed: true, dash: 0.08, gap: 0.06, color: '#888' };
    const path2 = k.group(k.line([FAR2, B], dash), k.label(FAR2, '\\text{from }\\infty', { color: '#666', offset: [-30, -16] }));
    const path3 = k.group(k.line([FAR3, C], dash), k.label(FAR3, '\\text{from }\\infty', { color: '#666', offset: [30, -16] }));
    const r12 = k.dimension(A, B, 'R_{12}', { color: '#555', offset: [0, 0, -0.35] });
    const r13 = k.dimension(A, C, 'R_{13}', { color: '#555', offset: [-0.18, 0, 0.1] });
    const r23 = k.dimension(B, C, 'R_{23}', { color: '#555', offset: [0.18, 0, 0.1] });
    const v2 = k.label(B.clone().add(V(0, 0, 0.55)), 'V_2=\\frac{Q_1}{4\\pi\\epsilon_0R_{12}}', { color: COLORS.equip });
    const v3 = k.label(C.clone().add(V(0.95, 0, 0.2)), 'V_3:\\ \\text{potential at }Q_3\\text{ due to }Q_1\\ \\&\\ Q_2', { color: COLORS.equip, size: 15 });
    return { q1, q2, q3, path2, path3, r12, r13, r23, v2, v3 };
  },

  steps: [
    {
      title: 'The first charge costs nothing',
      extra: true,
      text: 'With no other charge present there is no field to work against.',
      show: ['q1'],
    },
    {
      title: 'Bring $Q_2$ from infinity',
      text: 'Slowly, so that kinetic energy and radiation can be neglected. The work is $Q_2$ times the potential of $Q_1$ at its final position; it does not depend on the path.',
      math: 'W_2=Q_2V_2=Q_2\\frac{Q_1}{4\\pi\\epsilon_0R_{12}}',
      show: ['q1', 'q2', 'path2', 'r12', 'v2'],
      onEnter({ layers, k, animate }) {
        if (!animate) { layers.q2.position.copy(B); return; }
        k.tween(1.8, (u) => layers.q2.position.copy(FAR2.clone().lerp(B, u)));
      },
    },
    {
      title: 'The same energy, written symmetrically',
      text: 'Or, equally, $W_2=Q_1V_1$ with $V_1$ the potential of $Q_2$ at $Q_1$. Averaging the two forms gives the work stored in the assembly of the 2 charges:',
      math: '\\begin{aligned}W_2&=Q_1\\frac{Q_2}{4\\pi\\epsilon_0R_{12}}=Q_1V_1\\\\ W_2&=\\tfrac12(Q_1V_1+Q_2V_2)\\end{aligned}',
      show: ['q1', 'q2', 'r12'],
      onEnter({ layers }) { layers.q2.position.copy(B); },
    },
    {
      title: 'Bring $Q_3$',
      text: 'Additional work is required to bring another charge $Q_3$ from infinity against the fields of $Q_1$ and $Q_2$. $V_3$ is the potential at $Q_3$ due to $Q_1$ and $Q_2$:',
      math: '\\begin{aligned}\\Delta W&=Q_3V_3\\\\&=Q_3\\Big(\\frac{Q_1}{4\\pi\\epsilon_0R_{13}}+\\frac{Q_2}{4\\pi\\epsilon_0R_{23}}\\Big)\\end{aligned}',
      show: ['q1', 'q2', 'q3', 'path3', 'r12', 'r13', 'r23', 'v3'],
      onEnter({ layers, k, animate }) {
        layers.q2.position.copy(B);
        if (!animate) { layers.q3.position.copy(C); return; }
        k.tween(1.8, (u) => layers.q3.position.copy(FAR3.clone().lerp(C, u)));
      },
    },
    {
      title: 'Energy of three charges',
      text: 'Potential energy stored in the assembly of the 3 charges. Regroup the three pair terms: now $V_1$ is the potential at the position of $Q_1$ caused by **both** $Q_2$ and $Q_3$ — different from $V_1$ in the 2-charge case.',
      math: '\\begin{aligned}W_3&=W_2+\\Delta W\\\\&=\\frac{1}{4\\pi\\epsilon_0}\\Big(\\frac{Q_1Q_2}{R_{12}}+\\frac{Q_1Q_3}{R_{13}}+\\frac{Q_2Q_3}{R_{23}}\\Big)\\\\&=\\tfrac12\\Big[Q_1\\Big(\\tfrac{Q_2}{4\\pi\\epsilon_0R_{12}}+\\tfrac{Q_3}{4\\pi\\epsilon_0R_{13}}\\Big)\\\\&\\qquad+Q_2\\Big(\\tfrac{Q_1}{4\\pi\\epsilon_0R_{12}}+\\tfrac{Q_3}{4\\pi\\epsilon_0R_{23}}\\Big)\\\\&\\qquad+Q_3\\Big(\\tfrac{Q_1}{4\\pi\\epsilon_0R_{13}}+\\tfrac{Q_2}{4\\pi\\epsilon_0R_{23}}\\Big)\\Big]\\\\&=\\tfrac12(Q_1V_1+Q_2V_2+Q_3V_3)\\end{aligned}',
      show: ['q1', 'q2', 'q3', 'r12', 'r13', 'r23'],
      onEnter({ layers }) { layers.q2.position.copy(B); layers.q3.position.copy(C); },
    },
    {
      title: '$N$ discrete charges at rest',
      text: '$V_k$ is the electric potential at $Q_k$ caused by all other charges. $W_e$ represents only the interaction (mutual) energy: it does not include the work required to assemble the individual point charges themselves (self-energy). It can be negative — try opposite signs.',
      math: '\\begin{aligned}W_e&=\\frac12\\sum_{k=1}^NQ_kV_k\\quad(\\mathrm{J})\\\\ V_k&=\\frac{1}{4\\pi\\epsilon_0}\\sum_{\\substack{j=1\\\\ j\\ne k}}^N\\frac{Q_j}{R_{jk}}\\end{aligned}',
      show: ['q1', 'q2', 'q3', 'r12', 'r13', 'r23'],
      onEnter({ layers }) { layers.q2.position.copy(B); layers.q3.position.copy(C); },
    },
    {
      title: 'Continuous distribution of charge',
      text: 'For a charge cloud, replace $Q_k$ by $\\rho\\,dv$ and the sum by an integral over the charged region $V\'$.',
      math: 'W_e=\\frac12\\int_{V\'}\\rho V\\,dv\\quad(\\mathrm{J})',
      show: ['q1', 'q2', 'q3', 'r12', 'r13', 'r23'],
      onEnter({ layers }) { layers.q2.position.copy(B); layers.q3.position.copy(C); },
    },
  ],

  results(p) {
    const e = energies(p);
    return [
      { label: 'W_2', value: sci(e.W2 * 1e9, 'nJ') },
      { label: '\\Delta W=Q_3V_3', value: sci(e.dW * 1e9, 'nJ') },
      { label: 'W_3=W_2+\\Delta W', value: sci(e.W3 * 1e9, 'nJ') },
      { label: '\\tfrac12\\sum Q_kV_k', value: sci(e.half * 1e9, 'nJ') },
      { label: 'V_1,\\,V_2,\\,V_3', value: `${e.V1.toFixed(1)},\\ ${e.V2.toFixed(1)},\\ ${e.V3.toFixed(1)}\\ \\mathrm{V}` },
    ];
  },
};
