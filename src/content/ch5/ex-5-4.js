// Example 5-4 (Cheng) — parallel-plate capacitor with two lossy dielectric layers.
import { COLORS } from '../../engine/colors.js';
import { V, fmt, EPS0 } from '../../engine/math.js';
import { battery, balls, spreadGrid, pow10, MEDIUM1, MEDIUM2 } from './_helpers.js';

const W = 1.3; // half-width of the plates
const G = 1.8; // gap drawn in the scene

function solve(p) {
  const s1 = 10 ** p.ls1, s2 = 10 ** p.ls2;
  const e1 = p.er1 * EPS0, e2 = p.er2 * EPS0;
  const d1 = p.d1 * 1e-3, d2 = p.d2 * 1e-3;
  const den = s2 * d1 + s1 * d2;
  const J = (s1 * s2 * p.V) / den;
  const E1 = (s2 * p.V) / den, E2 = (s1 * p.V) / den;
  const rs1 = e1 * E1, rs2 = -e2 * E2, rsi = ((e2 * s1 - e1 * s2) * p.V) / den;
  return { s1, s2, e1, e2, d1, d2, J, E1, E2, rs1, rs2, rsi };
}

export default {
  id: '5-4',
  section: '5-6',
  title: 'Capacitor with two lossy dielectrics',
  source: 'slides',
  bookPage: 214,
  statement: `An emf $\\mathcal{V}$ is applied across a parallel-plate capacitor of area $S$. The space between the plates is filled with two lossy dielectrics of thicknesses $d_1$ and $d_2$, permittivities $\\epsilon_1$ and $\\epsilon_2$, and conductivities $\\sigma_1$ and $\\sigma_2$.

Determine (a) the current density between the plates, (b) the electric field intensities in both dielectrics, and (c) the surface charge densities on the plates and at the interface.`,

  params: [
    { id: 'V', label: '\\mathcal{V}', min: 1, max: 100, step: 1, value: 10, unit: '\\text{V}' },
    { id: 'ls1', label: '\\sigma_1', min: -12, max: -6, step: 0.1, value: -9, format: pow10, unit: '\\text{S/m}' },
    { id: 'ls2', label: '\\sigma_2', min: -12, max: -6, step: 0.1, value: -10, format: pow10, unit: '\\text{S/m}' },
    { id: 'er1', label: '\\epsilon_1/\\epsilon_0', min: 1, max: 10, step: 0.1, value: 2 },
    { id: 'er2', label: '\\epsilon_2/\\epsilon_0', min: 1, max: 10, step: 0.1, value: 4 },
    { id: 'd1', label: 'd_1', min: 0.5, max: 5, step: 0.1, value: 1, unit: '\\text{mm}' },
    { id: 'd2', label: 'd_2', min: 0.5, max: 5, step: 0.1, value: 2, unit: '\\text{mm}' },
  ],
  camera: { position: [-1.6, -6.2, 2.6], target: [-0.3, 0, -0.1] },

  build(k, p) {
    const s = solve(p);
    const g1 = (G * p.d1) / (p.d1 + p.d2), g2 = G - g1;
    const zt = G / 2, zb = -G / 2, zi = zt - g1;
    const z1 = zt - g1 / 2, z2 = zi - g2 / 2;

    // plates and layers
    const plates = k.group(
      k.box([-W, -W, zt], [W, W, zt + 0.07], { color: COLORS.conductor, metal: true }),
      k.box([-W, -W, zb - 0.07], [W, W, zb], { color: COLORS.conductor, metal: true }),
    );
    const slabs = k.group(
      k.box([-W + 0.004, -W + 0.004, zi + 0.002], [W - 0.004, W - 0.004, zt - 0.004], { color: MEDIUM1, opacity: 0.38 }),
      k.box([-W + 0.004, -W + 0.004, zb + 0.004], [W - 0.004, W - 0.004, zi - 0.002], { color: MEDIUM2, opacity: 0.45 }),
      k.line([[-W, -W, zi], [W, -W, zi], [W, W, zi], [-W, W, zi], [-W, -W, zi]], { color: '#868e96', width: 1.5, dashed: true }),
    );
    const labels = k.group(
      k.label([W + 0.45, -W, z1], '\\epsilon_1,\\ \\sigma_1', { color: '#1864ab', occlude: true }),
      k.label([W + 0.45, -W, z2], '\\epsilon_2,\\ \\sigma_2', { color: '#d9480f', occlude: true }),
      k.dimension([-W, -W, zi], [-W, -W, zt], 'd_1', { offset: [-0.02, -0.3, 0], color: '#444' }),
      k.dimension([-W, -W, zb], [-W, -W, zi], 'd_2', { offset: [-0.02, -0.3, 0], color: '#444' }),
      k.label([0.3 * W, -0.2 * W, zt + 0.2], '\\text{area } S', { color: '#555' }),
    );

    // battery and leads (left side)
    const xb = -W - 0.75;
    const bat = battery(k, [xb, 0, 0], { dir: [0, 0, 1], perp: [1, 0, 0], label: '\\mathcal{V}', labelOffset: [-0.05, 0, 0] });
    const wire = (pts) => k.line(pts, { color: '#343a40', width: 3 });
    const circuit = k.group(
      bat.group,
      wire([bat.plus, [xb, 0, zt + 0.035], [-W, 0, zt + 0.035]]),
      wire([bat.minus, [xb, 0, zb - 0.035], [-W, 0, zb - 0.035]]),
    );

    // current: J1 = J2, same density and speed of the flow dots in both layers
    const flows = [];
    for (const x of [-0.75, 0, 0.75]) for (const y of [-0.75, 0, 0.75]) {
      const pts = [[x, y, zt - 0.01], [x, y, zb + 0.01]];
      flows.push(k.line(pts, { color: COLORS.J, width: 2.5, opacity: 0.8 }));
      flows.push(k.flow(pts, { color: '#e67700', size: 0.04, speed: 0.45, count: 5 }));
    }
    const current = k.group(...flows,
      k.label([0.75, -0.75, z1], '\\mathbf{J}_1', { color: '#b35900', offset: [-22, 0], occlude: true }),
      k.label([0.75, -0.75, z2], '\\mathbf{J}_2', { color: '#b35900', offset: [-22, 0], occlude: true }),
    );

    // E arrows: length ∝ E, scaled so that the larger one fits its layer
    const c = Math.min((0.8 * g1) / s.E1, (0.8 * g2) / s.E2);
    const L1 = c * s.E1, L2 = c * s.E2;
    const Ear = [];
    for (const x of [-0.95, -0.38, 0.38, 0.95]) {
      Ear.push(k.arrow([x, -W - 0.02, z1 + L1 / 2], [0, 0, -L1], { color: COLORS.E, head: Math.min(0.16, L1 * 0.4), shaft: 0.025 }));
      Ear.push(k.arrow([x, -W - 0.02, z2 + L2 / 2], [0, 0, -L2], { color: COLORS.E, head: Math.min(0.16, L2 * 0.4), shaft: 0.025 }));
    }
    const efield = k.group(...Ear,
      k.label([0, -W - 0.02, z1], '\\mathbf{E}_1', { color: COLORS.E, offset: [0, 0], occlude: true }),
      k.label([0, -W - 0.02, z2], '\\mathbf{E}_2', { color: COLORS.E, offset: [0, 0], occlude: true }),
    );

    // surface charges: number of balls ∝ |ρs|
    const rmax = Math.max(Math.abs(s.rs1), Math.abs(s.rs2), Math.abs(s.rsi)) || 1;
    const sheet = (z, rho) => {
      const n = Math.abs(rho) / rmax < 0.01 ? 0 : Math.max(1, Math.round((49 * Math.abs(rho)) / rmax));
      if (!n) return k.group();
      return balls(k, spreadGrid([0, 0, z], [1, 0, 0], [0, 1, 0], W * 0.95, W * 0.95, n), { r: 0.055, color: rho > 0 ? COLORS.pos : COLORS.neg });
    };
    const plateCharge = k.group(
      sheet(zt - 0.06, s.rs1), sheet(zb + 0.06, s.rs2),
      k.label([W + 0.45, -W, zt - 0.02], '\\rho_{s1}', { color: s.rs1 >= 0 ? COLORS.pos : COLORS.neg }),
      k.label([W + 0.45, -W, zb + 0.02], '\\rho_{s2}', { color: s.rs2 >= 0 ? COLORS.pos : COLORS.neg }),
    );
    const interfaceCharge = k.group(
      sheet(zi, s.rsi),
      k.label([W + 0.45, -W, zi], '\\rho_{si}', { color: s.rsi >= 0 ? COLORS.pos : COLORS.neg }),
    );

    // normals used in (c)
    const normals = k.group(
      k.arrow([W * 0.75, -W * 0.75, zt], [0, 0, -0.4], { color: COLORS.normal, label: '\\mathbf{a}_{n}', head: 0.1, shaft: 0.012, labelOffset: [16, 0] }),
      k.arrow([W * 0.75, -W * 0.75, zb], [0, 0, 0.4], { color: COLORS.normal, label: '\\mathbf{a}_{n}', head: 0.1, shaft: 0.012, labelOffset: [16, 0] }),
    );

    return { plates, slabs, labels, circuit, current, efield, plateCharge, interfaceCharge, normals };
  },

  steps: [
    {
      title: 'Setup',
      text: 'Two lossy dielectric layers in series between the plates. The battery keeps the upper plate at $+\\mathcal{V}$ relative to the lower one. Fringing at the edges is neglected, so all fields are normal to the plates.',
      show: ['plates', 'slabs', 'labels', 'circuit'],
      view: { position: [-1.6, -6.2, 2.6], target: [-0.3, 0, -0.1] },
    },
    {
      title: '(a) Normal $\\mathbf{J}$ is continuous',
      text: 'At the interface $J_{1n}=J_{2n}$, so the same current density flows through both layers ($\\mathbf{J}_1=\\mathbf{J}_2$).',
      math: 'J_{1n}=J_{2n}\\;\\Rightarrow\\;\\sigma_1E_{1n}=\\sigma_2E_{2n}',
      add: ['current'],
    },
    {
      title: '(a) Sum of the voltages',
      text: 'The voltages across the two layers add up to $\\mathcal{V}$; use $E=J/\\sigma$ and $J=I/S$ in each layer (two resistors in series).',
      math: '\\begin{aligned}\\mathcal{V}&=E_1d_1+E_2d_2=\\frac{J_{1n}}{\\sigma_1}d_1+\\frac{J_{2n}}{\\sigma_2}d_2\\\\[4pt] &=\\Big(\\frac{d_1}{\\sigma_1S}+\\frac{d_2}{\\sigma_2S}\\Big)I\\\\[4pt] J&=\\frac{I}{S}=\\frac{\\mathcal{V}}{(d_1/\\sigma_1)+(d_2/\\sigma_2)}\\\\[4pt] &=\\frac{\\sigma_1\\sigma_2\\mathcal{V}}{\\sigma_2d_1+\\sigma_1d_2}\\ \\ (\\mathrm{A/m^2})\\end{aligned}',
    },
    {
      title: '(b) Fields in the two layers',
      text: 'Two equations: the voltages add up to $\\mathcal{V}$, and $J_1=J_2$. The layer with the *smaller* conductivity carries the larger field — change $\\sigma_1$, $\\sigma_2$ to see it.',
      math: '\\begin{gathered}\\mathcal{V}=E_1d_1+E_2d_2,\\qquad \\sigma_1E_1=\\sigma_2E_2\\\\[4pt] E_1=\\frac{\\sigma_2\\mathcal{V}}{\\sigma_2d_1+\\sigma_1d_2}\\\\[4pt] E_2=\\frac{\\sigma_1\\mathcal{V}}{\\sigma_2d_1+\\sigma_1d_2}\\ \\ (\\mathrm{V/m})\\end{gathered}',
      hide: ['current'],
      add: ['efield'],
      view: { position: [-0.6, -6.6, 1.0], target: [-0.3, 0, 0] },
    },
    {
      title: '(c) Charges on the plates',
      text: 'On a conductor $\\rho_s=D_n=\\epsilon E_n$ with $\\mathbf{a}_n$ the outward normal. At the lower plate $\\mathbf{E}_2$ and $\\mathbf{a}_n$ are opposite, hence the minus sign.',
      math: '\\begin{aligned}\\rho_{s1}&=\\epsilon_1E_1=\\frac{\\epsilon_1\\sigma_2\\mathcal{V}}{\\sigma_2d_1+\\sigma_1d_2}\\\\[4pt] \\rho_{s2}&=-\\epsilon_2E_2=-\\frac{\\epsilon_2\\sigma_1\\mathcal{V}}{\\sigma_2d_1+\\sigma_1d_2}\\end{aligned}',
      add: ['plateCharge', 'normals'],
      style: { plates: { opacity: 0.35 } }, // see the charge sheets through the plates
      view: { position: [-1.2, -5.8, 3.2], target: [-0.3, 0, -0.1] },
    },
    {
      title: '(c) Charge at the interface',
      text: 'From Eq. (5-69), $\\rho_s=(\\epsilon_1-\\epsilon_2\\sigma_1/\\sigma_2)E_{1n}$ with the normal pointing from medium 2 into medium 1 (here $E_{1n}=-E_1$):',
      math: '\\begin{aligned}\\rho_{si}&=\\Big(\\epsilon_2\\frac{\\sigma_1}{\\sigma_2}-\\epsilon_1\\Big)\\frac{\\sigma_2\\mathcal{V}}{\\sigma_2d_1+\\sigma_1d_2}\\\\[4pt] &=\\frac{(\\epsilon_2\\sigma_1-\\epsilon_1\\sigma_2)\\mathcal{V}}{\\sigma_2d_1+\\sigma_1d_2}\\ \\ (\\mathrm{C/m^2})\\end{aligned}',
      hide: ['normals'],
      add: ['interfaceCharge'],
      style: { plates: { opacity: 0.35 } },
    },
    {
      title: 'Check: total charge is zero',
      extra: true,
      text: '$\\rho_{s2}\\neq-\\rho_{s1}$, but the three sheets together are neutral. Set $\\sigma_2/\\sigma_1=\\epsilon_2/\\epsilon_1$ (e.g. $\\sigma_2=2\\sigma_1$ with $\\epsilon_2=2\\epsilon_1$) and the interface charge vanishes.',
      math: '\\rho_{s1}+\\rho_{s2}+\\rho_{si}=0',
      show: ['plates', 'slabs', 'labels', 'circuit', 'efield', 'plateCharge', 'interfaceCharge'],
      style: { plates: { opacity: 0.35 } },
      view: { position: [-1.2, -5.8, 3.2], target: [-0.3, 0, -0.1] },
    },
  ],

  results(p) {
    const s = solve(p);
    const C = (x) => `${fmt(x)}\\ \\mathrm{C/m^2}`;
    return [
      { label: 'J', value: `${fmt(s.J)}\\ \\mathrm{A/m^2}` },
      { label: 'E_1', value: `${fmt(s.E1)}\\ \\mathrm{V/m}` },
      { label: 'E_2', value: `${fmt(s.E2)}\\ \\mathrm{V/m}` },
      { label: '\\rho_{s1}', value: C(s.rs1) },
      { label: '\\rho_{s2}', value: C(s.rs2) },
      { label: '\\rho_{si}', value: C(s.rsi) },
      { label: '\\rho_{s1}+\\rho_{s2}+\\rho_{si}', value: fmt(Math.abs(s.rs1 + s.rs2 + s.rsi) < 1e-6 * Math.abs(s.rs2) ? 0 : s.rs1 + s.rs2 + s.rsi) },
    ];
  },

  answer: `$$J=\\frac{\\sigma_1\\sigma_2\\mathcal{V}}{\\sigma_2d_1+\\sigma_1d_2},\\quad E_1=\\frac{\\sigma_2\\mathcal{V}}{\\sigma_2d_1+\\sigma_1d_2},\\quad E_2=\\frac{\\sigma_1\\mathcal{V}}{\\sigma_2d_1+\\sigma_1d_2}$$
$$\\rho_{s1}=\\epsilon_1E_1,\\quad \\rho_{s2}=-\\epsilon_2E_2,\\quad \\rho_{si}=\\frac{(\\epsilon_2\\sigma_1-\\epsilon_1\\sigma_2)\\mathcal{V}}{\\sigma_2d_1+\\sigma_1d_2}$$`,
};
