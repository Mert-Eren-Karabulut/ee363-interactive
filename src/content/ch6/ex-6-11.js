// Example 6-11 (Cheng, solved in the slides) — three-leg core with two windings: flux in the centre leg.
import { COLORS } from '../../engine/colors.js';
import { V, fmtSI, fmt, MU0 } from '../../engine/math.js';
import { resistor, source, circArrow, helix, COPPER } from './_a-helpers.js';

const XO = 1.35, ZT = 0.85, W = 0.3, D = 0.3; // mean-path half width / height, leg width, depth (1 unit = 10 cm)
const UNIT = 0.1; // metres per scene unit
const CX = 4.3; // centre of the equivalent circuit

function solve(p) {
  const xc = p.xc;
  const l1 = (2 * (xc + XO) + 2 * ZT) * UNIT, l2 = (2 * (XO - xc) + 2 * ZT) * UNIT, l3 = 2 * ZT * UNIT;
  const Sc = W * D * UNIT * UNIT;
  const mu = p.mur * MU0;
  const R1 = l1 / (mu * Sc), R2 = l2 / (mu * Sc), R3 = l3 / (mu * Sc);
  const F1 = p.F1, F2 = p.F2;
  const Dn = R1 * R2 + R1 * R3 + R2 * R3;
  const P1 = (R2 * F1 + R1 * F2) / Dn; // centre leg, downward (P1 → P2)
  const P2 = (R3 * F1 - (R1 + R3) * F2) / Dn; // outer loop flux
  return { l1, l2, l3, Sc, R1, R2, R3, P1, P2, left: P1 + P2, right: -P2 }; // left / right legs: upward
}

export default {
  id: '6-11',
  section: '6-8',
  title: 'Three-leg core with two windings',
  source: 'slides',
  statement: `Consider the magnetic circuit in Fig. 6-15(a). Steady currents $I_1$ and $I_2$ flow in windings of $N_1$ and $N_2$ turns, respectively, on the outside legs of the ferromagnetic core. The core has a cross-sectional area $S_c$ and a permeability $\\mu$. Determine the magnetic flux in the center leg.

Live values: core $30\\times20$ cm (mean path), $S_c=9\\ \\mathrm{cm^2}$. Move the centre leg with $x_c$.`,
  params: [
    { id: 'F1', label: 'N_1I_1', min: 0, max: 1000, step: 10, value: 500, unit: '\\text{A·t}' },
    { id: 'F2', label: 'N_2I_2', min: -1000, max: 1000, step: 10, value: 300, unit: '\\text{A·t}' },
    { id: 'mur', label: '\\mu_r', min: 200, max: 5000, step: 50, value: 1000 },
    { id: 'xc', label: 'x_c', min: -0.6, max: 0.6, step: 0.01, value: 0, hint: 'centre-leg position (×10 cm)' },
  ],
  camera: { position: [0, -6.2, 0.4], target: [0, 0, 0] },

  build(k, p) {
    const s = solve(p);
    const xc = p.xc, h = W / 2, y0 = -D / 2 - 0.01;
    const mat = { color: COLORS.core };
    const core = k.group(
      k.box([-XO - h, -D / 2, -ZT - h], [-XO + h, D / 2, ZT + h], mat),
      k.box([XO - h, -D / 2, -ZT - h], [XO + h, D / 2, ZT + h], mat),
      k.box([xc - h, -D / 2, -ZT + h], [xc + h, D / 2, ZT - h], mat),
      k.box([-XO + h, -D / 2, ZT - h], [XO - h, D / 2, ZT + h], mat),
      k.box([-XO + h, -D / 2, -ZT - h], [XO - h, D / 2, -ZT + h], mat),
    );
    // windings: right-handed helix bottom → top, so positive N I drives flux upward in its leg
    const coil = (x, F, lbl) => {
      const pts = helix([x, 0, -0.45], [x, 0, 0.45], 0.24, 9, 22);
      const g = k.group(k.line(pts, { color: COPPER, width: 3 }));
      if (Math.abs(F) > 0) g.add(k.flow(pts, { I: Math.sign(F), count: 18, size: 0.03, speed: 0.6 }));
      const side = x < 0 ? -1 : 1;
      g.add(k.line([pts[0], pts[0].clone().add(V(side * 0.5, 0, 0))], { color: COPPER, width: 3 }));
      g.add(k.line([pts[pts.length - 1], pts[pts.length - 1].clone().add(V(side * 0.5, 0, 0))], { color: COPPER, width: 3 }));
      g.add(k.label(V(x + side * 0.85, 0, 0.45), lbl[0], { color: COLORS.J }));
      g.add(k.label(V(x + side * 0.85, 0, -0.45), lbl[0], { color: COLORS.J }));
      g.add(k.label(V(x, y0 - 0.3, 0.66), lbl[1], { color: COPPER }));
      return g;
    };
    const coils = k.group(coil(-XO, p.F1, ['I_1', 'N_1']), coil(XO, p.F2, ['I_2', 'N_2']));
    // mean paths ℓ1, ℓ2, ℓ3 with junctions P1, P2
    const dash = (pts, col) => k.line(pts.map((q) => V(q[0], y0, q[1])), { color: col, width: 2.2, dashed: true, dash: 0.07, gap: 0.05 });
    const paths = k.group(
      dash([[xc, ZT], [-XO, ZT], [-XO, -ZT], [xc, -ZT]], '#333'),
      dash([[xc, ZT], [XO, ZT], [XO, -ZT], [xc, -ZT]], '#333'),
      dash([[xc, ZT], [xc, -ZT]], '#333'),
      k.label(V((xc - XO) / 2, y0, ZT + 0.28), '\\ell_1', { color: '#222' }),
      k.label(V((xc + XO) / 2, y0, ZT + 0.28), '\\ell_2', { color: '#222' }),
      k.label(V(xc + 0.22, y0, 0.3), '\\ell_3', { color: '#222' }),
      k.sphere(V(xc, y0, ZT), 0.045, { color: '#222' }), k.label(V(xc, y0, ZT + 0.28), 'P_1', { color: '#222' }),
      k.sphere(V(xc, y0, -ZT), 0.045, { color: '#222' }), k.label(V(xc, y0, -ZT - 0.28), 'P_2', { color: '#222' }),
    );
    // leg fluxes (arrow length ∝ |Φ|)
    const mx = Math.max(Math.abs(s.left), Math.abs(s.P1), Math.abs(s.right), 1e-12);
    const legArrow = (x, phiUp, lbl, lp) => {
      const L = 0.15 + 0.75 * (Math.abs(phiUp) / mx);
      const g = k.group();
      if (Math.abs(phiUp) / mx > 0.01) g.add(k.arrow(V(x, y0 - 0.17, -Math.sign(phiUp) * L / 2), V(0, 0, Math.sign(phiUp) * L), { color: COLORS.B, head: 0.17, shaft: 0.05 }));
      g.add(k.label(V(lp[0], y0 - 0.1, lp[1]), lbl, { color: COLORS.B, size: 16 }));
      return g;
    };
    const flux = k.group(
      legArrow(-XO, s.left, '\\Phi_1+\\Phi_2', [-XO + 0.55, -0.55]),
      legArrow(xc, -s.P1, '\\Phi_1', [xc + 0.35, -0.3]),
      legArrow(XO, s.right, '-\\Phi_2', [XO - 0.5, -0.55]),
    );

    // equivalent circuit (Fig. 6-15b)
    const xL = CX - 1.0, xM = CX, xR = CX + 1.0, zt = 0.95, zb = -0.95;
    const wire = (pts) => k.line(pts.map((q) => V(q[0], y0, q[1])), { color: '#333', width: 3 });
    const circ = k.group(
      wire([[xL, zt], [xR, zt]]), wire([[xL, zb], [xR, zb]]),
      wire([[xL, zt], [xL, 0.75]]), resistor(k, [xL, y0, 0.75], [xL, y0, 0.15], { label: '\\mathcal{R}_1', labelSide: -0.32 }), wire([[xL, 0.15], [xL, -0.2]]),
      source(k, [xL, y0, -0.45], 0.22, { label: 'N_1I_1', labelSide: -0.55 }), wire([[xL, -0.67], [xL, zb]]),
      wire([[xM, zt], [xM, 0.45]]), resistor(k, [xM, y0, 0.45], [xM, y0, -0.45], { label: '\\mathcal{R}_3', labelSide: 0.3 }), wire([[xM, -0.45], [xM, zb]]),
      wire([[xR, zt], [xR, 0.75]]), resistor(k, [xR, y0, 0.75], [xR, y0, 0.15], { label: '\\mathcal{R}_2', labelSide: 0.32 }), wire([[xR, 0.15], [xR, -0.2]]),
      source(k, [xR, y0, -0.45], 0.22, { label: 'N_2I_2', labelSide: 0.55 }), wire([[xR, -0.67], [xR, zb]]),
      k.label(V(xM, y0, zt + 0.22), 'P_1', { color: '#222' }), k.label(V(xM, y0, zb - 0.22), 'P_2', { color: '#222' }),
    );
    const ox0 = xL + 0.14, ox1 = xR - 0.14, oz1 = zt - 0.14, oz0 = -0.35, rr = 0.15;
    const outer = [V(ox0, y0 - 0.02, oz0), V(ox0, y0 - 0.02, oz1 - rr)];
    for (let i = 0; i <= 8; i++) { const a = Math.PI - (i / 8) * (Math.PI / 2); outer.push(V(ox0 + rr + rr * Math.cos(a), y0 - 0.02, oz1 - rr + rr * Math.sin(a))); }
    for (let i = 0; i <= 8; i++) { const a = Math.PI / 2 - (i / 8) * (Math.PI / 2); outer.push(V(ox1 - rr + rr * Math.cos(a), y0 - 0.02, oz1 - rr + rr * Math.sin(a))); }
    outer.push(V(ox1, y0 - 0.02, oz0 + 0.2), V(ox1, y0 - 0.02, oz0));
    const meshes = k.group(
      circArrow(k, V(CX - 0.5, y0 - 0.02, 0.05), 0.3, { ccw: false, color: COLORS.B, label: '\\Phi_1', from: 0.6 * Math.PI, to: 2.3 * Math.PI }),
      k.line(outer, { color: '#1864ab', width: 2.5 }),
      k.arrow(outer[outer.length - 2], V(0, 0, -0.2), { color: '#1864ab', head: 0.16, shaft: 0.001 }),
      k.label(V(CX + 0.55, y0, zt - 0.32), '\\Phi_2', { color: '#1864ab' }),
    );

    return { core, coils, paths, flux, circ, meshes };
  },

  steps: [
    {
      title: 'The core and its windings (Fig. 6-15a)',
      text: 'Winding $N_1$ (current $I_1$) is on the left leg, $N_2$ ($I_2$) on the right leg. $\\ell_1$, $\\ell_2$, $\\ell_3$ are average path lengths between the junctions $P_1$ and $P_2$.',
      show: ['core', 'coils', 'paths'],
      view: { position: [0, -6.2, 0.4], target: [0, 0, 0] },
    },
    {
      title: 'Reluctances of the three branches',
      text: 'Each branch is a piece of core with the same section $S_c$ and permeability $\\mu$ (computed on the average path lengths — an approximation).',
      math: '\\mathcal{R}_1=\\frac{\\ell_1}{\\mu S_c},\\quad\\mathcal{R}_2=\\frac{\\ell_2}{\\mu S_c},\\quad\\mathcal{R}_3=\\frac{\\ell_3}{\\mu S_c}',
    },
    {
      title: 'Equivalent magnetic circuit (Fig. 6-15b)',
      text: 'Two mmf sources $N_1I_1$ and $N_2I_2$ in series with $\\mathcal{R}_1$ and $\\mathcal{R}_2$; $\\mathcal{R}_3$ is the centre leg. Choose the loop fluxes so that **only** $\\Phi_1$ flows through the centre leg $P_1P_2$.',
      show: ['core', 'coils', 'paths', 'circ', 'meshes'],
      view: { position: [2.15, -10.2, 0.3], target: [2.15, 0, 0] },
    },
    {
      title: 'Loop equations: $\\sum_jN_jI_j=\\sum_k\\mathcal{R}_k\\Phi_k$',
      text: 'Loop 1 goes through $N_1I_1$, $\\mathcal{R}_1$ and $\\mathcal{R}_3$. Loop 2 goes around the outside, through both sources; $N_2I_2$ opposes $\\Phi_2$.',
      math: '\\begin{gathered}\\text{1: }N_1I_1=(\\mathcal{R}_1+\\mathcal{R}_3)\\Phi_1+\\mathcal{R}_1\\Phi_2 \\\\[4pt] \\text{2: }N_1I_1-N_2I_2=\\mathcal{R}_1\\Phi_1+(\\mathcal{R}_1+\\mathcal{R}_2)\\Phi_2\\end{gathered}',
      show: ['circ', 'meshes'],
      view: { position: [CX, -5.0, 0.1], target: [CX, 0, 0] },
    },
    {
      title: 'Solve for the centre-leg flux',
      text: 'Eliminate $\\Phi_2$ from the two loop equations.',
      math: '\\Phi_1=\\frac{\\mathcal{R}_2N_1I_1+\\mathcal{R}_1N_2I_2}{\\mathcal{R}_1\\mathcal{R}_2+\\mathcal{R}_1\\mathcal{R}_3+\\mathcal{R}_2\\mathcal{R}_3}',
    },
    {
      title: 'Flux in every leg',
      extra: true,
      text: 'The left leg carries $\\Phi_1+\\Phi_2$ upward, the centre leg $\\Phi_1$ downward, the right leg $\\Phi_2$ downward. At $P_1$ the fluxes satisfy $\\sum_j\\Phi_j=0$. Try $N_2I_2<0$ or move the centre leg. (In practice $\\mu$ depends on $B$: the reluctances are refined by successive approximation from the $B$–$H$ curve.)',
      math: '\\begin{gathered}\\Phi_{\\text{left}}=\\Phi_1+\\Phi_2\\uparrow,\\quad\\Phi_{\\text{centre}}=\\Phi_1\\downarrow \\\\[4pt] \\Phi_{\\text{right}}=\\Phi_2\\downarrow\\end{gathered}',
      show: ['core', 'coils', 'paths', 'flux'],
      style: { coils: { opacity: 0.45 } },
      view: { position: [0, -6.2, 0.4], target: [0, 0, 0] },
    },
  ],

  results(p) {
    const s = solve(p);
    return [
      { label: '\\ell_1,\\ \\ell_2,\\ \\ell_3', value: `${fmt(s.l1 * 100, 3)},\\ ${fmt(s.l2 * 100, 3)},\\ ${fmt(s.l3 * 100, 3)}\\,\\text{cm}` },
      { label: '\\mathcal{R}_1', value: fmtSI(s.R1, 'H^{-1}') },
      { label: '\\mathcal{R}_2', value: fmtSI(s.R2, 'H^{-1}') },
      { label: '\\mathcal{R}_3', value: fmtSI(s.R3, 'H^{-1}') },
      { label: '\\Phi_1\\ (\\text{centre, down})', value: fmtSI(s.P1, 'Wb') },
      { label: '\\Phi_2', value: fmtSI(s.P2, 'Wb') },
      { label: 'B_{\\text{centre}}=\\Phi_1/S_c', value: fmtSI(s.P1 / s.Sc, 'T') },
    ];
  },

  answer: '$$\\Phi_1=\\frac{\\mathcal{R}_2N_1I_1+\\mathcal{R}_1N_2I_2}{\\mathcal{R}_1\\mathcal{R}_2+\\mathcal{R}_1\\mathcal{R}_3+\\mathcal{R}_2\\mathcal{R}_3}$$ with $\\mathcal{R}_i=\\ell_i/\\mu S_c$.',
};
