// Lecture 7-3.1 — Integral form of Maxwell's equations (Cheng pp. 323–325, Table 7-2).
// Scene: four small set-ups, one per equation, in the order of Eqs. (7-54a…d):
//   Faraday (changing B through S → E around C), generalized Ampère (I and changing D through S → H around C),
//   Gauss (charge Q inside a closed S → outward D), and ∮B·ds = 0 (B lines of a current loop enter and leave S).
import { COLORS } from '../../engine/colors.js';
import { V } from '../../engine/math.js';
import { omegaT, animParam, oscArrow, ringArrows, carriers } from './_m-helpers.js';
import { cone } from '../ch6/_b-interface.js';

const PF = V(-1.55, 0, 1.15); // Faraday
const PA = V(1.55, 0, 1.15);  // Ampère
const PG = V(-1.55, 0, -1.2); // Gauss
const PM = V(1.55, 0, -1.2);  // no magnetic charge
const RC = 0.62;              // radius of the contours C
const RS = 0.56;              // radius of the closed surfaces

const at = (c, x, y, z) => c.clone().add(V(x, y, z));
const contour = (k, c) => k.group(
  k.line(k.circle(c, RC, [0, 0, 1], 96), { color: COLORS.amp, width: 3.5, dashed: true, dash: 0.08, gap: 0.05 }),
  k.disk(c, RC, [0, 0, 1], { color: COLORS.gauss, opacity: 0.2 }),
  k.label(at(c, RC * Math.cos(-2.2), RC * Math.sin(-2.2), 0), 'C', { color: COLORS.amp, offset: [-14, -10] }),
  k.label(at(c, -0.1, 0.25, 0), 'S', { color: COLORS.gauss, bg: 'none' }),
);
const title = (k, c, text) => k.label(at(c, 0, 0, 0.9), text, { plain: true, color: '#333', size: 16 });

const NAME = (t) => `\\color{#5c636a}{\\small\\text{${t}}}`;
const TABLE = '\\begin{array}{l}'
  + NAME("Faraday's law") + '\\\\ \\nabla\\times\\mathbf{E}=-\\dfrac{\\partial\\mathbf{B}}{\\partial t}\\\\ \\displaystyle\\oint_C\\mathbf{E}\\cdot d\\boldsymbol{\\ell}=-\\frac{d\\Phi}{dt}\\\\[10pt]'
  + NAME("Amp\\`ere's circuital law") + '\\\\ \\nabla\\times\\mathbf{H}=\\mathbf{J}+\\dfrac{\\partial\\mathbf{D}}{\\partial t}\\\\ \\displaystyle\\oint_C\\mathbf{H}\\cdot d\\boldsymbol{\\ell}=I+\\int_S\\frac{\\partial\\mathbf{D}}{\\partial t}\\cdot d\\mathbf{s}\\\\[10pt]'
  + NAME("Gauss's law") + '\\\\ \\nabla\\cdot\\mathbf{D}=\\rho\\\\ \\displaystyle\\oint_S\\mathbf{D}\\cdot d\\mathbf{s}=Q\\\\[10pt]'
  + NAME('No isolated magnetic charge') + '\\\\ \\nabla\\cdot\\mathbf{B}=0\\\\ \\displaystyle\\oint_S\\mathbf{B}\\cdot d\\mathbf{s}=0'
  + '\\end{array}';
// the two forms side by side, shown under each set-up in the Table 7-2 step
const PAIRS = [
  '\\nabla\\times\\mathbf{E}=-\\frac{\\partial\\mathbf{B}}{\\partial t}\\;\\;\\Leftrightarrow\\;\\;\\oint_C\\mathbf{E}\\cdot d\\boldsymbol{\\ell}=-\\frac{d\\Phi}{dt}',
  '\\nabla\\times\\mathbf{H}=\\mathbf{J}+\\frac{\\partial\\mathbf{D}}{\\partial t}\\;\\;\\Leftrightarrow\\;\\;\\oint_C\\mathbf{H}\\cdot d\\boldsymbol{\\ell}=I+\\int_S\\frac{\\partial\\mathbf{D}}{\\partial t}\\cdot d\\mathbf{s}',
  '\\nabla\\cdot\\mathbf{D}=\\rho\\;\\;\\Leftrightarrow\\;\\;\\oint_S\\mathbf{D}\\cdot d\\mathbf{s}=Q',
  '\\nabla\\cdot\\mathbf{B}=0\\;\\;\\Leftrightarrow\\;\\;\\oint_S\\mathbf{B}\\cdot d\\mathbf{s}=0',
];

export default {
  section: '7-3.1',
  title: "Integral Form of Maxwell's Equations",
  statement: `Maxwell's equations (7-53a–d) hold at every point in space. To explain phenomena involving finite objects with specified shapes and boundaries, convert them into **integral form**: integrate the two curl equations over an open surface $S$ bounded by a contour $C$ (Stokes's theorem), and the two divergence equations over a volume $V$ bounded by a closed surface $S$ (divergence theorem).

The scene shows one small set-up for each of the four integral equations.`,
  keyEquations: [
    { tex: '\\oint_C\\mathbf{E}\\cdot d\\boldsymbol{\\ell}=-\\int_S\\frac{\\partial\\mathbf{B}}{\\partial t}\\cdot d\\mathbf{s}', note: "Eq. (7-54a), Faraday's law — from $\\nabla\\times\\mathbf{E}=-\\partial\\mathbf{B}/\\partial t$ (7-53a)" },
    { tex: '\\oint_C\\mathbf{H}\\cdot d\\boldsymbol{\\ell}=\\int_S\\Big(\\mathbf{J}+\\frac{\\partial\\mathbf{D}}{\\partial t}\\Big)\\cdot d\\mathbf{s}', note: "Eq. (7-54b), Ampère's circuital law — from $\\nabla\\times\\mathbf{H}=\\mathbf{J}+\\partial\\mathbf{D}/\\partial t$ (7-53b)" },
    { tex: '\\oint_S\\mathbf{D}\\cdot d\\mathbf{s}=\\int_V\\rho\\,dv', note: "Eq. (7-54c), Gauss's law — from $\\nabla\\cdot\\mathbf{D}=\\rho$ (7-53c)" },
    { tex: '\\oint_S\\mathbf{B}\\cdot d\\mathbf{s}=0', note: 'Eq. (7-54d), no isolated magnetic charge — from $\\nabla\\cdot\\mathbf{B}=0$ (7-53d)' },
  ],
  params: [animParam],
  camera: { position: [0.8, -6.9, 3.6], target: [0, 0, -0.05] },

  build(k, p) {
    // ── (a) Faraday: B(t) ∝ sin ωt through S, E around C ∝ −dB/dt ──
    const fB = [[0, 0], ...[0.25, 0.75, 1.25, 1.75].map((f) => [0.34 * Math.cos(f * Math.PI), 0.34 * Math.sin(f * Math.PI)])]
      .map(([x, y], i) => oscArrow(k, at(PF, x, y, 0), [0, 0, 0.9], COLORS.B, { centred: true, head: 0.15, shaft: 0.024, label: i === 4 ? '\\mathbf{B}' : undefined, labelOffset: [14, 0] }));
    const fE = ringArrows(k, PF, RC, [0, 0, 1], COLORS.E, { n: 6, len: 0.42, phase: -1.2, label: '\\mathbf{E}', labelAt: 0, labelOffset: [0, -16] });
    const faraday = k.group(contour(k, PF), ...fB.map((a) => a.obj), fE.obj, title(k, PF, "Faraday's law"));

    // ── (b) Ampère: wire with i ∝ cos ωt and D ∝ sin ωt through S; H around C ∝ cos ωt ──
    const wire = k.cylinder(at(PA, 0, 0, -0.75), at(PA, 0, 0, 0.75), 0.03, { color: '#c8834a', metal: true });
    const aq = carriers(k, [at(PA, 0, 0, -0.75), at(PA, 0, 0, 0.75)], { size: 0.045, spacing: 0.2 });
    const aD = [0.25, 0.75, 1.25, 1.75].map((f) => [0.36 * Math.cos(f * Math.PI), 0.36 * Math.sin(f * Math.PI)])
      .map(([x, y], i) => oscArrow(k, at(PA, x, y, 0), [0, 0, 0.8], COLORS.D, { centred: true, head: 0.15, shaft: 0.024, label: i === 3 ? '\\mathbf{D}' : undefined, labelOffset: [14, 0] }));
    const aH = ringArrows(k, PA, RC, [0, 0, 1], COLORS.H, { n: 6, len: 0.42, phase: -1.2, label: '\\mathbf{H}', labelAt: 0, labelOffset: [0, -16] });
    const ampere = k.group(contour(k, PA), wire, aq.obj, k.label(at(PA, 0, 0, 0.75), 'I', { color: COLORS.J, offset: [12, 0] }),
      ...aD.map((a) => a.obj), aH.obj, title(k, PA, "Ampère's circuital law"));

    // ── (c) Gauss: +Q inside a closed surface, D outward ──
    const fib = [];
    const N = 12;
    for (let i = 0; i < N; i++) {
      const z = 1 - (2 * (i + 0.5)) / N, r = Math.sqrt(1 - z * z), ph = i * 2.39996 + 0.4;
      fib.push(V(r * Math.cos(ph), r * Math.sin(ph), z));
    }
    const gauss = k.group(
      k.sphere(PG, RS, { color: COLORS.gauss, opacity: 0.2 }),
      k.line(k.circle(PG, RS), { color: COLORS.gauss, width: 2 }),
      k.charge(PG, 1, { r: 0.1 }),
      k.label(PG, 'Q', { color: COLORS.pos, offset: [22, 16] }),
      ...fib.map((u, i) => k.arrow(PG.clone().addScaledVector(u, RS), u.clone().multiplyScalar(0.3), { color: COLORS.D, head: 0.12, shaft: 0.02, label: i === 8 ? '\\mathbf{D}' : undefined })),
      k.label(at(PG, RS * Math.cos(-2.3), RS * Math.sin(-2.3), 0), 'S', { color: COLORS.gauss, offset: [-12, -8] }),
      title(k, PG, "Gauss's law"),
    );

    // ── (d) ∮B·ds = 0: small current loop (dipole) inside S; its B lines enter and leave S ──
    const loopPts = k.circle(PM, 0.16, [0, 0, 1], 64);
    const lines = k.group();
    for (const phi of [0, Math.PI, Math.PI / 2, 1.5 * Math.PI]) {
      const e = V(Math.cos(phi), Math.sin(phi), 0);
      for (const r0 of [0.62, 1.0]) {
        const pts = [];
        for (let i = 0; i <= 160; i++) {
          const th = 0.02 + (Math.PI - 0.04) * (i / 160);
          const r = r0 * Math.sin(th) ** 2;
          if (r < 0.12) continue;
          pts.push(PM.clone().addScaledVector(e, r * Math.sin(th)).add(V(0, 0, r * Math.cos(th))));
        }
        // split where the line was cut at small r
        let seg = [pts[0]];
        const segs = [];
        for (let i = 1; i < pts.length; i++) {
          if (pts[i].distanceTo(pts[i - 1]) > 0.08) { segs.push(seg); seg = []; }
          seg.push(pts[i]);
        }
        segs.push(seg);
        const back = phi === Math.PI / 2;
        for (const s of segs) if (s.length > 1) lines.add(k.line(s, { color: COLORS.B, width: back ? 1.8 : 2.6, opacity: back ? 0.5 : 1 }));
        // arrowheads at the equator (B points −z outside the loop) and near the top
        for (const th of [Math.PI / 2, 0.3 * Math.PI]) {
          const r = r0 * Math.sin(th) ** 2;
          const pos = PM.clone().addScaledVector(e, r * Math.sin(th)).add(V(0, 0, r * Math.cos(th)));
          const dr = 2 * r0 * Math.sin(th) * Math.cos(th);
          const dir = e.clone().multiplyScalar(dr * Math.sin(th) + r * Math.cos(th)).add(V(0, 0, dr * Math.cos(th) - r * Math.sin(th)));
          lines.add(cone(k, pos, dir, 0.08, COLORS.B));
        }
      }
    }
    const mono = k.group(
      k.sphere(PM, RS, { color: COLORS.gauss, opacity: 0.2 }),
      k.line(k.circle(PM, RS), { color: COLORS.gauss, width: 2 }),
      k.wire(loopPts, { radius: 0.025, I: 1, closed: true, count: 6, speed: 0.3 }),
      lines,
      k.label(at(PM, 0.78, 0, 0.32), '\\mathbf{B}', { color: COLORS.B }),
      k.label(at(PM, RS * Math.cos(-2.3), RS * Math.sin(-2.3), 0), 'S', { color: COLORS.gauss, offset: [-12, -8] }),
      title(k, PM, 'No isolated magnetic charge'),
    );

    k.tick((dt, t) => {
      const ph = omegaT(t, p.anim), s = Math.sin(ph), c = Math.cos(ph);
      for (const a of fB) a.set(s);
      fE.set(-c);            // ∮E·dℓ = −dΦ/dt
      aq.set(0.1 * s);       // carriers move with ∫i dt
      for (const a of aD) a.set(s);
      aH.set(c);             // I + dΨ/dt ∝ cos ωt
    });

    const tbl = k.group(...[PF, PA, PG, PM].map((c, i) => k.label(at(c, 0, 0, -0.95), PAIRS[i], { color: '#222', size: 15 })));

    return { faraday, ampere, gauss, mono, tbl };
  },

  steps: [
    {
      title: 'From differential to integral form',
      text: 'Integrate both sides of the curl equations (7-53a, b) over an open surface $S$ with contour $C$ and apply Stokes\'s theorem. Integrate the divergence equations (7-53c, d) over a volume $V$ with a *closed* surface $S$ and use the divergence theorem.',
      math: '\\begin{aligned}\\int_S(\\nabla\\times\\mathbf{F})\\cdot d\\mathbf{s}&=\\oint_C\\mathbf{F}\\cdot d\\boldsymbol{\\ell}\\\\ \\int_V\\nabla\\cdot\\mathbf{F}\\,dv&=\\oint_S\\mathbf{F}\\cdot d\\mathbf{s}\\end{aligned}',
      show: ['faraday', 'ampere', 'gauss', 'mono'],
    },
    {
      title: "Faraday's law",
      text: 'The integral form of (7-53a) is the same as Eq. (7-2), an expression of Faraday\'s law of electromagnetic induction. The changing magnetic flux through $S$ produces an $\\mathbf{E}$ around $C$ (watch: $\\mathbf{E}$ is largest when $\\mathbf{B}$ changes fastest).',
      math: '\\oint_C\\mathbf{E}\\cdot d\\boldsymbol{\\ell}=-\\int_S\\frac{\\partial\\mathbf{B}}{\\partial t}\\cdot d\\mathbf{s}\\qquad(7\\text{-}54a)',
      show: ['faraday', 'ampere', 'gauss', 'mono'],
      focus: ['faraday'],
      view: { position: [-1.0, -3.9, 3.1], target: [-1.55, 0, 1.05] },
    },
    {
      title: "Ampère's circuital law, generalized (7-54b)",
      text: 'Eq. (7-54b) is a generalization of Ampère\'s circuital law, Eq. (6-78), which applies only to static magnetic fields. $\\mathbf{J}$ may consist of a convection current density $\\rho\\mathbf{u}$ and a conduction current density $\\sigma\\mathbf{E}$; the surface integral of $\\mathbf{J}$ is the current $I$ flowing through $S$. $\\mathbf{H}$ around $C$ is set by $I$ **and** by the changing $\\mathbf{D}$ through $S$.',
      math: '\\oint_C\\mathbf{H}\\cdot d\\boldsymbol{\\ell}=\\int_S\\Big(\\mathbf{J}+\\frac{\\partial\\mathbf{D}}{\\partial t}\\Big)\\cdot d\\mathbf{s}',
      show: ['faraday', 'ampere', 'gauss', 'mono'],
      focus: ['ampere'],
      view: { position: [2.1, -3.9, 3.1], target: [1.55, 0, 1.05] },
    },
    {
      title: "Gauss's law",
      text: 'Eq. (7-54c) is Gauss\'s law, which we used extensively in electrostatics; it remains the same in the time-varying case. The volume integral of $\\rho$ equals the total charge $Q$ enclosed in $S$.',
      math: '\\oint_S\\mathbf{D}\\cdot d\\mathbf{s}=\\int_V\\rho\\,dv=Q\\qquad(7\\text{-}54c)',
      show: ['faraday', 'ampere', 'gauss', 'mono'],
      focus: ['gauss'],
      view: { position: [-1.0, -4.0, 0.3], target: [-1.55, 0, -1.2] },
    },
    {
      title: 'No isolated magnetic charge',
      text: 'No particular law is associated with Eq. (7-54d). Comparing it with (7-54c), we conclude that there are no isolated magnetic charges: the total outward magnetic flux through any closed surface is zero. Every $\\mathbf{B}$ line of the current loop that enters $S$ also leaves it.',
      math: '\\oint_S\\mathbf{B}\\cdot d\\mathbf{s}=0\\qquad(7\\text{-}54d)',
      show: ['faraday', 'ampere', 'gauss', 'mono'],
      focus: ['mono'],
      view: { position: [2.1, -4.0, 0.3], target: [1.55, 0, -1.2] },
    },
    {
      title: "Table 7-2: Maxwell's equations",
      text: 'Both forms are collected in Table 7-2. In non-time-varying cases they simplify to the fundamental relations of Table 7-1 for the electrostatic and magnetostatic models. Example 7-5 applies (7-54b) with two different surfaces bounded by the same contour.',
      math: TABLE,
      show: '*',
      view: 'home',
      examples: ['7-5'],
    },
  ],
};
