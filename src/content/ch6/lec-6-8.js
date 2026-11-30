// Lecture 6-8 — Magnetic circuits.
import { COLORS } from '../../engine/colors.js';
import { V, fmtSI, fmt, MU0 } from '../../engine/math.js';
import { resistor, source, helix, plot2D, COPPER } from './_a-helpers.js';

const XO = 1.1, ZO = 0.8, W = 0.3, D = 0.3; // mean-path half sizes, leg width, depth
const LF = 0.3; // core length ℓf (m) used for the load line
const BS = 1.5, H0 = 600; // illustrative B–H curve B = Bs tanh(H/H0) + μ0H
const Bcurve = (H) => BS * Math.tanh(H / H0) + MU0 * H;

function operating(p) {
  const lg = p.lg * 1e-3;
  const line = (H) => (MU0 * p.NI) / lg - MU0 * (LF / lg) * H;
  let a = 0, b = p.NI / LF;
  for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (Bcurve(m) - line(m) > 0) b = m; else a = m; }
  const H = (a + b) / 2;
  return { H, B: Bcurve(H), line, lg };
}

export default {
  section: '6-8',
  title: 'Magnetic Circuits',
  statement: `Windings carrying currents around ferromagnetic cores (transformers, generators, motors, relays …) form **magnetic circuits**. The high-permeability core guides the flux, just as a wire guides the current in an electric circuit. The analysis rests on $\\nabla\\cdot\\mathbf{B}=0$ and $\\nabla\\times\\mathbf{H}=\\mathbf{J}$.

**Analogy** (magnetic → electric): mmf $\\mathcal{V}_m=NI$ → emf $\\mathcal{V}$; flux $\\Phi$ → current $I$; reluctance $\\mathcal{R}$ → resistance $R$; permeability $\\mu$ → conductivity $\\sigma$.`,
  keyEquations: [
    { tex: '\\nabla\\cdot\\mathbf{B}=0,\\qquad \\nabla\\times\\mathbf{H}=\\mathbf{J}', note: 'basic magnetostatics equations' },
    { tex: '\\oint_C\\mathbf{H}\\cdot d\\boldsymbol{\\ell}=NI=\\mathcal{V}_m', note: '$\\mathcal{V}_m\\,(=NI)$ ≡ magnetomotive force (mmf), in ampere-turns' },
    { tex: '\\begin{gathered}\\Phi=\\frac{\\mathcal{V}_m}{\\mathcal{R}_f+\\mathcal{R}_g}\\\\[4pt] \\mathcal{R}_f=\\frac{\\ell_f}{\\mu S},\\quad \\mathcal{R}_g=\\frac{\\ell_g}{\\mu_0S}\\end{gathered}', note: 'reluctances of the ferromagnetic core and of the air gap (H⁻¹); from Ex. 6-10' },
    { tex: 'H_g\\ell_g+H_f\\ell_f=NI_o,\\qquad B_f=B_g', note: 'the two conditions of a practical problem (no leakage); they give the load line $B_f+\\mu_0\\frac{\\ell_f}{\\ell_g}H_f=\\frac{\\mu_0}{\\ell_g}NI_o$' },
    { tex: '\\sum_jN_jI_j=\\sum_k\\mathcal{R}_k\\Phi_k', note: 'around any closed path (similar to KVL)' },
    { tex: '\\sum_j\\Phi_j=0', note: 'from $\\nabla\\cdot\\mathbf{B}=0$ (similar to KCL)' },
  ],
  params: [
    { id: 'NI', label: 'NI', min: 100, max: 1500, step: 10, value: 600, unit: '\\text{A·t}' },
    { id: 'lg', label: '\\ell_g', min: 0.2, max: 3, step: 0.05, value: 1, unit: '\\text{mm}' },
  ],
  camera: { position: [1.3, -8.4, 1.0], target: [1.3, 0, 0] },

  build(k, p) {
    const h = W / 2, y0 = -D / 2 - 0.01;
    const gap = Math.max(0.04, p.lg * 0.08);
    const mat = { color: COLORS.core };
    const core = k.group(
      k.box([-XO - h, -D / 2, -ZO - h], [-XO + h, D / 2, ZO + h], mat),
      k.box([XO - h, -D / 2, gap / 2], [XO + h, D / 2, ZO + h], mat),
      k.box([XO - h, -D / 2, -ZO - h], [XO + h, D / 2, -gap / 2], mat),
      k.box([-XO + h, -D / 2, ZO - h], [XO - h, D / 2, ZO + h], mat),
      k.box([-XO + h, -D / 2, -ZO - h], [XO - h, D / 2, -ZO + h], mat),
      k.label(V(XO + h + 0.25, y0, 0), '\\ell_g', { color: '#333' }),
      k.label(V(0, y0, -ZO - h - 0.25), '\\mu,\\ S', { color: '#6d4c41' }),
    );
    const pts = helix([-XO, 0, -0.45], [-XO, 0, 0.45], 0.24, 9, 22);
    const coil = k.group(
      k.line(pts, { color: COPPER, width: 3 }),
      k.flow(pts, { count: 18, size: 0.03, speed: 0.6 }),
      k.line([pts[0], pts[0].clone().add(V(-0.5, 0, 0))], { color: COPPER, width: 3 }),
      k.line([pts[pts.length - 1], pts[pts.length - 1].clone().add(V(-0.5, 0, 0))], { color: COPPER, width: 3 }),
      k.label(V(-XO - 0.75, 0, 0), 'N,\\ I', { color: COLORS.J }),
    );
    const rect = (dx) => {
      const x0 = -XO + dx, x1 = XO - dx, z1 = ZO - dx, z0 = -ZO + dx;
      return [[x0, z0], [x0, z1], [x1, z1], [x1, z0], [x0, z0]].map((q) => V(q[0], y0 - 0.01, q[1]));
    };
    const C = k.group(
      k.line(rect(0), { color: COLORS.amp, width: 3, dashed: true, dash: 0.08, gap: 0.05 }),
      k.label(V(0, y0, ZO - 0.32), 'C:\\ \\oint_C\\mathbf{H}\\cdot d\\boldsymbol{\\ell}=NI', { color: COLORS.amp }),
    );
    const flux = k.group(
      ...[-0.08, 0.08].map((d) => k.line(rect(d), { color: COLORS.B, width: 2.4 })),
      ...[[-XO, 0.3, 0, 1], [0, ZO, 1, 0], [XO, -0.4, 0, -1], [0, -ZO, -1, 0]].map(([x, z, ux, uz]) => k.arrow(V(x - 0.1 * ux, y0 - 0.03, z - 0.1 * uz), V(0.25 * ux, 0, 0.25 * uz), { color: COLORS.B, head: 0.14, shaft: 0.03 })),
      k.label(V(0.3, y0, -ZO + 0.38), '\\Phi', { color: COLORS.B }),
    );
    const neg = k.group();
    for (const s of [1, -1]) neg.add(k.line(k.curve((u) => [XO + s * (h + 0.04 + 0.16 * Math.sin(Math.PI * u)), y0 - 0.02, -gap / 2 - 0.12 + (gap + 0.24) * u], 0, 1, 24), { color: COLORS.B, width: 2, dashed: true, dash: 0.04, gap: 0.03 }));
    neg.add(k.line(k.curve((u) => [-XO + h + 0.55 * Math.sin(Math.PI * u), y0 - 0.02, -0.4 + 0.8 * u], 0, 1, 30), { color: COLORS.B, width: 2, dashed: true, dash: 0.04, gap: 0.03 }));
    neg.add(k.line(k.curve((u) => [-XO - h - 0.45 * Math.sin(Math.PI * u), y0 - 0.02, -0.55 + 1.1 * u], 0, 1, 30), { color: COLORS.B, width: 2, dashed: true, dash: 0.04, gap: 0.03 }));
    neg.add(k.label(V(XO + 0.55, y0, 0.3), '\\text{fringing}', { color: COLORS.B, size: 14 }));
    neg.add(k.label(V(-XO + 0.75, y0, 0.35), '\\text{leakage}', { color: COLORS.B, size: 14 }));

    // equivalent circuit, to the right of the core
    const cx = 3.55, xl = cx - 0.5, xr = cx + 0.5;
    const wire = (q) => k.line(q.map((a) => V(a[0], y0, a[1])), { color: '#333', width: 3 });
    const circ = k.group(
      wire([[xl, 0.25], [xl, 0.8], [xr, 0.8], [xr, 0.55]]),
      resistor(k, [xr, y0, 0.55], [xr, y0, 0], { label: '\\mathcal{R}_f', labelSide: 0.32 }),
      resistor(k, [xr, y0, 0], [xr, y0, -0.55], { label: '\\mathcal{R}_g', labelSide: 0.32 }),
      wire([[xr, -0.55], [xr, -0.8], [xl, -0.8], [xl, -0.25]]),
      source(k, [xl, y0, 0], 0.25, { label: '\\mathcal{V}_m=NI', labelSide: -0.65 }),
      k.arrow(V(xl + 0.25, y0, 0.8), V(0.3, 0, 0), { color: COLORS.B, head: 0.12, shaft: 0.02, label: '\\Phi', labelOffset: [0, 14] }),
    );

    // load line on the B–H plane
    const op = operating(p);
    const Hm = 2600, Bm = 2.0;
    const pl = plot2D(k, { origin: [-0.6, 2.2], w: 3.4, h: 2.0, x: [0, Hm], v: [0, Bm], xlabel: 'H_f\\ (\\mathrm{A/m})', vlabel: 'B_f\\ (\\mathrm{T})', vlabelColor: COLORS.B });
    pl.curve(Bcurve, 0, Hm, { color: COLORS.B, width: 4 });
    pl.curve(op.line, 0, Math.min(Hm, p.NI / LF), { color: COLORS.amp, width: 3 });
    pl.dot(op.H, op.B, '#c92a2a', 0.05);
    for (const v of [0.5, 1, 1.5, 2]) pl.tickV(v, String(v));
    for (const x of [1000, 2000]) pl.tickX(x, String(x));
    pl.group.add(k.label(pl.P(op.H, op.B).add(V(-0.15, 0, 0.3)), '\\text{operating point}', { color: '#c92a2a', size: 14 }));
    pl.group.add(k.label(pl.P(2100, Bcurve(2100) + 0.15), 'B\\text{–}H\\ \\text{curve}', { color: COLORS.B, size: 14 }));
    pl.group.add(k.label(pl.P(Math.min(Hm, p.NI / LF) * 0.72, op.line(Math.min(Hm, p.NI / LF) * 0.72) + 0.22), '\\text{load line, slope }-\\mu_0\\ell_f/\\ell_g', { color: COLORS.amp, size: 14 }));

    return { core, coil, C, flux, neg, circ, load: pl.group };
  },

  steps: [
    {
      title: 'A winding on a ferromagnetic core',
      text: 'Magnetic circuit problems: finding $\\mathbf{B}$ and $\\mathbf{H}$ in the various parts of a circuit, caused by windings carrying currents around ferromagnetic cores (transformers, generators, …). Here the core (permeability $\\mu$, section $S$) has a narrow air gap $\\ell_g$. Basic magnetostatics equations:',
      math: '\\nabla\\cdot\\mathbf{B}=0,\\qquad\\nabla\\times\\mathbf{H}=\\mathbf{J}',
      show: ['core', 'coil'],
      view: { position: [0, -5.6, 0.6], target: [0, 0, 0] },
    },
    {
      title: 'Magnetomotive force',
      text: 'In Ampère’s circuital law, choose the closed path $C$ to enclose the $N$ turns of a winding carrying the current $I$ that excites the magnetic circuit. $\\mathcal{V}_m\\,(=NI)$ is the magnetomotive force; it is measured in ampere-turns — it is not a force.',
      math: '\\oint_C\\mathbf{H}\\cdot d\\boldsymbol{\\ell}=NI=\\mathcal{V}_m',
      add: ['C'],
    },
    {
      title: 'Flux and reluctance',
      text: 'From Example 6-10 (toroid with an air gap, $\\ell_f=2\\pi r_o-\\ell_g$): the core guides the flux like a wire guides current. $\\ell_f$ is the length of the ferromagnetic core; $\\mathcal{R}_f$ and $\\mathcal{R}_g$ are the reluctances of the core and of the gap, in series (Fig. 6-14).',
      math: '\\begin{gathered}\\Phi=\\frac{\\mathcal{V}_m}{\\mathcal{R}_f+\\mathcal{R}_g}\\\\[4pt] \\mathcal{R}_f=\\frac{2\\pi r_o-\\ell_g}{\\mu S}=\\frac{\\ell_f}{\\mu S},\\qquad\\mathcal{R}_g=\\frac{\\ell_g}{\\mu_0S}\\end{gathered}',
      show: ['core', 'coil', 'flux', 'circ'],
      view: 'home',
    },
    {
      title: 'Why exact analysis is very difficult',
      text: '(1) **Leakage fluxes** from the main flux paths, since $\\mu_{\\text{air}}\\neq0$. (2) **Fringing effects**: the flux lines spread at the air gap. (3) The permeability of ferromagnetic materials depends on the magnetic field intensity (nonlinear $B$–$H$ curve).',
      show: ['core', 'coil', 'flux', 'neg'],
      view: { position: [0, -5.6, 0.6], target: [0, 0, 0] },
    },
    {
      title: 'Two conditions: the load line',
      text: 'To avoid these problems in a practical problem, two conditions must be satisfied: (1) Ampère’s law along the core and the gap; (2) no leakage flux, so the flux in the core and in the gap is the same. Together they give a straight line in the $B$–$H$ plane; its intersection with the $B$–$H$ curve is the operating point. Change $NI$ and $\\ell_g$.',
      math: '\\begin{gathered}H_g\\ell_g+H_f\\ell_f=NI_o,\\qquad B_f=B_g \\\\[4pt] B_f=\\mu_0H_g\\;\\Rightarrow\\;B_f+\\mu_0\\frac{\\ell_f}{\\ell_g}H_f=\\frac{\\mu_0}{\\ell_g}NI_o\\end{gathered}',
      show: ['load'],
      view: { position: [1.1, -6.0, 3.2], target: [1.1, 0, 3.2] },
    },
    {
      title: 'Kirchhoff’s laws for magnetic circuits',
      text: 'Since $\\Phi=\\mathcal{V}_m/(\\mathcal{R}_f+\\mathcal{R}_g)$ is analogous to $I=\\mathcal{V}/(R_f+R_g)$, for any closed path in a magnetic circuit we may write an equation similar to KVL. Similarly, $\\nabla\\cdot\\mathbf{B}=0$ leads to an equation similar to KCL. Example 6-11 uses both.',
      math: '\\sum_jN_jI_j=\\sum_k\\mathcal{R}_k\\Phi_k,\\qquad\\sum_j\\Phi_j=0',
      show: ['core', 'coil', 'flux', 'circ'],
      view: 'home',
    },
  ],

  results(p) {
    const op = operating(p);
    return [
      { label: '\\ell_f', value: `${LF * 100}\\,\\text{cm}` },
      { label: 'B_f', value: fmtSI(op.B, 'T') },
      { label: 'H_f', value: fmtSI(op.H, 'A/m') },
      { label: '\\mu_r=B_f/\\mu_0H_f', value: fmt(op.B / (MU0 * op.H), 3) },
      { label: 'H_g\\ell_g/NI', value: fmt((op.B / MU0) * op.lg / p.NI, 3) },
    ];
  },
};
