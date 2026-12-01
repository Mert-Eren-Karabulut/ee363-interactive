// Lecture 7-3 — Maxwell's equations (Cheng pp. 321–323).
// The book's argument: the set (7-47) is inconsistent with the equation of continuity (7-48); adding ∂ρ/∂t
// and using ∇·D = ρ gives the displacement current density ∂D/∂t (7-52) and Maxwell's equations (7-53).
// Scene: an a-c current i ∝ cos ωt charges a parallel-plate capacitor (wires along z). The conduction
// current ends on the plates; in the gap D ∝ sin ωt and ∂D/∂t ∝ cos ωt continue it.
import { COLORS } from '../../engine/colors.js';
import { omegaT, animParam, oscArrow, ringArrows, carriers, chargeDots } from './_m-helpers.js';

const R = 0.85;  // plate radius
const G = 0.55;  // half-gap (inner faces at z = ±G)
const TP = 0.07; // plate thickness
const LW = 2.2;  // wires run to z = ±LW
const RH = 1.12; // radius of the H circles

const EQS_47 = '\\begin{aligned}\\nabla\\times\\mathbf{E}&=-\\frac{\\partial\\mathbf{B}}{\\partial t}&&(7\\text{-}47a)\\\\ \\nabla\\times\\mathbf{H}&=\\mathbf{J}&&(7\\text{-}47b)\\\\ \\nabla\\cdot\\mathbf{D}&=\\rho&&(7\\text{-}47c)\\\\ \\nabla\\cdot\\mathbf{B}&=0&&(7\\text{-}47d)\\end{aligned}';
const EQS_53 = '\\begin{aligned}\\nabla\\times\\mathbf{E}&=-\\frac{\\partial\\mathbf{B}}{\\partial t}&&(7\\text{-}53a)\\\\ \\nabla\\times\\mathbf{H}&=\\mathbf{J}+\\frac{\\partial\\mathbf{D}}{\\partial t}&&(7\\text{-}53b)\\\\ \\nabla\\cdot\\mathbf{D}&=\\rho&&(7\\text{-}53c)\\\\ \\nabla\\cdot\\mathbf{B}&=0&&(7\\text{-}53d)\\end{aligned}';

export default {
  section: '7-3',
  title: "Maxwell's Equations",
  statement: `In the time-varying case $\\nabla\\times\\mathbf{E}=0$ of Table 7-1 is replaced by Faraday's law. But the resulting set of equations is **not consistent with the conservation of charge**: taking the divergence of $\\nabla\\times\\mathbf{H}=\\mathbf{J}$ gives $\\nabla\\cdot\\mathbf{J}=0$, while the equation of continuity says $\\nabla\\cdot\\mathbf{J}=-\\partial\\rho/\\partial t$.

Maxwell's remedy is the **displacement current density** $\\partial\\mathbf{D}/\\partial t$. The scene shows where it matters: an a-c current charges a parallel-plate capacitor; the conduction current $\\mathbf{J}$ in the wire ends on the plates, and in the gap $\\partial\\mathbf{D}/\\partial t$ takes over.`,
  keyEquations: [
    { tex: '\\nabla\\cdot\\mathbf{J}=-\\frac{\\partial\\rho}{\\partial t}', note: 'Eq. (7-48), equation of continuity (5-44): conservation of charge' },
    { tex: '\\nabla\\times\\mathbf{E}=-\\frac{\\partial\\mathbf{B}}{\\partial t}', note: "Eq. (7-53a), Faraday's law" },
    { tex: '\\nabla\\times\\mathbf{H}=\\mathbf{J}+\\frac{\\partial\\mathbf{D}}{\\partial t}', note: "Eq. (7-53b) = (7-52), Ampère's circuital law with Maxwell's displacement current density $\\partial\\mathbf{D}/\\partial t$ (A/m²)" },
    { tex: '\\nabla\\cdot\\mathbf{D}=\\rho', note: "Eq. (7-53c), Gauss's law ($\\rho$: free charges)" },
    { tex: '\\nabla\\cdot\\mathbf{B}=0', note: 'Eq. (7-53d), no isolated magnetic charge' },
  ],
  params: [animParam],
  camera: { position: [3.9, -5.2, 1.3], target: [0, 0, 0] },

  build(k, p) {
    // ── capacitor and wires ──
    const metal = { color: COLORS.conductor, metal: true };
    const copper = { color: '#c8834a', metal: true };
    const cap = k.group(
      k.cylinder([0, 0, -G - TP], [0, 0, -G], R, metal),
      k.cylinder([0, 0, G], [0, 0, G + TP], R, metal),
      k.cylinder([0, 0, -LW], [0, 0, -G - TP], 0.035, copper),
      k.cylinder([0, 0, G + TP], [0, 0, LW], 0.035, copper),
    );
    const cb = carriers(k, [[0, 0, -LW], [0, 0, -G - TP]], { size: 0.05 });
    const ct = carriers(k, [[0, 0, G + TP], [0, 0, LW]], { size: 0.05 });
    const Jb = oscArrow(k, [0.16, 0, -1.65], [0, 0, 0.6], COLORS.J, { label: '\\mathbf{J}', labelOffset: [14, 0], centred: true, head: 0.15 });
    const Jt = oscArrow(k, [0.16, 0, 1.55], [0, 0, 0.6], COLORS.J, { label: '\\mathbf{J}', labelOffset: [14, 0], centred: true, head: 0.15 });
    const current = k.group(cb.obj, ct.obj, Jb.obj, Jt.obj);

    // ── surface charges on the inner faces: +q on the lower plate, −q on the upper one ──
    const ring = (z) => [[0, 0, z], ...[0, 1, 2, 3, 4, 5].map((i) => [0.5 * Math.cos((i * Math.PI) / 3 + 0.3), 0.5 * Math.sin((i * Math.PI) / 3 + 0.3), z])];
    const qb = chargeDots(k, ring(-G + 0.01), { r: 0.06 });
    const qt = chargeDots(k, ring(G - 0.01), { r: 0.06 });
    const charges = k.group(qb.obj, qt.obj);

    // ── closed surface S around the lower plate ──
    const z0 = -G - TP - 0.2, z1 = -G + 0.16, rs = R + 0.2;
    const surf = k.group(
      k.cylinder([0, 0, z0], [0, 0, z1], rs, { color: COLORS.gauss, opacity: 0.2 }),
      k.line(k.circle([0, 0, z0], rs), { color: COLORS.gauss, width: 2.5 }),
      k.line(k.circle([0, 0, z1], rs), { color: COLORS.gauss, width: 2.5 }),
      k.label([rs * Math.cos(-0.5), rs * Math.sin(-0.5), z0], 'S', { color: COLORS.gauss, offset: [16, -10] }),
    );

    // ── D (∝ sin ωt) and ∂D/∂t (∝ cos ωt) in the gap, both along +z ──
    const ptsA = [[0, 0], [0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]];
    const ptsB = [0.25, 0.75, 1.25, 1.75].map((f) => [0.42 * Math.cos(f * Math.PI), 0.42 * Math.sin(f * Math.PI)]);
    const Dar = ptsA.map(([x, y], i) => oscArrow(k, [x, y, 0], [0, 0, 0.9], COLORS.D, { centred: true, head: 0.15, shaft: 0.026, label: i === 2 ? '\\mathbf{D}' : undefined, labelOffset: [-16, -8] }));
    const dDar = ptsB.map(([x, y], i) => oscArrow(k, [x, y, 0], [0, 0, 0.9], COLORS.J, { centred: true, head: 0.15, shaft: 0.026, glow: true, label: i === 3 ? '\\dfrac{\\partial\\mathbf{D}}{\\partial t}' : undefined, labelOffset: [30, -34] }));
    const Dl = k.group(...Dar.map((a) => a.obj));
    const dD = k.group(...dDar.map((a) => a.obj));

    // ── H circles around the wires and around the gap (∝ cos ωt) ──
    const Hr = [1.45, 0, -1.45].map((z, i) => ringArrows(k, [0, 0, z], RH, [0, 0, 1], COLORS.H, { n: 5, len: 0.42, phase: -0.9, label: i === 1 ? '\\mathbf{H}' : undefined, labelAt: 0 }));
    const H = k.group(
      ...[1.45, 0, -1.45].map((z) => k.line(k.circle([0, 0, z], RH), { color: COLORS.H, width: 2.2, opacity: 0.75 })),
      ...Hr.map((r) => r.obj),
    );

    k.tick((dt, t) => {
      const ph = omegaT(t, p.anim), s = Math.sin(ph), c = Math.cos(ph);
      cb.set(0.11 * s); ct.set(0.11 * s);       // carriers move with ∫i dt ∝ sin ωt
      Jb.set(c); Jt.set(c);
      qb.set(s); qt.set(-s);
      for (const a of Dar) a.set(s);
      for (const a of dDar) a.set(c);
      for (const r of Hr) r.set(c);
    });

    return {
      cap, current, charges, surf, D: Dl, dD, H,
    };
  },

  steps: [
    {
      title: 'The revised set from Table 7-1',
      text: 'A time-varying magnetic field gives rise to an electric field, so $\\nabla\\times\\mathbf{E}=0$ of Table 7-1 must be replaced by Eq. (7-1). This gives a revised set of two curl and two divergence equations. In the scene an a-c current flows in the wires of a parallel-plate capacitor; we will use it to see what goes wrong.',
      math: EQS_47,
      show: ['cap', 'current'],
    },
    {
      title: 'Conservation of charge',
      text: 'The principle of conservation of charge must be satisfied at all times. Its mathematical expression is the equation of continuity, Eq. (5-44). In the scene the current flows into the closed surface $S$ around the lower plate, but no conduction current leaves it: the charge inside changes, so $\\nabla\\cdot\\mathbf{J}\\ne0$ at the plate.',
      math: '\\nabla\\cdot\\mathbf{J}=-\\frac{\\partial\\rho}{\\partial t}\\qquad(7\\text{-}48)',
      add: ['charges', 'surf'],
      view: { position: [3.0, -4.0, 0.5], target: [0, 0, -0.55] },
    },
    {
      title: 'The set (7-47) is inconsistent',
      text: 'Take the divergence of Eq. (7-47b). By the null identity, Eq. (2-149), the divergence of the curl of any well-behaved vector field is zero. So (7-47b) requires $\\nabla\\cdot\\mathbf{J}=0$; but Eq. (7-48) says $\\nabla\\cdot\\mathbf{J}$ does not vanish in a time-varying situation. Eq. (7-49) is, in general, not true.',
      math: '\\nabla\\cdot(\\nabla\\times\\mathbf{H})=0=\\nabla\\cdot\\mathbf{J}\\qquad(7\\text{-}49)',
    },
    {
      title: 'Add $\\partial\\rho/\\partial t$',
      text: 'To be consistent with Eq. (7-48), a term $\\partial\\rho/\\partial t$ must be added to the right side of (7-49). Then use Eq. (7-47c), $\\rho=\\nabla\\cdot\\mathbf{D}$. In the scene: the charge piling up on the plates is the source of a changing $\\mathbf{D}$ in the gap.',
      math: '\\begin{aligned}\\nabla\\cdot(\\nabla\\times\\mathbf{H})&=0=\\nabla\\cdot\\mathbf{J}+\\frac{\\partial\\rho}{\\partial t}&&(7\\text{-}50)\\\\ \\nabla\\cdot(\\nabla\\times\\mathbf{H})&=\\nabla\\cdot\\Big(\\mathbf{J}+\\frac{\\partial\\mathbf{D}}{\\partial t}\\Big)&&(7\\text{-}51)\\end{aligned}',
      add: ['D'],
      hide: ['surf'],
      view: 'home',
    },
    {
      title: 'Displacement current density',
      text: 'Eq. (7-51) implies Eq. (7-52). $\\partial\\mathbf{D}/\\partial t$ has the dimension of a current density (A/m²) and is called the **displacement current density**; its introduction was one of the major contributions of James Clerk Maxwell (1831–1879). In the gap (bright arrows) it carries on where the conduction current $\\mathbf{J}$ stops. An integration constant could be added to (7-52) without violating (7-51), but it must be zero so that (7-52) reduces to (7-47b) in the static case.',
      math: '\\nabla\\times\\mathbf{H}=\\mathbf{J}+\\frac{\\partial\\mathbf{D}}{\\partial t}\\qquad(7\\text{-}52)',
      add: ['dD'],
      dim: ['D'],
    },
    {
      title: 'A changing E produces H',
      text: 'Eq. (7-52) indicates that a time-varying electric field will give rise to a magnetic field, even in the absence of a current flow: $\\mathbf{H}$ circles the gap, where no conduction current flows, just as it circles the wires. The term $\\partial\\mathbf{D}/\\partial t$ is what makes (7-52) consistent with the conservation of charge.',
      add: ['H'],
      dim: ['D'],
      view: { position: [4.4, -5.8, 0.9], target: [0, 0, 0] },
    },
    {
      title: "Maxwell's equations",
      text: 'Both curl equations of Table 7-1 are now generalized. The four consistent equations are known as **Maxwell\'s equations**. $\\rho$ is the volume density of *free charges*; $\\mathbf{J}$ is the density of *free currents*: convection current $\\rho\\mathbf{u}$ and conduction current $\\sigma\\mathbf{E}$. Together with the equation of continuity (7-48) and Lorentz\'s force equation (6-5), they form the foundation of electromagnetic theory and explain and predict *all* macroscopic electromagnetic phenomena.',
      math: EQS_53,
      show: ['cap', 'current', 'charges', 'D', 'dD', 'H'],
      dim: ['D'],
    },
    {
      title: 'They are not all independent',
      text: 'The two divergence equations (7-53c, d) can be derived from the two curl equations (7-53a, b) with the equation of continuity (Problem P.7-11). The four field vectors $\\mathbf{E},\\mathbf{D},\\mathbf{B},\\mathbf{H}$ (three components each) are twelve unknowns. The twelve scalar equations needed come from the two vector curl equations and the two vector constitutive relations.',
      math: '\\begin{aligned}&\\nabla\\times\\mathbf{E}=-\\frac{\\partial\\mathbf{B}}{\\partial t},\\qquad\\nabla\\times\\mathbf{H}=\\mathbf{J}+\\frac{\\partial\\mathbf{D}}{\\partial t}\\\\ &\\mathbf{D}=\\epsilon\\mathbf{E},\\qquad\\mathbf{H}=\\mathbf{B}/\\mu\\end{aligned}',
      dim: ['D'],
    },
  ],
};
