// Example 6-9 (Cheng, solved in the slides) — bar magnet via equivalent magnetization charges.
import { COLORS } from '../../engine/colors.js';
import { V, fmt, fromSph } from '../../engine/math.js';
import { magnetizedCylinder } from './_a-helpers.js';

export default {
  id: '6-9',
  section: '6-6.1',
  title: 'Bar magnet: B at a distant point',
  source: 'slides',
  statement: `A cylindrical bar magnet of radius $b$ and length $L$ has a uniform magnetization $\\mathbf{M}=\\mathbf{a}_zM_0$ along its axis. Use the equivalent magnetization charge density concept to determine the magnetic flux density at an arbitrary distant point.`,
  params: [
    { id: 'b', label: 'b', min: 0.1, max: 0.4, step: 0.01, value: 0.2 },
    { id: 'L', label: 'L', min: 0.3, max: 1.4, step: 0.01, value: 0.8 },
    { id: 'R', label: 'R', min: 0.8, max: 3, step: 0.01, value: 2.2, hint: 'distance of P' },
    { id: 'th', label: '\\theta', min: 0, max: 180, step: 1, value: 40, unit: '^\\circ' },
  ],
  camera: { position: [3.0, -3.0, 1.7], target: [0, 0.6, 0.6] },

  build(k, p) {
    const { b, L, R } = p;
    const h = L / 2, th = (p.th * Math.PI) / 180;
    const P = V(0, R * Math.sin(th), R * Math.cos(th)); // P in the yz-plane, as in Fig. 6-12
    const magnet = k.group(
      k.cylinder([0, 0, -h], [0, 0, h], b, { color: '#5f3dc4', opacity: 0.55 }),
      k.vectorField(() => V(0, 0, 1), [V(0, 0, -h * 0.7)], { color: '#e5dbff', scale: 1.4 * h, mode: 'unit', thickness: 0.5 }),
    );
    // the same magnet cut open along the yz-plane (the half x > 0 facing the side view is removed;
    // filled cut face), so the exact flux lines drawn in the yz-plane are seen inside the solid
    const magnetCut = k.group(
      k.section(k.cylinder([0, 0, -h], [0, 0, h], b, { color: '#5f3dc4', segments: 64 }), { remove: [{ normal: [1, 0, 0], point: [-0.03, 0, 0] }], cap: '#7950f2' }),
      k.vectorField(() => V(0, 0, 1), [V(0, 0, -h * 0.7)], { color: '#e5dbff', scale: 1.4 * h, mode: 'unit', thickness: 0.5 }),
    );
    magnetCut.traverse((m) => { if (m.isMesh) m.userData.noOcclude = true; });
    const magLbl = k.group(
      k.label([-b - 0.45, 0, 0], '\\mathbf{M}=\\mathbf{a}_zM_0', { color: COLORS.M }),
      k.dimension([b + 0.12, 0, 0], [b + 0.12, 0, h], 'L/2', { color: '#444' }),
      k.dimension([b + 0.12, 0, -h], [b + 0.12, 0, 0], 'L/2', { color: '#444' }),
    );
    const point = k.group(
      k.sphere(P, 0.045, { color: '#222' }),
      k.label(P, 'P(x,y,z)', { offset: [0, 18], bg: 'none' }),
      k.line([[0, 0, 0], P], { color: '#444', width: 2 }),
      k.label(P.clone().multiplyScalar(0.5), 'R', { color: '#444', offset: [-12, 0] }),
      k.angleArc([0, 0, 0], [0, 0, 1], P, 0.5, '\\theta', { color: '#444' }),
    );
    const face = (z, s) => k.group(
      k.disk([0, 0, z + 0.004 * s], b, [0, 0, 1], { color: s > 0 ? COLORS.pos : COLORS.neg, opacity: 0.9 }),
      k.label([0, 0, z + 0.06 * s], s > 0 ? '+\\,+\\,+' : '-\\,-\\,-', { color: '#fff', bg: 'none', size: 15 }),
    );
    const charges = k.group(
      face(h, 1), face(-h, -1),
      k.label([-b, 0, h + 0.1], '\\rho_{ms}=M_0', { color: COLORS.pos, offset: [-46, 0] }),
      k.label([-b, 0, -h - 0.1], '\\rho_{ms}=-M_0', { color: COLORS.neg, offset: [-50, 0] }),
      k.label([b + 0.55, 0, 0.35 * h], '\\rho_{ms}=0', { color: '#555', size: 15, offset: [20, 0] }),
    );
    // point charges ±q_m at the face centres, distances R+ and R−
    const Pp = V(0, 0, h), Pm = V(0, 0, -h);
    const qm = k.group(
      k.charge(Pp, 1, { r: 0.07 }), k.charge(Pm, -1, { r: 0.07 }),
      k.label(Pp, '+q_m', { color: COLORS.pos, offset: [-40, 12] }),
      k.label(Pm, '-q_m', { color: COLORS.neg, offset: [-40, -12] }),
      k.line([Pp, P], { color: COLORS.pos, width: 2, dashed: true, dash: 0.06, gap: 0.04 }),
      k.line([Pm, P], { color: COLORS.neg, width: 2, dashed: true, dash: 0.06, gap: 0.04 }),
      k.label(Pp.clone().lerp(P, 0.6), 'R_+', { color: COLORS.pos, offset: [-14, 8] }),
      k.label(Pm.clone().lerp(P, 0.6), 'R_-', { color: COLORS.neg, offset: [14, -8] }),
    );
    // far-field approximation: R+ ≈ R − (L/2) cosθ, R− ≈ R + (L/2) cosθ (projections on OP)
    const u = P.clone().normalize();
    const proj = k.group(
      k.line([Pp, u.clone().multiplyScalar(h * Math.cos(th))], { color: '#888', width: 1.5, dashed: true, dash: 0.03, gap: 0.03 }),
      k.line([Pm, u.clone().multiplyScalar(-h * Math.cos(th))], { color: '#888', width: 1.5, dashed: true, dash: 0.03, gap: 0.03 }),
      k.label(u.clone().multiplyScalar(h * Math.cos(th)), '\\tfrac L2\\cos\\theta', { color: '#555', size: 14, offset: [40, 4] }),
    );
    // B at P: dipole formula vs exact; field lines exact (solid) + dipole (dashed)
    const MT = Math.PI * b * b * L; // M0 = 1
    const Bdip = fromSph(P, (MT / (4 * Math.PI * R ** 3)) * 2 * Math.cos(th), (MT / (4 * Math.PI * R ** 3)) * Math.sin(th), 0);
    const { B } = magnetizedCylinder(b, L, 0);
    const Bp = k.group(
      k.arrow(P, Bdip.clone().normalize().multiplyScalar(0.5), { color: COLORS.B, head: 0.13, label: '\\mathbf{B}', labelOffset: [14, 0] }),
    );
    const seeds = [0.35, 0.75].flatMap((f) => [[0, f * b, 0], [0, -f * b, 0]]);
    const lines = k.fieldLines(B, seeds, { color: COLORS.B, width: 2.4, arrows: 2, step: 0.02, maxSteps: 2000, bounds: [[-0.2, -3.2, -2.8], [0.2, 3.2, 3.2]] });
    // ideal dipole lines R = Rm sin²θ through the seeds of the exact lines
    const dash = [];
    for (const Rm of [0.9, 1.5, 2.3]) {
      for (const sg of [1, -1]) dash.push(k.line(k.curve((t) => { const r = Rm * Math.sin(t) ** 2; return [0, sg * r * Math.sin(t), r * Math.cos(t)]; }, 0.03, Math.PI - 0.03, 120), { color: '#666', width: 1.6, dashed: true, dash: 0.05, gap: 0.04 }));
    }
    const exactSeeds = [0.9, 1.5, 2.3].flatMap((Rm) => [[0, Rm, 0], [0, -Rm, 0]]);
    const field = k.group(
      k.fieldLines(B, exactSeeds, { color: COLORS.B, width: 2.4, arrows: 2, step: 0.02, maxSteps: 2000, bounds: [[-0.2, -3.4, -3.0], [0.2, 3.4, 3.4]] }),
      lines, ...dash,
      k.label([0, 1.6, -1.0], '\\text{solid: exact;\\ dashed: Eq. (6-73)}', { color: '#555', size: 14 }),
    );
    // current picture: J_ms rings
    const rings = k.group();
    for (let i = 0; i < 4; i++) {
      const c = k.circle([0, 0, -h + (L * (i + 0.5)) / 4], b * 1.03, [0, 0, 1], 48);
      rings.add(k.line(c, { color: COLORS.J, width: 3 }), k.flow(c, { count: 5, size: 0.025, speed: 0.4, closed: true }));
    }
    rings.add(k.label([0, -b - 0.7, -h - 0.25], '\\mathbf{J}_{ms}=\\mathbf{a}_\\phi M_0', { color: COLORS.J }));

    return { axes: k.axes({ length: [1.0, 2.6, 2.6], labels: true }), magnet, magnetCut, magLbl, point, charges, qm, proj, Bp, field, rings };
  },

  steps: [
    {
      title: 'Geometry (Fig. 6-12)',
      text: 'The magnet is centred at the origin, with its faces at $z=\\pm L/2$. $P$ is a distant point at distance $R$ and polar angle $\\theta$.',
      show: ['axes', 'magnet', 'magLbl', 'point'],
    },
    {
      title: 'Equivalent magnetization charge densities',
      text: '$\\mathbf{M}=\\mathbf{a}_zM_0$ is uniform, so there is no volume charge. On the top face $\\mathbf{a}_n=\\mathbf{a}_z$ and $\\mathbf{M}\\cdot\\mathbf{a}_n=(\\mathbf{a}_zM_0)\\cdot\\mathbf{a}_z=M_0$; on the bottom face $\\mathbf{a}_n=-\\mathbf{a}_z$; on the side wall $\\mathbf{M}\\perp\\mathbf{a}_n$.',
      math: '\\begin{gathered}\\rho_m=-\\nabla\\cdot\\mathbf{M}=0 \\\\[4pt] \\rho_{ms}=\\mathbf{M}\\cdot\\mathbf{a}_n=\\begin{cases}M_0 & \\text{top face}\\\\ -M_0 & \\text{bottom face}\\\\ 0 & \\text{side wall}\\end{cases}\\end{gathered}',
      add: ['charges'],
    },
    {
      title: 'Far away the faces look like point charges',
      text: 'The total charge on each face is $\\pm q_m$, at distances $R_+$ and $R_-$ from $P$. This is similar to Eq. (3-50) for an electric dipole.',
      math: '\\begin{gathered}q_m=\\pi b^2\\rho_{ms}=\\pi b^2M_0, \\\\[4pt] V_m=\\frac{q_m}{4\\pi}\\Big(\\frac1{R_+}-\\frac1{R_-}\\Big)\\end{gathered}',
      show: ['axes', 'magnet', 'magLbl', 'point', 'qm'],
      style: { magnet: { opacity: 0.6 } },
    },
    {
      title: 'Approximate for $R\\gg L$',
      text: 'The two lines are almost parallel to $OP$, so $R_\\pm\\cong R\\mp\\frac L2\\cos\\theta$.',
      math: '\\begin{gathered}\\frac1{R_+}\\cong\\Big(R-\\frac L2\\cos\\theta\\Big)^{-1} \\\\[4pt] \\cong\\frac1R\\Big(1+\\frac L{2R}\\cos\\theta\\Big) \\\\[4pt] \\frac1{R_-}\\cong\\frac1R\\Big(1-\\frac L{2R}\\cos\\theta\\Big) \\\\[4pt] V_m=\\frac{q_mL\\cos\\theta}{4\\pi R^2}=\\frac{(\\pi b^2M_0)L\\cos\\theta}{4\\pi R^2}\\end{gathered}',
      add: ['proj'],
      style: { magnet: { opacity: 0.6 } },
      view: { position: [3.2, -3.4, 1.8], target: [0, 0.2, 0.2] },
    },
    {
      title: 'Total dipole moment and $\\mathbf{B}$',
      text: '$M_T=\\pi b^2LM_0$ is the total dipole moment of the magnet: $V_m=M_T\\cos\\theta/4\\pi R^2$. Then $\\mathbf{B}=-\\mu_0\\nabla V_m$.',
      math: '\\begin{gathered}\\mathbf{B}=-\\mu_0\\nabla V_m \\\\[4pt] =\\frac{\\mu_0M_T}{4\\pi R^3}(\\mathbf{a}_R2\\cos\\theta+\\mathbf{a}_\\theta\\sin\\theta)\\ (\\mathrm{T})\\end{gathered}',
      show: ['axes', 'magnet', 'point', 'qm', 'Bp'],
      style: { magnet: { opacity: 0.6 } },
      view: 'home',
    },
    {
      title: 'Exact flux lines vs. the dipole field',
      extra: true,
      text: 'Solid: the exact $\\mathbf{B}$ of the magnet. Dashed: Eq. (6-73). They agree at distant points.',
      show: ['magnetCut', 'field'],
      view: { position: [7.6, 0, 0.3], target: [0, 0, 0.1] },
    },
    {
      title: 'Same result with currents',
      extra: true,
      text: 'This is the field of a single magnetic dipole of moment $I\\pi b^2$ (Eq. 6-44) with $I\\pi b^2\\to M_T$. With surface currents $\\mathbf{J}_{ms}=\\mathbf{a}_\\phi M_0$ the magnet is a stack of loops with total current $M_0L$ and area $\\pi b^2$: the same moment $M_T=(M_0L)\\pi b^2$.',
      show: ['magnetCut', 'rings', 'field'],
      view: { position: [7.6, 0, 0.3], target: [0, 0, 0.1] },
    },
  ],

  results(p) {
    const { b, L, R } = p;
    const th = (p.th * Math.PI) / 180;
    const h = L / 2;
    const Rp = Math.sqrt(R * R + h * h - 2 * R * h * Math.cos(th)), Rm = Math.sqrt(R * R + h * h + 2 * R * h * Math.cos(th));
    const Vex = (1 / Rp - 1 / Rm), Vap = (L * Math.cos(th)) / (R * R);
    const P = V(0, R * Math.sin(th), R * Math.cos(th));
    const Bex = magnetizedCylinder(b, L, 0).B(P).length();
    const MT = Math.PI * b * b * L;
    const Bap = (MT / (4 * Math.PI * R ** 3)) * Math.sqrt(4 * Math.cos(th) ** 2 + Math.sin(th) ** 2);
    return [
      { label: 'M_T/M_0=\\pi b^2L', value: fmt(MT, 3) },
      { label: 'V_m(\\pm q_m)/V_m(6\\text{-}72)', value: Math.abs(Math.cos(th)) < 1e-3 ? '—' : fmt(Vex / Vap, 4) },
      { label: '|\\mathbf{B}|_{\\text{exact}}/|\\mathbf{B}|_{(6\\text{-}73)}', value: fmt(Bex / Bap, 4) },
    ];
  },

  answer: '$$\\mathbf{B}=\\frac{\\mu_0M_T}{4\\pi R^3}(\\mathbf{a}_R2\\cos\\theta+\\mathbf{a}_\\theta\\sin\\theta)\\ \\ (\\mathrm{T}),\\qquad M_T=\\pi b^2LM_0$$',
};
