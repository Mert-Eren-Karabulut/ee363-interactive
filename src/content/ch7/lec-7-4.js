// Lecture 7-4 — Potential functions (Cheng pp. 326–329).
// B = ∇×A (7-55) → E = −∇V − ∂A/∂t (7-57); static-type solutions (7-58, 7-59) only quasi-static;
// Lorentz condition (7-62) → nonhomogeneous wave equations for A (7-63) and V (7-65).
// Scene: a short wire carrying i ∝ cos ωt between two end charges ±q(t), q ∝ sin ωt (charge flows into the
// upper end while i > 0). Meridian plane y = 0 (x < 0): A (∝ i, along the wire) and −∂A/∂t; plane x = 0 (y > 0): −∇V from ±q.
// The arrows of different quantities are not to a common scale.
import * as THREE from 'three';
import { COLORS } from '../../engine/colors.js';
import { V } from '../../engine/math.js';
import { omegaT, animParam, oscArrow, ringArrows, carriers, chargeDots } from './_m-helpers.js';

const L = 0.55;  // half-length of the wire
const ZQ = 0.64; // end charges at z = ±ZQ

/** A_z of a straight current segment −L…L on the z-axis (units μ0 i/4π). */
const Az = (rho, z) => Math.log((z + L + Math.hypot(rho, z + L)) / (z - L + Math.hypot(rho, z - L)));
/** −∇V of +1 at (0,0,ZQ) and −1 at (0,0,−ZQ) (units q/4πε). */
function Ev(p) {
  const a = p.clone().sub(V(0, 0, ZQ)), b = p.clone().sub(V(0, 0, -ZQ));
  return a.divideScalar(a.length() ** 3).sub(b.divideScalar(b.length() ** 3));
}

export default {
  section: '7-4',
  title: 'Potential Functions',
  statement: `Because $\\nabla\\cdot\\mathbf{B}=0$ we can still write $\\mathbf{B}=\\nabla\\times\\mathbf{A}$. Faraday's law then shows that in the time-varying case $\\mathbf{E}$ needs **both** potentials: $-\\nabla V$ from the charges and $-\\partial\\mathbf{A}/\\partial t$ from the time-varying currents. With the **Lorentz condition** relating $\\mathbf{A}$ and $V$, both potentials obey nonhomogeneous wave equations.

Scene: a short wire carries $i\\propto\\cos\\omega t$ between two end charges $\\pm q(t)$. Green: $\\mathbf{A}$ with orange $-\\partial\\mathbf{A}/\\partial t$ beside it (left plane); orange $-\\nabla V$ (right plane). The fields are symmetric about the wire, so each part is drawn in one meridian plane; arrows of different quantities are not to a common scale.`,
  keyEquations: [
    { tex: '\\mathbf{B}=\\nabla\\times\\mathbf{A}\\quad(\\mathrm{T})', note: 'Eq. (7-55), vector magnetic potential (Section 6-3)' },
    { tex: '\\mathbf{E}=-\\nabla V-\\frac{\\partial\\mathbf{A}}{\\partial t}\\quad(\\mathrm{V/m})', note: 'Eq. (7-57)' },
    { tex: '\\nabla\\cdot\\mathbf{A}+\\mu\\epsilon\\frac{\\partial V}{\\partial t}=0', note: 'Eq. (7-62), Lorentz condition (Lorentz gauge) for potentials' },
    { tex: '\\nabla^2\\mathbf{A}-\\mu\\epsilon\\frac{\\partial^2\\mathbf{A}}{\\partial t^2}=-\\mu\\mathbf{J}', note: 'Eq. (7-63), nonhomogeneous wave equation for vector potential $\\mathbf{A}$' },
    { tex: '\\nabla^2V-\\mu\\epsilon\\frac{\\partial^2V}{\\partial t^2}=-\\frac{\\rho}{\\epsilon}', note: 'Eq. (7-65), nonhomogeneous wave equation for scalar potential $V$' },
  ],
  params: [animParam],
  camera: { position: [3.7, -3.7, 1.4], target: [0, 0, 0] },

  build(k, p) {
    // ── source: wire, carriers, end charges ──
    const qt = chargeDots(k, [[0, 0, ZQ]], { r: 0.11 });
    const qb = chargeDots(k, [[0, 0, -ZQ]], { r: 0.11 });
    const cw = carriers(k, [[0, 0, -L], [0, 0, L]], { size: 0.045, spacing: 0.18 });
    const iA = oscArrow(k, [0.15, 0, -0.05], [0, 0, 0.45], COLORS.J, { label: 'i', centred: true, head: 0.13, shaft: 0.02, labelOffset: [10, 0] });
    const src = k.group(
      k.cylinder([0, 0, -L], [0, 0, L], 0.03, { color: '#c8834a', metal: true }),
      cw.obj, qt.obj, qb.obj, iA.obj,
      k.label([0, 0, ZQ], 'q(t)', { color: '#333', offset: [30, 12] }),
      k.label([0, 0, -ZQ], '-q(t)', { color: '#333', offset: [34, -12] }),
    );

    // ── A and −∂A/∂t (in the meridian plane y = 0, x < 0), both along z ──
    const cols = [-0.8, -1.5], rows = [-0.75, 0, 0.75];
    const Aref = Az(0.8, 0);
    const Aar = [], EAar = [];
    for (const x of cols) for (const z of rows) {
      const m = Az(-x, z) / Aref;
      Aar.push(oscArrow(k, [x, 0, z], [0, 0, 0.62 * m], COLORS.A, { centred: true, head: 0.13, shaft: 0.022, label: x === cols[1] && z === rows[2] ? '\\mathbf{A}' : undefined, labelOffset: [-14, 0] }));
      EAar.push(oscArrow(k, [x - 0.2, 0, z], [0, 0, 0.62 * m], COLORS.E, { centred: true, head: 0.13, shaft: 0.022, label: x === cols[1] && z === rows[0] ? '-\\dfrac{\\partial\\mathbf{A}}{\\partial t}' : undefined, labelOffset: [-40, -14] }));
    }
    const A = k.group(...Aar.map((a) => a.obj));
    const EA = k.group(...EAar.map((a) => a.obj));

    // ── −∇V from ±q (in the meridian plane x = 0, y > 0) ──
    const pts = [];
    for (const y of [0.65, 1.25, 1.85]) for (const z of [-0.9, 0, 0.9]) pts.push(V(0, y, z));
    const vals = pts.map(Ev);
    const mref = Math.max(...vals.map((v) => v.length()));
    const EVar = pts.map((P, i) => {
      const v = vals[i], m = v.length() / mref;
      const len = 0.62 * Math.sqrt(m);
      return oscArrow(k, P, v.clone().normalize().multiplyScalar(len), COLORS.E, { centred: true, head: 0.13, shaft: 0.022, label: i === 8 ? '-\\nabla V' : undefined, labelOffset: [16, 0] });
    });
    const EV = k.group(...EVar.map((a) => a.obj));

    // ── B = ∇×A circling the wire ──
    const Br = ringArrows(k, [0, 0, 0], 0.42, [0, 0, 1], COLORS.B, { n: 4, len: 0.36, phase: -0.5, label: '\\mathbf{B}', labelAt: 0, labelOffset: [8, -14] });
    const B = k.group(k.line(k.circle([0, 0, 0], 0.42), { color: COLORS.B, width: 2.2, opacity: 0.8 }), Br.obj);

    // ── expanding fronts: a change at the source travels outward with finite velocity ──
    const RMAX = 2.6, SPEED = 0.45;
    const unitH = k.circle([0, 0, 0], 1, [0, 0, 1], 96), unitV = k.circle([0, 0, 0], 1, [0, 1, 0], 96);
    const fronts = [0, 1, 2].map(() => {
      const g = new THREE.Group();
      g.add(k.line(unitH, { color: '#7048e8', width: 2, opacity: 0.6 }), k.line(unitV, { color: '#7048e8', width: 2, opacity: 0.6 }));
      return g;
    });
    const P = V(1.75, -0.85, 0.95);
    const retard = k.group(...fronts,
      k.sphere(P, 0.06, { color: '#222' }),
      k.label(P, 'P', { color: '#222', offset: [14, 10], bg: 'none' }),
      k.line([[0, 0, 0], P], { color: '#555', width: 1.5, dashed: true, dash: 0.06, gap: 0.05 }),
      k.label(P.clone().multiplyScalar(0.55), 'R', { color: '#555', offset: [-4, 14], bg: 'none' }),
    );

    k.tick((dt, t) => {
      const ph = omegaT(t, p.anim), s = Math.sin(ph), c = Math.cos(ph);
      cw.set(0.08 * s); iA.set(c);
      qt.set(s); qb.set(-s);
      for (const a of Aar) a.set(c);
      for (const a of EAar) a.set(s);   // −∂A/∂t ∝ ω sin ωt
      for (const a of EVar) a.set(s);   // −∇V ∝ q ∝ sin ωt
      Br.set(c);
      const tt = p.anim ? t : 2;
      fronts.forEach((g, j) => {
        const r = Math.max(0.02, (((tt * SPEED) / RMAX + j / 3) % 1) * RMAX);
        g.scale.setScalar(r);
      });
    });

    return { src, A, B, EA, EV, retard };
  },

  steps: [
    {
      title: '$\\mathbf{B}=\\nabla\\times\\mathbf{A}$',
      text: 'In Section 6-3 the vector magnetic potential $\\mathbf{A}$ was introduced because of the solenoidal nature of $\\mathbf{B}$ ($\\nabla\\cdot\\mathbf{B}=0$). This remains true for time-varying fields. In the scene $\\mathbf{A}$ (green) is parallel to the current $i$ and largest near the wire; $\\mathbf{B}=\\nabla\\times\\mathbf{A}$ (blue) circles the wire.',
      math: '\\mathbf{B}=\\nabla\\times\\mathbf{A}\\qquad(\\mathrm{T})\\qquad(7\\text{-}55)',
      show: ['src', 'A', 'B'],
    },
    {
      title: "Into Faraday's law",
      text: 'Substitute Eq. (7-55) in the differential form of Faraday\'s law, Eq. (7-1).',
      math: '\\begin{aligned}&\\nabla\\times\\mathbf{E}=-\\frac{\\partial}{\\partial t}(\\nabla\\times\\mathbf{A})\\\\ &\\nabla\\times\\Big(\\mathbf{E}+\\frac{\\partial\\mathbf{A}}{\\partial t}\\Big)=0&&(7\\text{-}56)\\end{aligned}',
    },
    {
      title: '$\\mathbf{E}=-\\nabla V-\\partial\\mathbf{A}/\\partial t$',
      text: 'The sum in the parentheses of (7-56) is curl-free, so it can be expressed as the gradient of a scalar. To be consistent with the definition of $V$ in electrostatics, Eq. (3-43), we write $\\mathbf{E}+\\partial\\mathbf{A}/\\partial t=-\\nabla V$.',
      math: '\\mathbf{E}=-\\nabla V-\\frac{\\partial\\mathbf{A}}{\\partial t}\\quad(\\mathrm{V/m})\\qquad(7\\text{-}57)',
      add: ['EA', 'EV'],
      dim: ['A'],
    },
    {
      title: 'Two parts of $\\mathbf{E}$',
      text: 'In the static case $\\partial\\mathbf{A}/\\partial t=0$: $\\mathbf{E}=-\\nabla V$ from $V$ alone and $\\mathbf{B}$ from $\\mathbf{A}$. For time-varying fields $\\mathbf{E}$ depends on both: $-\\nabla V$ is due to the charge distribution $\\rho$ (accumulations of charge; right plane), and $-\\partial\\mathbf{A}/\\partial t$ is due to the time-varying current $\\mathbf{J}$ (left plane). Since $\\mathbf{B}$ also depends on $\\mathbf{A}$, $\\mathbf{E}$ and $\\mathbf{B}$ are coupled. Watch the phases: $\\mathbf{A}\\propto i\\propto\\cos\\omega t$, while $-\\partial\\mathbf{A}/\\partial t$ and $-\\nabla V$ go as $\\sin\\omega t$.',
      show: ['src', 'A', 'EA', 'EV'],
    },
    {
      title: 'Static solutions are only quasi-static',
      text: 'We are tempted to find $V$ from $\\rho$ by Eq. (3-61) and $\\mathbf{A}$ from $\\mathbf{J}$ by Eq. (6-23). But these are solutions of Poisson\'s equations (4-6) and (6-21), obtained under static conditions: they neglect the **time-retardation** effects associated with the finite velocity of propagation (the fronts: a change at the source reaches $P$ only after travelling the distance $R$). When $\\rho$ and $\\mathbf{J}$ vary slowly (very low frequency) and $R$ is small compared with the wavelength, they may be used in (7-55) and (7-57) to find **quasi-static fields** (Subsection 7-7.2). Quasi-static fields lead from field theory to circuit theory; at high frequencies, as for antennas, retardation must be included.',
      math: '\\begin{aligned}V&=\\frac{1}{4\\pi\\epsilon_0}\\int_{V\'}\\frac{\\rho}{R}\\,dv\'&&(7\\text{-}58)\\\\ \\mathbf{A}&=\\frac{\\mu_0}{4\\pi}\\int_{V\'}\\frac{\\mathbf{J}}{R}\\,dv\'&&(7\\text{-}59)\\end{aligned}',
      show: ['src', 'retard'],
      view: { position: [4.2, -5.6, 2.2], target: [0.5, -0.2, 0.2] },
    },
    {
      title: 'Into the Ampère–Maxwell equation',
      text: 'Substitute (7-55) and (7-57) into Eq. (7-53b), with $\\mathbf{H}=\\mathbf{B}/\\mu$ and $\\mathbf{D}=\\epsilon\\mathbf{E}$, for a homogeneous medium. This gives Eq. (7-60); then the identity for $\\nabla\\times\\nabla\\times\\mathbf{A}$, Eq. (6-17a), gives Eq. (7-61).',
      math: '\\begin{aligned}&\\nabla\\times\\nabla\\times\\mathbf{A}=\\mu\\mathbf{J}\\\\&\\qquad+\\mu\\epsilon\\frac{\\partial}{\\partial t}\\Big(-\\nabla V-\\frac{\\partial\\mathbf{A}}{\\partial t}\\Big)&&(7\\text{-}60)\\\\[6pt]&\\nabla^2\\mathbf{A}-\\mu\\epsilon\\frac{\\partial^2\\mathbf{A}}{\\partial t^2}=-\\mu\\mathbf{J}\\\\&\\qquad+\\nabla\\Big(\\nabla\\cdot\\mathbf{A}+\\mu\\epsilon\\frac{\\partial V}{\\partial t}\\Big)&&(7\\text{-}61)\\end{aligned}',
      show: ['src', 'A', 'B'],
      view: 'home',
    },
    {
      title: 'The Lorentz condition',
      text: 'The definition of a vector requires both its curl and its divergence. The curl of $\\mathbf{A}$ is designated $\\mathbf{B}$, but we are still at liberty to choose its divergence. The choice (7-62), the **Lorentz condition (or Lorentz gauge) for potentials**, makes the second term on the right of (7-61) vanish. For static fields it reduces to $\\nabla\\cdot\\mathbf{A}=0$, Eq. (6-20); it is consistent with the equation of continuity (Problem P.7-12).',
      math: '\\nabla\\cdot\\mathbf{A}+\\mu\\epsilon\\frac{\\partial V}{\\partial t}=0\\qquad(7\\text{-}62)',
    },
    {
      title: 'Wave equation for $\\mathbf{A}$',
      text: 'Eq. (7-63) is the **nonhomogeneous wave equation for vector potential** $\\mathbf{A}$. Its solutions represent waves travelling with a velocity $1/\\sqrt{\\mu\\epsilon}$; this becomes clear in Section 7-6, where the wave equations are solved.',
      math: '\\nabla^2\\mathbf{A}-\\mu\\epsilon\\frac{\\partial^2\\mathbf{A}}{\\partial t^2}=-\\mu\\mathbf{J}\\qquad(7\\text{-}63)',
      add: ['retard'],
      view: { position: [4.2, -5.6, 2.2], target: [0.5, -0.2, 0.2] },
    },
    {
      title: 'Wave equation for $V$',
      text: 'Substitute (7-57) in (7-53c): $-\\nabla\\cdot\\epsilon(\\nabla V+\\partial\\mathbf{A}/\\partial t)=\\rho$, which for a constant $\\epsilon$ gives (7-64); then use (7-62). This is the **nonhomogeneous wave equation for scalar potential** $V$. The Lorentz condition uncouples the wave equations for $\\mathbf{A}$ and $V$. Both reduce to Poisson\'s equations in static cases; so the static solutions (7-58) and (7-59) cannot be expected to solve them in time-varying situations without modification.',
      math: '\\begin{aligned}&\\nabla^2V+\\frac{\\partial}{\\partial t}(\\nabla\\cdot\\mathbf{A})=-\\frac{\\rho}{\\epsilon}&&(7\\text{-}64)\\\\ &\\nabla^2V-\\mu\\epsilon\\frac{\\partial^2V}{\\partial t^2}=-\\frac{\\rho}{\\epsilon}&&(7\\text{-}65)\\end{aligned}',
      show: ['src', 'EV', 'retard'],
    },
  ],
};
