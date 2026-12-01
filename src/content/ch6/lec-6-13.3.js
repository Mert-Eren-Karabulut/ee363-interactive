// Lecture 6-13.3 — Forces and torques from stored magnetic energy (virtual displacement).
import { COLORS } from '../../engine/colors.js';
import { V } from '../../engine/math.js';
import { bars } from './_b-helpers.js';

const XL = 1.0, W = 0.34, DP = 0.22, G = 0.3, DY = 0.14;

export default {
  section: '6-13.3',
  title: 'Forces and Torques in Terms of Stored Magnetic Energy',
  statement: `Instead of integrating Ampère's law of force, imagine that one circuit makes a small **virtual displacement** $d\\boldsymbol{\\ell}$ and balance the energy: work done by the sources $dW_s$, mechanical work $dW=\\mathbf{F}\\cdot d\\boldsymbol{\\ell}$ done by the system, and the change $dW_m$ in stored energy.

Two bookkeeping choices — constant flux linkages or constant currents — give the same force. The scene shows an electromagnet whose armature moves a little toward the core ($d\\boldsymbol{\\ell}$ along the force).`,
  keyEquations: [
    { tex: '\\mathbf{F}_\\Phi=-\\nabla W_m\\quad(\\mathrm{N})', note: 'force under constant flux conditions' },
    { tex: '(T_\\Phi)_z=-\\frac{\\partial W_m}{\\partial\\phi}\\quad(\\mathrm{N\\cdot m})', note: 'torque under constant flux conditions (rotation about the $z$-axis)' },
    { tex: '\\mathbf{F}_I=\\nabla W_m\\quad(\\mathrm{N})', note: 'force under constant current conditions ($dW_m=\\tfrac12dW_s$)' },
    { tex: '(T_I)_z=\\frac{\\partial W_m}{\\partial\\phi}\\quad(\\mathrm{N\\cdot m})', note: 'torque under constant current conditions' },
  ],
  camera: { position: [2.7, -8.6, 1.6], target: [2.5, 0, 0.4] },

  build(k) {
    const core = k.group(
      k.box([-XL, -DP, 0.8], [XL, DP, 0.8 + W], { color: '#a1887f' }),
      k.box([-XL, -DP, 0], [-XL + W, DP, 0.8], { color: '#a1887f' }),
      k.box([XL - W, -DP, 0], [XL, DP, 0.8], { color: '#a1887f' }),
      k.label([-0.75, -DP, 0.8 + W + 0.2], 'N,\\ I', { color: '#8a4b12' }),
      k.line(k.curve((t) => [-0.45 + 0.9 * t, (DP + 0.04) * Math.cos(60 * t), 0.8 + W / 2 + (W / 2 + 0.04) * Math.sin(60 * t)], 0, 1, 500), { color: '#b5651d', width: 2.5 }),
    );
    const arm = k.group(k.box([-XL, -DP, -G - W], [XL, DP, -G], { color: '#7d6b5d' }));
    const moved = k.group(
      k.box([-XL, -DP - 0.01, -G - W + DY], [XL, DP + 0.01, -G + DY], { color: '#7d6b5d', opacity: 0.28 }),
      k.arrow([0, -DP - 0.02, -G - W - 0.5], [0, 0, 0.42], { color: COLORS.F, label: '\\mathbf{F}', head: 0.14, shaft: 0.03, labelOffset: [18, 0] }),
      k.arrow([XL + 0.2, 0, -G - W / 2], [0, 0, DY + 0.06], { color: '#333', head: 0.07, shaft: 0.012 }),
      k.label([XL + 0.2, 0, -G - W / 2 + DY / 2], 'd\\boldsymbol{\\ell}', { color: '#333', offset: [22, 0] }),
    );
    const X = 0.9; // one unit of energy, drawn
    const o = { origin: [1.9, 0, -0.35], spacing: 0.75, width: 0.4, scale: X };
    const o2 = { ...o, origin: [4.4, 0, -0.35] };
    const phi = k.group(
      bars(k, [
        { value: 0, color: '#2f9e44', label: 'dW_s=0' },
        { value: -1, color: COLORS.M, label: 'dW_m' },
        { value: 1, color: COLORS.F, label: 'dW' },
      ], o),
      k.label([2.65, 0, 1.15], '\\text{constant }\\Phi', { color: '#333' }),
    );
    const cur = k.group(
      bars(k, [
        { value: 2, color: '#2f9e44', label: 'dW_s' },
        { value: 1, color: COLORS.M, label: 'dW_m' },
        { value: 1, color: COLORS.F, label: 'dW' },
      ], o2),
      k.label([5.15, 0, 1.75], '\\text{constant }I', { color: '#333' }),
    );
    const flux = k.line([V(-XL + W / 2, -DP - 0.01, 0.8 + W / 2), V(XL - W / 2, -DP - 0.01, 0.8 + W / 2), V(XL - W / 2, -DP - 0.01, -G - W / 2), V(-XL + W / 2, -DP - 0.01, -G - W / 2), V(-XL + W / 2, -DP - 0.01, 0.8 + W / 2)], { color: COLORS.B, width: 2.5, dashed: true, dash: 0.08, gap: 0.05 });
    return { core, arm, flux, moved, phi, cur };
  },

  steps: [
    {
      title: 'Principle of virtual displacement',
      text: 'Current-carrying circuits are held in place by mechanical forces balancing the magnetic ones. Give one of them a small virtual displacement $d\\boldsymbol{\\ell}$ and account for the energy.',
      show: ['core', 'arm', 'flux', 'moved'],
      view: { position: [0.4, -5.4, 1.5], target: [0.15, 0, 0.15] },
    },
    {
      title: 'Constant flux linkages',
      text: 'If the flux linkages do not change, no emf is induced and the sources supply no energy. The mechanical work is done at the expense of the stored energy:',
      math: '\\mathbf{F}_\\Phi\\cdot d\\boldsymbol{\\ell}=-dW_m=-(\\nabla W_m)\\cdot d\\boldsymbol{\\ell}\\;\\Rightarrow\\;\\mathbf{F}_\\Phi=-\\nabla W_m\\quad(\\mathrm{N})',
      add: ['phi'],
      view: 'home',
    },
    {
      title: 'Components and torque',
      text: 'In Cartesian coordinates the force has the three components on the first lines. If the circuit is constrained to rotate about the $z$-axis, the mechanical work done by the system is $(T_\\Phi)_z\\,d\\phi$, which gives the torque under constant flux conditions:',
      math: '\\begin{aligned}&(F_\\Phi)_x=-\\frac{\\partial W_m}{\\partial x},\\ \\ (F_\\Phi)_y=-\\frac{\\partial W_m}{\\partial y},\\\\&(F_\\Phi)_z=-\\frac{\\partial W_m}{\\partial z};\\qquad(T_\\Phi)_z=-\\frac{\\partial W_m}{\\partial\\phi}\\quad(\\mathrm{N\\cdot m})\\end{aligned}',
      examples: ['6-23'],
    },
    {
      title: 'Constant currents',
      text: 'Now the circuits are connected to current sources that counteract the induced emfs resulting from the changes in flux linkages caused by the virtual displacement $d\\boldsymbol{\\ell}$, and keep every $I_k$ fixed. The energy supplied by the sources is $dW_s$; since $W_m=\\tfrac12\\sum I_k\\Phi_k$, the stored energy rises by exactly half of it — the other half is the mechanical work.',
      math: '\\begin{aligned}dW_s&=\\sum_kI_k\\,d\\Phi_k=dW+dW_m\\\\dW_m&=\\tfrac12\\sum_kI_k\\,d\\Phi_k=\\tfrac12dW_s\\end{aligned}',
      show: ['core', 'arm', 'flux', 'moved', 'cur'],
    },
    {
      title: 'Force and torque at constant current',
      text: 'Hence $dW=\\mathbf{F}_I\\cdot d\\boldsymbol{\\ell}=dW_m=(\\nabla W_m)\\cdot d\\boldsymbol{\\ell}$: the force on the displaced circuit under constant current conditions. If the circuit is constrained to rotate about the $z$-axis, the $z$-component of the torque follows the same way. Only the sign differs from the constant-flux formulas; both give the same force for a given problem: Example 6-23 solved again at constant current.',
      examples: ['6-23/5'],
      math: '\\mathbf{F}_I=\\nabla W_m\\quad(\\mathrm{N}),\\qquad(T_I)_z=\\frac{\\partial W_m}{\\partial\\phi}\\quad(\\mathrm{N\\cdot m})',
      show: ['core', 'arm', 'flux', 'moved', 'phi', 'cur'],
    },
  ],
};
