// Example 3-17 (Cheng) — capacitance of a parallel-plate capacitor.
// Follows the slide: ρs = Q/S, E from the boundary condition at the conductor, V12 by line integral, C = Q/V12.
// Cheng's figure has y vertical: world z is labelled y, world −y is labelled z (right-handed).
import { COLORS } from '../../engine/colors.js';
import { V } from '../../engine/math.js';
import { axesCustom, gridPoints, dots, plateZ, sci, EPS0_SI } from './_helpers.js';

const geo = (p) => {
  const side = 0.26 * Math.sqrt(p.S); // drawn side of the square plates
  const d = 0.32 * p.d + 0.25; // drawn separation (schematic, not to scale)
  return { hx: side / 2, hy: Math.min(side / 2, 1.1), d };
};

export default {
  id: '3-17',
  section: '3-10',
  title: 'Capacitance of a parallel-plate capacitor',
  source: 'slides',
  statement: `A parallel-plate capacitor consists of two parallel conducting plates of area $S$ separated by a uniform distance $d$. The space between the plates is filled with a dielectric of a constant permittivity $\\epsilon$.

Determine the capacitance.`,

  params: [
    { id: 'S', label: 'S', min: 25, max: 150, step: 1, value: 100, unit: '\\,\\mathrm{cm^2}' },
    { id: 'd', label: 'd', min: 0.5, max: 4, step: 0.1, value: 2, unit: '\\,\\mathrm{mm}' },
    { id: 'er', label: '\\epsilon_r', min: 1, max: 10, step: 0.1, value: 2.5 },
  ],
  camera: { position: [2.3, -6.6, 1.35], target: [0, 0, 0.4] },

  build(k, p) {
    const { hx, hy, d } = geo(p);
    const t = 0.06;
    const plates = k.group(
      plateZ(k, [0, 0, -t / 2], hx, hy, t),
      k.box([-hx, -hy, 0], [hx, hy, d], { color: COLORS.dielectric, opacity: 0.18, depthWrite: false }),
      k.label([hx - 0.25, -hy, d * 0.22], '\\epsilon', { color: '#1c7c63', size: 20 }),
    );
    // upper plate on its own layer: drawn solid, made see-through in the steps about the field inside
    const upper = plateZ(k, [0, 0, d + t / 2], hx, hy, t);
    const dims = k.group(
      k.dimension([hx + 0.15, -hy, 0], [hx + 0.15, -hy, d], 'd', { color: '#444' }),
      k.label([hx * 0.55, hy * 0.3, d + t + 0.12], '\\text{Area } S', { color: '#444' }),
    );
    // fringing (neglected): dashed bulges at the two edges, as circled on the slide
    const bulge = (s) => k.curve((u) => [s * (hx + 0.32 * Math.sin(Math.PI * u)), -hy, d * u], 0, 1, 40);
    const fringe = k.group(
      k.line(bulge(1), { color: COLORS.E, width: 2, dashed: true, dash: 0.06, gap: 0.05, opacity: 0.8 }),
      k.line(bulge(-1), { color: COLORS.E, width: 2, dashed: true, dash: 0.06, gap: 0.05, opacity: 0.8 }),
      k.label([-hx - 0.42, -hy, d + 0.35], '\\text{fringing neglected}', { color: COLORS.E, size: 15 }),
    );

    const top = gridPoints([-hx + 0.12, -hy + 0.12, d - 0.035], [2 * hx - 0.24, 0, 0], [0, 2 * hy - 0.24, 0], 8, 5);
    const bot = top.map((q) => q.clone().setZ(0.035));
    const charges = k.group(
      dots(top, { r: 0.035, color: COLORS.pos }),
      dots(bot, { r: 0.035, color: COLORS.neg }),
      k.label([-hx - 0.25, 0, d + 0.05], '+Q', { color: COLORS.pos }),
      k.label([-hx - 0.25, 0, -0.05], '-Q', { color: COLORS.neg }),
      k.label([hx + 0.45, -hy, d + 0.12], '\\rho_s=Q/S', { color: COLORS.pos, size: 15 }),
    );

    const fpts = gridPoints([-hx + 0.25, -hy + 0.25, d - 0.05], [2 * hx - 0.5, 0, 0], [0, 2 * hy - 0.5, 0], 5, 2);
    const field = k.group(
      k.vectorField(() => V(0, 0, -1), fpts, { color: COLORS.E, scale: d - 0.12, max: 5, thickness: 0.5, mode: 'unit' }),
      k.label([hx * 0.15, -hy, d * 0.5], '\\mathbf{E}=-\\mathbf{a}_y\\frac{Q}{\\epsilon S}', { color: COLORS.E, offset: [0, 0] }),
    );

    // boundary condition at the upper conductor: a_n2 points from the dielectric (2) into the conductor (1)
    const bc = k.group(
      k.arrow([hx * 0.6, -hy, d + t], [0, 0, 0.5], { color: COLORS.normal, head: 0.1, shaft: 0.014, label: '\\mathbf{a}_{n2}=\\mathbf{a}_y', labelOffset: [30, 0] }),
      k.label([hx * 0.1, -hy, d + t + 0.3], '\\text{1: conductor}', { color: '#555', size: 14 }),
      k.label([hx * 0.1, -hy, d - 0.2], '\\text{2: dielectric}', { color: '#1c7c63', size: 14 }),
    );
    // boundary condition at the lower conductor: conductor is again medium 1, a_n2 = −a_y (into the lower plate)
    const bc2 = k.group(
      k.arrow([hx * 0.6, -hy, -t], [0, 0, -0.5], { color: COLORS.normal, head: 0.1, shaft: 0.014, label: '\\mathbf{a}_{n2}=-\\mathbf{a}_y', labelOffset: [34, 0] }),
      k.label([hx * 0.1, -hy, -t - 0.3], '\\text{1: conductor}', { color: '#555', size: 14 }),
      k.label([hx * 0.1, -hy, 0.2], '\\text{2: dielectric}', { color: '#1c7c63', size: 14 }),
    );

    // integration path from the −Q plate (y = 0) to the +Q plate (y = d)
    const x0 = -hx * 0.42;
    const path = k.group(
      k.line([[x0, -hy, 0], [x0, -hy, d]], { color: COLORS.diff, width: 4 }),
      k.arrow([x0, -hy, d * 0.25], [0, 0, Math.min(0.4, d * 0.4)], { color: COLORS.diff, head: 0.1, shaft: 0.016, label: 'd\\boldsymbol{\\ell}=\\mathbf{a}_y\\,dy', labelOffset: [-44, 0] }),
      k.flow([[x0, -hy, 0], [x0, -hy, d]], { count: 2, speed: 0.4, color: COLORS.diff, size: 0.045 }),
      k.label([x0 + 0.22, -hy, -0.22], 'y=0', { color: COLORS.diff, size: 14 }),
      k.label([x0 + 0.22, -hy, d + 0.22], 'y=d', { color: COLORS.diff, size: 14 }),
    );

    const L = hx + 0.9;
    return {
      axes: axesCustom(k, [[[1, 0, 0], 'x', COLORS.ax.x, L], [[0, 0, 1], 'y', COLORS.ax.y, d + 0.9], [[0, -1, 0], 'z', COLORS.ax.z, hy + 0.7]], { origin: [-hx - 0.55, -hy + 0.2, 0] }),
      plates, top: upper, dims, fringe, charges, field, bc, bc2, path,
    };
  },

  steps: [
    {
      title: 'Geometry',
      text: 'Two plates of area $S$ at $y=0$ and $y=d$, filled with a dielectric $\\epsilon$. The fringing of the field at the edges is neglected.',
      show: ['axes', 'plates', 'top', 'dims', 'fringe'],
    },
    {
      title: 'Assume charges $\\pm Q$',
      text: 'Put $+Q$ on the upper plate and $-Q$ on the lower plate, uniformly distributed:',
      math: '\\rho_s=\\frac{Q}{S}',
      show: ['axes', 'plates', 'top', 'dims', 'charges'],
    },
    {
      title: '$\\mathbf{E}$ from the B.C.: (1) upper conductor',
      text: 'Medium 1 is the conductor ($\\mathbf{D}_1=0$), medium 2 the dielectric; $\\mathbf{a}_{n2}$ is the outward normal from medium 2, i.e. $\\mathbf{a}_{n2}=\\mathbf{a}_y$.',
      math: '\\begin{aligned}\\mathbf{a}_{n2}\\cdot(\\mathbf{D}_1-\\mathbf{D}_2)&=\\rho_s,\\quad \\mathbf{D}_1=0\\\\ -\\mathbf{a}_y\\cdot\\mathbf{D}_2&=\\rho_s\\;\\Rightarrow\\;\\mathbf{E}_2=-\\mathbf{a}_y\\frac{\\rho_s}{\\epsilon}\\\\ \\mathbf{E}&=-\\mathbf{a}_y\\frac{\\rho_s}{\\epsilon}=-\\mathbf{a}_y\\frac{Q}{\\epsilon S}\\end{aligned}',
      add: ['field', 'bc'],
      style: { top: { opacity: 0.4 } },
    },
    {
      title: '(2) Lower conductor: the same $\\mathbf{E}$',
      text: 'The conductor is again medium 1 and the dielectric medium 2, now with $\\mathbf{a}_{n2}=-\\mathbf{a}_y$ (into the lower plate) and surface charge $-\\rho_s$. This gives the same field.',
      math: '\\begin{aligned}-\\mathbf{a}_y\\cdot(\\mathbf{D}_1-\\mathbf{D}_2)&=-\\rho_s\\\\ \\mathbf{a}_y\\cdot\\mathbf{D}_2&=-\\rho_s\\;\\Rightarrow\\;\\mathbf{E}_2=-\\mathbf{a}_y\\frac{\\rho_s}{\\epsilon}\\end{aligned}',
      hide: ['bc'],
      add: ['bc2'],
      style: { top: { opacity: 0.4 } },
    },
    {
      title: 'Potential difference $V_{12}$',
      text: 'Integrate from the conductor carrying $-Q$ ($y=0$) to the one carrying $+Q$ ($y=d$). $\\mathbf{E}$ is constant in the dielectric.',
      math: '\\begin{aligned}V_{12}&=-\\int_{y=0}^{y=d}\\Big(-\\mathbf{a}_y\\frac{Q}{\\epsilon S}\\Big)\\cdot(\\mathbf{a}_y\\,dy)\\\\&=\\frac{Q}{\\epsilon S}\\,d\\end{aligned}',
      hide: ['bc2'],
      add: ['path'],
      dim: ['charges'],
      style: { top: { opacity: 0.4 } },
    },
    {
      title: 'Capacitance',
      text: 'The ratio $Q/V_{12}$ is independent of $Q$ or $V_{12}$: it depends only on the geometry and on $\\epsilon$. Try the sliders.',
      math: 'C=\\frac{Q}{V_{12}}=\\epsilon\\frac{S}{d}\\quad(\\mathrm{F})',
      show: ['axes', 'plates', 'top', 'dims', 'charges', 'field'],
      style: { top: { opacity: 0.4 } },
    },
  ],

  results(p) {
    const C = (p.er * EPS0_SI * p.S * 1e-4) / (p.d * 1e-3);
    return [
      { label: 'S', value: `${p.S}\\,\\mathrm{cm^2}` },
      { label: 'C=\\epsilon_r\\epsilon_0S/d', value: sci(C * 1e12, 'pF') },
    ];
  },

  answer: '$$C=\\frac{Q}{V_{12}}=\\epsilon\\frac{S}{d}\\quad(\\mathrm{F}),$$ independent of $Q$ or $V_{12}$. Starting instead from an assumed $V_{12}$: $E=V_{12}/d$, $\\rho_s=\\epsilon V_{12}/d$ and $Q=\\rho_sS$ give the same $C$.',
};
