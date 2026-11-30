// Lecture 6-13.1 — Hall effect in a conducting slab (n- and p-type carriers).
import { COLORS } from '../../engine/colors.js';
import { V, fmtSI } from '../../engine/math.js';

const D = 1.4, Y = 1.8, BT = 0.5; // slab: 0 ≤ x ≤ d, |y| ≤ Y, |z| ≤ b/2
const NC = 1e22, QE = 1.602e-19, DM = 0.01; // carrier density (m⁻³), electron charge, d = 1 cm for live values

export default {
  section: '6-13.1',
  title: 'Hall Effect',
  statement: `A conducting material with a $d\\times b$ rectangular cross-section lies in a uniform field $\\mathbf{B}=\\mathbf{a}_zB_0$, and a uniform current $\\mathbf{J}=\\mathbf{a}_yJ_0=Nq\\mathbf{u}$ flows along it ($N$ carriers per m³, charge $q$, velocity $\\mathbf{u}$).

The magnetic force pushes the carriers sideways until the charge piled up on the side faces sets up a transverse **Hall field** that stops the drift. Switch between an n-type (electrons) and a p-type (holes) material.`,
  keyEquations: [
    { tex: '\\mathbf{E}_h+\\mathbf{u}\\times\\mathbf{B}=0\\;\\Rightarrow\\;\\mathbf{E}_h=-\\mathbf{u}\\times\\mathbf{B}', note: 'steady state: zero net force on the carriers' },
    { tex: '\\mathbf{E}_h=-(-\\mathbf{a}_yu_0)\\times\\mathbf{a}_zB_0=\\mathbf{a}_xu_0B_0', note: 'electrons, $J_0>0$' },
    { tex: 'V_h=-\\int_0^dE_h\\,dx=u_0B_0d', note: 'Hall voltage (electron carriers)' },
    { tex: '\\frac{E_x}{J_yB_z}=\\frac{1}{Nq}', note: 'Hall coefficient' },
  ],
  params: [
    { id: 'type', type: 'select', title: 'Charge carriers', options: [{ value: 'n', label: 'n-type: electrons' }, { value: 'p', label: 'p-type: holes' }], value: 'n' },
    { id: 'B0', label: 'B_0', min: 0.1, max: 1.5, step: 0.05, value: 0.5, unit: '\\text{T}' },
    { id: 'J0', label: 'J_0', min: 1, max: 20, step: 0.5, value: 10, unit: '\\times10^4\\,\\text{A/m}^2' },
  ],
  camera: { position: [4.4, -4.2, 3.0], target: [0.7, 0, 0] },

  build(k, p) {
    const n = p.type === 'n';
    const qs = n ? -1 : 1;        // sign of q
    const uy = n ? -1 : 1;        // carriers move along −y (electrons) or +y (holes)
    const cc = n ? COLORS.neg : COLORS.pos;
    const slab = k.group(
      // far walls only (side: 'back') + edges: the carriers, charges and arrows inside are never washed out
      k.box([0, -Y, -BT / 2], [D, Y, BT / 2], { color: '#a9bccf', opacity: 0.45, side: 'back', edges: '#5c7080', order: 0 }),
      k.label([0, -Y, -BT / 2], 'O', { color: '#444', offset: [-14, -10], bg: 'none' }),
      k.dimension([0, -Y - 0.15, -BT / 2], [D, -Y - 0.15, -BT / 2], 'd', { color: '#444' }),
      k.dimension([D + 0.12, -Y, -BT / 2], [D + 0.12, -Y, BT / 2], 'b', { color: '#444' }),
      k.axes({ length: [D + 0.6, Y + 0.6, 1.1], origin: [0, 0, 0], labels: true, width: 1.5 }),
    );
    const Bf = k.group(
      k.vectorField(() => V(0, 0, 1), [0.3, 1.1].flatMap((x) => [-1.2, 0, 1.2].map((y) => V(x * D / 1.4, y, BT / 2 + 0.25))), { color: COLORS.B, scale: 0.55, mode: 'unit' }),
      k.label([0.3, -1.2, BT / 2 + 0.95], '\\mathbf{B}=\\mathbf{a}_zB_0', { color: COLORS.B }),
    );
    const J = k.group(k.arrow([D / 2, Y + 0.1, 0], [0, 0.9, 0], { color: COLORS.J, label: '\\mathbf{J}=\\mathbf{a}_yJ_0', head: 0.24, shaft: 0.05, labelOffset: [50, 0] }));

    // straight drift
    const drift = k.group();
    for (const x of [0.2, 0.45, 0.7, 0.95, 1.2]) for (const z of [-0.12, 0.12]) {
      const a = [x, -Y, z], b = [x, Y, z];
      drift.add(k.flow(uy > 0 ? [a, b] : [b, a], { color: cc, count: 6, size: 0.04, speed: 0.6 }));
    }
    // deflected paths (no Hall field yet): bend toward +x
    const deflect = k.group();
    for (const x0 of [0.1, 0.35, 0.6, 0.85]) for (const z of [-0.1, 0.1]) {
      const pts = [];
      const y0 = -uy * Y;
      for (let i = 0; i <= 40; i++) {
        const s = (i / 40) * 2 * Y;
        const x = x0 + 0.55 * (s / 2) ** 2;
        if (x > D - 0.04) { pts.push(V(D - 0.04, y0 + uy * s, z)); break; }
        pts.push(V(x, y0 + uy * s, z));
      }
      deflect.add(k.line(pts, { color: cc, width: 1.6, opacity: 0.5 }));
      deflect.add(k.flow(pts, { color: cc, count: 3, size: 0.04, speed: 0.6, closed: false }));
    }
    const rep = V(D * 0.45, 0, BT / 2 + 0.02);
    const fm = k.group(
      k.charge(rep, qs, { r: 0.08 }),
      k.arrow(rep, V(0, 0.6 * uy, 0), { color: COLORS.u, label: '\\mathbf{u}', head: 0.14, shaft: 0.022 }),
      k.arrow(rep, V(0.55, 0, 0), { color: COLORS.F, label: '\\mathbf{F}_m=q\\mathbf{u}\\times\\mathbf{B}', head: 0.15, shaft: 0.03, labelOffset: [40, 10] }),
    );
    // surface charge on the side faces
    const charges = k.group();
    for (const y of [-1.4, -0.7, 0, 0.7, 1.4]) for (const z of [-0.12, 0.12]) {
      charges.add(k.charge([D + 0.01, y, z], qs, { r: 0.065 }));
      charges.add(k.charge([-0.01, y, z], -qs, { r: 0.065 }));
    }
    const Eh = k.group(
      ...[-1.05, 0.35, 1.05].map((y) => k.arrow([n ? 0.15 : D - 0.15, y, 0], [n ? D - 0.3 : -(D - 0.3), 0, 0], { color: COLORS.E, head: 0.16, shaft: 0.025 })),
      k.label([D / 2, -1.05, 0.12], '\\mathbf{E}_h', { color: COLORS.E, offset: [0, 14] }),
    );
    const bal = k.group(
      k.charge(rep, qs, { r: 0.08 }),
      k.arrow(rep, V(0, 0.6 * uy, 0), { color: COLORS.u, label: '\\mathbf{u}', head: 0.14, shaft: 0.022 }),
      k.arrow(rep, V(0.5, 0, 0), { color: COLORS.F, label: '\\mathbf{F}_m', head: 0.15, shaft: 0.03 }),
      k.arrow(rep, V(-0.5, 0, 0), { color: COLORS.E, label: 'q\\mathbf{E}_h', head: 0.15, shaft: 0.03 }),
    );
    // voltmeter between the faces (reference + at x = 0)
    const zt = BT / 2 + 1.1;
    const meter = k.group(
      k.line([[0, 0.4, 0], [-0.25, 0.4, 0], [-0.25, 0.4, zt], [D / 2 - 0.3, 0.4, zt]], { color: '#333', width: 2 }),
      k.line([[D, 0.4, 0], [D + 0.25, 0.4, 0], [D + 0.25, 0.4, zt], [D / 2 + 0.3, 0.4, zt]], { color: '#333', width: 2 }),
      k.box([D / 2 - 0.3, 0.3, zt - 0.17], [D / 2 + 0.3, 0.5, zt + 0.17], { color: '#f1f3f5', edges: '#333' }),
      k.label([D / 2, 0.4, zt], `V_h${n ? '>' : '<'}0`, { color: '#222', bg: 'none' }),
      k.label([-0.25, 0.4, zt], '+', { color: '#c92a2a', offset: [-14, 0], bg: 'none', size: 22 }),
      k.label([D + 0.25, 0.4, zt], '-', { color: '#1c4f8a', offset: [14, 0], bg: 'none', size: 22 }),
    );
    return { slab, Bf, J, drift, deflect, fm, charges, Eh, bal, meter };
  },

  steps: [
    {
      title: 'A current-carrying slab in a magnetic field',
      text: 'Cross-section $d\\times b$, uniform $\\mathbf{B}=\\mathbf{a}_zB_0$, current density $\\mathbf{J}=\\mathbf{a}_yJ_0=Nq\\mathbf{u}$.',
      show: ['slab', 'Bf', 'J'],
    },
    {
      title: 'The charge carriers',
      text: 'In a conductor or an n-type semiconductor the carriers are electrons, $q<0$, so for $J_0>0$ they move along $-\\mathbf{a}_y$: $\\mathbf{u}=-\\mathbf{a}_yu_0$. Holes ($q>0$) move along $+\\mathbf{a}_y$.',
      add: ['drift'],
    },
    {
      title: 'Magnetic force: sideways push',
      extra: true,
      text: 'Each carrier feels $q\\mathbf{u}\\times\\mathbf{B}$, perpendicular to $\\mathbf{B}$ and $\\mathbf{u}$ — toward the face $x=d$. Note that electrons and holes are pushed to the **same** face: both $q$ and $\\mathbf{u}$ change sign.',
      math: '\\mathbf{F}_m=q\\,\\mathbf{u}\\times\\mathbf{B}',
      hide: ['drift'],
      add: ['deflect', 'fm'],
      view: { position: [0.7, -0.6, 6.0], target: [0.7, 0, 0] },
    },
    {
      title: 'Charge build-up and the Hall field',
      text: 'Carriers pile up on the face $x=d$ and leave the opposite charge on $x=0$. The resulting transverse field grows until it stops the sideways drift. In the steady state the net force on the charge carriers is zero, $\\mathbf{F}_e+\\mathbf{F}_m=0$ with $\\mathbf{F}_e=q\\mathbf{E}_h$ and $\\mathbf{F}_m=q\\mathbf{u}\\times\\mathbf{B}$:',
      math: '\\mathbf{E}_h+\\mathbf{u}\\times\\mathbf{B}=0\\quad\\Rightarrow\\quad\\mathbf{E}_h=-\\mathbf{u}\\times\\mathbf{B}',
      show: ['slab', 'Bf', 'J', 'drift', 'charges', 'Eh', 'bal'],
      dim: ['drift'],
      view: 'home',
    },
    {
      title: 'Hall field for electron carriers',
      text: 'This is known as the **Hall effect**; $\\mathbf{E}_h=-\\mathbf{u}\\times\\mathbf{B}$ is the **Hall field**. For conductors and n-type semiconductors with $J_0>0$:',
      math: '\\mathbf{E}_h=-(-\\mathbf{a}_yu_0)\\times\\mathbf{a}_zB_0=\\mathbf{a}_xu_0B_0',
      hide: ['bal'],
      dim: ['drift'],
    },
    {
      title: 'Hall voltage',
      text: 'A transverse voltage appears across the sides of the slab, with the reference polarity shown. Its size and sign are in the live values.',
      math: 'V_h=-\\int_0^dE_h\\,dx=u_0B_0d',
      add: ['meter'],
      dim: ['drift'],
      view: { position: [3.4, -4.6, 3.8], target: [0.7, 0, 0.5] },
    },
    {
      title: 'Hall coefficient; n- or p-type?',
      text: 'With $E_x=u_0B_0$ and $J_yB_z=Nqu_0B_0$ the ratio depends only on the material. For holes (p-type) the Hall field is reversed and $V_h$ is negative with these reference polarities — so the Hall effect tells the sign of the predominant carriers, and it is used to measure $\\mathbf{B}$.',
      math: '\\frac{E_x}{J_yB_z}=\\frac{1}{Nq}\\quad(\\text{Hall coefficient})',
      dim: ['drift'],
    },
  ],

  results(p) {
    const s = p.type === 'n' ? 1 : -1; // V_h sign with the reference polarity (+ at x = 0)
    const J = p.J0 * 1e4, u0 = J / (NC * QE);
    return [
      { label: 'N', value: '10^{22}\\ \\mathrm{m^{-3}},\\ d=1\\ \\mathrm{cm}' },
      { label: 'u_0=J_0/N|q|', value: fmtSI(u0, 'm/s') },
      { label: 'E_h=u_0B_0', value: fmtSI(u0 * p.B0, 'V/m') },
      { label: 'V_h', value: fmtSI(s * u0 * p.B0 * DM, 'V') },
      { label: '1/Nq', value: `${s > 0 ? '-' : ''}${fmtSI(1 / (NC * QE), 'm^3/C')}` },
    ];
  },
};
