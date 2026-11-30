// Lecture 5-3 — Electromotive force and Kirchhoff's voltage law.
import { COLORS } from '../../engine/colors.js';
import { V, fmt } from '../../engine/math.js';
import { battery, resistor, fence, balls, EI_COLOR } from './_helpers.js';
import { colormap, normalize } from '../../engine/colormap.js';

const XL = -2, XR = 2, YB = -1.3, YT = 1.3; // circuit rectangle in the plane z = 0
const BY = 0.6; // battery 1 spans y ∈ [−BY, BY] on the left side

/** The closed path C (direction of positive I), as segments with their element. */
function pathSegments(p) {
  return [
    { a: [XL, YB], b: [XL, -BY], kind: 'wire' },
    { a: [XL, -BY], b: [XL, BY], kind: 'emf', v: p.V1, name: '\\mathcal{V}_1' },
    { a: [XL, BY], b: [XL, YT], kind: 'wire' },
    { a: [XL, YT], b: [-0.6, YT], kind: 'wire' },
    { a: [-0.6, YT], b: [0.6, YT], kind: 'R', R: p.R1, name: 'R_1' },
    { a: [0.6, YT], b: [XR, YT], kind: 'wire' },
    { a: [XR, YT], b: [XR, 0.5], kind: 'wire' },
    { a: [XR, 0.5], b: [XR, -0.5], kind: 'R', R: p.R2, name: 'R_2' },
    { a: [XR, -0.5], b: [XR, YB], kind: 'wire' },
    { a: [XR, YB], b: [1.0, YB], kind: 'wire' },
    { a: [1.0, YB], b: [0.6, YB], kind: 'emf', v: p.V2, name: '\\mathcal{V}_2' },
    { a: [0.6, YB], b: [-0.2, YB], kind: 'wire' },
    { a: [-0.2, YB], b: [-1.2, YB], kind: 'R', R: p.R3, name: 'R_3' },
    { a: [-1.2, YB], b: [XL, YB], kind: 'wire' },
  ];
}

export default {
  section: '5-3',
  title: "Electromotive Force and Kirchhoff's Voltage Law",
  statement: `The electrostatic field is conservative, $\\oint_C\\mathbf{E}\\cdot d\\boldsymbol{\\ell}=0$. With $\\mathbf{J}=\\sigma\\mathbf{E}$ this gives $\\oint_C\\frac1\\sigma\\mathbf{J}\\cdot d\\boldsymbol{\\ell}=0$: **a steady current cannot be maintained in a closed circuit by an electrostatic field.** Charges that collide and dissipate energy must be driven by a *nonconservative* source — a battery, generator, thermocouple, photovoltaic cell — acting as an **impressed field** $\\mathbf{E}_i$.

Change the emfs and resistances and walk around the loop on the potential "fence".`,
  keyEquations: [
    { tex: '\\mathcal{V}=\\int_2^1\\mathbf{E}_i\\cdot d\\boldsymbol{\\ell}=-\\int_2^1\\mathbf{E}\\cdot d\\boldsymbol{\\ell}', note: 'emf ≡ measure of the strength of the nonconservative source (V); integrals inside the source' },
    { tex: '\\mathcal{V}=\\oint_C(\\mathbf{E}+\\mathbf{E}_i)\\cdot d\\boldsymbol{\\ell}=\\oint_C\\frac1\\sigma\\mathbf{J}\\cdot d\\boldsymbol{\\ell}=RI', note: 'source connected to a resistor ($\\sigma$, $\\ell$, uniform $S$, $J=I/S$)' },
    { tex: '\\sum_j\\mathcal{V}_j=\\sum_kR_kI_k\\quad(\\mathrm{V})', note: 'Kirchhoff’s voltage law' },
  ],
  params: [
    { id: 'V1', label: '\\mathcal{V}_1', min: 1, max: 12, step: 0.5, value: 9, unit: '\\text{V}' },
    { id: 'V2', label: '\\mathcal{V}_2', min: -6, max: 6, step: 0.5, value: 3, unit: '\\text{V}' },
    { id: 'R1', label: 'R_1', min: 1, max: 10, step: 0.5, value: 2, unit: '\\Omega' },
    { id: 'R2', label: 'R_2', min: 1, max: 10, step: 0.5, value: 4, unit: '\\Omega' },
    { id: 'R3', label: 'R_3', min: 1, max: 10, step: 0.5, value: 6, unit: '\\Omega' },
  ],
  camera: { position: [-1.2, -6.4, 4.8], target: [0, 0, 0.4] },

  build(k, p) {
    const I = (p.V1 + p.V2) / (p.R1 + p.R2 + p.R3);

    // ── battery 1, drawn as a box with electrodes 1 (+, top) and 2 (−, bottom) ──
    const bw = 0.42;
    const bat = k.group(
      // thin electrolyte case (so the field arrows inside keep their colour), solid electrodes
      k.box([XL - bw, -BY + 0.06, -0.3], [XL + bw, BY - 0.06, 0.3], { color: '#ced4da', opacity: 0.2, edges: '#adb5bd' }),
      k.box([XL - bw, BY - 0.06, -0.32], [XL + bw, BY, 0.32], { color: COLORS.pos, rough: 0.4 }),
      k.box([XL - bw, -BY, -0.32], [XL + bw, -BY + 0.06, 0.32], { color: COLORS.neg, rough: 0.4 }),
      k.label([XL - bw - 0.25, BY, 0.3], '1\\ (+)', { color: COLORS.pos }),
      k.label([XL - bw - 0.25, -BY, 0.3], '2\\ (-)', { color: COLORS.neg }),
    );
    const plus = [], minus = [];
    for (const x of [-0.25, 0, 0.25]) for (const z of [-0.18, 0.18]) { plus.push([XL + x, BY - 0.13, z]); minus.push([XL + x, -BY + 0.13, z]); }
    const fields = k.group(
      balls(k, plus, { r: 0.05, color: COLORS.pos }), balls(k, minus, { r: 0.05, color: COLORS.neg }),
      k.arrow([XL - 0.16, -0.38, 0.1], [0, 0.76, 0], { color: EI_COLOR, label: '\\mathbf{E}_i', head: 0.15, shaft: 0.03, labelOffset: [-20, 0] }),
      k.arrow([XL + 0.16, 0.38, 0.1], [0, -0.76, 0], { color: COLORS.E, label: '\\mathbf{E}', head: 0.15, shaft: 0.03, labelOffset: [20, 0] }),
    );
    // outside path from 1 to 2 (open circuit)
    const out = k.curve((t) => [XL - bw - 0.05 - 0.9 * Math.sin(Math.PI * t), BY * Math.cos(Math.PI * t), 0], 0, 1, 60);
    const outside = k.group(
      k.line(out, { color: COLORS.amp, width: 3.5, dashed: true }),
      k.arrow(out[30], [0, -0.3, 0], { color: COLORS.amp, head: 0.13, shaft: 0.018 }),
      k.label(out[30].clone().add(V(-0.35, 0, 0)), '\\int_1^2\\mathbf{E}\\cdot d\\boldsymbol{\\ell}', { color: COLORS.amp }),
    );

    // ── the rest of the circuit ──
    const segs = pathSegments(p);
    const wires = [], parts = [];
    for (const s of segs) {
      const a = [...s.a, 0], b = [...s.b, 0];
      if (s.kind === 'wire') wires.push(k.line([a, b], { color: '#343a40', width: 3 }));
      if (s.kind === 'R') {
        const vertical = s.a[0] === s.b[0];
        parts.push(resistor(k, a, b, { perp: vertical ? [1, 0, 0] : [0, 1, 0], label: s.name, labelOffset: vertical ? [0.45, 0, 0] : [0, 0.4, 0] }));
      }
      if (s.kind === 'emf' && s.name !== '\\mathcal{V}_1') {
        const c = [(s.a[0] + s.b[0]) / 2, YB, 0];
        const b2 = battery(k, c, { dir: [-1, 0, 0], perp: [0, 1, 0], gap: 0.14, lead: 0.13, size: 0.42, label: s.name, labelOffset: [0, -0.05, 0] });
        parts.push(b2.group);
      }
    }
    const circuit = k.group(...wires, ...parts, k.label([XL - bw - 0.3, 0, 0], '\\mathcal{V}_1', { color: '#343a40' }));

    // current: dots along C, speed ∝ I
    const loop = [];
    for (const s of segs) loop.push(V(...s.a, 0.0));
    loop.push(V(XL, YB, 0));
    const flow = k.group(
      k.flow(loop, { color: COLORS.J, size: 0.05, speed: 0.12 * I, count: 34 }),
      k.arrow([-1.5, YT + 0.3, 0], [Math.sign(I || 1) * 0.5, 0, 0], { color: COLORS.J, label: 'I', head: 0.14, shaft: 0.025 }),
    );

    // ── potential "fence" along C: V = 0 at terminal 2 of battery 1 ──
    const pts = [], vals = [];
    let Vc = 0;
    for (const s of segs) {
      const n = s.kind === 'wire' ? 2 : 12;
      const dV = s.kind === 'emf' ? s.v : s.kind === 'R' ? -s.R * I : 0;
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1);
        if (i === 0 && pts.length) continue;
        pts.push(V(s.a[0] + (s.b[0] - s.a[0]) * u, s.a[1] + (s.b[1] - s.a[1]) * u, 0));
        vals.push(Vc + dV * u);
      }
      Vc += dV;
    }
    const vmin = Math.min(0, ...vals), vmax = Math.max(...vals);
    const hs = 1.8 / Math.max(vmax - vmin, 1e-6);
    const cols = vals.map((v) => '#' + colormap('potential', 0.15 + 0.85 * normalize(v, [vmin, vmax])).getHexString());
    const tops = pts.map((q, i) => q.clone().add(V(0, 0, vals[i] * hs)));
    const fenceL = k.group(
      fence(pts, vals.map((v) => v * hs), cols, { opacity: 0.6 }),
      k.line(tops, { color: '#1d3a8a', width: 4 }),
    );
    // annotate rises and drops
    Vc = 0;
    for (const s of segs) {
      const dV = s.kind === 'emf' ? s.v : s.kind === 'R' ? -s.R * I : 0;
      if (s.kind !== 'wire') {
        const m = V((s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2, (Vc + dV / 2) * hs + 0.28);
        const tex = s.kind === 'emf' ? `${dV >= 0 ? '+' : ''}${fmt(dV)}\\,\\text{V}` : `-${fmt(-dV)}\\,\\text{V}`;
        fenceL.add(k.label(m, tex, { color: s.kind === 'emf' ? EI_COLOR : '#c92a2a', size: 15 }));
      }
      Vc += dV;
    }

    return { bat, fields, outside, circuit, flow, fence: fenceL };
  },

  steps: [
    {
      title: 'Inside a battery',
      text: 'Chemical action piles up $+$ charge on electrode 1 and $-$ charge on electrode 2. These charges produce an electrostatic field $\\mathbf{E}$, inside and outside. With no current, the net force on the carriers vanishes: inside, $\\mathbf{E}$ is equal and opposite to the impressed field $\\mathbf{E}_i$.',
      show: ['bat', 'fields'],
      view: { position: [-1.7, -1.3, 3.3], target: [-2.0, 0, 0] },
    },
    {
      title: 'Electromotive force',
      text: 'The emf is a measure of the strength of the nonconservative source: the line integral of $\\mathbf{E}_i$ from the negative to the positive electrode, inside the source. It is measured in volts — it is *not* a force.',
      math: '\\mathcal{V}=\\int_2^1\\mathbf{E}_i\\cdot d\\boldsymbol{\\ell}=-\\int_2^1\\mathbf{E}\\cdot d\\boldsymbol{\\ell}\\quad(\\text{inside})',
    },
    {
      title: 'The emf as a voltage rise',
      text: 'The electrostatic $\\mathbf{E}$ is conservative, so the integral outside from 1 to 2 cancels the one inside.',
      math: '\\begin{gathered}\\oint_C\\mathbf{E}\\cdot d\\boldsymbol{\\ell}=\\int_1^2\\mathbf{E}\\cdot d\\boldsymbol{\\ell}+\\int_2^1\\mathbf{E}\\cdot d\\boldsymbol{\\ell}=0\\\\[4pt] \\mathcal{V}=\\int_1^2\\mathbf{E}\\cdot d\\boldsymbol{\\ell}=V_{12}=V_1-V_2\\end{gathered}',
      add: ['outside'],
      view: { position: [-2.3, -1.5, 3.9], target: [-2.4, 0, 0] },
    },
    {
      title: 'Close the circuit',
      text: 'Now the *total* field drives the current: $\\mathbf{E}_i$ exists only inside the source, $\\mathbf{E}$ everywhere. Integrating $\\mathbf{E}+\\mathbf{E}_i=\\mathbf{J}/\\sigma$ around $C$, only $\\mathbf{E}_i$ survives on the left.',
      math: '\\begin{gathered}\\mathbf{J}=\\sigma(\\mathbf{E}+\\mathbf{E}_i)\\\\[4pt] \\mathcal{V}=\\oint_C(\\mathbf{E}+\\mathbf{E}_i)\\cdot d\\boldsymbol{\\ell}=\\oint_C\\frac1\\sigma\\mathbf{J}\\cdot d\\boldsymbol{\\ell}=RI\\end{gathered}',
      show: ['bat', 'fields', 'circuit', 'flow'],
      view: { position: [0, -4.6, 6.4], target: [0, 0, 0] },
    },
    {
      title: 'Kirchhoff’s voltage law',
      text: 'Walk around $C$ on the potential fence (height $=V$): it rises by $\\mathcal{V}_j$ across each source and drops by $R_kI_k$ across each resistor (ideal wires and sources: no drop). Back at the start the net change is zero. Make $\\mathcal{V}_2$ negative: that source now opposes the current.',
      math: '\\sum_j\\mathcal{V}_j=\\sum_kR_kI_k\\quad(\\mathrm{V})',
      show: ['bat', 'circuit', 'flow', 'fence'],
      view: { position: [-1.2, -6.4, 4.8], target: [0, 0, 0.4] },
    },
  ],

  results(p) {
    const I = (p.V1 + p.V2) / (p.R1 + p.R2 + p.R3);
    return [
      { label: 'I=\\dfrac{\\mathcal{V}_1+\\mathcal{V}_2}{R_1+R_2+R_3}', value: `${fmt(I)}\\ \\mathrm{A}` },
      { label: 'R_1I,\\ R_2I,\\ R_3I', value: `${fmt(p.R1 * I)},\\ ${fmt(p.R2 * I)},\\ ${fmt(p.R3 * I)}\\ \\mathrm{V}` },
      { label: '\\textstyle\\sum\\mathcal{V}_j-\\sum R_kI_k', value: '0' },
    ];
  },
};
