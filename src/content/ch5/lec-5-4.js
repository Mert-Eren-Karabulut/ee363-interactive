// Lecture 5-4 — Equation of continuity, Kirchhoff's current law, relaxation time.
import { COLORS } from '../../engine/colors.js';
import { V, fmtSI, EPS0 } from '../../engine/math.js';
import { particles, plot2D, rng } from './_helpers.js';

const RS = 1.2; // radius of the volume / conducting sphere
const TAU = 1.1; // relaxation time in animation seconds
const CYCLE = 5.5; // animation cycle, in units of τ

// σ (S/m) and ε_r of a few materials (copper and hard rubber as in Cheng; the others typical values)
const MATERIALS = {
  cu: { name: 'copper', sigma: 5.8e7, er: 1 },
  sea: { name: 'sea water', sigma: 4, er: 72 },
  water: { name: 'distilled water', sigma: 2e-4, er: 80 },
  rubber: { name: 'hard rubber', sigma: 1e-15, er: 3 },
};

/** Random point in a ball of radius r. */
const inBall = (rnd, r) => {
  for (;;) {
    const p = V(2 * rnd() - 1, 2 * rnd() - 1, 2 * rnd() - 1);
    if (p.lengthSq() <= 1) return p.multiplyScalar(r);
  }
};

export default {
  section: '5-4',
  title: "Equation of Continuity and Kirchhoff's Current Law",
  statement: `**Conservation of charge**: charge can be neither created nor destroyed. If a net current flows out of a closed surface $S$, the charge inside must decrease at the same rate. This gives the equation of continuity, and for steady currents Kirchhoff's current law.

Combined with Ohm's law it also tells how fast a charge placed inside a conductor disappears to its surface: the **relaxation time** $\\tau=\\epsilon/\\sigma$. Choose a material to compare.`,
  keyEquations: [
    { tex: '\\nabla\\cdot\\mathbf{J}=-\\frac{\\partial\\rho}{\\partial t}', note: 'equation of continuity (A/m³)' },
    { tex: '\\nabla\\cdot\\mathbf{J}=0,\\qquad \\sum_jI_j=0', note: 'steady currents; Kirchhoff’s current law (A)' },
    { tex: '\\rho=\\rho_0e^{-(\\sigma/\\epsilon)t},\\qquad \\tau=\\frac{\\epsilon}{\\sigma}', note: 'charge density inside a conductor; relaxation time (s)' },
  ],
  params: [
    { id: 'mat', type: 'select', title: 'Material (relaxation time)', options: Object.entries(MATERIALS).map(([value, m]) => ({ value, label: m.name })), value: 'cu' },
  ],
  camera: { position: [2.6, -5.6, 2.2], target: [0, 0, 0] },

  build(k, p) {
    const rnd = rng(21);

    // ── A: a volume V losing charge through S ──
    const nA = 70;
    const startA = Array.from({ length: nA }, () => inBall(rnd, 0.95 * RS));
    const cloud = particles(k, nA, (i, t, out) => {
      const u = (t % 6) / 6; // the cloud expands and leaves the volume, then restarts
      out.copy(startA[i]).multiplyScalar(Math.exp(1.25 * u));
      return out.length() < 2.2;
    }, { r: 0.05, color: COLORS.pos });
    const Jarrows = [];
    for (let i = 0; i < 14; i++) {
      const zc = 1 - (2 * (i + 0.5)) / 14, rr = Math.sqrt(1 - zc * zc), ph = i * 2.4;
      const n = V(rr * Math.cos(ph), rr * Math.sin(ph), zc);
      Jarrows.push(k.arrow(n.clone().multiplyScalar(RS), n.clone().multiplyScalar(0.5), { color: COLORS.J, head: 0.13, shaft: 0.025 }));
    }
    const volume = k.group(
      k.sphere([0, 0, 0], RS, { color: COLORS.gauss, opacity: 0.16 }),
      cloud, ...Jarrows,
      k.label([RS * 0.75, -RS * 0.75, RS * 0.75], 'S', { color: COLORS.gauss }),
      k.label([-0.25, -0.2, -0.35], 'V,\\ Q(t)', { color: '#c92a2a' }),
      k.label([1.1, -1.1, 1.35], '\\mathbf{J}', { color: '#b35900' }),
    );

    // ── B: a junction (KCL) ──
    const I = [3, 1, -2.5, -1.5]; // + into the node
    const dirs = [V(-1, 0, 0), V(0, 1, 0), V(1, 0, 0), V(0, -1, 0)];
    const jparts = [k.sphere([0, 0, 0], 0.09, { color: '#343a40' }), k.sphere([0, 0, 0], 0.55, { color: COLORS.gauss, opacity: 0.18 })];
    dirs.forEach((d, j) => {
      const far = d.clone().multiplyScalar(2.2);
      jparts.push(k.wire([far, V(0, 0, 0)], { radius: 0.045, I: Math.sign(I[j]), speed: 0.25 * Math.abs(I[j]), count: 7 }));
      jparts.push(k.label(d.clone().multiplyScalar(1.5).add(V(0, 0, 0.3)), `I_${j + 1}=${I[j] > 0 ? '' : ''}${Math.abs(I[j])}\\,\\text{A}\\ ${I[j] > 0 ? '\\text{in}' : '\\text{out}'}`, { color: '#8a5a2b', size: 15 }));
    });
    const junction = k.group(...jparts, k.label([0.5, 0.5, 0.55], 'S', { color: COLORS.gauss }));

    // ── C: relaxation of a charge placed inside a conductor ──
    const nC = 90;
    const startC = Array.from({ length: nC }, () => inBall(rnd, 0.9 * RS));
    const tSwitch = Array.from({ length: nC }, () => -Math.log(1 - 0.999 * rnd())); // in units of τ (exponential)
    const relaxCloud = particles(k, nC, (i, t, out) => {
      const s = (t / TAU) % CYCLE; // time in units of τ
      const q = startC[i];
      const surf = q.clone().normalize().multiplyScalar(RS * 1.0);
      const u = Math.min(1, Math.max(0, (s - tSwitch[i]) / 0.25));
      out.copy(q).lerp(surf, u);
    }, { r: 0.05, color: COLORS.pos });
    const plot = plot2D(k, {
      o: [RS + 0.6, 0, -0.8], ex: [1, 0, 0], ey: [0, 0, 1], w: 1.9, h: 1.6,
      curves: [{ pts: Array.from({ length: 61 }, (_, i) => [i / 60, Math.exp((-CYCLE * i) / 60)]), color: '#c92a2a', label: '\\rho/\\rho_0=e^{-t/\\tau}', labelAt: [0.5, 0.42], labelOffset: [0, 0] }],
      xLabel: 't/\\tau', ticks: [{ at: [1 / CYCLE, 0], tex: '1', offset: [0, -14] }, { at: [0, Math.exp(-1)], tex: '1/e', offset: [-18, 0] }, { at: [0, 1], tex: '1', offset: [-14, 0] }],
    });
    const marker = k.sphere([0, 0, 0], 0.06, { color: '#c92a2a' });
    const at = plot.userData.at;
    k.tick((dt, t) => { const s = (t / TAU) % CYCLE; marker.position.copy(at(s / CYCLE, Math.exp(-s))); });
    const guide = k.group(
      k.line([at(1 / CYCLE, 0), at(1 / CYCLE, Math.exp(-1)), at(0, Math.exp(-1))], { color: '#868e96', width: 1.5, dashed: true }),
    );
    const relax = k.group(
      k.sphere([0, 0, 0], RS, { color: '#c8834a', opacity: 0.22 }),
      relaxCloud, plot, marker, guide,
      k.label([0, 0, RS + 0.3], '\\text{conductor } (\\sigma,\\epsilon)', { color: '#8a5a2b' }),
    );

    return { volume, junction, relax };
  },

  steps: [
    {
      title: 'Charge leaving a volume',
      text: 'Principle of conservation of charge: electric charges may not be created or destroyed; all charges at rest or in motion must be accounted for at all times. The current leaving the region is the total outward flux of $\\mathbf{J}$ through $S$; the charge $Q$ inside $V$ must decrease at the same rate.',
      math: 'I=\\oint_S\\mathbf{J}\\cdot d\\mathbf{s}=-\\frac{dQ}{dt}=-\\frac{d}{dt}\\int_V\\rho\\,dv',
      show: ['volume'],
      view: { position: [2.6, -5.6, 2.2], target: [0, 0, 0] },
    },
    {
      title: 'Equation of continuity',
      text: 'Use the divergence theorem on the left, and move $d/dt$ inside (it becomes $\\partial/\\partial t$: $\\rho$ depends also on position). The volume is arbitrary, so the integrands are equal.',
      math: '\\begin{gathered}\\int_V\\nabla\\cdot\\mathbf{J}\\,dv=-\\int_V\\frac{\\partial\\rho}{\\partial t}dv\\\\[4pt] \\nabla\\cdot\\mathbf{J}=-\\frac{\\partial\\rho}{\\partial t}\\quad(\\mathrm{A/m^3})\\end{gathered}',
    },
    {
      title: 'Steady currents: Kirchhoff’s current law',
      text: 'For steady currents $\\partial\\rho/\\partial t=0$: $\\mathbf{J}$ is solenoidal, its streamlines close on themselves. Around a junction, what flows in flows out.',
      math: '\\begin{gathered}\\nabla\\cdot\\mathbf{J}=0,\\qquad\\oint_S\\mathbf{J}\\cdot d\\mathbf{s}=0\\\\[4pt] \\sum_jI_j=0\\quad(\\mathrm{A})\\end{gathered}',
      show: ['junction'],
      view: { position: [1.2, -3.6, 4.4], target: [0, 0, 0] },
    },
    {
      title: 'Charge placed inside a conductor',
      text: 'Combine Ohm’s law (constant $\\sigma$) with the continuity equation, and use $\\nabla\\cdot\\mathbf{E}=\\rho/\\epsilon$. The excess charge flows to the surface; the density inside decays exponentially, everywhere at the same rate.',
      math: '\\begin{gathered}\\sigma\\nabla\\cdot\\mathbf{E}=-\\frac{\\partial\\rho}{\\partial t}\\;\\Rightarrow\\;\\frac{\\partial\\rho}{\\partial t}+\\frac{\\sigma}{\\epsilon}\\rho=0\\\\[4pt] \\rho=\\rho_0e^{-(\\sigma/\\epsilon)t}\\quad(\\mathrm{C/m^3})\\end{gathered}',
      show: ['relax'],
      view: { position: [1.6, -7.2, 1.0], target: [1.15, 0, 0] },
    },
    {
      title: 'Relaxation time',
      text: 'After $\\tau$ the density has dropped to $1/e$ (36.8 %) of its initial value. For copper $\\tau\\approx1.52\\times10^{-19}$ s: in practice $\\rho=0$ inside a conductor (Section 3-6). For a good insulator $\\tau$ is hours or days — choose *hard rubber*.',
      math: '\\tau=\\frac{\\epsilon}{\\sigma}\\quad(\\mathrm{s})',
      view: { position: [1.6, -7.2, 1.0], target: [1.15, 0, 0] },
    },
  ],

  results(p) {
    const m = MATERIALS[p.mat];
    const tau = (m.er * EPS0) / m.sigma;
    const nice = tau > 3600 ? `${(tau / 3600).toFixed(1)}\\ \\text{h}` : fmtSI(tau, 's');
    return [
      { label: '\\sigma', value: `${m.sigma.toExponential(2).replace(/e\+?(-?\d+)/, '\\times10^{$1}')}\\ \\mathrm{S/m}` },
      { label: '\\epsilon_r', value: String(m.er) },
      { label: '\\tau=\\epsilon/\\sigma', value: tau < 1e-15 ? `${tau.toExponential(2).replace(/e\+?(-?\d+)/, '\\times10^{$1}')}\\ \\mathrm{s}` : nice },
    ];
  },
};
