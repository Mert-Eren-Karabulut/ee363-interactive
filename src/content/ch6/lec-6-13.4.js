// Lecture 6-13.4 — Forces and torques in terms of mutual inductance: F = I1 I2 ∇L12, T = I1 I2 ∂L12/∂φ.
import { COLORS } from '../../engine/colors.js';
import { V, fmtSI } from '../../engine/math.js';
import { ringGrid, circlePts, neumann, plot2D } from './_b-helpers.js';

const R1 = 1.0, R2 = 0.45, I1 = 10, I2 = 10; // m, A
const C1 = circlePts([0, 0, 0], R1, [1, 0, 0], 72);
const c2 = (s, ph) => circlePts([s, 0, 0], R2, [Math.cos(ph), Math.sin(ph), 0], 48);
const L12 = (s, ph) => neumann(C1, c2(s, ph));
const rad = (d) => (d * Math.PI) / 180;

export default {
  section: '6-13.4',
  title: 'Forces and Torques in Terms of Mutual Inductance',
  statement: `For two rigid circuits the stored energy is $W_m=\\tfrac12L_1I_1^2+L_{12}I_1I_2+\\tfrac12L_2I_2^2$. In a virtual displacement at constant currents only $L_{12}$ changes, so the force and torque follow from how $L_{12}$ depends on position and orientation.

Coil $C_2$ (radius 0.45 m) sits on the axis of $C_1$ (radius 1 m), at distance $s$, and can turn about a vertical axis by $\\phi$. $L_{12}$ is computed from the Neumann formula; $I_1=I_2=10$ A.`,
  keyEquations: [
    { tex: 'W_m=\\tfrac12L_1I_1^2+L_{12}I_1I_2+\\tfrac12L_2I_2^2' },
    { tex: '\\mathbf{F}_I=I_1I_2(\\nabla L_{12})\\quad(\\mathrm{N})', note: 'constant currents' },
    { tex: '(T_I)_z=I_1I_2\\frac{\\partial L_{12}}{\\partial\\phi}\\quad(\\mathrm{N\\cdot m})' },
  ],
  params: [
    { id: 's', label: 's', min: 0, max: 2.2, step: 0.02, value: 0.9, unit: '\\text{m}', hint: 'position of C₂ on the axis of C₁' },
    { id: 'ph', label: '\\phi', min: 0, max: 180, step: 1, value: 40, unit: '^\\circ', hint: 'rotation of C₂ about z' },
  ],
  camera: { position: [2.6, -5.4, 2.6], target: [0.8, 0.3, 0.6] },

  build(k, p) {
    const ph = rad(p.ph);
    const n2 = V(Math.cos(ph), Math.sin(ph), 0);
    const coil1 = k.group(
      k.tube(C1, { radius: 0.03, color: '#b5651d', closed: true }),
      k.flow(C1, { I: 1, count: 16, size: 0.04, closed: true }),
      k.label(C1[50], 'C_1,\\ I_1', { color: '#8a4b12', offset: [-30, -10] }),
    );
    const C2 = c2(p.s, ph);
    const coil2 = k.group(
      k.tube(C2, { radius: 0.025, color: '#8a5a2b', closed: true }),
      k.flow(C2, { I: 1, count: 10, size: 0.035, closed: true }),
      k.arrow([p.s, 0, 0], n2.clone().multiplyScalar(0.55), { color: COLORS.M, label: '\\mathbf{m}_2', head: 0.12, shaft: 0.02 }),
      k.line([[p.s, 0, -0.75], [p.s, 0, 0.75]], { color: '#555', width: 1.5, dashed: true, dash: 0.06, gap: 0.05 }),
      k.label([p.s, 0, 0.75], '\\text{pivot}', { color: '#555', size: 13, offset: [0, 12] }),
      k.angleArc([p.s, 0, 0], [1, 0, 0], n2.clone().lengthSq() > 0 && p.ph > 2 ? n2 : [1, 0.001, 0], 0.32, p.ph > 4 ? '\\phi' : '', { color: '#444' }),
      k.label(C2[12], 'C_2,\\ I_2', { color: '#6b3d12', offset: [24, 8] }),
    );
    // field lines of C1 in the plane z = 0 (ring built along local z, then turned so its axis is x)
    const g = ringGrid([{ a: R1, z: 0, I: 1 }], { rmax: 2.6, zmin: -1.4, zmax: 3, nr: 70, nz: 110 });
    const seeds = [];
    for (const f of [0.2, 0.5, 0.8, 1.25]) for (const sg of [-1, 1]) seeds.push([0, sg * f * R1, 0]);
    const lines = k.group(k.fieldLines(g.B, seeds, { color: COLORS.B, width: 2, step: 0.02, maxSteps: 1800, arrows: 2, bounds: [[-0.1, -2.55, -1.35], [0.1, 2.55, 2.95]] }));
    lines.rotation.y = Math.PI / 2;

    // L12(φ) at the current s, plotted on a board behind the coils
    const phs = [], Ls = [];
    for (let i = 0; i <= 36; i++) { phs.push(i * 5); Ls.push(L12(p.s, rad(i * 5))); }
    const Lmax = Math.max(...Ls.map(Math.abs), 1e-12);
    const pl = plot2D(k, { origin: [-1.6, 1.8, 1.7], ex: [1, 0, 0], ey: [0, 0, 1], w: 2.4, h: 0.6, xs: phs, ys: Ls, xr: [0, 180], yr: [-Lmax, Lmax], color: COLORS.M, xLabel: '\\phi', yLabel: '' });
    const Lc = L12(p.s, ph), dph = rad(2);
    const slope = (L12(p.s, ph + dph) - L12(p.s, ph - dph)) / (2 * dph); // H/rad
    const tA = pl.at(p.ph - 20, Lc - slope * rad(20)), tB = pl.at(p.ph + 20, Lc + slope * rad(20));
    const plot = k.group(pl.group,
      k.label(pl.at(0, Lmax), 'L_{12}(\\phi)', { color: COLORS.M, offset: [-50, 10] }),
      k.sphere(pl.at(p.ph, Lc), 0.045, { color: COLORS.M }),
      k.line([tA, tB], { color: COLORS.T, width: 3 }),
      k.label(pl.at(90, -Lmax), '\\text{slope}\\to T_z', { color: COLORS.T, size: 14, offset: [0, -12] }),
    );
    // force (along x) and torque (about z) on C2
    const ds = 0.01;
    const Fx = I1 * I2 * (L12(p.s + ds, ph) - L12(Math.max(0, p.s - ds), ph)) / (p.s - ds > 0 ? 2 * ds : ds + p.s);
    const Tz = I1 * I2 * slope;
    const fs = Math.max(-1, Math.min(1, Fx / 3e-5)), ts = Math.max(-1, Math.min(1, Tz / 1.5e-5));
    const ft = k.group(
      Math.abs(fs) > 0.02 ? k.arrow([p.s, 0, -0.62], [0.7 * fs, 0, 0], { color: COLORS.F, label: 'F_x', head: 0.14, shaft: 0.03 }) : null,
      Math.abs(ts) > 0.02 ? k.arrow([p.s, 0, 0.0], [0, 0, 0.75 * ts], { color: COLORS.T, label: 'T_z', head: 0.14, shaft: 0.03, labelOffset: [18, 0] }) : null,
    );
    return { axes: k.axes({ length: [2.8, 1.3, 1.2], labels: true }), coil1, coil2, lines, plot, ft };
  },

  steps: [
    {
      title: 'Energy of two circuits',
      text: 'Two rigid circuits with currents $I_1$, $I_2$, self-inductances $L_1$, $L_2$ and mutual inductance $L_{12}$:',
      math: 'W_m=\\tfrac12L_1I_1^2+L_{12}I_1I_2+\\tfrac12L_2I_2^2',
      show: ['axes', 'coil1', 'coil2', 'lines'],
    },
    {
      title: 'Force from $\\nabla L_{12}$',
      text: 'Displace $C_2$ at constant currents: $L_1$ and $L_2$ belong to rigid circuits and do not change, so $\\mathbf{F}_I=\\nabla W_m$ gives (here only the $x$-component, along the axis):',
      math: '\\mathbf{F}_I=I_1I_2(\\nabla L_{12})\\quad(\\mathrm{N})',
      add: ['ft'],
      dim: ['lines'],
      view: { position: [2.4, -3.4, 1.7], target: [0.9, 0, 0] },
    },
    {
      title: 'Torque from $\\partial L_{12}/\\partial\\phi$',
      text: 'For a rotation about the $z$-axis, $(T_I)_z=\\partial W_m/\\partial\\phi$. The torque is $I_1I_2$ times the slope of $L_{12}(\\phi)$ (graph).',
      math: '(T_I)_z=I_1I_2\\frac{\\partial L_{12}}{\\partial\\phi}\\quad(\\mathrm{N\\cdot m})',
      add: ['plot'],
      dim: ['lines'],
      examples: ['6-24'],
      view: { position: [1.4, -5.6, 3.2], target: [0.4, 0.6, 1.0] },
    },
    {
      title: 'Towards maximum mutual inductance',
      extra: true,
      text: 'The torque turns $C_2$ toward $\\phi=0$, where $L_{12}$ is largest (the fields aid, $\\mathbf{m}_2$ along the field of $C_1$); at $\\phi=0$ and $180^\\circ$ the slope and the torque vanish. Likewise the force pulls $C_2$ toward the region of larger $L_{12}$ — compare Example 6-24.',
      show: ['axes', 'coil1', 'coil2', 'lines', 'ft', 'plot'],
      view: 'home',
    },
  ],

  results(p) {
    const ph = rad(p.ph), ds = 0.01, dph = rad(2);
    const L = L12(p.s, ph);
    const Fx = I1 * I2 * (L12(p.s + ds, ph) - L12(Math.max(0, p.s - ds), ph)) / (p.s - ds > 0 ? 2 * ds : ds + p.s);
    const Tz = I1 * I2 * (L12(p.s, ph + dph) - L12(p.s, ph - dph)) / (2 * dph);
    return [
      { label: 'L_{12}', value: fmtSI(L, 'H') },
      { label: 'F_x=I_1I_2\\,\\partial L_{12}/\\partial s', value: fmtSI(Fx, 'N') },
      { label: 'T_z=I_1I_2\\,\\partial L_{12}/\\partial\\phi', value: fmtSI(Tz, 'N\\cdot m') },
    ];
  },
};
