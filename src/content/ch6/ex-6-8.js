// Example 6-8 (Cheng, solved in the slides) — B on the axis of a uniformly magnetized cylinder.
import { COLORS } from '../../engine/colors.js';
import { V, fmt } from '../../engine/math.js';
import { magnetizedCylinder } from './_a-helpers.js';

const Bax = (z, b, L) => 0.5 * (z / Math.hypot(z, b) - (z - L) / Math.hypot(z - L, b)); // B_z / μ0M0 on the axis

export default {
  id: '6-8',
  section: '6-6',
  title: 'Uniformly magnetized cylinder: B on the axis',
  source: 'slides',
  statement: `Determine the magnetic flux density on the axis of a uniformly magnetized circular cylinder of a magnetic material. The cylinder has a radius $b$, length $L$, and axial magnetization $\\mathbf{M}=\\mathbf{a}_zM_0$.`,
  params: [
    { id: 'b', label: 'b', min: 0.25, max: 1, step: 0.01, value: 0.5 },
    { id: 'L', label: 'L', min: 0.5, max: 3, step: 0.01, value: 2 },
    { id: 'z', label: 'z', min: -1.5, max: 4.5, step: 0.01, value: 2.5, hint: 'field point P(0,0,z)' },
    { id: 'zp', label: "z'/L", min: 0, max: 1, step: 0.01, value: 0.35, hint: 'current band' },
  ],
  camera: { position: [4.2, -5.4, 3.4], target: [0, 0, 1.3] },

  build(k, p) {
    const { b, L } = p;
    const z = Math.min(p.z, L + 2.5);
    const body = k.group(
      k.cylinder([0, 0, 0], [0, 0, L], b, { color: '#b197fc', opacity: 0.28 }),
      k.line(k.circle([0, 0, L], b), { color: COLORS.M, width: 2 }),
      k.line(k.circle([0, 0, 0], b), { color: COLORS.M, width: 2 }),
      k.dimension([b + 0.25, 0, 0], [b + 0.25, 0, L], 'L', { color: '#444' }),
      k.dimension([0, 0, L + 0.02], [b * Math.cos(-0.7), b * Math.sin(-0.7), L + 0.02], 'b', { color: '#444' }),
    );
    const Mpts = [];
    for (const r of [0, 0.55 * b]) for (let i = 0; i < (r ? 4 : 1); i++) Mpts.push(V(r * Math.cos((i * Math.PI) / 2 + 0.4), r * Math.sin((i * Math.PI) / 2 + 0.4), 0.15 * L));
    const M = k.group(
      k.vectorField(() => V(0, 0, 1), Mpts, { color: COLORS.M, scale: Math.min(0.7 * L, 0.9), mode: 'unit' }),
      k.label([-b - 0.55, 0, 0.55 * L], '\\mathbf{M}=\\mathbf{a}_zM_0', { color: COLORS.M }),
    );
    const P = V(0, 0, z);
    const point = k.group(k.sphere(P, 0.045, { color: '#222' }), k.label(P, 'P(0,0,z)', { offset: [-48, 0], bg: 'none' }));

    // normals: side wall a_r (J_ms = a_φ M0), top/bottom ±a_z (M ∥ a_n → no current)
    const normals = k.group(
      ...[0.5, 2.1, 3.7].map((ph) => k.arrow([b * Math.cos(ph), b * Math.sin(ph), 0.55 * L], [0.35 * Math.cos(ph), 0.35 * Math.sin(ph), 0], { color: COLORS.normal, head: 0.09, shaft: 0.012, label: ph === 0.5 ? "\\mathbf{a}_n'=\\mathbf{a}_r" : undefined })),
      k.arrow([0.3 * b, 0.3 * b, L], [0, 0, 0.35], { color: COLORS.normal, head: 0.09, shaft: 0.012, label: '\\mathbf{a}_n=\\mathbf{a}_z', labelOffset: [36, -6] }),
      k.arrow([0.3 * b, 0.3 * b, 0], [0, 0, -0.35], { color: COLORS.normal, head: 0.09, shaft: 0.012 }),
      k.label([b + 1.25, 0, L + 0.8], '\\mathbf{M}\\parallel\\mathbf{a}_n:\\ \\mathbf{J}_{ms}=0', { color: '#555', size: 15 }),
    );
    // surface current rings on the side wall
    const rings = k.group();
    const nR = Math.max(4, Math.round(L / 0.3));
    for (let i = 0; i < nR; i++) {
      const zz = (L * (i + 0.5)) / nR;
      const c = k.circle([0, 0, zz], b * 1.01, [0, 0, 1], 64);
      rings.add(k.line(c, { color: COLORS.J, width: 2.5 }), k.flow(c, { count: 6, size: 0.03, speed: 0.4, closed: true }));
    }
    rings.add(k.label([-b - 0.75, 0, 0.3 * L], '\\mathbf{J}_{ms}=\\mathbf{a}_\\phi M_0', { color: COLORS.J }));

    // the band of height dz' at z'
    const zp = p.zp * L, dz = Math.min(0.12, 0.08 * L + 0.03);
    const bandRing = k.circle([0, 0, zp], b * 1.02, [0, 0, 1], 64);
    const dB = (b * b) / (2 * Math.pow((z - zp) ** 2 + b * b, 1.5)); // per unit dz', units μ0M0
    const dBmax = 1 / (2 * b);
    const band = k.group(
      k.shell({ a: b * 0.99, b: b * 1.04, z0: zp - dz / 2, z1: zp + dz / 2 }, { color: COLORS.J, opacity: 0.9 }),
      k.flow(bandRing, { count: 8, size: 0.04, speed: 0.5, closed: true }),
      k.label([b + 1.1, 0, zp - 0.15], "I=J_{ms}dz'=M_0\\,dz'", { color: COLORS.J }),
      k.label([-b * 1.05, 0, zp], "z'", { color: '#444', offset: [-14, 0] }),
      k.line([[0, 0, zp], [b, 0, zp]], { color: '#888', width: 1.2, dashed: true, dash: 0.04, gap: 0.03 }),
      k.arrow(P, [0, 0, 0.12 + 0.6 * (dB / dBmax)], { color: COLORS.B, head: 0.11, label: 'd\\mathbf{B}', labelOffset: [-22, 0] }),
      k.line([[0, 0, zp], P], { color: '#bbb', width: 1.2 }),
    );

    // B_z(z) on the axis, drawn to the right of the cylinder in the plane y = 0
    const x0 = b + 0.7, sc = 1.0;
    const zr = [-1.5, L + 2.5];
    const prof = k.group(
      k.line([[x0, 0, zr[0]], [x0, 0, zr[1]]], { color: '#666', width: 1.5 }),
      k.line([[x0 + sc, 0, zr[0]], [x0 + sc, 0, zr[1]]], { color: '#bbb', width: 1.2, dashed: true, dash: 0.06, gap: 0.05 }),
      k.label([x0 + sc, 0, zr[1] + 0.15], '\\mu_0M_0', { color: '#666', size: 14 }),
      k.label([x0, 0, zr[1] + 0.15], '0', { color: '#666', size: 14 }),
      k.line(k.curve((zz) => [x0 + sc * Bax(zz, b, L), 0, zz], zr[0], zr[1], 240), { color: COLORS.B, width: 4 }),
      k.label([x0 + 0.5, 0, zr[0] - 0.2], 'B_z(0,0,z)', { color: COLORS.B }),
      k.sphere([x0 + sc * Bax(z, b, L), 0, z], 0.045, { color: COLORS.B }),
      k.line([[0, 0, z], [x0 + sc * Bax(z, b, L), 0, z]], { color: COLORS.B, width: 1.2, dashed: true, dash: 0.05, gap: 0.04 }),
      k.line([[0, 0, 0], [x0, 0, 0]], { color: '#ccc', width: 1 }),
      k.line([[0, 0, L], [x0, 0, L]], { color: '#ccc', width: 1 }),
    );

    // exact flux lines (same as a finite solenoid with nI = M0)
    const { B } = magnetizedCylinder(b, L, L / 2);
    const seeds = [0.25, 0.55, 0.85].flatMap((f) => [[f * b, 0, L / 2], [-f * b, 0, L / 2]]);
    const lines = k.fieldLines(B, seeds, { color: COLORS.B, width: 2.4, arrows: 3, step: 0.03, maxSteps: 1200, bounds: [[-3.2, -0.2, -2.2], [3.2, 0.2, L + 2.2]] });

    return { axes: k.axes({ length: [1.2, 1.2, L + 0.6], labels: true }), body, M, point, normals, rings, band, prof, lines };
  },

  steps: [
    {
      title: 'The magnetized cylinder (Fig. 6-11)',
      text: 'Let the axis of the cylinder be the $z$-axis, from $z=0$ to $z=L$. $\\mathbf{M}=\\mathbf{a}_zM_0$ is constant inside.',
      show: ['axes', 'body', 'M', 'point'],
    },
    {
      title: 'Equivalent currents',
      text: '$\\mathbf{M}$ is constant, so there is no volume current. On the side wall $\\mathbf{a}_n\'=\\mathbf{a}_r$ gives a surface current along $\\mathbf{a}_\\phi$. On the top and bottom faces $\\mathbf{M}\\parallel\\mathbf{a}_n$: no contribution from the top and bottom surfaces.',
      math: "\\begin{gathered}\\mathbf{J}_m=\\nabla'\\times\\mathbf{M}=0, \\\\[4pt] \\mathbf{J}_{ms}=\\mathbf{M}\\times\\mathbf{a}_n'=(\\mathbf{a}_zM_0)\\times\\mathbf{a}_r=\\mathbf{a}_\\phi M_0\\end{gathered}",
      add: ['normals', 'rings'],
      hide: ['M'],
    },
    {
      title: 'A band $dz\'$ is a current loop',
      text: 'The magnet is like a cylindrical sheet with a lineal current density $M_0$ (A/m). A band of height $dz\'$ at $z\'$ carries $I=J_{ms}\\,dz\'=M_0\\,dz\'$. From Example 6-6 for a circular loop of radius $b$ at the origin, shifted to $z\'$ (drag $z\'/L$ and $z$):',
      math: "\\begin{gathered}\\mathbf{B}_{\\text{loop}}=\\mathbf{a}_z\\frac{\\mu_0Ib^2}{2(z^2+b^2)^{3/2}}\\;\\Rightarrow\\;d\\mathbf{B} \\\\[4pt] =\\mathbf{a}_z\\frac{\\mu_0M_0b^2\\,dz'}{2[(z-z')^2+b^2]^{3/2}}\\end{gathered}",
      show: ['axes', 'body', 'point', 'band'],
      style: { axes: { opacity: 0.3 } },
    },
    {
      title: 'Stack the loops: integrate from $0$ to $L$',
      text: "Add the fields of all the bands, $\\mathbf{B}=\\int d\\mathbf{B}=\\mathbf{a}_z\\int_0^L\\frac{\\mu_0M_0b^2\\,dz'}{2[(z-z')^2+b^2]^{3/2}}$. The curve on the right is $B_z$ along the axis.",
      math: "\\begin{gathered}\\mathbf{B}=\\mathbf{a}_z\\frac{\\mu_0M_0}{2}\\,\\times \\\\[4pt] \\left[\\frac{z}{\\sqrt{z^2+b^2}}-\\frac{z-L}{\\sqrt{(z-L)^2+b^2}}\\right]\\end{gathered}",
      show: ['axes', 'body', 'rings', 'point', 'prof'],
      view: { position: [1.6, -7.4, 1.6], target: [0.9, 0, 1.0] },
    },
    {
      title: 'Flux lines',
      extra: true,
      text: 'The result is the same as the axial field of a finite solenoid with $nI=M_0$. For a long cylinder $B\\approx\\mu_0M_0$ at the centre and $\\approx\\mu_0M_0/2$ at the end faces.',
      show: ['axes', 'body', 'rings', 'lines'],
      view: { position: [0.6, -7.6, 1.4], target: [0, 0, 1.0] },
    },
  ],

  results(p) {
    const { b, L } = p;
    const z = Math.min(p.z, L + 2.5);
    return [
      { label: 'B_z(z)/\\mu_0M_0', value: fmt(Bax(z, b, L), 3) },
      { label: 'B_z(L/2)/\\mu_0M_0', value: fmt(Bax(L / 2, b, L), 3) },
      { label: 'B_z(0)/\\mu_0M_0', value: fmt(Bax(0, b, L), 3) },
    ];
  },

  answer: "$$\\mathbf{B}=\\mathbf{a}_z\\frac{\\mu_0M_0}{2}\\left[\\frac{z}{\\sqrt{z^2+b^2}}-\\frac{z-L}{\\sqrt{(z-L)^2+b^2}}\\right]$$",
};
