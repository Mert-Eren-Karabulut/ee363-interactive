// Example 6-24 (Cheng) — force between two coaxial circular coils, from F = I1 I2 ∇L12.
import { COLORS } from '../../engine/colors.js';
import { V, fmtSI, MU0 } from '../../engine/math.js';
import { ringGrid, mutualCoax, plot2D, fixBuild } from './_b-helpers.js';

const S = 0.1; // scene units per cm
const N1 = 100, N2 = 100, I1 = 1, I2 = 1;

const L12approx = (b1, b2, z) => (MU0 * N1 * N2 * Math.PI * b1 * b1 * b2 * b2) / (2 * Math.pow(z * z + b2 * b2, 1.5));
const L12exact = (b1, b2, z) => N1 * N2 * mutualCoax(b1, b2, z);

export default fixBuild({
  id: '6-24',
  section: '6-13.4',
  title: 'Force between two coaxial coils',
  source: 'book',
  statement: `Determine the force between two coaxial circular coils of radii $b_1$ and $b_2$ separated by a distance $d$ that is much larger than the radii ($d\\gg b_1,b_2$). The coils consist of $N_1$ and $N_2$ closely wound turns and carry currents $I_1$ and $I_2$.

Live values use $N_1=N_2=100$ and $I_1=I_2=1$ A, and compare the far-field result with the exact one.`,
  params: [
    { id: 'b1', label: 'b_1', min: 2, max: 10, step: 0.1, value: 6, unit: '\\text{cm}' },
    { id: 'b2', label: 'b_2', min: 2, max: 10, step: 0.1, value: 5, unit: '\\text{cm}' },
    { id: 'd', label: 'd', min: 8, max: 40, step: 0.5, value: 25, unit: '\\text{cm}' },
  ],
  camera: { position: [3.4, -4.6, 2.2], target: [0.5, 0, 1.3] },

  build(k, p) {
    const b1 = p.b1 * S, b2 = p.b2 * S, d = p.d * S;
    const coil = (r, z, col, I) => k.group(
      k.tube(k.circle([0, 0, z], r, [0, 0, 1], 120), { radius: 0.035, color: col, closed: true }),
      k.flow(k.circle([0, 0, z], r + 0.04, [0, 0, 1], 120), { I, count: 14, size: 0.035, closed: true }),
    );
    const coils = k.group(
      coil(b1, 0, '#b5651d', 1), coil(b2, d, '#8a5a2b', 1),
      k.label([b1, 0, 0], 'N_1,\\ I_1', { color: '#8a4b12', offset: [44, -10] }),
      k.label([b2, 0, d], 'N_2,\\ I_2', { color: '#6b3d12', offset: [44, 10] }),
      k.dimension([-Math.max(b1, b2) - 0.3, 0, 0], [-Math.max(b1, b2) - 0.3, 0, d], 'd', { color: '#444' }),
    );
    // field lines of coil 1
    const grid = ringGrid([{ a: b1, z: 0, I: 1 }], { rmax: 2.2, zmin: -1.5, zmax: d + 0.8, nr: 70, nz: 140 });
    const seeds = [];
    for (const ph of [0, Math.PI]) for (const f of [0.25, 0.55, 0.8]) seeds.push([f * b1 * Math.cos(ph), 0, 0.001]);
    const B1 = k.fieldLines(grid.B, seeds, { color: COLORS.B, width: 2.2, step: 0.02, maxSteps: 2500, arrows: 3, bounds: [[-2.15, -1, -1.45], [2.15, 1, d + 0.75]] });

    // P on coil 2 with R and θ (far-field picture)
    const P = V(b2, 0, d);
    const geom = k.group(
      k.line([[0, 0, 0], P], { color: '#444', width: 1.8 }),
      k.sphere(P, 0.04, { color: '#222' }),
      k.label(P, 'P', { color: '#222', offset: [16, 12], bg: 'none' }),
      k.label(P.clone().multiplyScalar(0.55), 'R', { color: '#444', offset: [14, 0] }),
      k.angleArc([0, 0, 0], [0, 0, 1], P, 0.55, '\\theta', { color: '#444' }),
      k.line([[0, 0, -0.2], [0, 0, d + 0.4]], { color: '#888', width: 1.2, dashed: true, dash: 0.06, gap: 0.05 }),
      k.arrow(P, V(0, 0.45, 0), { color: COLORS.A, label: '\\mathbf{A}_{12}', head: 0.12, shaft: 0.02 }),
    );

    // L12(z): plotted sideways, the z axis of the plot coincides with the scene z
    const z0 = 0.35 * d, z1 = d + 0.9;
    const zs = [], La = [], Le = [];
    for (let i = 0; i <= 160; i++) { const z = z0 + ((z1 - z0) * i) / 160; zs.push(z); La.push(L12approx(b1 / S / 100, b2 / S / 100, z / S / 100)); Le.push(L12exact(b1 / S / 100, b2 / S / 100, z / S / 100)); }
    const Lmax = Math.max(...La.slice(0, 1), ...Le.slice(0, 1));
    const X0 = Math.max(b1, b2) + 0.6;
    const o = { origin: [X0, 0, z0], ex: [0, 0, 1], ey: [1, 0, 0], w: z1 - z0, h: 1.4, xr: [z0, z1], yr: [0, Lmax] };
    const pa = plot2D(k, { ...o, xs: zs, ys: La, color: COLORS.M, frame: false, width: 3.5 });
    const pe = plot2D(k, { ...o, xs: zs, ys: Le, color: '#adb5bd', frame: false, width: 2 });
    const Ld = L12approx(b1 / S / 100, b2 / S / 100, d / S / 100);
    const dLdz = (L12approx(b1 / S / 100, b2 / S / 100, d / S / 100 + 1e-4) - L12approx(b1 / S / 100, b2 / S / 100, d / S / 100 - 1e-4)) / 2e-4; // H/m
    const tA = pa.at(d - 0.5, Ld + (-0.5 / (S * 100)) * dLdz), tB = pa.at(d + 0.5, Ld + (0.5 / (S * 100)) * dLdz);
    const plot = k.group(pa.group, pe.group,
      k.line([pa.at(z0, 0), pa.at(z1, 0)], { color: '#555', width: 1.5 }),
      k.line([pa.at(z1, 0), pa.at(z1, Lmax)], { color: '#555', width: 1.5 }),
      k.label(pa.at(z1, Lmax * 0.6), 'L_{12}(z)', { color: COLORS.M, offset: [0, 16] }),
      k.label(pa.at(z0, 0), 'z', { color: '#555', offset: [-10, -14] }),
      k.sphere(pa.at(d, Ld), 0.04, { color: COLORS.M }),
      k.line([pa.at(d, 0), pa.at(d, Ld)], { color: '#999', width: 1.2, dashed: true, dash: 0.05, gap: 0.04 }),
      k.label(pe.at(z0 + 0.25 * (z1 - z0), Le[40]), '\\text{exact}', { color: '#868e96', size: 13, offset: [40, 0] }),
    );
    const tangent = k.group(k.line([tA, tB], { color: COLORS.F, width: 3 }),
      k.label(tB, '\\text{slope}=\\dfrac{dL_{12}}{dz}', { color: COLORS.F, size: 15, offset: [60, 0] }));
    const force = k.group(
      k.arrow([0, 0, d + 0.05], [0, 0, -0.6], { color: COLORS.F, label: '\\mathbf{F}_{12}', head: 0.16, shaft: 0.03, labelOffset: [24, 0] }),
      k.arrow([0, 0, -0.05], [0, 0, 0.6], { color: COLORS.F, label: '\\mathbf{F}_{21}', head: 0.16, shaft: 0.03, labelOffset: [24, 0] }),
    );
    return { axes: k.axes({ length: [1.2, 1.0, 0.8], labels: true }), coils, B1, geom, plot, tangent, force };
  },

  steps: [
    {
      title: 'Two coaxial coils',
      text: 'Coil 1 ($N_1$, $I_1$, radius $b_1$) in the $xy$-plane; coil 2 ($N_2$, $I_2$, radius $b_2$) on the same axis at distance $d\\gg b_1,b_2$. Ampère’s law of force would be hard here; use $\\mathbf{F}_I=I_1I_2\\nabla L_{12}$ instead.',
      show: ['axes', 'coils'],
    },
    {
      title: 'Vector potential of coil 1 at coil 2',
      text: 'Far from coil 1 its field is that of a magnetic dipole (Example 6-7). At $P$ on coil 2, with $\\sin\\theta=b_2/R$; we write $z$ instead of $d$ because we will displace coil 2.',
      math: '\\mathbf{A}_{12}=\\mathbf{a}_\\phi\\frac{\\mu_0N_1I_1b_1^2}{4R^2}\\sin\\theta=\\mathbf{a}_\\phi\\frac{\\mu_0N_1I_1b_1^2b_2}{4(z^2+b_2^2)^{3/2}}',
      add: ['B1', 'geom'],
    },
    {
      title: 'Mutual flux',
      math: '\\Phi_{12}=\\oint_{C_2}\\mathbf{A}_{12}\\cdot d\\boldsymbol{\\ell}_2=\\int_0^{2\\pi}A_{12}\\,b_2\\,d\\phi=\\frac{\\mu_0N_1I_1\\pi b_1^2b_2^2}{2(z^2+b_2^2)^{3/2}}',
      text: '$\\mathbf{A}_{12}$ is constant around coil 2 and parallel to $d\\boldsymbol{\\ell}_2$.',
    },
    {
      title: 'Mutual inductance as a function of $z$',
      math: 'L_{12}=\\frac{N_2\\Phi_{12}}{I_1}=\\frac{\\mu_0N_1N_2\\pi b_1^2b_2^2}{2(z^2+b_2^2)^{3/2}}\\quad(\\mathrm{H})',
      text: 'Purple: this far-field formula. Grey: the exact $L_{12}$ of two coaxial loops — they agree when $z\\gg b$.',
      show: ['axes', 'coils', 'plot'],
      view: { position: [4.0, -5.6, 1.8], target: [1.0, 0, 1.4] },
    },
    {
      title: 'Force on coil 2',
      text: 'Virtual displacement at constant currents, Eq. (6-216): the force is $I_1I_2$ times the slope of $L_{12}(z)$ at $z=d$. The slope is negative: the coils **attract** (currents in the same direction).',
      math: '\\mathbf{F}_{12}=\\mathbf{a}_zI_1I_2\\frac{dL_{12}}{dz}\\Big|_{z=d}=-\\mathbf{a}_zI_1I_2\\frac{3\\mu_0N_1N_2\\pi b_1^2b_2^2\\,d}{2(d^2+b_2^2)^{5/2}}',
      add: ['tangent', 'force'],
    },
    {
      title: 'In terms of the magnetic moments',
      text: 'Replace $d^2+b_2^2$ by $d^2$ and use $m_1=N_1I_1\\pi b_1^2$, $m_2=N_2I_2\\pi b_2^2$. The force falls off as the **inverse fourth power** of the distance.',
      math: '\\mathbf{F}_{12}\\cong-\\mathbf{a}_z\\frac{3\\mu_0m_1m_2}{2\\pi d^4}\\quad(\\mathrm{N})',
      show: ['axes', 'coils', 'B1', 'force'],
      view: 'home',
    },
  ],

  results(p) {
    const b1 = p.b1 / 100, b2 = p.b2 / 100, d = p.d / 100;
    const Fa = (I1 * I2 * 3 * MU0 * N1 * N2 * Math.PI * b1 * b1 * b2 * b2 * d) / (2 * Math.pow(d * d + b2 * b2, 2.5));
    const h = 1e-5;
    const Fe = -I1 * I2 * (L12exact(b1, b2, d + h) - L12exact(b1, b2, d - h)) / (2 * h);
    const m1 = N1 * I1 * Math.PI * b1 * b1, m2 = N2 * I2 * Math.PI * b2 * b2;
    return [
      { label: 'L_{12}\\ (\\text{far field})', value: fmtSI(L12approx(b1, b2, d), 'H') },
      { label: 'L_{12}\\ (\\text{exact})', value: fmtSI(L12exact(b1, b2, d), 'H') },
      { label: '|F_{12}|\\ (\\text{Eq. 6-221 first form})', value: fmtSI(Fa, 'N') },
      { label: '3\\mu_0m_1m_2/2\\pi d^4', value: fmtSI((3 * MU0 * m1 * m2) / (2 * Math.PI * d ** 4), 'N') },
      { label: '|F_{12}|\\ (\\text{exact})', value: fmtSI(Fe, 'N') },
    ];
  },

  answer: '$$\\mathbf{F}_{12}=-\\mathbf{a}_zI_1I_2\\frac{3\\mu_0N_1N_2\\pi b_1^2b_2^2d}{2(d^2+b_2^2)^{5/2}}\\cong-\\mathbf{a}_z\\frac{3\\mu_0m_1m_2}{2\\pi d^4}\\quad(\\mathrm{N})$$ an attraction for currents in the same direction.',
});
