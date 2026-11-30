// Lecture 3-3 — Coulomb's law: point charge, charge off the origin, superposition, dipole, continuous charge.
import { COLORS } from '../../engine/colors.js';
import { V, toV, pointChargesE, dipoleField } from '../../engine/math.js';
import { spherePoints } from './_helpers.js';
import { K_E, sci } from './_helpers.js';

// three charges (nC) at fixed positions (m) and the field point P
const POS = [V(-1.1, -0.3, 0.0), V(1.1, 0.2, 0.2), V(0.2, -0.2, -1.1)];
const P = V(0.1, -0.4, 1.0);
const sources = (p) => [{ q: p.q1, p: POS[0] }, { q: p.q2, p: POS[1] }, { q: p.q3, p: POS[2] }];

export default {
  section: '3-3',
  title: "Coulomb's Law",
  statement: `From Gauss's law applied to a sphere around a point charge we get the field of a point charge, and from it **Coulomb's law**. Fields of several charges add as vectors (superposition), and a continuous charge distribution is an integral of point-charge contributions.

Set the three charges (in nC; distances in m) with the sliders and watch the vector sum at $P$.`,
  keyEquations: [
    { tex: '\\mathbf{E}=\\mathbf{a}_R\\frac{q}{4\\pi\\epsilon_0R^2}', note: 'point charge at the origin (3-12)' },
    { tex: '\\mathbf{E}_P=\\frac{q(\\mathbf{R}-\\mathbf{R}\')}{4\\pi\\epsilon_0|\\mathbf{R}-\\mathbf{R}\'|^3}', note: 'charge at $\\mathbf{R}\'$ (3-15)' },
    { tex: '\\mathbf{F}_{12}=q_2\\mathbf{E}_{12}=\\mathbf{a}_R\\frac{q_1q_2}{4\\pi\\epsilon_0R^2}', note: "Coulomb's law (3-17); $1/4\\pi\\epsilon_0\\approx9\\times10^9$ m/F" },
    { tex: '\\mathbf{E}=\\frac{1}{4\\pi\\epsilon_0}\\sum_{k=1}^n\\frac{q_k(\\mathbf{R}-\\mathbf{R}\'_k)}{|\\mathbf{R}-\\mathbf{R}\'_k|^3}', note: 'superposition (3-22)' },
    { tex: '\\mathbf{E}=\\frac{p}{4\\pi\\epsilon_0R^3}(\\mathbf{a}_R2\\cos\\theta+\\mathbf{a}_\\theta\\sin\\theta)', note: 'electric dipole, $\\mathbf{p}=q\\mathbf{d}$ (3-31)' },
    { tex: '\\mathbf{E}=\\frac{1}{4\\pi\\epsilon_0}\\int_{V\'}\\mathbf{a}_R\\frac{\\rho}{R^2}dv\'', note: 'continuous charge (3-33); likewise $\\rho_s\\,ds\'$, $\\rho_\\ell\\,d\\ell\'$' },
  ],
  params: [
    { id: 'q1', label: 'q_1', min: -3, max: 3, step: 0.1, value: 2, unit: '\\,\\mathrm{nC}' },
    { id: 'q2', label: 'q_2', min: -3, max: 3, step: 0.1, value: -1.5, unit: '\\,\\mathrm{nC}' },
    { id: 'q3', label: 'q_3', min: -3, max: 3, step: 0.1, value: 1, unit: '\\,\\mathrm{nC}' },
  ],
  camera: { position: [4.4, -5.6, 2.8], target: [0, 0, 0.3] },

  build(k, p) {
    // 1. point charge at the origin with a sphere of radius R
    const R0 = 1.0;
    const single = k.group(
      k.charge([0, 0, 0], 1, { r: 0.12 }),
      k.sphere([0, 0, 0], R0, { color: COLORS.gauss, opacity: 0.12, depthWrite: false }),
      k.line(k.circle([0, 0, 0], R0, [0, 1, 0], 100), { color: COLORS.gauss, width: 2, dashed: true }),
      k.vectorField((x) => x.clone().normalize(), spherePoints(30, R0), { color: COLORS.E, scale: 0.45, mode: 'unit' }),
      k.label([0.12, 0, -0.3], 'q', { color: COLORS.pos }),
      k.label([R0 * 0.7, 0, -R0 * 0.7 - 0.15], 'R', { color: COLORS.gauss }),
    );

    // 2. charge off the origin: R', R, R − R'
    const Rq = V(0.7, 0.3, -0.25), Rp = V(-0.4, -0.2, 1.1);
    const rel = Rp.clone().sub(Rq);
    const off = k.group(
      k.charge(Rq, 1, { r: 0.11 }),
      k.label(Rq.clone().add(V(0.15, 0, -0.2)), 'q', { color: COLORS.pos }),
      k.arrow([0, 0, 0], Rq, { color: '#777', head: 0.12, shaft: 0.016, label: "\\mathbf{R}'", labelOffset: [16, 12] }),
      k.arrow([0, 0, 0], Rp, { color: '#222', head: 0.12, shaft: 0.016, label: '\\mathbf{R}', labelOffset: [-22, -14] }),
      k.arrow(Rq, rel, { color: COLORS.diff, head: 0.12, shaft: 0.018 }),
      k.label(Rq.clone().addScaledVector(rel, 0.55), "\\mathbf{R}-\\mathbf{R}'", { color: COLORS.diff, offset: [40, 0] }),
      k.sphere(Rp, 0.05, { color: '#222' }),
      k.label(Rp, 'P', { color: '#222', offset: [18, 4] }),
      k.arrow(Rp, rel.clone().normalize().multiplyScalar(0.7), { color: COLORS.E, glow: true, head: 0.16, label: '\\mathbf{E}_P', labelOffset: [16, -8] }),
    );

    // 3. two charges and Coulomb's force
    const A = V(-0.9, 0, 0), B = V(0.9, 0, 0);
    const coul = k.group(
      k.charge(A, 1, { r: 0.12, label: 'q_1' }),
      k.charge(B, 1, { r: 0.12, label: 'q_2' }),
      k.dimension(A.clone().add(V(0, 0, -0.35)), B.clone().add(V(0, 0, -0.35)), 'R', { color: '#444' }),
      k.arrow(B, [0.8, 0, 0], { color: COLORS.F, glow: true, head: 0.16, label: '\\mathbf{F}_{12}', labelOffset: [10, -16] }),
      k.arrow(A, [-0.8, 0, 0], { color: COLORS.F, glow: true, head: 0.16, label: '\\mathbf{F}_{21}', labelOffset: [-10, -16] }),
    );

    // 4–6. three charges, contributions at P and their sum
    const src = sources(p);
    const charges = k.group(...src.map((c, i) => Math.abs(c.q) < 0.05 ? null : k.charge(c.p, c.q, { r: 0.09 + 0.025 * Math.abs(c.q), label: `q_${i + 1}` })));
    const Eone = (c) => pointChargesE([c])(P.clone());
    const parts = src.map(Eone);
    const sum = parts.reduce((a, e) => a.add(e.clone()), V());
    const ref = Math.max(...parts.map((e) => e.length()), sum.length(), 1e-6);
    const sc = 1.1 / ref; // drawn length per (nC/m²)
    const contrib = k.group(
      k.sphere(P, 0.05, { color: '#222' }),
      k.label(P, 'P', { color: '#222', offset: [-16, -14] }),
      ...src.map((c) => k.line([c.p, P], { color: '#999', width: 1.4, dashed: true, dash: 0.06, gap: 0.05 })),
      ...parts.map((e, i) => e.length() < 1e-9 ? null : k.arrow(P, e.clone().multiplyScalar(sc), { color: COLORS.E, head: 0.12, shaft: 0.022, label: `\\mathbf{E}_${i + 1}`, labelOffset: [12, 0] })),
    );
    // tip-to-tail chain and the resultant
    let tip = P.clone();
    const chain = [];
    parts.forEach((e) => {
      const v = e.clone().multiplyScalar(sc);
      if (v.length() > 1e-6) chain.push(k.arrow(tip.clone(), v, { color: COLORS.E, opacity: 0.35, head: 0.1, shaft: 0.015 }));
      tip.add(v);
    });
    const total = k.group(...chain,
      sum.length() > 1e-9 ? k.arrow(P, sum.clone().multiplyScalar(sc), { color: COLORS.E, glow: true, head: 0.2, label: '\\mathbf{E}', labelOffset: [18, -14] }) : null);

    // field lines of the three charges (3-D), seeded around the positive ones
    const Ef = pointChargesE(src);
    const seeds = [];
    const negs = src.filter((c) => c.q < 0).map((c) => toV(c.p));
    const posSrc = src.filter((c) => c.q > 0);
    const totalPos = posSrc.reduce((s, c) => s + c.q, 0) || 1;
    for (const c of posSrc) {
      const n = Math.max(4, Math.round((26 * c.q) / totalPos));
      for (const s of spherePoints(n, 0.14, c.p)) seeds.push(s);
    }
    const lines = seeds.length
      ? k.fieldLines(Ef, seeds, { color: COLORS.E, width: 2, direction: 'forward', step: 0.035, maxSteps: 500, arrows: 1, bounds: [[-3, -3, -2.5], [3, 3, 2.8]], stop: (x) => negs.some((q) => x.distanceTo(q) < 0.1), opacity: 0.8 })
      : k.group();

    // dipole
    const d = 0.5;
    const dseeds = [];
    // skip the short lines that leave +q straight down into −q (their arrowheads clutter the gap)
    for (let i = 0; i < 12; i++) { const t = (2 * Math.PI * (i + 0.5)) / 12; if (Math.sin(t) < -0.6) continue; dseeds.push([0.12 * Math.cos(t), 0, d / 2 + 0.12 * Math.sin(t)]); }
    const dipE = pointChargesE([{ q: 1, p: [0, 0, d / 2] }, { q: -1, p: [0, 0, -d / 2] }]);
    const far = dipoleField([0, 0, 1]);
    const ring = [];
    for (let i = 0; i < 16; i++) { const t = (2 * Math.PI * i) / 16; ring.push(V(1.6 * Math.sin(t), 0, 1.6 * Math.cos(t))); }
    const dipole = k.group(
      k.charge([0, 0, d / 2], 1, { r: 0.1 }), k.charge([0, 0, -d / 2], -1, { r: 0.1 }),
      k.label([0.22, 0, d / 2], '+q', { color: COLORS.pos }), k.label([0.22, 0, -d / 2], '-q', { color: COLORS.neg }),
      k.arrow([-0.3, 0, -d / 2], [0, 0, d], { color: COLORS.P, head: 0.1, shaft: 0.02, label: '\\mathbf{p}=q\\mathbf{d}', labelOffset: [-40, 0] }),
      k.fieldLines(dipE, dseeds, { color: COLORS.E, width: 2.2, direction: 'forward', step: 0.03, maxSteps: 800, arrows: 1, bounds: [[-3, -1, -3], [3, 1, 3]], stop: (x) => x.distanceTo(V(0, 0, -d / 2)) < 0.08 }),
      k.vectorField(far, ring, { color: COLORS.E, scale: 0.35, mode: 'unit' }),
      k.line(k.circle([0, 0, 0], 1.6, [0, 1, 0], 100), { color: '#999', width: 1.2, dashed: true }),
      k.label([1.7, 0, 1.0], '\\propto 1/R^3', { color: COLORS.E }),
    );

    // continuous distribution: a charged blob with an element dv'
    const blobC = V(0, 0, -0.3);
    const el = V(0.45, 0.1, -0.05);
    const Pc = V(-0.6, -0.3, 1.45);
    const Rv = Pc.clone().sub(el);
    const blob = k.sphere(blobC, 1, { color: COLORS.pos, opacity: 0.22, depthWrite: false });
    blob.scale.set(1.1, 0.8, 0.6);
    const cont = k.group(
      blob,
      k.box(el.clone().subScalar(0.07), el.clone().addScalar(0.07), { color: COLORS.diff }),
      k.label(el.clone().add(V(0.2, 0, -0.18)), "\\rho\\,dv'", { color: COLORS.diff }),
      k.label([-1.0, 0, -0.75], "V'", { color: COLORS.pos }),
      k.arrow(el, Rv, { color: '#555', head: 0.1, shaft: 0.012 }),
      k.label(el.clone().addScaledVector(Rv, 0.5), 'R', { color: '#555', offset: [16, 0] }),
      k.sphere(Pc, 0.05, { color: '#222' }),
      k.label(Pc, 'P', { color: '#222', offset: [-14, -14] }),
      k.arrow(Pc, Rv.clone().normalize().multiplyScalar(0.55), { color: COLORS.E, glow: true, head: 0.14, label: 'd\\mathbf{E}', labelOffset: [16, -6] }),
    );

    return { axes: k.axes({ length: 1.3 }), single, off, coul, charges, contrib, total, lines, dipole, cont };
  },

  steps: [
    {
      title: 'A point charge at the origin',
      text: 'By symmetry $\\mathbf{E}$ is radial and has the same magnitude on a sphere of radius $R$. Gauss\'s law, $E_R(4\\pi R^2)=q/\\epsilon_0$, gives:',
      math: '\\mathbf{E}=\\mathbf{a}_RE_R=\\mathbf{a}_R\\frac{q}{4\\pi\\epsilon_0R^2}\\quad(\\mathrm{V/m})',
      show: ['axes', 'single'],
    },
    {
      title: 'Charge not at the origin',
      text: 'Source point $\\mathbf{R}\'$ (primed), field point $\\mathbf{R}$. The distance vector goes **from the source to the field point**.',
      math: '\\mathbf{E}_P=\\frac{q(\\mathbf{R}-\\mathbf{R}\')}{4\\pi\\epsilon_0|\\mathbf{R}-\\mathbf{R}\'|^3}',
      show: ['axes', 'off'],
      view: { position: [2.6, -3.9, 1.7], target: [0.15, 0, 0.35] },
    },
    {
      title: "Coulomb's law",
      text: 'A charge $q_2$ in the field of $q_1$ feels $\\mathbf{F}_{12}=q_2\\mathbf{E}_{12}$. The exponent of $R$ is exactly 2 — a consequence of $\\nabla\\cdot\\mathbf{E}=\\rho/\\epsilon_0$.',
      math: '\\mathbf{F}_{12}=\\mathbf{a}_R\\frac{q_1q_2}{4\\pi\\epsilon_0R^2}\\quad(\\mathrm{N})',
      show: ['coul'],
      view: { position: [0.6, -4.6, 1.4], target: [0, 0, 0] },
    },
    {
      title: 'Several charges: superposition',
      text: 'The field is linear in the charge, so each charge contributes its own $\\mathbf{E}_k$ at $P$ (thin arrows).',
      math: '\\mathbf{E}=\\frac{1}{4\\pi\\epsilon_0}\\sum_{k=1}^{n}\\frac{q_k(\\mathbf{R}-\\mathbf{R}\'_k)}{|\\mathbf{R}-\\mathbf{R}\'_k|^3}',
      show: ['charges', 'contrib'],
      view: { position: [1.0, -4.2, 1.5], target: [0, 0, 0.25] },
    },
    {
      title: 'The vector sum',
      text: 'Add the contributions tip to tail. Change the charges with the sliders: the resultant follows.',
      add: ['total'],
      style: { contrib: { opacity: 0.45 } },
    },
    {
      title: 'Field lines of the system',
      text: 'Lines start on positive and end on negative charges.',
      show: ['charges', 'lines'],
      view: 'home',
    },
    {
      title: 'An electric dipole',
      text: '$+q$ and $-q$ a small distance $d$ apart. For $R\\gg d$ their fields nearly cancel, so the dipole field falls off as $1/R^3$ (arrows on the dashed circle).',
      math: '\\mathbf{E}=\\frac{p}{4\\pi\\epsilon_0R^3}(\\mathbf{a}_R2\\cos\\theta+\\mathbf{a}_\\theta\\sin\\theta)',
      show: ['dipole'],
      view: 'front',
    },
    {
      title: 'Continuous distribution of charge',
      text: 'An element $\\rho\\,dv\'$ acts like a point charge. Integrate over the charged region $V\'$ (a triple vector integral in general).',
      math: '\\mathbf{E}=\\frac{1}{4\\pi\\epsilon_0}\\int_{V\'}\\mathbf{a}_R\\frac{\\rho}{R^2}\\,dv\'',
      show: ['axes', 'cont'],
      view: { position: [2.9, -4.3, 2.0], target: [0, 0, 0.5] },
    },
  ],

  results(p) {
    const src = sources(p);
    const E = pointChargesE(src)(P.clone()).multiplyScalar(K_E * 1e-9); // V/m (q in nC, m)
    return [
      { label: 'E_x', value: sci(E.x, 'V/m') },
      { label: 'E_y', value: sci(E.y, 'V/m') },
      { label: 'E_z', value: sci(E.z, 'V/m') },
      { label: '|\\mathbf{E}|\\ \\text{at}\\ P', value: sci(E.length(), 'V/m') },
    ];
  },
};
