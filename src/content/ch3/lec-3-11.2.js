// Lecture 3-11.2 — Electrostatic forces by the principle of virtual displacement.
// A dielectric slab partly inserted into a parallel-plate capacitor: fixed charges (F_Q = −∇We)
// versus fixed potentials (F_V = +∇We, with the battery supplying dWs = 2 dWe). Same force.
import { COLORS } from '../../engine/colors.js';
import { V } from '../../engine/math.js';
import { plateZ, battery, gaugeBar, gridPoints, sci, EPS0_SI } from './_helpers.js';

const LP = 2.4, HY = 0.7, HZ = 0.32; // plate length (x from 0 to LP), half-width, half-gap (drawn)
const SI = { L: 0.1, w: 0.1, d: 1e-3, V: 1000 }; // real dimensions for the live values
const BX = 3.75; // x of the energy bars

function phys(p) {
  const xi = p.xi * SI.L;
  const C = (EPS0_SI * SI.w * (p.er * xi + (SI.L - xi))) / SI.d;
  const dCdx = (EPS0_SI * SI.w * (p.er - 1)) / SI.d;
  const Q = C * SI.V;
  return { C, dCdx, Q, We: 0.5 * C * SI.V ** 2, F: 0.5 * SI.V ** 2 * dCdx };
}

export default {
  section: '3-11.2',
  title: 'Electrostatic Forces',
  statement: `Finding forces with Coulomb's law is tedious for charged bodies of any complexity. The **principle of virtual displacement** gets the force from the stored energy: imagine the body moved by $d\\boldsymbol{\\ell}$ and balance the energies, for (1) an isolated system with fixed charges, or (2) conductors held at fixed potentials by batteries.

Scene: a dielectric slab partly inside a parallel-plate capacitor (plates $10\\times10$ cm, gap 1 mm, 1 kV in the live values). Slide the insertion depth $\\xi$.`,
  keyEquations: [
    { tex: 'dW=\\mathbf{F}_Q\\cdot d\\boldsymbol{\\ell}=-dW_e\\;\\Rightarrow\\;\\mathbf{F}_Q=-\\nabla W_e\\quad(\\mathrm{N})', note: 'fixed charges (3-183, 3-185)' },
    { tex: '(T_Q)_z=-\\frac{\\partial W_e}{\\partial\\phi}\\quad(\\mathrm{N\\cdot m})', note: '(3-188)' },
    { tex: 'dW_s=\\sum_kV_kdQ_k,\\qquad dW_e=\\tfrac12dW_s', note: 'fixed potentials: energy from the sources (3-189, 3-191)' },
    { tex: 'dW+dW_e=dW_s\\;\\Rightarrow\\;\\mathbf{F}_V=\\nabla W_e\\quad(\\mathrm{N})', note: '(3-192, 3-193)' },
    { tex: '(T_V)_z=\\frac{\\partial W_e}{\\partial\\phi}', note: '(3-194)' },
    { tex: '(F_Q)_\\ell=\\frac{Q^2}{2C^2}\\frac{\\partial C}{\\partial\\ell}=\\frac{V^2}{2}\\frac{\\partial C}{\\partial\\ell}=(F_V)_\\ell', note: 'two-conductor capacitor: both give the same force (3-198, 3-199)' },
  ],
  params: [
    { id: 'xi', label: '\\xi/L', min: 0.1, max: 0.9, step: 0.01, value: 0.45, hint: 'how far the slab is inserted' },
    { id: 'er', label: '\\epsilon_r', min: 1, max: 10, step: 0.1, value: 4 },
  ],
  camera: { position: [1.65, -7.8, 2.0], target: [1.55, 0, 0.05] },

  build(k, p) {
    const xi = p.xi * LP;
    const SL = xi + 0.7; // slab length: it always sticks out 0.7 to the left of the plates
    const cap = k.group(
      plateZ(k, [LP / 2, 0, HZ + 0.03], LP / 2, HY, 0.06, { opacity: 0.8 }),
      plateZ(k, [LP / 2, 0, -HZ - 0.03], LP / 2, HY, 0.06),
      k.label([LP - 0.2, -HY, HZ + 0.22], '+Q', { color: COLORS.pos }),
      k.label([LP - 0.2, -HY, -HZ - 0.22], '-Q', { color: COLORS.neg }),
    );
    const slab = k.group(
      k.box([xi - SL, -HY + 0.02, -HZ + 0.01], [xi, HY - 0.02, HZ - 0.01], { color: COLORS.dielectric, opacity: 0.4 }),
      k.label([Math.max(0.15, xi - 0.3), -HY, 0], '\\epsilon_r', { color: '#1c7c63' }),
      k.dimension([0, -HY, -HZ - 0.5], [xi, -HY, -HZ - 0.5], '\\xi', { color: '#444' }),
    );
    // E = V/d in both parts of the gap (D = εE is larger in the slab); fringing at the edges
    const pIn = gridPoints([0.2, -HY + 0.25, HZ - 0.03], [Math.max(0.01, xi - 0.4), 0, 0], [0, 2 * HY - 0.5, 0], 3, 2);
    const pOut = gridPoints([xi + 0.2, -HY + 0.25, HZ - 0.03], [Math.max(0.01, LP - xi - 0.4), 0, 0], [0, 2 * HY - 0.5, 0], 3, 2);
    const field = k.group(
      k.vectorField(() => V(0, 0, -1), [...pIn, ...pOut], { color: COLORS.E, scale: 2 * HZ - 0.08, max: 5, thickness: 0.45, mode: 'unit' }),
      k.line(k.curve((t) => [LP + 0.32 * Math.sin(Math.PI * t), -HY, HZ - 2 * HZ * t], 0, 1, 30), { color: COLORS.E, width: 2, dashed: true, dash: 0.05, gap: 0.04 }),
      k.line(k.curve((t) => [-0.32 * Math.sin(Math.PI * t), -HY, HZ - 2 * HZ * t], 0, 1, 30), { color: COLORS.E, width: 2, dashed: true, dash: 0.05, gap: 0.04 }),
      k.label([-0.25, -HY, HZ + 0.35], '\\text{fringing field}', { color: COLORS.E, size: 14 }),
    );
    const ghost = k.group(
      k.box([xi - SL + 0.25, -HY + 0.02, -HZ + 0.01], [xi + 0.25, HY - 0.02, HZ - 0.01], { color: COLORS.diff, opacity: 0.18, depthWrite: false, edges: COLORS.diff }),
      k.arrow([xi - SL - 0.1, -HY - 0.05, 0], [0.45, 0, 0], { color: COLORS.diff, head: 0.12, shaft: 0.02, label: 'd\\boldsymbol{\\ell}', labelOffset: [0, -18] }),
    );
    const force = k.arrow([xi - SL - 0.95, -HY - 0.05, 0.05], [0.75, 0, 0], { color: COLORS.F, glow: true, head: 0.18, label: '\\mathbf{F}', labelOffset: [-6, -20] });
    const bat = k.group(
      k.line([[LP, 0, HZ + 0.03], [LP + 0.75, 0, HZ + 0.03], [LP + 0.75, 0, 0.06]], { color: '#333', width: 3 }),
      k.line([[LP, 0, -HZ - 0.03], [LP + 0.75, 0, -HZ - 0.03], [LP + 0.75, 0, -0.06]], { color: '#333', width: 3 }),
      battery(k, [LP + 0.75, 0, 0], { size: 0.17, label: 'V', across: [1, 0, 0] }),
    );

    // energy bookkeeping for dℓ (relative): fixed Q → dW_s = 0, dW_e = −a, dW = +a; fixed V → dW_s = 2a, dW_e = a, dW = a
    const mkBars = (vals) => {
      const g = k.group();
      const names = ['dW_s', 'dW_e', 'dW'];
      const cols = [COLORS.J, COLORS.E, COLORS.F];
      vals.forEach((v, i) => {
        const b = gaugeBar(k, [BX + 0.4 * i, 0, 0], { color: cols[i], w: 0.26, max: 2 });
        b.userData.set(0.45 * v + (v === 0 ? 0.001 : 0));
        g.add(b, k.label([BX + 0.4 * i, 0, -1.15], names[i], { color: cols[i], size: 15 }));
      });
      g.add(k.line([[BX - 0.25, 0, 0], [BX + 1.05, 0, 0]], { color: '#222', width: 2 }));
      return g;
    };
    const barsQ = k.group(mkBars([0, -1, 1]), k.label([BX + 0.4, 0, 1.15], '\\text{fixed }Q', { color: '#444' }));
    const barsV = k.group(mkBars([2, 1, 1]), k.label([BX + 0.4, 0, 1.15], '\\text{fixed }V', { color: '#444' }));

    return { cap, slab, field, ghost, force, bat, barsQ, barsV };
  },

  steps: [
    {
      title: 'Virtual displacement',
      text: 'Imagine a *virtual displacement* of one of the bodies (here the slab) by a differential length $d\\boldsymbol{\\ell}$ (pink). The electric force $\\mathbf{F}$ on it does mechanical work $dW=\\mathbf{F}\\cdot d\\boldsymbol{\\ell}$, and the stored energy changes by $dW_e=(\\nabla W_e)\\cdot d\\boldsymbol{\\ell}$.',
      show: ['cap', 'slab', 'field', 'ghost'],
    },
    {
      title: '(1) System of bodies with fixed charges',
      text: 'An isolated system of charged conducting and dielectric bodies with no connection to the outside world. $\\mathbf{F}_Q$ is the total electric force on the body under the condition of constant charges. The mechanical work is done at the expense of the stored energy (bars: $dW_s=0$, $dW=-dW_e$).',
      math: '\\begin{aligned}dW&=-dW_e=\\mathbf{F}_Q\\cdot d\\boldsymbol{\\ell}\\\\ dW_e&=(\\nabla W_e)\\cdot d\\boldsymbol{\\ell}\\\\ \\mathbf{F}_Q&=-\\nabla W_e\\quad(\\mathrm{N})\\end{aligned}',
      add: ['barsQ', 'force'],
    },
    {
      title: 'Components and torque (fixed charges)',
      text: 'If the body is free to rotate about the $z$-axis, the work done for a virtual angular displacement $d\\phi$ is $dW=(T_Q)_zd\\phi$:',
      math: '\\begin{aligned}&(F_Q)_x=-\\frac{\\partial W_e}{\\partial x},\\quad (F_Q)_y=-\\frac{\\partial W_e}{\\partial y}\\\\ &(F_Q)_z=-\\frac{\\partial W_e}{\\partial z},\\quad (T_Q)_z=-\\frac{\\partial W_e}{\\partial\\phi}\\ (\\mathrm{N\\cdot m})\\end{aligned}',
    },
    {
      title: '(2) System of bodies with fixed potentials',
      text: 'Conducting bodies held at fixed potentials through connections to batteries. If $dQ_k$ is added to the $k$th conductor at potential $V_k$, the sources supply $V_kdQ_k$. $\\mathbf{F}_V$ is the total electric force on the body under the condition of constant potentials.',
      math: 'dW_s=\\sum_kV_kdQ_k,\\qquad dW=\\mathbf{F}_V\\cdot d\\boldsymbol{\\ell}',
      show: ['cap', 'slab', 'field', 'ghost', 'bat', 'barsV', 'force'],
    },
    {
      title: 'Energy balance with fixed potentials',
      text: 'The charge transfer changes the stored energy by half of what the sources supply; conservation of energy gives the other half as mechanical work (bars).',
      math: '\\begin{aligned}dW_e&=\\tfrac12\\sum_kV_kdQ_k=\\tfrac12dW_s\\\\ dW+dW_e&=dW_s\\\\ \\mathbf{F}_V\\cdot d\\boldsymbol{\\ell}&=dW_e=(\\nabla W_e)\\cdot d\\boldsymbol{\\ell}\\\\ \\mathbf{F}_V&=\\nabla W_e\\quad(\\mathrm{N})\\end{aligned}',
    },
    {
      title: 'Torque (fixed potentials)',
      text: 'If the body is free to rotate about the $z$-axis, the $z$-component of the electric torque differs from the fixed-charge case only by the sign.',
      math: '(T_V)_z=\\frac{\\partial W_e}{\\partial\\phi}\\quad(\\mathrm{N\\cdot m})',
    },
    {
      title: 'The same force either way',
      text: 'The force on a body in a given state cannot depend on what we *imagine* is held fixed during $d\\boldsymbol{\\ell}$. For a two-conductor capacitor both formulas reduce to $\\frac{V^2}{2}\\frac{\\partial C}{\\partial\\ell}$ (after Example 3-26). Here $\\partial C/\\partial\\xi>0$: the slab is pulled in — by the fringing field at the edge.',
      math: '(F_Q)_\\ell=\\frac{Q^2}{2C^2}\\frac{\\partial C}{\\partial\\ell}=\\frac{V^2}{2}\\frac{\\partial C}{\\partial\\ell}=(F_V)_\\ell',
      show: ['cap', 'slab', 'field', 'force'],
    },
  ],

  results(p) {
    const r = phys(p);
    return [
      { label: 'C(\\xi)', value: sci(r.C * 1e12, 'pF') },
      { label: 'W_e=\\tfrac12CV^2', value: sci(r.We * 1e6, '\\mu J').replace('\\mathrm{\\mu J}', '\\mu\\mathrm{J}') },
      { label: '\\partial C/\\partial\\xi', value: sci(r.dCdx * 1e12, 'pF/m') },
      { label: 'F=\\tfrac{V^2}{2}\\tfrac{\\partial C}{\\partial\\xi}', value: sci(r.F * 1e3, 'mN') },
      { label: '\\tfrac{Q^2}{2C^2}\\tfrac{\\partial C}{\\partial\\xi}', value: sci(((r.Q * r.Q) / (2 * r.C * r.C)) * r.dCdx * 1e3, 'mN') },
    ];
  },
};
