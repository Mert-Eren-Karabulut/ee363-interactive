// Lecture 6-13.2 — Forces and torques on current-carrying conductors; torque on a circular loop, T = m × B.
import * as THREE from 'three';
import { COLORS } from '../../engine/colors.js';
import { V, fmt } from '../../engine/math.js';

const Bb = 1.0; // loop radius b (scene)

export default {
  section: '6-13.2',
  title: 'Forces and Torques on Current-Carrying Conductors',
  statement: `The force on moving charges in a wire becomes a force on the wire, $d\\mathbf{F}_m=I\\,d\\boldsymbol{\\ell}\\times\\mathbf{B}$. In a **uniform** field the net force on a closed loop is zero — but there can be a **torque**.

A small circular loop of radius $b$ lies in the $xy$-plane in a uniform $\\mathbf{B}=\\mathbf{B}_\\perp+\\mathbf{B}_\\parallel$, with $\\mathbf{B}_\\perp=\\mathbf{a}_zB_\\perp$ and $\\mathbf{B}_\\parallel=\\mathbf{a}_yB_\\parallel$. The current flows clockwise seen from $+z$ (as in Cheng's figure), so $\\mathbf{a}_n=-\\mathbf{a}_z$.`,
  keyEquations: [
    { tex: 'd\\mathbf{F}_m=I\\,d\\boldsymbol{\\ell}\\times\\mathbf{B}\\quad(\\mathrm{N})', note: 'from $d\\mathbf{F}_m=-NeS|\\mathbf{u}|\\,d\\boldsymbol{\\ell}\\times\\mathbf{B}$' },
    { tex: '\\mathbf{F}_m=I\\oint_Cd\\boldsymbol{\\ell}\\times\\mathbf{B}', note: 'closed circuit' },
    { tex: '\\mathbf{F}_{21}=\\frac{\\mu_0}{4\\pi}I_1I_2\\oint_{C_1}\\oint_{C_2}\\frac{d\\boldsymbol{\\ell}_1\\times(d\\boldsymbol{\\ell}_2\\times\\mathbf{a}_{R_{21}})}{R_{21}^2}', note: "Ampère's law of force; $\\mathbf{F}_{12}=-\\mathbf{F}_{21}$" },
    { tex: '\\mathbf{m}=\\mathbf{a}_nI(\\pi b^2)=\\mathbf{a}_nIS', note: 'magnetic dipole moment; $\\mathbf{a}_n$: right thumb as the fingers follow the current' },
    { tex: '\\mathbf{T}=\\mathbf{m}\\times\\mathbf{B}\\quad(\\mathrm{N\\cdot m})', note: 'uniform current-carrying loop in a uniform $\\mathbf{B}$' },
  ],
  params: [
    { id: 'Bp', label: 'B_\\parallel', min: 0, max: 1.5, step: 0.05, value: 1.0, unit: '\\text{T}' },
    { id: 'Bn', label: 'B_\\perp', min: -1.5, max: 1.5, step: 0.05, value: -0.6, unit: '\\text{T}', hint: 'negative = into the page (as in Cheng)' },
    { id: 'phi', label: '\\phi', min: 10, max: 170, step: 1, value: 55, unit: '^\\circ', hint: 'position of the element pair' },
  ],
  camera: { position: [3.2, -3.8, 2.8], target: [0, 0, 0] },

  build(k, p) {
    const ph = (p.phi * Math.PI) / 180;
    const circ = k.circle([0, 0, 0], Bb, [0, 0, 1], 120).reverse(); // clockwise seen from +z
    const loopG = () => k.group(
      k.tube(circ, { radius: 0.03, color: '#b5651d', closed: true }),
      k.flow(circ, { I: 1, count: 16, size: 0.04, closed: true }),
    );
    const loop = k.group(loopG(), k.label([Bb * Math.cos(2.3), Bb * Math.sin(2.3), 0], 'I', { color: COLORS.J, offset: [-16, 10] }));
    const fieldPar = k.group(
      ...[-1.4, -0.7, 0, 0.7, 1.4].map((x) => k.arrow([x, -1.7, -0.02], [0, 3.3, 0], { color: COLORS.B, head: 0.16, shaft: 0.012, opacity: 0.55 })),
      k.label([1.4, 1.6, 0], '\\mathbf{B}_\\parallel', { color: COLORS.B, offset: [18, 0] }),
    );
    const sgn = Math.sign(p.Bn) || 1;
    const fieldPerp = k.group(
      k.vectorField(() => V(0, 0, sgn), [-0.9, 0, 0.9].flatMap((x) => [-0.9, 0, 0.9].map((y) => V(x * 1.3, y * 1.3, -0.45 * sgn))), { color: '#4dabf7', scale: 0.5, mode: 'unit', opacity: 0.7 }),
      k.label([1.2, 1.2, 0.55 * sgn], '\\mathbf{B}_\\perp', { color: '#1c7ed6' }),
    );

    // a single element: dl, B, dF
    const t1 = ph, P1 = V(Bb * Math.cos(t1), Bb * Math.sin(t1), 0);
    const dl1 = V(Math.sin(t1), -Math.cos(t1), 0); // clockwise tangent
    const Bv = V(0, p.Bp, p.Bn);
    const el = k.group(
      k.arrow(P1, dl1.clone().multiplyScalar(0.45), { color: COLORS.diff, label: 'd\\boldsymbol{\\ell}', head: 0.12, shaft: 0.02 }),
      k.arrow(P1, Bv.clone().multiplyScalar(0.6), { color: COLORS.B, label: '\\mathbf{B}', head: 0.13, shaft: 0.02 }),
      k.arrow(P1, dl1.clone().cross(Bv).multiplyScalar(0.6), { color: COLORS.F, label: 'd\\mathbf{F}', head: 0.14, shaft: 0.025 }),
    );
    // B⊥: radial forces
    const radial = k.group();
    for (let i = 0; i < 12; i++) {
      const t = (2 * Math.PI * i) / 12, P = V(Bb * Math.cos(t), Bb * Math.sin(t), 0);
      const dl = V(Math.sin(t), -Math.cos(t), 0);
      const F = dl.cross(V(0, 0, p.Bn)).multiplyScalar(0.35);
      if (F.length() > 0.01) radial.add(k.arrow(P, F, { color: COLORS.F, head: 0.1, shaft: 0.016 }));
    }
    // B∥: the element pair at ±φ
    const P2 = V(Bb * Math.cos(-t1), Bb * Math.sin(-t1), 0), dl2 = V(Math.sin(-t1), -Math.cos(-t1), 0);
    const dF1 = dl1.clone().cross(V(0, p.Bp, 0)).multiplyScalar(0.55), dF2 = dl2.clone().cross(V(0, p.Bp, 0)).multiplyScalar(0.55);
    const pair = k.group(
      k.line([[0, 0, 0], P1], { color: '#555', width: 1.5 }), k.line([[0, 0, 0], P2], { color: '#555', width: 1.5 }),
      k.line([[-1.6, 0, 0], [1.8, 0, 0]], { color: '#555', width: 1.5, dashed: true, dash: 0.07, gap: 0.05 }),
      k.angleArc([0, 0, 0], [1, 0, 0], P1, 0.35, '\\phi', { color: '#444' }),
      k.angleArc([0, 0, 0], [1, 0, 0], P2, 0.35, '\\phi', { color: '#444' }),
      k.arrow(P1, dl1.clone().multiplyScalar(0.4), { color: COLORS.diff, label: 'd\\boldsymbol{\\ell}_1', head: 0.11, shaft: 0.018 }),
      k.arrow(P2, dl2.clone().multiplyScalar(0.4), { color: COLORS.diff, label: 'd\\boldsymbol{\\ell}_2', head: 0.11, shaft: 0.018 }),
      dF1.length() > 0.01 ? k.arrow(P1, dF1, { color: COLORS.F, label: 'd\\mathbf{F}_1', head: 0.14, shaft: 0.025 }) : null,
      dF2.length() > 0.01 ? k.arrow(P2, dF2, { color: COLORS.F, label: 'd\\mathbf{F}_2', head: 0.14, shaft: 0.025 }) : null,
      k.dimension(P1.clone().setZ(0), V(P1.x, 0, 0), '', { color: '#999' }),
      k.label(V(P1.x, P1.y / 2, 0), 'b\\sin\\phi', { color: '#666', size: 14, offset: [34, 0] }),
    );
    const T = V(Math.PI * Bb * Bb * p.Bp, 0, 0); // a_x I π b² B∥ (I = 1)
    const torque = k.group(
      T.length() > 0.01 ? k.arrow([1.15, 0, 0], T.clone().multiplyScalar(0.9 / (Math.PI * 1.5)), { color: COLORS.T, label: '\\mathbf{T}', head: 0.18, shaft: 0.035 }) : null,
      k.line(k.curve((u) => [1.55, 0.3 * Math.cos(u), 0.3 * Math.sin(u)], 0.3, 1.8 * Math.PI, 60), { color: COLORS.T, width: 2.5 }),
    );
    const mA = () => k.arrow([0, 0, 0], [0, 0, -0.9], { color: COLORS.M, label: '\\mathbf{m}', head: 0.18, shaft: 0.035 });
    const m = mA();
    const spin = k.group(loopG(), mA());
    const ghost = k.line(k.circle([0, 0, 0], Bb), { color: '#b5651d', width: 1.5, dashed: true, dash: 0.06, gap: 0.05, opacity: 0.6 });
    const Btot = k.arrow([0, 0, 0], Bv.clone().normalize().multiplyScalar(1.3), { color: COLORS.B, label: '\\mathbf{B}', head: 0.18, shaft: 0.03 });

    // two circuits for Ampère's law of force: C1 = the loop above (I1), C2 a second loop (I2) over it
    const c2C = V(0.35, 0.25, 1.35), c2N = V(0.25, -0.15, 1).normalize(), c2R = 0.62;
    const circ2 = k.circle(c2C, c2R, c2N, 100);
    const t1a = -0.55, Q1 = V(Bb * Math.cos(t1a), Bb * Math.sin(t1a), 0), dlA = V(Math.sin(t1a), -Math.cos(t1a), 0);
    const j2 = 62, Q2 = circ2[j2].clone(), dlB = circ2[j2 + 1].clone().sub(circ2[j2 - 1]).normalize();
    const R21 = Q1.clone().sub(Q2), aR = R21.clone().normalize();
    const two = k.group(
      k.tube(circ2, { radius: 0.025, color: '#8a5a2b', closed: true }),
      k.flow(circ2, { I: 1, count: 12, size: 0.035, closed: true }),
      k.label(circ2[20], 'C_2,\\ I_2', { color: '#6b3d12', offset: [30, -12] }),
      k.label([Bb * Math.cos(-2.0), Bb * Math.sin(-2.0), 0], 'C_1,\\ I_1', { color: '#8a4b12', offset: [-30, 18] }),
      k.arrow(Q1, dlA.clone().multiplyScalar(0.4), { color: COLORS.diff, label: 'd\\boldsymbol{\\ell}_1', head: 0.11, shaft: 0.018 }),
      k.arrow(Q2, dlB.clone().multiplyScalar(0.4), { color: COLORS.diff, label: 'd\\boldsymbol{\\ell}_2', head: 0.11, shaft: 0.018 }),
      k.line([Q2, Q1], { color: '#555', width: 2, dashed: true, dash: 0.06, gap: 0.04 }),
      k.label(Q2.clone().lerp(Q1, 0.45), 'R_{21}', { color: '#444', offset: [-26, 0] }),
      k.arrow(Q1.clone().addScaledVector(aR, -0.45), aR.clone().multiplyScalar(0.4), { color: '#444', label: '\\mathbf{a}_{R_{21}}', head: 0.1, shaft: 0.014, labelOffset: [34, -4] }),
    );

    return { axes: k.axes({ length: [1.8, 1.8, 1.2], labels: true }), loop, fieldPar, fieldPerp, el, radial, pair, torque, m, spin, ghost, Btot, two };
  },

  steps: [
    {
      title: 'Force on a current element',
      text: 'An element $d\\boldsymbol{\\ell}$ of a conductor with cross-sectional area $S$ holds $N$ charge carriers (electrons, charge $-e$) per unit volume, moving with velocity $\\mathbf{u}$ in the direction of $d\\boldsymbol{\\ell}$. Since the current in the conductor is $I=-NeS|\\mathbf{u}|$:',
      math: '\\begin{aligned}d\\mathbf{F}_m&=-NeS|d\\boldsymbol{\\ell}|\\,\\mathbf{u}\\times\\mathbf{B}=-NeS|\\mathbf{u}|\\,d\\boldsymbol{\\ell}\\times\\mathbf{B}\\\\&=I\\,d\\boldsymbol{\\ell}\\times\\mathbf{B}\\quad(\\mathrm{N})\\end{aligned}',
      show: ['axes', 'loop', 'el'],
    },
    {
      title: 'Force on a complete closed circuit',
      text: 'Summing the element forces around the circuit $C$. (If $\\mathbf{B}$ is uniform it comes out of the integral, and since $\\oint_Cd\\boldsymbol{\\ell}=0$ the net force on the loop is zero.)',
      math: '\\mathbf{F}_m=I\\oint_Cd\\boldsymbol{\\ell}\\times\\mathbf{B}\\quad(\\mathrm{N})',
    },
    {
      title: 'Two circuits: Ampère’s law of force',
      text: 'For two circuits carrying $I_1$ and $I_2$, the force on $C_1$ is $\\mathbf{F}_{21}=I_1\\oint_{C_1}d\\boldsymbol{\\ell}_1\\times\\mathbf{B}_{21}$, where $\\mathbf{B}_{21}$, the field of $I_2$ at $C_1$, is from the Biot–Savart law, $\\mathbf{B}_{21}=\\frac{\\mu_0I_2}{4\\pi}\\oint_{C_2}\\frac{d\\boldsymbol{\\ell}_2\\times\\mathbf{a}_{R_{21}}}{R_{21}^2}$. Together:',
      math: '\\mathbf{F}_{21}=\\frac{\\mu_0}{4\\pi}I_1I_2\\oint_{C_1}\\oint_{C_2}\\frac{d\\boldsymbol{\\ell}_1\\times(d\\boldsymbol{\\ell}_2\\times\\mathbf{a}_{R_{21}})}{R_{21}^2}\\quad(\\mathrm{N})',
      show: ['axes', 'loop', 'two'],
      view: { position: [3.6, -4.2, 3.4], target: [0.1, 0, 0.6] },
    },
    {
      title: '$\\mathbf{F}_{12}=-\\mathbf{F}_{21}$',
      text: 'Expand the integrand with the BAC–CAB rule: $\\frac{d\\boldsymbol{\\ell}_1\\times(d\\boldsymbol{\\ell}_2\\times\\mathbf{a}_{R_{21}})}{R_{21}^2}=\\frac{d\\boldsymbol{\\ell}_2(d\\boldsymbol{\\ell}_1\\cdot\\mathbf{a}_{R_{21}})}{R_{21}^2}-\\frac{\\mathbf{a}_{R_{21}}(d\\boldsymbol{\\ell}_1\\cdot d\\boldsymbol{\\ell}_2)}{R_{21}^2}$. With $\\nabla_1(1/R_{21})=-\\mathbf{a}_{R_{21}}/R_{21}^2$ and $dV=(\\nabla V)\\cdot d\\boldsymbol{\\ell}$, the first term gives $-\\oint_{C_2}d\\boldsymbol{\\ell}_2\\oint_{C_1}d(1/R_{21})=0$. What is left is antisymmetric in $1\\leftrightarrow2$, so $\\mathbf{F}_{12}=-\\mathbf{F}_{21}$ (Newton’s third law):',
      math: '\\mathbf{F}_{21}=-\\frac{\\mu_0}{4\\pi}I_1I_2\\oint_{C_1}\\oint_{C_2}\\frac{\\mathbf{a}_{R_{21}}(d\\boldsymbol{\\ell}_1\\cdot d\\boldsymbol{\\ell}_2)}{R_{21}^2}',
    },
    {
      title: 'A small circular loop: $\\mathbf{B}_\\perp$',
      text: 'Consider a small circular loop of radius $b$ carrying current $I$ in a uniform field, and split $\\mathbf{B}=\\mathbf{B}_\\perp+\\mathbf{B}_\\parallel$. $\\mathbf{B}_\\perp$ gives radial forces in the plane of the loop. With $\\mathbf{B}_\\perp$ into the page ($B_\\perp<0$) and a clockwise current they expand the loop; reverse $B_\\perp$ and they contract it. No net force, no torque.',
      show: ['axes', 'loop', 'fieldPerp', 'radial'],
      view: { position: [1.2, -2.2, 4.2], target: [0, 0, 0] },
    },
    {
      title: 'The parallel component $\\mathbf{B}_\\parallel$',
      text: 'On the symmetric elements $d\\boldsymbol{\\ell}_1$, $d\\boldsymbol{\\ell}_2$ at $\\pm\\phi$, $\\mathbf{B}_\\parallel$ produces an upward $d\\mathbf{F}_1$ and a downward $d\\mathbf{F}_2=-d\\mathbf{F}_1$. Although the net force on the entire loop caused by $\\mathbf{B}_\\parallel$ is zero, a torque exists that tends to rotate the loop about the $x$-axis to align the magnetic field due to $I$ with the external $\\mathbf{B}_\\parallel$. Move $\\phi$.',
      show: ['axes', 'loop', 'fieldPar', 'pair'],
      view: 'home',
    },
    {
      title: 'Torque of one pair',
      text: 'With $dF=|d\\mathbf{F}_1|=|d\\mathbf{F}_2|$ and $d\\ell=b\\,d\\phi$; the lever arm of the couple is $2b\\sin\\phi$:',
      math: '\\begin{aligned}d\\mathbf{T}&=\\mathbf{a}_x(dF)\\,2b\\sin\\phi\\\\&=\\mathbf{a}_x(I\\,d\\ell\\,B_\\parallel\\sin\\phi)\\,2b\\sin\\phi\\\\&=\\mathbf{a}_x2Ib^2B_\\parallel\\sin^2\\phi\\,d\\phi\\end{aligned}',
    },
    {
      title: 'Total torque',
      math: '\\mathbf{T}=\\int d\\mathbf{T}=\\mathbf{a}_x2Ib^2B_\\parallel\\int_0^\\pi\\sin^2\\phi\\,d\\phi=\\mathbf{a}_xI(\\pi b^2)B_\\parallel',
      text: 'It tends to turn the loop so that its own field lines up with $\\mathbf{B}_\\parallel$.',
      add: ['torque'],
    },
    {
      title: '$\\mathbf{T}=\\mathbf{m}\\times\\mathbf{B}$',
      text: 'Define the magnetic dipole moment $\\mathbf{m}=\\mathbf{a}_nI(\\pi b^2)=\\mathbf{a}_nIS$, where $\\mathbf{a}_n$ is the direction of the right thumb (normal to the plane of the loop) as the fingers of the right hand follow the current — here $\\mathbf{a}_n=-\\mathbf{a}_z$. For a uniform current-carrying loop we may write $\\mathbf{B}$ instead of $\\mathbf{B}_\\parallel$, because $\\mathbf{m}\\times\\mathbf{B}_\\perp=0$. This torque aligns the atomic dipoles in magnetic materials.',
      math: '\\mathbf{m}=\\mathbf{a}_nI(\\pi b^2)=\\mathbf{a}_nIS,\\qquad\\mathbf{T}=\\mathbf{m}\\times\\mathbf{B}\\quad(\\mathrm{N\\cdot m})',
      show: ['axes', 'loop', 'fieldPar', 'torque', 'm', 'Btot'],
    },
    {
      title: 'The loop turns',
      extra: true,
      text: 'Free to rotate, the loop turns about the $x$-axis until $\\mathbf{m}$ points along $\\mathbf{B}$ and the torque vanishes.',
      show: ['axes', 'spin', 'ghost', 'fieldPar', 'Btot'],
      onEnter({ layers, k, p, animate }) {
        const g = layers.spin;
        const B = V(0, p.Bp, p.Bn);
        if (B.length() < 1e-6) { g.quaternion.identity(); return; }
        const q1 = new THREE.Quaternion().setFromUnitVectors(V(0, 0, -1), B.normalize());
        if (!animate) { g.quaternion.copy(q1); return; }
        const q0 = new THREE.Quaternion();
        g.quaternion.identity();
        k.tween(2.6, (u) => g.quaternion.slerpQuaternions(q0, q1, u));
      },
    },
  ],

  results(p) {
    const S = Math.PI * Bb * Bb;
    return [
      { label: '|\\mathbf{m}|=I\\pi b^2\\ (I=1\\,\\text{A},\\ b=1\\,\\text{m})', value: `${fmt(S)}\\ \\mathrm{A\\,m^2}` },
      { label: 'T_x=I\\pi b^2B_\\parallel', value: `${fmt(S * p.Bp)}\\ \\mathrm{N\\,m}` },
      { label: '\\text{angle to turn}', value: `${fmt((Math.acos(-p.Bn / Math.hypot(p.Bp, p.Bn || 1e-9)) * 180) / Math.PI)}^\\circ` },
    ];
  },
};
