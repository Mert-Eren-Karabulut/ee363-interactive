// Example 6-22 (Cheng) — force and torque on a rectangular loop in a uniform magnetic field.
import * as THREE from 'three';
import { COLORS } from '../../engine/colors.js';
import { V, fmt } from '../../engine/math.js';
import { loopWire } from './_b-helpers.js';

const I = 1; // A

function corners(b1, b2) {
  // clockwise seen from +z: (1) top +x, (2) right −y, (3) bottom −x, (4) left +y
  return [V(-b1 / 2, b2 / 2, 0), V(b1 / 2, b2 / 2, 0), V(b1 / 2, -b2 / 2, 0), V(-b1 / 2, -b2 / 2, 0)];
}

export default {
  id: '6-22',
  section: '6-13.2',
  title: 'Force and torque on a rectangular loop',
  source: 'slides',
  statement: `A rectangular loop in the $xy$-plane with sides $b_1$ and $b_2$ carrying a current $I$ lies in a uniform magnetic field $\\mathbf{B}=\\mathbf{a}_xB_x+\\mathbf{a}_yB_y+\\mathbf{a}_zB_z$.

Determine the force and torque on the loop. ($I=1$ A; the current flows clockwise seen from $+z$.)`,
  params: [
    { id: 'Bx', label: 'B_x', min: -1, max: 1, step: 0.05, value: 0.4, unit: '\\text{T}' },
    { id: 'By', label: 'B_y', min: -1, max: 1, step: 0.05, value: 0.8, unit: '\\text{T}' },
    { id: 'Bz', label: 'B_z', min: -1, max: 1, step: 0.05, value: 0.5, unit: '\\text{T}' },
    { id: 'b1', label: 'b_1', min: 0.6, max: 2.4, step: 0.05, value: 1.8, unit: '\\text{m}' },
    { id: 'b2', label: 'b_2', min: 0.6, max: 2.0, step: 0.05, value: 1.2, unit: '\\text{m}' },
  ],
  camera: { position: [3.2, -4.3, 3.0], target: [0, 0, 0.05] },

  build(k, p) {
    const { Bx, By, Bz, b1, b2 } = p;
    const Bv = V(Bx, By, Bz);
    const C = corners(b1, b2);
    const mid = (i) => C[i].clone().lerp(C[(i + 1) % 4], 0.5);
    const out = [V(0, 1, 0), V(1, 0, 0), V(0, -1, 0), V(-1, 0, 0)]; // outward normal of each side
    const len = [b1, b2, b1, b2];
    const dl = [V(1, 0, 0), V(0, -1, 0), V(-1, 0, 0), V(0, 1, 0)];

    const loopParts = () => k.group(
      loopWire(k, C, { radius: 0.03, I: 1, color: '#b5651d', count: 18 }),
      ...[0, 1, 2, 3].map((i) => k.label(mid(i).addScaledVector(out[i], 0.22), `(${i + 1})`, { color: '#6b3d12', size: 15, bg: 'none' })),
    );
    const loop = k.group(loopParts(),
      k.arrow(mid(0).add(V(-0.25, 0, 0)), V(0.5, 0, 0), { color: COLORS.J, head: 0.14, shaft: 0.02, label: 'I', labelOffset: [0, 16] }));
    const dims = k.group(
      k.dimension(C[3].clone().add(V(0, -0.35, 0)), C[2].clone().add(V(0, -0.35, 0)), 'b_1', { color: '#444' }),
      k.dimension(C[3].clone().add(V(-0.45, 0, 0)), C[0].clone().add(V(-0.45, 0, 0)), 'b_2', { color: '#444' }),
    );

    // the uniform field: a lattice of parallel arrows
    const pts = [];
    for (const x of [-1.6, 0, 1.6]) for (const y of [-1.3, 0, 1.3]) for (const z of [-0.9, 0.9]) pts.push(V(x, y, z));
    const Bmag = Bv.length() || 1;
    const field = k.group(
      k.vectorField(() => Bv.clone(), pts, { color: COLORS.B, scale: 0.45, mode: 'unit', opacity: 0.45 }),
      k.label(V(1.6, 1.3, 0.9).addScaledVector(Bv, 0.6 / Bmag), '\\mathbf{B}', { color: COLORS.B }),
    );
    const O = V(0, 0, 0);
    const sB = 0.9;
    const decomp = k.group(
      Math.abs(Bz) > 0.01 ? k.arrow(O, V(0, 0, sB * Bz), { color: COLORS.B, label: '\\mathbf{B}_\\perp', head: 0.16, shaft: 0.03 }) : null,
      Math.hypot(Bx, By) > 0.01 ? k.arrow(O, V(sB * Bx, sB * By, 0), { color: '#4dabf7', label: '\\mathbf{B}_\\parallel', head: 0.16, shaft: 0.03 }) : null,
      k.arrow(O, Bv.clone().multiplyScalar(sB), { color: COLORS.B, head: 0.16, shaft: 0.018, opacity: 0.5 }),
    );

    const sF = 0.55;
    // forces from B⊥: I L (dl × a_z Bz) — in the plane of the loop
    const Fperp = k.group(...[0, 1, 2, 3].map((i) => {
      const F = dl[i].clone().cross(V(0, 0, Bz)).multiplyScalar(I * len[i] * sF);
      return F.length() > 0.01 ? k.arrow(mid(i).addScaledVector(F, -0.0), F, { color: COLORS.F, head: 0.15, shaft: 0.026 }) : null;
    }));
    // forces from B∥: along ±z
    const Fpar = k.group(...[0, 1, 2, 3].map((i) => {
      const F = dl[i].clone().cross(V(Bx, By, 0)).multiplyScalar(I * len[i] * sF);
      return F.length() > 0.01 ? k.arrow(mid(i), F, { color: COLORS.F, head: 0.16, shaft: 0.028, label: `\\mathbf{F}_${i + 1}` }) : null;
    }));

    const T = V(By, -Bx, 0).multiplyScalar(I * b1 * b2); // = m × B
    const m = V(0, 0, -I * b1 * b2);
    const sT = 0.6;
    const torque = k.group(
      T.length() > 0.01 ? k.arrow(O, T.clone().multiplyScalar(sT), { color: COLORS.T, label: '\\mathbf{T}', head: 0.2, shaft: 0.04 }) : null,
      Math.abs(By) > 0.01 ? k.arrow(V(0, 0, 0.02), V(sT * I * b1 * b2 * By, 0, 0), { color: COLORS.T, label: '\\mathbf{T}_{13}', head: 0.14, shaft: 0.018, opacity: 0.6 }) : null,
      Math.abs(Bx) > 0.01 ? k.arrow(V(0, 0, 0.02), V(0, -sT * I * b1 * b2 * Bx, 0), { color: COLORS.T, label: '\\mathbf{T}_{24}', head: 0.14, shaft: 0.018, opacity: 0.6 }) : null,
    );
    const mArrow = k.arrow(O, m.clone().normalize().multiplyScalar(0.9), { color: COLORS.M, label: '\\mathbf{m}', head: 0.18, shaft: 0.035 });

    // a copy of the loop that turns until m ∥ B (last step)
    const spin = k.group(loopParts(), k.arrow(O, m.clone().normalize().multiplyScalar(0.9), { color: COLORS.M, label: '\\mathbf{m}', head: 0.18, shaft: 0.035 }));
    const ghost = k.group(k.line([...C, C[0]], { color: '#b5651d', width: 1.5, dashed: true, dash: 0.06, gap: 0.05, opacity: 0.6 }));

    return {
      axes: k.axes({ length: [1.6, 1.4, 1.2], labels: true }),
      loop, dims, field, decomp, Fperp, Fpar, torque, mArrow, spin, ghost,
    };
  },

  steps: [
    {
      title: 'Loop in a uniform field',
      text: 'Sides $b_1$ (along $x$) and $b_2$ (along $y$), numbered (1)–(4); the current $I$ flows clockwise. $\\mathbf{B}$ is uniform — change its components with the sliders.',
      show: ['axes', 'loop', 'dims', 'field'],
    },
    {
      title: 'Resolve B',
      math: '\\mathbf{B}_\\perp=\\mathbf{a}_zB_z,\\qquad\\mathbf{B}_\\parallel=\\mathbf{a}_xB_x+\\mathbf{a}_yB_y',
      text: 'Perpendicular and parallel to the plane of the loop.',
      show: ['axes', 'loop', 'dims', 'decomp'],
    },
    {
      title: 'Forces from $\\mathbf{B}_\\perp$',
      text: 'With $d\\mathbf{F}=I\\,d\\boldsymbol{\\ell}\\times\\mathbf{B}$: forces $Ib_1B_z$ on sides (1) and (3) and $Ib_2B_z$ on (2) and (4), all toward the centre (for $B_z>0$). Their vector sum is zero and they produce no torque.',
      show: ['axes', 'loop', 'dims', 'Fperp'],
      view: { position: [0.6, -1.6, 5.4], target: [0, 0, 0] },
    },
    {
      title: 'Forces from $\\mathbf{B}_\\parallel$',
      math: '\\begin{aligned}\\mathbf{F}_1&=Ib_1\\mathbf{a}_x\\times(\\mathbf{a}_xB_x+\\mathbf{a}_yB_y)=\\mathbf{a}_zIb_1B_y=-\\mathbf{F}_3\\\\\\mathbf{F}_2&=Ib_2(-\\mathbf{a}_y)\\times(\\cdots)=\\mathbf{a}_zIb_2B_x=-\\mathbf{F}_4\\end{aligned}',
      text: 'These are normal to the loop: equal and opposite on opposite sides.',
      show: ['axes', 'loop', 'dims', 'Fpar', 'decomp'],
      dim: ['decomp'],
      view: 'home',
    },
    {
      title: 'Zero net force, but a torque',
      text: '$\\mathbf{F}_1+\\mathbf{F}_2+\\mathbf{F}_3+\\mathbf{F}_4=0$. The couples, however, give torques:',
      math: '\\mathbf{T}_{13}=\\mathbf{a}_xIb_1b_2B_y,\\qquad\\mathbf{T}_{24}=-\\mathbf{a}_yIb_1b_2B_x',
      show: ['axes', 'loop', 'Fpar', 'torque'],
    },
    {
      title: 'Total torque: $\\mathbf{T}=\\mathbf{m}\\times\\mathbf{B}$',
      text: 'The loop’s magnetic moment is $\\mathbf{m}=-\\mathbf{a}_zIb_1b_2$ (clockwise current). The result is exactly $\\mathbf{m}\\times\\mathbf{B}$ — Eq. (6-195), derived for a circular loop, holds for a rectangular one too (for any planar loop in a uniform field).',
      math: '\\mathbf{T}=\\mathbf{T}_{13}+\\mathbf{T}_{24}=Ib_1b_2(\\mathbf{a}_xB_y-\\mathbf{a}_yB_x)=\\mathbf{m}\\times\\mathbf{B}',
      show: ['axes', 'loop', 'torque', 'mArrow', 'field'],
      dim: ['field'],
    },
    {
      title: 'Let the loop turn',
      extra: true,
      text: 'If the loop is free to rotate, the torque turns it about $\\mathbf{T}$ until $\\mathbf{m}$ is aligned with $\\mathbf{B}$, where $\\mathbf{T}=0$ — the principle of the d-c motor and of a compass needle.',
      show: ['axes', 'spin', 'ghost', 'field'],
      onEnter({ layers, k, p, animate }) {
        const m = V(0, 0, -1), B = V(p.Bx, p.By, p.Bz);
        const g = layers.spin;
        if (B.length() < 1e-6) { g.quaternion.identity(); return; }
        const q1 = new THREE.Quaternion().setFromUnitVectors(m, B.clone().normalize());
        const q0 = new THREE.Quaternion();
        if (!animate) { g.quaternion.copy(q1); return; }
        g.quaternion.identity();
        k.tween(2.6, (u) => g.quaternion.slerpQuaternions(q0, q1, u));
      },
    },
  ],

  results(p) {
    const A = I * p.b1 * p.b2;
    const T = [A * p.By, -A * p.Bx, 0];
    return [
      { label: '\\mathbf{F}', value: '0' },
      { label: '\\mathbf{m}', value: `-\\mathbf{a}_z\\,${fmt(A)}\\ \\mathrm{A\\,m^2}` },
      { label: '\\mathbf{T}', value: `(${fmt(T[0])},\\ ${fmt(T[1])},\\ 0)\\ \\mathrm{N\\,m}` },
      { label: '|\\mathbf{T}|', value: `${fmt(Math.hypot(...T))}\\ \\mathrm{N\\,m}` },
    ];
  },

  answer: '$$\\mathbf{F}=0,\\qquad \\mathbf{T}=Ib_1b_2(\\mathbf{a}_xB_y-\\mathbf{a}_yB_x)=\\mathbf{m}\\times\\mathbf{B}\\quad(\\mathrm{N\\cdot m}),\\quad \\mathbf{m}=-\\mathbf{a}_zIb_1b_2$$',
};
