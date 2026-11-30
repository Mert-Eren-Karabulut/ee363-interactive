// Example 3-24 (Cheng) — stored electrostatic energy in a parallel-plate capacitor charged to V.
// Follows the slide: We = ½∫εE² dv, E = V/d, We = ½(εS/d)V² = ½CV² = ½QV = Q²/2C.
import { COLORS } from '../../engine/colors.js';
import { V } from '../../engine/math.js';
import { colormap } from '../../engine/colormap.js';
import { gridPoints, dots, plateZ, battery, sci, EPS0_SI } from './_helpers.js';

const HX = 1.25, HY = 0.9;

export default {
  id: '3-24',
  section: '3-11.1',
  title: 'Energy stored in a parallel-plate capacitor',
  source: 'slides',
  statement: `In Fig. 3-39 a parallel-plate capacitor of area $S$ and separation $d$ is charged to a voltage $V$. The permittivity of the dielectric is $\\epsilon$.

Find the stored electrostatic energy.`,

  params: [
    { id: 'V', label: 'V', min: 10, max: 500, step: 5, value: 100, unit: '\\,\\mathrm{V}' },
    { id: 'd', label: 'd', min: 0.5, max: 4, step: 0.1, value: 2, unit: '\\,\\mathrm{mm}' },
    { id: 'S', label: 'S', min: 25, max: 200, step: 5, value: 100, unit: '\\,\\mathrm{cm^2}' },
    { id: 'er', label: '\\epsilon_r', min: 1, max: 10, step: 0.1, value: 1 },
  ],
  camera: { position: [0.8, -6.6, 2.4], target: [-0.6, 0, 0.35] },

  build(k, p) {
    const d = 0.32 * p.d + 0.25; // drawn gap (schematic)
    const t = 0.06;
    const E = p.V / (p.d * 1e-3);
    const we = 0.5 * p.er * EPS0_SI * E * E; // J/m³
    const weRef = 0.5 * 10 * EPS0_SI * (500 / 0.5e-3) ** 2;
    const level = Math.min(1, Math.sqrt(we / weRef) * 1.6);

    const xb = -HX - 1.0; // battery position
    const circuit = k.group(
      plateZ(k, [0, 0, -t / 2], HX, HY, t),
      k.line([[-HX, 0, d + t / 2], [xb, 0, d + t / 2], [xb, 0, d / 2 + 0.06]], { color: '#333', width: 3 }),
      k.line([[-HX, 0, -t / 2], [xb, 0, -t / 2], [xb, 0, d / 2 - 0.06]], { color: '#333', width: 3 }),
      battery(k, [xb, 0, d / 2], { axis: [0, 0, 1], across: [1, 0, 0], size: 0.2, label: 'V' }),
      k.label([HX - 0.45, HY * 0.3, d + t + 0.14], '\\text{Area } S', { color: '#444' }),
      k.dimension([HX + 0.15, -HY, 0], [HX + 0.15, -HY, d], 'd', { color: '#444' }),
      k.label([HX - 0.25, -HY, d * 0.5], '\\epsilon', { color: '#1c7c63', size: 20 }),
    );
    // upper plate and dielectric on their own layers (see-through plate / no colour mixing per step)
    const upper = plateZ(k, [0, 0, d + t / 2], HX, HY, t);
    const diel = k.box([-HX, -HY, 0], [HX, HY, d], { color: COLORS.dielectric, opacity: 0.16, depthWrite: false });
    const top = gridPoints([-HX + 0.12, -HY + 0.12, d - 0.035], [2 * HX - 0.24, 0, 0], [0, 2 * HY - 0.24, 0], 9, 5);
    const charges = k.group(
      dots(top, { r: 0.035, color: COLORS.pos }),
      dots(top.map((q) => q.clone().setZ(0.035)), { r: 0.035, color: COLORS.neg }),
      k.label([0.2, -HY, d + 0.25], '+Q', { color: COLORS.pos }),
      k.label([0.2, -HY, -0.25], '-Q', { color: COLORS.neg }),
    );
    const fpts = gridPoints([-HX + 0.3, -HY + 0.3, d - 0.05], [2 * HX - 0.6, 0, 0], [0, 2 * HY - 0.6, 0], 5, 2);
    const field = k.group(
      k.vectorField(() => V(0, 0, -1), fpts, { color: COLORS.E, scale: d - 0.12, max: 5, thickness: 0.5, mode: 'unit' }),
      k.label([-0.45, -HY, d * 0.5], 'E=\\frac{V}{d}', { color: COLORS.E }),
    );
    const col = colormap('heat', 0.25 + 0.75 * level);
    const volume = k.group(
      k.box([-HX, -HY, 0.005], [HX, HY, d - 0.005], { color: '#' + col.getHexString(), opacity: 0.25 + 0.45 * level, depthWrite: false, edges: '#8f2d00' }),
      k.label([-0.45, -HY, d * 0.5], 'w_e=\\tfrac12\\epsilon E^2', { color: '#8f2d00' }),
      k.label([0.75, -HY, d * 0.5], '\\text{volume } Sd', { color: '#8f2d00', size: 15 }),
    );

    return { circuit, top: upper, diel, charges, field, volume };
  },

  steps: [
    {
      title: 'Capacitor charged by a battery',
      text: 'With the d-c source connected, the upper plate is charged to $+Q$ and the lower to $-Q$. The fringing of the field at the edges is neglected.',
      show: ['circuit', 'top', 'diel', 'charges'],
    },
    {
      title: 'The field between the plates',
      text: 'Uniform over the plate and constant across the dielectric:',
      math: 'E=\\frac{V}{d}',
      add: ['field'],
      style: { top: { opacity: 0.4 } },
    },
    {
      title: 'Energy from the field',
      text: 'Use Eq. (3-176b). The integrand is constant, so the integral is just $w_e$ times the volume $Sd$.',
      math: '\\begin{aligned}W_e&=\\frac12\\int_{V\'}\\epsilon E^2\\,dv=\\frac12\\int_{V\'}\\epsilon\\Big(\\frac Vd\\Big)^2dv\\\\&=\\frac12\\epsilon\\Big(\\frac Vd\\Big)^2(Sd)\\end{aligned}',
      show: ['circuit', 'top', 'volume'],
      style: { top: { opacity: 0.4 } },
    },
    {
      title: 'Recognise the capacitance',
      text: 'The bracket is the capacitance of the parallel-plate capacitor, $C=\\epsilon S/d$ (Example 3-17).',
      math: 'W_e=\\frac12\\underbrace{\\Big(\\epsilon\\frac Sd\\Big)}_{C}V^2=\\frac12CV^2',
      style: { top: { opacity: 0.4 } },
    },
    {
      title: 'Three equivalent forms',
      text: 'Since $Q=CV$. These hold for any two-conductor capacitor.',
      math: 'W_e=\\frac12CV^2=\\frac12QV=\\frac{Q^2}{2C}\\quad(\\mathrm{J})',
      show: ['circuit', 'top', 'diel', 'charges', 'field'],
      style: { top: { opacity: 0.4 } },
    },
  ],

  results(p) {
    const S = p.S * 1e-4, d = p.d * 1e-3, eps = p.er * EPS0_SI;
    const C = (eps * S) / d, E = p.V / d, Q = C * p.V;
    return [
      { label: 'E=V/d', value: sci(E, 'V/m') },
      { label: 'w_e=\\tfrac12\\epsilon E^2', value: sci(0.5 * eps * E * E, 'J/m^3') },
      { label: 'C', value: sci(C * 1e12, 'pF') },
      { label: 'Q=CV', value: sci(Q * 1e9, 'nC') },
      { label: 'W_e=\\tfrac12CV^2', value: sci(0.5 * C * p.V * p.V, 'J') },
    ];
  },

  answer: '$$W_e=\\frac12\\epsilon\\Big(\\frac Vd\\Big)^2(Sd)=\\frac12CV^2=\\frac12QV=\\frac{Q^2}{2C}\\ \\ (\\mathrm{J})$$',
};
