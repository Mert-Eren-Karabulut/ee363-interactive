// Lecture 6-6 — Magnetization and equivalent current densities.
import * as THREE from 'three';
import { COLORS } from '../../engine/colors.js';
import { V } from '../../engine/math.js';

const NX = 6, NY = 4, SP = 0.5, R0 = 0.19;
const XW = (NX * SP) / 2, YW = (NY * SP) / 2; // half sizes of the slab

// deterministic pseudo-random unit vectors
function rnd(i) {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function randomDir(i) {
  const u = 2 * rnd(i) - 1, t = 2 * Math.PI * rnd(i + 91);
  const r = Math.sqrt(1 - u * u);
  return V(r * Math.cos(t), r * Math.sin(t), u);
}

export default {
  section: '6-6',
  title: 'Magnetization and Equivalent Current Densities',
  statement: `Orbiting and spinning electrons make every atom a tiny magnetic dipole. Without an applied field they point at random and cancel. An applied field aligns them; the **magnetization vector** $\\mathbf{M}$ is the magnetic dipole moment per unit volume.

The aligned atomic currents of neighbouring atoms flow in opposite directions and cancel inside the material. What is left is a **surface current** $\\mathbf{J}_{ms}=\\mathbf{M}\\times\\mathbf{a}_n$ and, where $\\mathbf{M}$ is not uniform, a **volume current** $\\mathbf{J}_m=\\nabla\\times\\mathbf{M}$. These equivalent currents produce the same $\\mathbf{B}$ as the magnetized material.`,
  keyEquations: [
    { tex: '\\mathbf{M}=\\lim_{\\Delta v\\to0}\\frac{\\sum_{k=1}^{n\\Delta v}\\mathbf{m}_k}{\\Delta v}\\quad(\\mathrm{A/m})', note: 'magnetization: dipole moment per unit volume' },
    { tex: "\\begin{gathered}\\mathbf{A}=\\frac{\\mu_0}{4\\pi}\\int_{V'}\\frac{\\nabla'\\times\\mathbf{M}}{R}dv' \\\\[4pt] +\\frac{\\mu_0}{4\\pi}\\oint_{S'}\\frac{\\mathbf{M}\\times\\mathbf{a}_n'}{R}ds'\\end{gathered}", note: '$\\mathbf{a}_n\'$: unit outward normal from $ds\'$; $S\'$ bounds $V\'$' },
    { tex: '\\mathbf{J}_m=\\nabla\\times\\mathbf{M}\\quad(\\mathrm{A/m^2})', note: 'magnetization volume current density' },
    { tex: '\\mathbf{J}_{ms}=\\mathbf{M}\\times\\mathbf{a}_n\\quad(\\mathrm{A/m})', note: 'magnetization surface current density' },
  ],
  params: [
    { id: 'g', label: '\\partial M/\\partial x', min: -1, max: 1, step: 0.05, value: 0, hint: 'non-uniformity (step 5)' },
  ],
  camera: { position: [2.4, -3.6, 3.4], target: [0, 0, 0] },

  build(k, p) {
    const slab = k.box([-XW, -YW, -0.1], [XW, YW, 0.1], { color: '#d0bfff', opacity: 0.22, edges: '#9775fa' });

    // microscopic current loops (normal along +z when aligned; I > 0 counter-clockwise seen from +z)
    const items = [];
    const loops = k.group();
    const moments = k.group();
    let idx = 0;
    for (let i = 0; i < NX; i++) {
      for (let j = 0; j < NY; j++) {
        const c = V(-XW + SP * (i + 0.5), -YW + SP * (j + 0.5), 0);
        const s = 1 + 0.6 * p.g * (c.x / XW); // relative strength for a non-uniform M
        const pts = k.circle([0, 0, 0], R0, [0, 0, 1], 48);
        const g = k.group(
          k.line(pts, { color: COLORS.J, width: 1.2 + 2.2 * s }),
          k.flow(pts, { count: 4, size: 0.026, speed: 0.35 * s, closed: true }),
        );
        g.position.copy(c);
        const m = k.arrow([0, 0, 0], [0, 0, 0.28 * s], { color: COLORS.M, head: 0.09, shaft: 0.014 });
        m.position.copy(c);
        const qr = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), randomDir(idx++));
        items.push({ g, m, qr });
        loops.add(g);
        moments.add(m);
      }
    }
    loops.userData.items = items;
    const Mbig = k.arrow([-XW - 0.45, 0, -0.3], [0, 0, 0.9], { color: COLORS.M, head: 0.18, shaft: 0.04, label: '\\mathbf{M}' });
    loops.userData.Mbig = Mbig;

    // cancellation between neighbours: opposite arrows on adjacent sides
    const cancel = k.group();
    for (let i = 0; i < NX - 1; i++) {
      for (let j = 0; j < NY; j++) {
        const x = -XW + SP * (i + 1), y = -YW + SP * (j + 0.5);
        cancel.add(k.arrow([x - (SP / 2 - R0), y - 0.12, 0.05], [0, 0.24, 0], { color: '#c2255c', head: 0.09, shaft: 0.02 }));
        cancel.add(k.arrow([x + (SP / 2 - R0), y + 0.12, 0.05], [0, -0.24, 0], { color: '#c2255c', head: 0.09, shaft: 0.02 }));
      }
    }
    cancel.add(k.label([0, -YW - 0.35, 0], '\\text{neighbouring currents cancel}', { color: '#c2255c', size: 15 }));

    // surface current around the boundary (M × a_n is counter-clockwise seen from +z)
    const e = 0.03;
    const rim = [[XW + e, -YW - e, 0], [XW + e, YW + e, 0], [-XW - e, YW + e, 0], [-XW - e, -YW - e, 0], [XW + e, -YW - e, 0]];
    const surface = k.group(
      k.line(rim, { color: COLORS.J, width: 5 }),
      k.flow(rim, { count: 26, size: 0.045, speed: 0.5, closed: true }),
      k.arrow([XW, 0.3, 0], [0.45, 0, 0], { color: COLORS.normal, head: 0.1, shaft: 0.015, label: '\\mathbf{a}_n' }),
      k.arrow([XW + 0.06, -0.3, 0], [0, 0.5, 0], { color: COLORS.J, head: 0.13, shaft: 0.03, label: '\\mathbf{J}_{ms}', labelOffset: [26, 0] }),
      k.arrow([-0.4, YW, 0], [0, 0.45, 0], { color: COLORS.normal, head: 0.1, shaft: 0.015, label: '\\mathbf{a}_n' }),
      k.arrow([0.3, YW + 0.06, 0], [-0.5, 0, 0], { color: COLORS.J, head: 0.13, shaft: 0.03 }),
      k.label([0, -YW - 0.4, 0], '\\mathbf{J}_{ms}=\\mathbf{M}\\times\\mathbf{a}_n', { color: COLORS.J }),
    );

    // non-uniform M → net interior current J_m = ∇×M = −a_y ∂M_z/∂x
    const Jm = k.group();
    if (Math.abs(p.g) > 0.02) {
      for (let i = 0; i < NX - 1; i++) {
        for (let j = 0; j < NY; j++) {
          const x = -XW + SP * (i + 1), y = -YW + SP * (j + 0.5);
          Jm.add(k.arrow([x, y + 0.14 * Math.sign(p.g), 0.03], [0, -0.28 * Math.sign(p.g) * Math.min(1, Math.abs(p.g) + 0.2), 0], { color: '#c92a2a', head: 0.08, shaft: 0.02 }));
        }
      }
      Jm.add(k.label([0, -YW - 0.4, 0.2], '\\mathbf{J}_m=\\nabla\\times\\mathbf{M}=-\\mathbf{a}_y\\frac{\\partial M_z}{\\partial x}', { color: '#c92a2a' }));
    } else {
      Jm.add(k.label([0, -YW - 0.4, 0.2], '\\text{uniform }\\mathbf{M}:\\ \\mathbf{J}_m=0\\ \\ (\\text{drag } \\partial M/\\partial x)', { color: '#c92a2a', size: 15 }));
    }

    return { axes: k.axes({ length: [XW + 0.6, YW + 0.6, 1.0], labels: true }), slab, loops, moments, Mbig, cancel, surface, Jm };
  },

  steps: [
    {
      title: 'Atoms are microscopic magnetic dipoles',
      text: 'Orbiting and spinning electrons form tiny current loops with moments $\\mathbf{m}_k$. Without an applied field they point at random: no net magnetic moment.',
      show: ['axes', 'slab', 'loops', 'moments'],
      onEnter({ layers }) { orient(layers, 0); },
    },
    {
      title: 'An applied field aligns the dipoles',
      text: 'The applied field aligns the spin moments and changes the orbital motion. The net moment per unit volume is the magnetization $\\mathbf{M}$.',
      math: '\\begin{gathered}\\mathbf{M}=\\lim_{\\Delta v\\to0}\\frac{1}{\\Delta v}\\sum_{k=1}^{n\\Delta v}\\mathbf{m}_k\\quad(\\mathrm{A/m}), \\\\[4pt] d\\mathbf{m}=\\mathbf{M}\\,dv\'\\end{gathered}',
      add: ['Mbig'],
      onEnter({ layers, k, animate }) {
        if (!animate) return orient(layers, 1);
        k.tween(2.2, (u) => orient(layers, u));
      },
    },
    {
      title: 'Vector potential of the magnetized body',
      text: 'Each element $d\\mathbf{m}=\\mathbf{M}\\,dv\'$ is a dipole: $d\\mathbf{A}=\\frac{\\mu_0}{4\\pi}\\mathbf{M}\\times\\mathbf{a}_R\\,dv\'/R^2=\\frac{\\mu_0}{4\\pi}\\mathbf{M}\\times\\nabla\'(\\tfrac1R)\\,dv\'$. Use the vector identity with $f=1/R$, $\\mathbf{G}=\\mathbf{M}$:',
      math: "\\begin{gathered}\\nabla\\times(f\\mathbf{G})=f\\nabla\\times\\mathbf{G}+(\\nabla f)\\times\\mathbf{G}\\\\[4pt] \\mathbf{M}\\times\\nabla'\\Big(\\frac1R\\Big)=\\frac1R\\nabla'\\times\\mathbf{M}-\\nabla'\\times\\frac{\\mathbf{M}}{R}\\\\[4pt] \\mathbf{A}=\\frac{\\mu_0}{4\\pi}\\int_{V'}\\frac{\\nabla'\\times\\mathbf{M}}{R}dv' \\\\[4pt] -\\frac{\\mu_0}{4\\pi}\\int_{V'}\\nabla'\\times\\Big(\\frac{\\mathbf{M}}{R}\\Big)dv'\\end{gathered}",
      show: ['axes', 'slab', 'Mbig'],
      view: { position: [2.4, -3.6, 3.4], target: [0, 0, 0] },
      onEnter({ layers }) { orient(layers, 1); },
    },
    {
      title: 'A volume term and a surface term',
      text: 'With the vector identity $\\int_{V\'}\\nabla\'\\times\\mathbf{F}\\,dv\'=-\\oint_{S\'}\\mathbf{F}\\times d\\mathbf{s}\'$ the second integral becomes a surface integral. $\\mathbf{a}_n\'$ is the unit outward normal from $ds\'$, $S\'$ the surface bounding $V\'$. Both terms have the form $\\mathbf{A}=\\frac{\\mu_0}{4\\pi}\\int_{V\'}\\frac{\\mathbf{J}}{R}dv\'$.',
      math: "\\begin{gathered}\\mathbf{A}=\\frac{\\mu_0}{4\\pi}\\int_{V'}\\frac{\\overbrace{\\nabla'\\times\\mathbf{M}}^{\\mathbf{J}_m}}{R}dv' \\\\[4pt] +\\frac{\\mu_0}{4\\pi}\\oint_{S'}\\frac{\\overbrace{\\mathbf{M}\\times\\mathbf{a}_n'}^{\\mathbf{J}_{ms}}}{R}ds'\\end{gathered}",
      show: ['axes', 'slab', 'surface', 'Mbig'],
      onEnter({ layers }) { orient(layers, 1); },
    },
    {
      title: 'Magnetization volume current density',
      text: 'Drag $\\partial M/\\partial x$: the loops get stronger to one side. Neighbouring currents no longer cancel completely, and a net interior current flows (red). For uniform $\\mathbf{M}$, $\\mathbf{J}_m=0$.',
      math: '\\mathbf{J}_m=\\nabla\\times\\mathbf{M}\\quad(\\mathrm{A/m^2})',
      show: ['axes', 'slab', 'loops', 'Jm'],
      view: 'top',
      onEnter({ layers }) { orient(layers, 1); },
    },
    {
      title: 'Magnetization surface current density',
      text: 'On the surface the material acts like a sheet of current flowing around it, with direction $\\mathbf{M}\\times\\mathbf{a}_n$.',
      math: '\\mathbf{J}_{ms}=\\mathbf{M}\\times\\mathbf{a}_n\\quad(\\mathrm{A/m})',
      show: ['axes', 'slab', 'loops', 'surface', 'Mbig'],
      view: { position: [1.8, -3.0, 4.2], target: [0, 0, 0] },
      onEnter({ layers }) { orient(layers, 1); },
    },
    {
      title: 'Why only a surface current is left',
      text: 'Cross section with uniform $\\mathbf{M}$ out of the page (Fig. 6-10). Where two loops touch, their currents flow in opposite directions and cancel everywhere in the interior. On the surface nothing cancels the outer halves of the loops: that is $\\mathbf{J}_{ms}$.',
      show: ['axes', 'slab', 'loops', 'cancel'],
      style: { loops: { opacity: 0.55 } },
      view: 'top',
      onEnter({ layers }) { orient(layers, 1); },
    },
    {
      title: 'Total field',
      text: 'The total $\\mathbf{B}$ is the external field plus the field of the induced (magnetization) currents, so the free current $\\mathbf{J}$ and $\\mathbf{J}_m$ both appear in the curl of $\\mathbf{B}$ (Section 6-7).',
      math: '\\begin{gathered}\\mathbf{B}=\\mathbf{B}_{\\text{total}}=\\mathbf{B}_e+\\mathbf{B}_i\\\\[4pt] \\nabla\\times\\mathbf{B}=\\mu_0(\\mathbf{J}+\\mathbf{J}_m)\\end{gathered}',
      show: ['axes', 'slab', 'loops', 'surface', 'Mbig'],
      view: { position: [2.4, -3.6, 3.4], target: [0, 0, 0] },
      onEnter({ layers }) { orient(layers, 1); },
    },
  ],

};

/** Rotate the microscopic loops from random (u = 0) to aligned with +z (u = 1). */
function orient(layers, u) {
  const it = layers.loops.userData.items;
  const id = new THREE.Quaternion();
  for (const { g, m, qr } of it) {
    g.quaternion.slerpQuaternions(qr, id, u);
    m.quaternion.copy(g.quaternion);
  }
  const avg = new THREE.Vector3();
  for (const { g } of it) avg.add(new THREE.Vector3(0, 0, 1).applyQuaternion(g.quaternion));
  const f = avg.length() / it.length;
  layers.Mbig.scale.setScalar(Math.max(0.02, f));
}
