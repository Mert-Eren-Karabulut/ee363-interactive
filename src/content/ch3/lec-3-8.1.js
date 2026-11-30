// Lecture 3-8.1 — Dielectric strength: breakdown in a uniform gap, and field concentration at sharp points.
import { COLORS } from '../../engine/colors.js';
import { V } from '../../engine/math.js';
import { gridPoints, dots, plateZ, sparkPoints, battery, sci } from './_helpers.js';

// Table 3-1 (Cheng): dielectric constant and dielectric strength (V/m)
const MAT = {
  air: { name: 'Air (atmospheric pressure)', er: '1.0', Emax: 3e6 },
  oil: { name: 'Mineral oil', er: '2.3', Emax: 15e6 },
  paper: { name: 'Paper', er: '2–4', Emax: 15e6 },
  poly: { name: 'Polystyrene', er: '2.6', Emax: 20e6 },
  rubber: { name: 'Rubber', er: '2.3–4.0', Emax: 25e6 },
  glass: { name: 'Glass', er: '4–10', Emax: 30e6 },
  mica: { name: 'Mica', er: '6.0', Emax: 200e6 },
};
const HX = 1.2, HY = 0.8;

export default {
  section: '3-8.1',
  title: 'Dielectric Strength',
  statement: `A very strong field pulls electrons completely out of the molecules. They are accelerated, collide with the lattice and ionize more atoms (avalanche): the material becomes conducting. This is **dielectric breakdown**. The maximum field a material can withstand without breakdown is its **dielectric strength** — not to be confused with its dielectric constant.

Table 3-1 (dielectric constant; strength in V/m): air 1.0, $3\\times10^6$; mineral oil 2.3, $15\\times10^6$; paper 2–4, $15\\times10^6$; polystyrene 2.6, $20\\times10^6$; rubber 2.3–4.0, $25\\times10^6$; glass 4–10, $30\\times10^6$; mica 6.0, $200\\times10^6$.`,
  keyEquations: [
    { tex: 'E_{\\text{air}}^{\\max}\\approx3\\ \\mathrm{kV/mm}=3\\times10^6\\ \\mathrm{V/m}', note: 'dielectric strength of air at atmospheric pressure' },
    { tex: 'E_n=\\frac{\\rho_s}{\\epsilon_0}', note: 'charge concentrates at sharp points, so $E$ is highest there (3-72)' },
    { tex: '\\frac{E_{1n}}{E_{2n}}=\\frac{b_2}{b_1}', note: 'two connected spheres: the smaller sphere has the larger field (Ex. 3-13)' },
  ],
  params: [
    { id: 'mat', type: 'select', title: 'Material between the plates', value: 'air', options: Object.entries(MAT).map(([value, m]) => ({ value, label: m.name })) },
    { id: 'V', label: 'V', min: 0, max: 100, step: 0.5, value: 20, unit: '\\,\\mathrm{kV}' },
    { id: 'd', label: 'd', min: 1, max: 20, step: 0.5, value: 10, unit: '\\,\\mathrm{mm}' },
  ],
  camera: { position: [0.6, -6.4, 1.2], target: [0.3, 0, 0.1] },

  build(k, p) {
    const m = MAT[p.mat];
    const E = (p.V * 1e3) / (p.d * 1e-3);
    const ratio = E / m.Emax;
    const g = 0.35 + 0.06 * p.d; // drawn gap
    const z0 = -g / 2, z1 = g / 2;
    const xb = -HX - 0.8;
    const gap = k.group(
      plateZ(k, [0, 0, z1 + 0.03], HX, HY, 0.06),
      plateZ(k, [0, 0, z0 - 0.03], HX, HY, 0.06),
      k.box([-HX, -HY, z0], [HX, HY, z1], { color: p.mat === 'air' ? '#d0ebff' : COLORS.dielectric, opacity: 0.18, depthWrite: false }),
      k.line([[-HX, 0, z1 + 0.03], [xb, 0, z1 + 0.03], [xb, 0, 0.06]], { color: '#333', width: 3 }),
      k.line([[-HX, 0, z0 - 0.03], [xb, 0, z0 - 0.03], [xb, 0, -0.06]], { color: '#333', width: 3 }),
      battery(k, [xb, 0, 0], { size: 0.18, label: 'V' }),
      k.dimension([HX + 0.15, -HY, z0], [HX + 0.15, -HY, z1], 'd', { color: '#444' }),
      k.label([0, -HY, z1 + 0.3], `\\text{${m.name.replace(/ \(.*/, '')}}`, { color: '#1c7c63', occlude: true }),
    );
    const fpts = gridPoints([-HX + 0.3, -HY + 0.3, z1 - 0.04], [2 * HX - 0.6, 0, 0], [0, 2 * HY - 0.6, 0], 5, 2);
    const field = k.vectorField(() => V(0, 0, -1), fpts, { color: COLORS.E, scale: g - 0.1, max: 5, thickness: 0.5, mode: 'unit' });

    // gauge: E / dielectric strength
    const GX = HX + 0.75, GH = 1.4, gz = -GH / 2;
    const fill = Math.min(1.25, ratio);
    const gauge = k.group(
      k.box([GX - 0.09, -0.09, gz], [GX + 0.09, 0.09, gz + GH * 1.25], { color: '#dee2e6', opacity: 0.6, depthWrite: false }),
      fill > 0.005 ? k.box([GX - 0.08, -0.1, gz], [GX + 0.08, 0.1, gz + GH * fill], { color: ratio >= 1 ? COLORS.F : COLORS.E }) : null,
      k.line([[GX - 0.2, -0.1, gz + GH], [GX + 0.2, -0.1, gz + GH]], { color: COLORS.F, width: 3 }),
      k.label([GX + 0.1, -0.1, gz + GH + 0.08], 'E_{\\max}', { color: COLORS.F, offset: [30, 0], occlude: true }),
      k.label([GX, -0.1, gz - 0.16], 'E/E_{\\max}', { color: '#444', size: 15, occlude: true }),
    );

    // sparks when the field exceeds the dielectric strength
    const sparks = k.group();
    if (ratio >= 1) {
      const sets = [];
      for (let s = 0; s < 3; s++) {
        const gs = k.group();
        for (let j = 0; j < 3; j++) {
          const x = -0.8 + 0.8 * j + 0.3 * Math.sin(5 * s + j), y = -0.3 + 0.25 * Math.cos(3 * s + j);
          gs.add(k.line(sparkPoints([x, y, z1], [x + 0.1, y, z0], 11 + 7 * s + j, 9, 0.07), { color: '#fcc419', width: 4 }));
          gs.add(k.line(sparkPoints([x, y, z1], [x + 0.1, y, z0], 11 + 7 * s + j, 9, 0.07), { color: '#ffffff', width: 1.5 }));
        }
        sets.push(gs);
        sparks.add(gs);
      }
      let tAcc = 0, cur = 0;
      k.tick((dt) => { tAcc += dt; if (tAcc > 0.09) { tAcc = 0; cur = (cur + 1) % 3; sets.forEach((s, i) => (s.visible = i === cur)); } });
      sparks.add(k.label([0, -HY, z0 - 0.3], '\\textbf{BREAKDOWN}', { color: COLORS.F, size: 20 }));
    }

    // sharp points: two connected spheres, field on each surface ∝ 1/b
    const b1 = 0.22, b2 = 0.75;
    const c1 = V(-1.1, 0, 0.55), c2 = V(0.55, 0, -0.25);
    const arrowsOn = (c, b, L) => {
      const out = [];
      for (let i = 0; i < 10; i++) {
        const t = (2 * Math.PI * i) / 10;
        const n = V(Math.cos(t), 0, Math.sin(t));
        out.push(k.arrow(c.clone().addScaledVector(n, b), n.clone().multiplyScalar(L), { color: COLORS.E, head: Math.min(0.14, L * 0.4), shaft: 0.02 }));
      }
      return out;
    };
    const sharp = k.group(
      k.sphere(c1, b1, { color: COLORS.conductor, metal: true }),
      k.sphere(c2, b2, { color: COLORS.conductor, metal: true }),
      k.tube([c1, c2], { radius: 0.025, color: '#777' }),
      ...arrowsOn(c1, b1, 0.75 * (b2 / b1) * 0.3),
      ...arrowsOn(c2, b2, 0.3),
      k.label(c1.clone().add(V(0, 0, b1 + 0.95)), 'E_{1n}\\ \\text{(small } b_1)', { color: COLORS.E }),
      k.label(c2.clone().add(V(0.4, 0, b2 + 0.5)), 'E_{2n}', { color: COLORS.E }),
    );

    return { gap, field, gauge, sparks, sharp };
  },

  steps: [
    {
      title: 'Dielectric strength',
      text: 'The **dielectric strength** is the maximum $E$ field that a dielectric material can withstand without breakdown. Here a battery holds $V$ across a gap $d$ filled with the chosen material, so $E=V/d$; the bar compares $E$ with $E_{\\max}$ (Table 3-1).',
      math: 'E=\\frac{V}{d}\\quad\\text{vs.}\\quad E_{\\max}',
      show: ['gap', 'field', 'gauge'],
    },
    {
      title: 'Dielectric breakdown',
      text: 'If $E$ is very strong it pulls the electrons completely out of the molecules; they accelerate and collide violently with the lattice (ionization). The material becomes conducting and large currents may result. Raise $V$ (or reduce $d$) until $E>E_{\\max}$, then try mineral oil or mica at the same $V$.',
      math: '\\text{dielectric strength of air}\\approx3\\ \\mathrm{kV/mm}',
      add: ['sparks'],
    },
    {
      title: 'Charge concentrates at sharp points',
      text: 'Since $E_n=\\rho_s/\\epsilon_0$, $E$ in the immediate vicinity of sharp points is much higher than at points on a relatively flat surface with a small curvature. Two spheres joined by a wire are at the same potential, so $Q_1/Q_2=b_1/b_2$ and $E_{1n}/E_{2n}=b_2/b_1$: the smaller sphere has the stronger field. Lightning rods work this way (Example 3-13).',
      math: 'E_n=\\frac{\\rho_s}{\\epsilon_0},\\qquad\\frac{E_{1n}}{E_{2n}}=\\frac{b_2}{b_1}',
      show: ['sharp'],
      view: { position: [-0.2, -6.0, 0.6], target: [-0.2, 0, 0.1] },
    },
  ],

  results(p) {
    const m = MAT[p.mat];
    const E = (p.V * 1e3) / (p.d * 1e-3);
    return [
      { label: 'E=V/d', value: sci(E / 1e6, 'MV/m') },
      { label: 'E_{\\max}\\ (\\text{Table 3-1})', value: sci(m.Emax / 1e6, 'MV/m') },
      { label: '\\epsilon_r', value: m.er.replace('–', '\\text{–}') },
      { label: 'V_{\\text{breakdown}}=E_{\\max}d', value: sci((m.Emax * p.d * 1e-3) / 1e3, 'kV') },
    ];
  },
};
