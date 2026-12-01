// Lecture 7-2 — Introduction (7-1) and Faraday's law of electromagnetic induction: the fundamental postulate.
import { COLORS } from '../../engine/colors.js';
import { V } from '../../engine/math.js';
import { TAU, phaseAt, clockParams, cone, dynArrow, varFlow, ring, circulation, timePlot, COPPER } from './_f-helpers.js';

const A = 0.8;            // radius of the region where B(t) exists (scene)
const RC = 1.3;           // radius of the contour / loop
const RINGS = [0.45, RC, 2.0];

/** E_φ of a uniform B(t) a_z confined to r < A, in units of dB/dt (Faraday): −r/2 inside, −A²/2r outside. */
const Ephi = (r) => (r < A ? -r / 2 : -(A * A) / (2 * r));

export default {
  section: '7-2',
  title: "Faraday's Law of Electromagnetic Induction",
  bookPage: 307,
  statement: `**7-1 Introduction.** In electrostatics $\\mathbf{E}$ and $\\mathbf{D}$, and in magnetostatics $\\mathbf{B}$ and $\\mathbf{H}$, form separate and independent pairs (Table 7-1). In the time-varying case a changing magnetic field gives rise to an electric field, and vice versa, so the curl equations must be modified.

**7-2.** Faraday (1831) found that a current is induced in a conducting loop when the magnetic flux linking the loop changes. We start from a fundamental postulate, $\\nabla\\times\\mathbf{E}=-\\partial\\mathbf{B}/\\partial t$, and derive the integral forms of Faraday's law from it.

In the scene $\\mathbf{B}=\\mathbf{a}_zB_0\\sin\\omega t$ exists only inside the cylinder $r<a$ (as inside a long solenoid); the orange circles are the induced $\\mathbf{E}$. The animation is slowed down.`,
  keyEquations: [
    { tex: '\\nabla\\times\\mathbf{E}=0,\\quad\\nabla\\cdot\\mathbf{D}=\\rho,\\quad\\mathbf{D}=\\epsilon\\mathbf{E}', note: 'Table 7-1, electrostatic model — Eqs. (3-5), (3-98), (3-102)' },
    { tex: '\\nabla\\cdot\\mathbf{B}=0,\\quad\\nabla\\times\\mathbf{H}=\\mathbf{J},\\quad\\mathbf{H}=\\frac{1}{\\mu}\\mathbf{B}', note: 'Table 7-1, magnetostatic model — Eqs. (6-6), (6-76), (6-80b)' },
    { tex: '\\nabla\\times\\mathbf{E}=-\\frac{\\partial\\mathbf{B}}{\\partial t}', note: 'Eq. (7-1), fundamental postulate for electromagnetic induction' },
    { tex: '\\oint_C\\mathbf{E}\\cdot d\\boldsymbol{\\ell}=-\\int_S\\frac{\\partial\\mathbf{B}}{\\partial t}\\cdot d\\mathbf{s}', note: 'Eq. (7-2), any surface $S$ with bounding contour $C$' },
  ],
  params: [...clockParams(60)],
  camera: { position: [3.9, -5.6, 3.35], target: [0.1, 0, 0.62] },

  build(k, p) {
    // ── static models (Table 7-1) ──
    const xs = -2.1, xm = 2.1;
    const qpos = V(xs, 0, 0.3);
    const Earr = [];
    const nE = 12;
    for (let i = 0; i < nE; i++) {
      const zz = 1 - (2 * (i + 0.5)) / nE, rr = Math.sqrt(1 - zz * zz), ph = i * 2.39996;
      const d = V(rr * Math.cos(ph), rr * Math.sin(ph), zz);
      Earr.push(k.arrow(qpos.clone().addScaledVector(d, 0.24), d.clone().multiplyScalar(0.55), { color: COLORS.E, head: 0.14, shaft: 0.02 }));
    }
    const wirePts = [V(xm, 0, -1.4), V(xm, 0, 1.6)];
    const Bc = k.group();
    for (const z of [-0.7, 0.15, 1.0]) {
      Bc.add(k.line(ring(0.5, z, 64, [xm, 0]), { color: COLORS.B, width: 2.6 }));
      for (const t of [0.4, 2.5, 4.6]) Bc.add(cone(k, V(xm + 0.5 * Math.cos(t), 0.5 * Math.sin(t), z), V(-Math.sin(t), Math.cos(t), 0), 0.1, COLORS.B));
    }
    const statics = k.group(
      k.charge(qpos, 1, { r: 0.15 }), ...Earr,
      k.label([xs, 0, 1.45], '\\text{electrostatics}', { color: '#333', size: 15 }),
      k.label([xs, 0, -1.2], '\\nabla\\times\\mathbf{E}=0,\\ \\nabla\\cdot\\mathbf{D}=\\rho', { color: COLORS.E }),
      k.cylinder(wirePts[0], wirePts[1], 0.05, { color: COPPER, metal: true }), Bc,
      k.flow([V(xm + 0.055, 0, -1.4), V(xm + 0.055, 0, 1.6)], { I: 1, count: 8, size: 0.045, speed: 0.5 }),
      k.label([xm, 0, 1.85], '\\text{magnetostatics}', { color: '#333', size: 15 }),
      k.label([xm + 0.2, 0, 0.55], '\\mathbf{B}', { color: COLORS.B, offset: [40, 0] }),
      k.label([xs + 0.5, 0, 0.75], '\\mathbf{E}', { color: COLORS.E, offset: [16, 8] }),
      k.label([xm, 0, -1.65], '\\nabla\\cdot\\mathbf{B}=0,\\ \\nabla\\times\\mathbf{H}=\\mathbf{J}', { color: COLORS.B }),
    );

    // ── electromagnetostatic field: steady current in a conductor ──
    const RCd = 0.38;
    const emsB = k.group();
    for (const z of [-0.6, 0.6]) {
      emsB.add(k.line(ring(0.75, z, 80), { color: COLORS.B, width: 2.6 }));
      for (const t of [0.3, 2.4, 4.5]) emsB.add(cone(k, V(0.75 * Math.cos(t), 0.75 * Math.sin(t), z), V(-Math.sin(t), Math.cos(t), 0), 0.11, COLORS.B));
    }
    const ems = k.group(
      k.cylinder([0, 0, -1.5], [0, 0, 1.5], RCd, { color: COLORS.conductor, opacity: 0.32, metal: true }),
      ...[-0.25, 0.25].flatMap((x) => [-0.9, 0.1].map((z) => k.arrow([x * 0.8, -0.05, z], [0, 0, 0.75], { color: COLORS.E, head: 0.16, shaft: 0.028 }))),
      k.flow([V(0.12, 0.12, -1.5), V(0.12, 0.12, 1.5)], { I: 1, count: 7, size: 0.04, speed: 0.5 }),
      emsB,
      k.label([0.2, 0, 1.0], '\\mathbf{E},\\ \\mathbf{J}=\\sigma\\mathbf{E}', { color: COLORS.E, offset: [60, 0] }),
      k.label([0.75, 0, -0.6], '\\mathbf{B}', { color: COLORS.B, offset: [18, -12] }),
      k.label([0, 0, -1.85], '\\text{conductor, steady current}', { color: '#555', size: 15 }),
    );

    // ── the time-varying field region ──
    const Bpos = [V(0, 0, 0), ...[0, 1, 2, 3, 4, 5].map((i) => V(0.5 * Math.cos((i * TAU) / 6 + 0.3), 0.5 * Math.sin((i * TAU) / 6 + 0.3), 0))];
    const Barrows = Bpos.map(() => dynArrow(k, COLORS.B, { shaft: 0.03, head: 0.2 }));
    const Blabel = k.label([0, 0, 1.25], '\\mathbf{B}(t)', { color: COLORS.B, offset: [30, 0] });
    const Bregion = k.group(
      ...Barrows.map((a) => a.obj),
      k.line(ring(A, 1.1, 80), { color: COLORS.B, width: 1.6, dashed: true, dash: 0.08, gap: 0.06, opacity: 0.7 }),
      k.line(ring(A, -1.1, 80), { color: COLORS.B, width: 1.6, dashed: true, dash: 0.08, gap: 0.06, opacity: 0.7 }),
      k.label([A, 0, -1.1], 'r<a', { color: COLORS.B, offset: [22, -8], size: 14 }),
      Blabel,
    );
    const rings = RINGS.map((r, i) => circulation(k, r, 0, { n: r < 1 ? 4 : r < 1.5 ? 6 : 8, color: COLORS.E, phase: 0.25 * i, width: 2.5 }));
    const Eind = k.group(...rings.map((c) => c.obj), k.label([RINGS[2] * Math.cos(-0.9), RINGS[2] * Math.sin(-0.9), 0], '\\mathbf{E}', { color: COLORS.E, offset: [18, -10] }));

    // Faraday's experiment: a conducting loop with induced current
    const loopPts = ring(RC, 0, 120);
    const fl = varFlow(k, loopPts, { count: 18, size: 0.05 });
    const loop = k.group(
      k.tube(loopPts, { radius: 0.035, color: COPPER, closed: true }), fl.obj,
      k.label([RC * Math.cos(-1.1), RC * Math.sin(-1.1), 0], '\\text{conducting loop}', { color: '#8a4b12', offset: [40, -16], size: 15 }),
    );

    // a test charge carried once around the closed E line
    const q = k.charge([RC, 0, 0], 1, { r: 0.09 });
    const work = k.group(q, k.label([-RC, 0, 0], '\\oint_C\\mathbf{E}\\cdot d\\boldsymbol{\\ell}\\neq0', { color: '#333', offset: [-70, 18] }));

    // contour, surface, right-hand rule
    const dls = [0.6, 2.2, 3.9, 5.3].map((t) => k.arrow(V(RC * Math.cos(t), RC * Math.sin(t), 0), V(-Math.sin(t), Math.cos(t), 0).multiplyScalar(0.42), { color: COLORS.diff, head: 0.13, shaft: 0.02 }));
    const contour = k.group(
      k.line(ring(RC, 0.005, 120), { color: COLORS.amp, width: 4, dashed: true, dash: 0.1, gap: 0.06 }),
      ...dls,
      k.label([RC * Math.cos(0.6), RC * Math.sin(0.6), 0], 'd\\boldsymbol{\\ell}', { color: COLORS.diff, offset: [20, 16] }),
      k.label([RC * Math.cos(3.6), RC * Math.sin(3.6), 0], 'C', { color: COLORS.amp, offset: [-22, 0] }),
    );
    const surface = k.group(
      k.disk([0, 0, -0.004], RC, [0, 0, 1], { color: COLORS.gauss, opacity: 0.22 }),
      k.arrow([0.95, 0.35, 0], [0, 0, 0.75], { color: COLORS.normal, label: 'd\\mathbf{s}', head: 0.14, shaft: 0.022, labelOffset: [16, 0] }),
      k.label([-0.85, -0.5, 0], 'S', { color: COLORS.gauss, offset: [-6, -12] }),
      k.line(ring(0.16, 0.42, 40, [0.95, 0.35]).slice(0, 34), { color: '#333', width: 2.5 }),
      cone(k, V(0.95 + 0.16 * Math.cos(TAU * 33 / 40), 0.35 + 0.16 * Math.sin(TAU * 33 / 40), 0.42), V(-Math.sin(TAU * 33 / 40), Math.cos(TAU * 33 / 40), 0), 0.07, '#333'),
      k.label([0.95, 0.35, 0.42], '\\text{right-hand rule}', { color: '#333', size: 14, offset: [78, 0] }),
    );

    // time plot of B and −∂B/∂t
    const plot = timePlot(k, {
      origin: [-1.2, 1.0, 1.85], ex: [0.81, 0.59, 0], ey: [0, 0, 1], w: 2.2, h: 0.4,
      curves: [
        { f: (x) => Math.sin(x), color: COLORS.B, label: 'B' },
        { f: (x) => -Math.cos(x), color: COLORS.E, label: '-\\partial B/\\partial t', labelOffset: [34, 14] },
      ],
    });

    const update = (wt) => {
      const b = Math.sin(wt), db = Math.cos(wt);
      Barrows.forEach((a, i) => a.set(Bpos[i].clone().add(V(0, 0, -0.8 * b)), V(0, 0, 1.6 * b)));
      Blabel.position.set(0, 0, 0.8 * b + 0.25 * Math.sign(b || 1));
      RINGS.forEach((r, i) => rings[i].set((0.55 * Ephi(r) * db) / Math.abs(Ephi(A))));
      plot.set(wt);
    };
    let sq = 0;
    update(phaseAt(0, p));
    k.tick((dt, t) => {
      const wt = phaseAt(t, p);
      update(wt);
      // induced current in the loop follows E_φ(RC) ∝ −cos ωt (counter-clockwise > 0)
      fl.advance((dt * 0.9 * Ephi(RC) * Math.cos(wt)) / Math.abs(Ephi(A)));
      sq += dt * 0.7;
      q.position.set(RC * Math.cos(sq) - RC, RC * Math.sin(sq), 0);
    });

    return { axes: k.axes({ length: 1.0, origin: [-3.0, -1.6, -1.4] }), statics, ems, Bregion, Eind, loop, work, contour, surface, plot: plot.obj };
  },

  steps: [
    {
      title: 'Static models (Table 7-1)',
      text: 'Electrostatics: $\\mathbf{E}$ and $\\mathbf{D}$, with the constitutive relation $\\mathbf{D}=\\epsilon\\mathbf{E}$. Magnetostatics: $\\mathbf{B}$ and $\\mathbf{H}$, with $\\mathbf{H}=\\mathbf{B}/\\mu$ (linear and isotropic media). In the static case the two pairs are separate and independent.',
      math: '\\begin{array}{ll}\\nabla\\times\\mathbf{E}=0 & \\nabla\\cdot\\mathbf{B}=0\\\\ \\nabla\\cdot\\mathbf{D}=\\rho & \\nabla\\times\\mathbf{H}=\\mathbf{J}\\end{array}',
      show: ['statics'],
    },
    {
      title: 'Electromagnetostatic field',
      text: 'In a conducting medium static $\\mathbf{E}$ and $\\mathbf{B}$ can both exist: the static $\\mathbf{E}$ drives a steady current $\\mathbf{J}=\\sigma\\mathbf{E}$, which gives rise to a static $\\mathbf{B}$. Still, $\\mathbf{E}$ is found from the static charges or potentials alone — $\\mathbf{B}$ is a consequence and does not enter the calculation of $\\mathbf{E}$.',
      show: ['ems'],
    },
    {
      title: "Faraday's discovery (1831)",
      text: 'A current is induced in a conducting loop when the magnetic flux linking the loop changes. The amber dots show the induced current: it reverses as $\\mathbf{B}(t)$ grows and shrinks. In time-varying fields $\\mathbf{E}$ and $\\mathbf{B}$ are no longer independent: the two curl equations of Table 7-1 must be modified — they lead to Maxwell’s equations.',
      show: ['Bregion', 'loop', 'plot'],
    },
    {
      title: 'Fundamental postulate',
      text: 'Instead of starting from the experimental law for a finite loop, we postulate the point relation (as we did in Chapters 3 and 6). It holds at every point, in free space or in a material medium — no conductor is needed. Here the orange circles are the $\\mathbf{E}$ produced by the changing $\\mathbf{B}$.',
      math: '\\boxed{\\nabla\\times\\mathbf{E}=-\\frac{\\partial\\mathbf{B}}{\\partial t}}\\qquad(7\\text{-}1)',
      show: ['Bregion', 'Eind', 'plot'],
    },
    {
      title: 'E is nonconservative',
      text: 'The lines of this $\\mathbf{E}$ close on themselves. A charge carried once around such a line gains energy, so $\\oint\\mathbf{E}\\cdot d\\boldsymbol{\\ell}\\neq0$: the electric field in a region of time-varying magnetic flux density is **nonconservative** and cannot be expressed as the gradient of a scalar potential.',
      math: '\\oint_C\\mathbf{E}\\cdot d\\boldsymbol{\\ell}\\neq0\\;\\Rightarrow\\;\\mathbf{E}\\neq-\\nabla V',
      add: ['work'],
      dim: ['Bregion'],
    },
    {
      title: "Integral form: Stokes's theorem",
      text: 'Take the surface integral of both sides of Eq. (7-1) over an open surface $S$ and apply Stokes’s theorem. The direction of $d\\boldsymbol{\\ell}$ around $C$ and of $d\\mathbf{s}$ on $S$ are tied by the **right-hand rule**. Eq. (7-2) is valid for any surface $S$ with bounding contour $C$, whether or not a physical circuit exists around $C$.',
      math: '\\oint_C\\mathbf{E}\\cdot d\\boldsymbol{\\ell}=-\\int_S\\frac{\\partial\\mathbf{B}}{\\partial t}\\cdot d\\mathbf{s}\\qquad(7\\text{-}2)',
      show: ['Bregion', 'Eind', 'contour', 'surface'],
      dim: ['Eind'],
      view: { position: [3.6, -5.6, 4.6], target: [0.4, 0, 0] },
    },
    {
      title: 'Static limit — and what comes next',
      text: 'With no time variation, $\\partial\\mathbf{B}/\\partial t=0$, Eqs. (7-1) and (7-2) reduce to the electrostatic Eqs. (3-5) and (3-8). Next we treat separately: a **stationary circuit** in a time-varying $\\mathbf{B}$ (7-2.1), a **moving conductor** in a static $\\mathbf{B}$ (7-2.3) and a **moving circuit** in a time-varying $\\mathbf{B}$ (7-2.4).',
      math: '\\frac{\\partial\\mathbf{B}}{\\partial t}=0:\\quad\\nabla\\times\\mathbf{E}=0,\\qquad\\oint_C\\mathbf{E}\\cdot d\\boldsymbol{\\ell}=0',
      show: ['Bregion', 'Eind', 'contour', 'surface'],
      view: 'home',
    },
  ],
};
