// Lecture 6-12 — Magnetic energy of a system of current loops.
import { COLORS } from '../../engine/colors.js';
import { fmtSI } from '../../engine/math.js';
import { ringGrid, mutualCoax, loopSelfL, bars } from './_b-helpers.js';

const R1 = 1.0, R2 = 0.7, AW = 0.01; // loop radii and wire radius (m)
const terms = (p) => {
  const L1 = loopSelfL(R1, AW), L2 = loopSelfL(R2, AW), M = mutualCoax(R1, R2, p.h);
  return { L1, L2, M, W11: 0.5 * L1 * p.I1 ** 2, W21: M * p.I1 * p.I2, W22: 0.5 * L2 * p.I2 ** 2 };
};
const WREF = 0.5 * loopSelfL(R1, AW) * 4; // energy of loop 1 at 2 A → full bar height

export default {
  section: '6-12',
  title: 'Magnetic Energy',
  statement: `Work must be done to establish currents in a set of loops against the induced emfs; under **quasi-static** conditions (slowly varying currents, no radiation) this work is stored as **magnetic energy**.

Two coaxial loops: raise $i_1$ from 0 to $I_1$, then $i_2$ from 0 to $I_2$. The bars show the three energy terms; make $I_2$ negative and the mutual term becomes negative (the fields oppose each other).`,
  keyEquations: [
    { tex: 'W_1=\\int v_1i_1\\,dt=L_1\\int_0^{I_1}i_1\\,di_1=\\tfrac12L_1I_1^2', note: 'one loop, $v_1=L_1\\,di_1/dt$' },
    { tex: 'W_1=\\tfrac12I_1\\Phi_1', note: 'linear media, $L_1=\\Phi_1/I_1$' },
    { tex: 'W_m=\\tfrac12LI^2=\\tfrac12I\\Phi\\quad(\\mathrm{J})', note: 'magnetic energy stored in an inductance' },
    { tex: 'W_{21}=\\pm L_{21}I_1I_2', note: '$+$ if the fields of $I_1$ and $I_2$ strengthen each other (the slide box reads $\\pm\\tfrac12L_{21}I_1I_2$ — a typo)' },
    { tex: 'W_2=\\tfrac12L_1I_1^2+L_{21}I_1I_2+\\tfrac12L_2I_2^2=\\frac12\\sum_{j=1}^{2}\\sum_{k=1}^{2}L_{jk}I_jI_k', note: 'two coupled loops' },
    { tex: 'W_m=\\frac12\\sum_{j=1}^{N}\\sum_{k=1}^{N}L_{jk}I_jI_k\\quad(\\mathrm{J})', note: '$N$ loops' },
    { tex: 'W_m=\\frac12\\sum_{k=1}^{N}I_k\\Phi_k\\quad(\\mathrm{J})', note: '$\\Phi_k=\\sum_{j=1}^N L_{jk}I_j$' },
    { tex: 'W_m=\\tfrac12LI^2\\quad(\\mathrm{J})', note: 'stored magnetic energy, single conductor with inductance $L$' },
  ],
  params: [
    { id: 'I1', label: 'I_1', min: 0, max: 2, step: 0.05, value: 1.5, unit: '\\text{A}' },
    { id: 'I2', label: 'I_2', min: -2, max: 2, step: 0.05, value: 1.2, unit: '\\text{A}' },
    { id: 'h', label: 'h', min: 0.2, max: 1.6, step: 0.01, value: 0.6, unit: '\\text{m}', hint: 'distance between the loops' },
  ],
  camera: { position: [1.7, -7.6, 2.0], target: [1.3, 0, 0.35] },

  build(k, p) {
    const t = terms(p);
    const loop = (r, z, I, col) => k.group(
      k.tube(k.circle([0, 0, z], r, [0, 0, 1], 120), { radius: 0.025, color: col, closed: true }),
      Math.abs(I) > 0.01 ? k.flow(k.circle([0, 0, z], r + 0.035, [0, 0, 1], 120), { I: Math.sign(I), count: 14, size: 0.032, speed: 0.3 + 0.4 * Math.abs(I), closed: true }) : null,
    );
    const C1 = k.group(loop(R1, 0, p.I1, '#b5651d'), k.label([R1, 0, 0], 'C_1,\\ I_1', { color: '#8a4b12', offset: [-50, -16] }));
    const C2 = k.group(loop(R2, p.h, p.I2, '#8a5a2b'), k.label([-R2, 0, p.h], 'C_2,\\ I_2', { color: '#6b3d12', offset: [-40, 12] }));

    const fl = (rings) => {
      const g = ringGrid(rings, { rmax: 2.6, zmin: -1.8, zmax: p.h + 1.8, nr: 60, nz: 100 });
      const seeds = [];
      for (const sg of [-1, 1]) {
        for (const f of [0.25, 0.6]) seeds.push([sg * f * R2, 0, p.h / 2]);
        seeds.push([sg * 1.12 * R1, 0, 0.0]);
      }
      return k.fieldLines(g.B, seeds, { color: COLORS.B, width: 2.2, step: 0.02, maxSteps: 1500, arrows: 2, bounds: [[-1.7, -0.1, -1.75], [1.7, 0.1, p.h + 1.75]] });
    };
    const B1 = fl([{ a: R1, z: 0, I: p.I1 }]);
    const Btot = fl([{ a: R1, z: 0, I: p.I1 }, { a: R2, z: p.h, I: p.I2 }]);

    // energy bars, in the plane y = 0 to the right of the loops
    const sc = 1.5 / WREF;
    const bar = (x, v, color, label) => bars(k, [{ value: v, color, label, valueLabel: fmtSI(v, 'J') }], { origin: [x, 0, -0.4], scale: sc, width: 0.36 });
    const W = t.W11 + t.W21 + t.W22;
    const e1 = bar(1.9, t.W11, '#e8590c', '\\tfrac12L_1I_1^2');
    const e2 = bar(2.6, t.W21, COLORS.M, 'L_{21}I_1I_2');
    const e3 = bar(3.3, t.W22, '#f59f00', '\\tfrac12L_2I_2^2');
    const eT = bar(4.1, W, COLORS.normal, 'W_2');

    return { C1, C2, B1, Btot, e1, e2, e3, eT };
  },

  steps: [
    {
      title: 'One loop: work against the induced emf',
      text: 'Start with $i_1=0$ and let a generator raise it to $I_1$. The induced emf $v_1=L_1\\,di_1/dt$ opposes the change, so work must be done:',
      math: 'W_1=\\int v_1i_1\\,dt=L_1\\int_0^{I_1}i_1\\,di_1=\\tfrac12L_1I_1^2',
      show: ['C1', 'B1', 'e1'],
    },
    {
      title: 'In terms of flux',
      text: 'Since $L_1=\\Phi_1/I_1$ for linear media, $W_1=\\tfrac12I_1\\Phi_1$, which is stored as magnetic energy. So the magnetic energy stored in an inductance is',
      math: 'W_1=\\tfrac12I_1\\Phi_1,\\qquad W_m=\\tfrac12LI^2=\\tfrac12I\\Phi\\quad(\\mathrm{J})',
    },
    {
      title: 'Second loop: the mutual term',
      text: 'For two closed loops, first raise the current in $C_1$ from zero to $I_1$ with $i_2=0$: this requires $W_{11}=\\tfrac12L_1I_1^2$ and no work in $C_2$. Next keep $i_1=I_1$ and raise $i_2$ to $I_2$. Part of the new flux links $C_1$; work is needed to keep $i_1$ constant at $I_1$ against $v_{21}=L_{21}\\,di_2/dt$. The sign is $+$ if $I_1$ and $I_2$ are such that their magnetic fields strengthen each other.',
      math: '\\begin{aligned}W_{21}&=\\int v_{21}I_1\\,dt=L_{21}I_1\\int_0^{I_2}di_2\\\\&=L_{21}I_1I_2,\\qquad W_{21}=\\pm L_{21}I_1I_2\\end{aligned}',
      show: ['C1', 'C2', 'Btot', 'e1', 'e2'],
    },
    {
      title: 'Work in loop 2 itself',
      text: 'Also, work is done in loop $C_2$ to counteract its own induced emf and increase $i_2$ to $I_2$:',
      math: 'W_{22}=\\tfrac12L_2I_2^2',
      add: ['e3'],
    },
    {
      title: 'Total energy of two coupled loops',
      text: 'The magnetic energy stored in two coupled current-carrying loops. The mutual term is negative when the fields oppose (drag $I_2<0$). Move the loops apart: $L_{21}$ and the mutual term shrink.',
      math: 'W_2=\\tfrac12L_1I_1^2+L_{21}I_1I_2+\\tfrac12L_2I_2^2=\\frac12\\sum_{j=1}^2\\sum_{k=1}^2L_{jk}I_jI_k',
      add: ['eT'],
    },
    {
      title: '$N$ loops',
      text: 'Generalizing this result to a system of $N$ loops carrying currents $I_1,I_2,\\dots,I_N$, with $\\Phi_k=\\sum_{j=1}^NL_{jk}I_j$ the flux linking loop $k$. For a current $I$ in a single conductor with inductance $L$ this is again the stored magnetic energy $W_m=\\tfrac12LI^2$ (J).',
      math: 'W_m=\\frac12\\sum_{j=1}^N\\sum_{k=1}^NL_{jk}I_jI_k\\quad\\text{or}\\quad W_m=\\frac12\\sum_{k=1}^NI_k\\Phi_k\\quad(\\mathrm{J})',
    },
  ],

  results(p) {
    const t = terms(p);
    return [
      { label: 'L_1', value: fmtSI(t.L1, 'H') },
      { label: 'L_2', value: fmtSI(t.L2, 'H') },
      { label: 'L_{12}=L_{21}', value: fmtSI(t.M, 'H') },
      { label: 'W_2', value: fmtSI(t.W11 + t.W21 + t.W22, 'J') },
    ];
  },
};
