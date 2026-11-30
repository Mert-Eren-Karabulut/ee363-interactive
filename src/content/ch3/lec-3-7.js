// Lecture 3-7 — Dielectrics in a static electric field: polarization and the equivalent bound charges.
import * as THREE from 'three';
import { COLORS } from '../../engine/colors.js';
import { V } from '../../engine/math.js';
import { gridPoints, dots, rng } from './_helpers.js';

const HX = 1.35, HY = 0.55, HZ = 0.95; // half-sizes of the dielectric slab
const DM = 0.2; // drawn length of a molecular dipole

/** Instanced dipole molecules; returns a group with userData.set(u), u = 0 random → 1 aligned with +x. */
function molecules(k, centers, seed = 7) {
  const r = rng(seed);
  const q0 = centers.map(() => {
    const d = V(r() - 0.5, r() - 0.5, r() - 0.5).normalize();
    return new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), d);
  });
  const q1 = new THREE.Quaternion(); // aligned: +x
  const n = centers.length;
  const ball = new THREE.SphereGeometry(0.045, 12, 8);
  const rod = new THREE.CylinderGeometry(0.014, 0.014, DM, 6);
  rod.rotateZ(Math.PI / 2); // along x
  const mk = (geo, color) => new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.4 }), n);
  const plus = mk(ball, COLORS.pos), minus = mk(ball, COLORS.neg), rods = mk(rod, '#8a8f98');
  const g = new THREE.Group();
  g.add(plus, minus, rods);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), one = V(1, 1, 1);
  const set = (u) => {
    centers.forEach((c, i) => {
      q.slerpQuaternions(q0[i], q1, u);
      const d = V(1, 0, 0).applyQuaternion(q).multiplyScalar(DM / 2);
      m.compose(c.clone().add(d), q, one); plus.setMatrixAt(i, m);
      m.compose(c.clone().sub(d), q, one); minus.setMatrixAt(i, m);
      m.compose(c, q, one); rods.setMatrixAt(i, m);
    });
    for (const im of [plus, minus, rods]) im.instanceMatrix.needsUpdate = true;
  };
  set(0);
  g.userData.set = set;
  return g;
}

export default {
  section: '3-7',
  title: 'Dielectrics in Static Electric Field',
  statement: `Ideal dielectrics have no free charges, but their atoms and molecules are displaced or turned by an applied field: the material becomes **polarized**, i.e. filled with tiny electric dipoles. Their fields modify $\\mathbf{E}$ both inside and outside the material.

For field calculations a polarized dielectric can be **replaced** by a surface charge $\\rho_{ps}$ on its boundary and a volume charge $\\rho_p$ inside — the *bound* (polarization) charges.`,
  keyEquations: [
    { tex: '\\mathbf{P}=\\lim_{\\Delta v\\to0}\\frac{\\sum_{k=1}^{n\\Delta v}\\mathbf{p}_k}{\\Delta v}\\quad(\\mathrm{C/m^2})', note: 'polarization vector: dipole moment per unit volume (3-79)' },
    { tex: 'V=\\frac{1}{4\\pi\\epsilon_0}\\int_{V\'}\\frac{\\mathbf{P}\\cdot\\mathbf{a}_R}{R^2}dv\'', note: 'potential of a polarized dielectric (3-81)' },
    { tex: '\\rho_{ps}=\\mathbf{P}\\cdot\\mathbf{a}_n', note: 'bound surface charge, $\\mathbf{a}_n$ outward normal (3-88)' },
    { tex: '\\rho_p=-\\nabla\\cdot\\mathbf{P}', note: 'bound volume charge (3-89)' },
    { tex: '\\oint_S\\rho_{ps}\\,ds+\\int_V\\rho_p\\,dv=0', note: 'the body stays neutral (3-94)' },
  ],
  camera: { position: [1.6, -7.4, 1.8], target: [0, 0, 0] },

  build(k) {
    const slab = k.group(
      k.box([-HX, -HY, -HZ], [HX, HY, HZ], { color: COLORS.dielectric, opacity: 0.16, depthWrite: false, edges: '#1c7c63' }),
      k.label([0.4, -HY, HZ + 0.22], '\\text{dielectric}', { color: '#1c7c63' }),
    );
    const centers = gridPoints([-HX + 0.2, -HY + 0.2, -HZ + 0.18], [2 * HX - 0.4, 0, 0], [0, 0, 2 * HZ - 0.36], 7, 5)
      .flatMap((c) => [c, c.clone().setY(HY - 0.2)]);
    const mol = molecules(k, centers);

    const Eext = k.group(
      ...[-0.6, 0, 0.6].map((z) => k.arrow([-HX - 1.35, 0, z], [0.95, 0, 0], { color: COLORS.E, glow: true, head: 0.18 })),
      k.label([-HX - 0.9, 0, 0.95], '\\text{External }\\mathbf{E}', { color: COLORS.E }),
    );
    const Pvec = k.arrow([-0.45, -HY - 0.02, 0], [0.9, 0, 0], { color: COLORS.P, glow: true, head: 0.2, label: '\\mathbf{P}', labelOffset: [16, -12] });

    // bound surface charges on the faces perpendicular to P
    const face = gridPoints([HX + 0.02, -HY + 0.1, -HZ + 0.1], [0, 2 * HY - 0.2, 0], [0, 0, 2 * HZ - 0.2], 4, 7);
    const surf = k.group(
      dots(face, { r: 0.04, color: COLORS.pos }),
      dots(face.map((q) => q.clone().setX(-HX - 0.02)), { r: 0.04, color: COLORS.neg }),
      k.label([HX + 0.15, -HY, -HZ - 0.2], '\\rho_{ps}=\\mathbf{P}\\cdot\\mathbf{a}_n>0', { color: COLORS.pos }),
      k.label([-HX - 0.15, -HY, -HZ - 0.2], '\\rho_{ps}<0', { color: COLORS.neg }),
      k.label([0, -HY, -HZ - 0.2], '\\text{no net charge inside}', { color: '#555', size: 15 }),
    );
    const patch = k.group(
      k.rect([HX + 0.01, -0.25, 0.15], [0, 0.5, 0], [0, 0, 0.5], { color: COLORS.diff, opacity: 0.55, edges: COLORS.diff }),
      k.arrow([HX + 0.01, 0, 0.4], [0.6, 0, 0], { color: COLORS.normal, head: 0.1, shaft: 0.015, label: '\\mathbf{a}_n', labelOffset: [14, -10] }),
      k.label([HX + 0.25, 0, 0.82], '\\Delta s', { color: COLORS.diff }),
    );

    // non-uniform polarization: P_x grows with x → ρp = −dPx/dx < 0 inside
    const Px = (x) => 0.2 + 0.3 * (x + HX) / (2 * HX);
    const pts = gridPoints([-HX + 0.2, -HY - 0.02, -HZ + 0.25], [2 * HX - 0.9, 0, 0], [0, 0, 2 * HZ - 0.5], 5, 3);
    const nonu = k.group(
      k.box([-HX, -HY, -HZ], [HX, HY, HZ], { color: COLORS.neg, opacity: 0.18, depthWrite: false, edges: '#1c7c63' }),
      ...pts.map((q) => k.arrow(q, [Px(q.x), 0, 0], { color: COLORS.P, head: 0.13, shaft: 0.022 })),
      dots(face, { r: 0.055, color: COLORS.pos }),
      dots(face.filter((_, i) => i % 2 === 0).map((q) => q.clone().setX(-HX - 0.02)), { r: 0.04, color: COLORS.neg }),
      k.label([0, -HY, HZ + 0.22], '\\rho_p=-\\nabla\\cdot\\mathbf{P}<0', { color: COLORS.neg }),
    );

    // equivalent charges and their field inside (opposing the applied field)
    const equiv = k.group(
      ...[-0.45, 0.45].map((z) => k.arrow([0.5, 0, z], [-1.0, 0, 0], { color: COLORS.P, glow: true, head: 0.17, shaft: 0.035 })),
      k.label([0, 0, 0.75], '\\text{field of the bound charges}', { color: COLORS.P, size: 15 }),
    );

    return { slab, mol, Eext, Pvec, surf, patch, nonu, equiv };
  },

  steps: [
    {
      title: 'Polar molecules, no applied field',
      text: 'Each molecule (+ red, − blue) is a small dipole $\\mathbf{p}=q\\mathbf{d}$ of order $10^{-30}$ C·m. With random orientation the net dipole moment of any volume is zero.',
      show: ['slab', 'mol'],
      onEnter({ layers }) { layers.mol.userData.set(0); },
    },
    {
      title: 'Apply an external field',
      text: 'The field exerts a torque on each dipole (or induces one in a non-polar molecule) and lines them up with $\\mathbf{E}$. The material is now **polarized**.',
      math: '\\mathbf{P}=\\lim_{\\Delta v\\to0}\\frac{\\sum_k\\mathbf{p}_k}{\\Delta v}\\quad(\\mathrm{C/m^2})',
      add: ['Eext'],
      onEnter({ layers, k, animate }) {
        if (!animate) { layers.mol.userData.set(1); return; }
        layers.mol.userData.set(0);
        k.tween(2.2, (u) => layers.mol.userData.set(u));
      },
    },
    {
      title: 'Inside, the ends cancel; on the surface they do not',
      text: 'Neighbouring $+$ and $-$ ends cancel in the bulk, but on faces not parallel to $\\mathbf{P}$ a layer of uncancelled charge remains: positive on the right, negative on the left.',
      math: '\\rho_{ps}=\\mathbf{P}\\cdot\\mathbf{a}_n',
      add: ['Pvec', 'surf'],
      style: { mol: { opacity: 0.4 } }, // let the surface layers and P stand out of the bulk
      onEnter({ layers }) { layers.mol.userData.set(1); },
    },
    {
      title: 'Charge through an element $\\Delta s$',
      text: 'When the bound charges separate by $\\mathbf{d}$, a charge $nq\\,\\mathbf{d}\\cdot\\mathbf{a}_n\\Delta s$ crosses $\\Delta s$ ($n$ molecules per unit volume). Since $nq\\mathbf{d}=\\mathbf{P}$:',
      math: '\\Delta Q=nq(\\mathbf{d}\\cdot\\mathbf{a}_n)\\Delta s=\\mathbf{P}\\cdot\\mathbf{a}_n\\Delta s',
      add: ['patch'],
      style: { mol: { opacity: 0.3 } },
      onEnter({ layers }) { layers.mol.userData.set(1); },
      view: { position: [4.4, -5.6, 1.6], target: [HX - 0.3, 0, 0.1] },
    },
    {
      title: 'Non-uniform polarization: volume charge',
      text: 'If $\\mathbf{P}$ changes from place to place, more charge leaves a volume than enters it. Here $P_x$ grows to the right, so the bulk is left negative — and the right face carries more charge than the left: the total is still zero.',
      math: '\\begin{aligned}\\rho_p&=-\\nabla\\cdot\\mathbf{P}\\\\ \\oint_S\\rho_{ps}ds&+\\int_V\\rho_pdv=0\\end{aligned}',
      show: ['nonu', 'Eext'],
      view: 'home',
    },
    {
      title: 'Replace the dielectric by its bound charges',
      text: 'For field calculations, remove the molecules and keep only $\\rho_{ps}$ and $\\rho_p$ in free space. Here they produce a field opposing the applied one inside the slab, so $\\mathbf{E}$ inside is reduced (see 3-8).',
      math: 'V=\\frac{1}{4\\pi\\epsilon_0}\\Big[\\oint_{S\'}\\frac{\\rho_{ps}}{R}ds\'+\\int_{V\'}\\frac{\\rho_p}{R}dv\'\\Big]',
      show: ['slab', 'Eext', 'surf', 'equiv'],
      style: { slab: { opacity: 0.5 } },
    },
  ],
};
