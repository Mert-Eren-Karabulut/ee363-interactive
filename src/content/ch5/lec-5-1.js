// Lecture 5-1 — Types of current: convection, conduction, electrolytic.
import { COLORS } from '../../engine/colors.js';
import { V } from '../../engine/math.js';
import { particles, rng, balls } from './_helpers.js';

const X = { conv: -3.3, cond: 0, elec: 3.3 }; // centres of the three panels
const L = 1.25; // half-length of each panel

export default {
  section: '5-1',
  title: 'Types of Current',
  statement: `Now we consider charges in **motion** that constitute current flow. How do we explain current flow in a cathode-ray tube (the medium is air), an open circuit?

Three types of electric current:

- **(1) Convection** currents: due to the motion of positively or negatively charged particles in a vacuum or rarefied (low-density) gas — e.g. the electron beam in a cathode-ray tube.
- **(2) Conduction** currents: in conductors and semiconductors, caused by the drift motion of conduction electrons and/or holes. Governed by Ohm's law.
- **(3) Electrolytic** currents: the result of migration of positive and negative ions. An *electrolyte* is a liquid medium of low conductivity, usually a diluted salt solution; highly conductive metal electrodes are inserted in the solution.

The slider sets the applied field. With no field there is random thermal motion but no net current.`,
  keyEquations: [
    { tex: '\\mathbf{J}=\\rho\\mathbf{u}', note: 'convection current density (Section 5-2)' },
    { tex: '\\mathbf{J}=\\sigma\\mathbf{E}', note: 'conduction current: point form of Ohm’s law' },
  ],
  params: [
    { id: 'E', label: 'E/E_{\\max}', min: 0, max: 1, step: 0.05, value: 0.6, hint: 'applied field' },
  ],
  camera: { position: [0, -12.6, 4.2], target: [0, 0, -0.2] },

  build(k, p) {
    const f = p.E;
    const rnd = rng(9);
    const Earrow = (x0) => (f > 0.01 ? k.arrow([x0 - 0.45 * f, 0, 1.05], [0.9 * f, 0, 0], { color: COLORS.E, label: '\\mathbf{E}', head: 0.16, shaft: 0.03 }) : k.group());
    const Jarrow = (x0, s = 1) => (f > 0.01 ? k.arrow([x0 - 0.45 * f * s, 0, -1.05], [0.9 * f * s, 0, 0], { color: COLORS.J, label: '\\mathbf{J}', head: 0.16, shaft: 0.035 }) : k.group());

    // ── convection: electron beam in a vacuum tube (anode left, cathode right, so E points to +x) ──
    const xc = X.conv;
    const tube = k.group(
      k.cylinder([xc - L, 0, 0], [xc + L, 0, 0], 0.62, { color: '#d0ebff', opacity: 0.18 }),
      k.disk([xc + L - 0.05, 0, 0], 0.5, [-1, 0, 0], { color: '#495057', metal: true }),
      k.disk([xc - L + 0.05, 0, 0], 0.5, [1, 0, 0], { color: COLORS.conductor, metal: true }),
      k.label([xc + L, 0, -0.75], '\\text{cathode}', { color: '#495057', size: 14 }),
      k.label([xc - L, 0, -0.75], '\\text{anode}', { color: '#495057', size: 14 }),
      k.label([xc, 0, 0.82], '\\text{vacuum}', { color: '#1864ab', size: 14 }),
      k.label([xc - L, 0, 0.75], '+', { color: COLORS.pos, bg: 'none', size: 22 }),
      k.label([xc + L, 0, 0.75], '-', { color: COLORS.neg, bg: 'none', size: 22 }),
    );
    const nb = 45;
    const beamPts = Array.from({ length: nb }, () => { const r = 0.32 * Math.sqrt(rnd()), a = 6.283 * rnd(); return [r * Math.cos(a), r * Math.sin(a), rnd()]; });
    const T = 2.2 / Math.sqrt(Math.max(f, 0.05));
    const beam = particles(k, nb, (i, t, out) => {
      const [y, z, ph] = beamPts[i];
      if (f < 0.01) { out.set(xc + L - 0.12 - 0.05 * ph, y, z); return; }
      const tau = (t / T + ph) % 1;
      out.set(xc + L - 0.1 - (2 * L - 0.2) * tau * tau, y, z); // uniform acceleration towards the anode
    }, { r: 0.04, color: COLORS.neg });
    const conv = k.group(tube, beam, Earrow(xc), Jarrow(xc, 1));

    // ── conduction: metal lattice with drifting electrons ──
    const x0 = X.cond;
    const ions = [];
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) for (let m = 0; m < 3; m++) ions.push([x0 - L + 0.2 + i * 0.43, -0.4 + j * 0.4, -0.4 + m * 0.4]);
    const ne = 54;
    const eBase = Array.from({ length: ne }, () => [rnd() * 2 * L, (rnd() * 2 - 1) * 0.5, (rnd() * 2 - 1) * 0.5, rnd() * 6.283, 0.6 + 0.8 * rnd()]);
    const metalE = particles(k, ne, (i, t, out) => {
      const [xb, y, z, ph, w] = eBase[i];
      const x = (((xb - 0.25 * f * t) % (2 * L)) + 2 * L) % (2 * L);
      out.set(x0 - L + x + 0.09 * Math.sin(7 * w * t + ph), y + 0.09 * Math.sin(5 * w * t + 2 * ph), z + 0.09 * Math.cos(6 * w * t + ph));
    }, { r: 0.035, color: COLORS.neg });
    const cond = k.group(
      k.box([x0 - L, -0.62, -0.62], [x0 + L, 0.62, 0.62], { color: '#c8834a', opacity: 0.16 }),
      balls(k, ions, { r: 0.055, color: COLORS.pos }),
      metalE,
      Earrow(x0), Jarrow(x0, 1),
      k.label([x0, 0, 0.82], '\\text{metal}', { color: '#8a5a2b', size: 14 }),
    );

    // ── electrolytic: ions in a salt solution between two electrodes ──
    const xe = X.elec;
    const nI = 30;
    const iBase = Array.from({ length: 2 * nI }, (_, i) => [rnd() * (2 * L - 0.3), (rnd() * 2 - 1) * 0.5, (rnd() * 2 - 1) * 0.5, rnd() * 6.283, i < nI ? 1 : -1]);
    const ionColors = iBase.map((b) => (b[4] > 0 ? COLORS.pos : COLORS.neg));
    const ionsE = particles(k, 2 * nI, (i, t, out) => {
      const [xb, y, z, ph, s] = iBase[i];
      const span = 2 * L - 0.3;
      const x = (((xb + s * 0.16 * f * t) % span) + span) % span;
      out.set(xe - L + 0.15 + x + 0.05 * Math.sin(4 * t + ph), y + 0.05 * Math.cos(5 * t + ph), z + 0.05 * Math.sin(3 * t + 2 * ph));
    }, { r: 0.05, color: ionColors });
    const elec = k.group(
      k.box([xe - L, -0.62, -0.62], [xe + L, 0.62, 0.5], { color: '#63e6be', opacity: 0.2 }),
      k.box([xe - L - 0.06, -0.5, -0.6], [xe - L + 0.02, 0.5, 0.75], { color: COLORS.conductor, metal: true }),
      k.box([xe + L - 0.02, -0.5, -0.6], [xe + L + 0.06, 0.5, 0.75], { color: COLORS.conductor, metal: true }),
      ionsE, Earrow(xe), Jarrow(xe, 1),
      k.label([xe - L - 0.02, 0, 0.95], '+', { color: COLORS.pos, bg: 'none', size: 22 }),
      k.label([xe + L + 0.02, 0, 0.95], '-', { color: COLORS.neg, bg: 'none', size: 22 }),
      k.label([xe, 0, 0.82], '\\text{electrolyte}', { color: '#0b7285', size: 14 }),
    );

    // each picture carries its own title so that a focused step dims the other two completely
    conv.add(k.label([X.conv, 0, -1.55], '\\textbf{Convection}', { color: '#343a40' }));
    cond.add(k.label([X.cond, 0, -1.55], '\\textbf{Conduction}', { color: '#343a40' }));
    elec.add(k.label([X.elec, 0, -1.55], '\\textbf{Electrolytic}', { color: '#343a40' }));
    return { conv, cond, elec };
  },

  steps: [
    {
      title: 'Three kinds of current',
      text: 'In each case free charges move. The applied field $\\mathbf{E}$ points to the right in all three pictures.',
      show: ['conv', 'cond', 'elec'],
      view: { position: [0, -12.6, 4.2], target: [0, 0, -0.2] },
    },
    {
      title: 'Convection current',
      text: 'Electrons leave the hot cathode and are accelerated across the vacuum: they move *against* $\\mathbf{E}$, so $\\mathbf{J}$ points along $\\mathbf{E}$. They speed up as they go, so they bunch near the cathode. Charged particles in a vacuum: Ohm’s law does not apply (Ex. 5-1).',
      math: '\\mathbf{J}=\\rho\\mathbf{u}',
      focus: ['conv'],
      view: { position: [-2.6, -4.0, 1.4], target: [-3.3, 0, 0] },
    },
    {
      title: 'Conduction current',
      text: 'The positive ions stay on the lattice; the atoms remain neutral on average ($\\rho=0$). Conduction electrons move randomly and, with $\\mathbf{E}$ applied, also drift slowly ($10^{-4}$–$10^{-3}$ m/s) against $\\mathbf{E}$, colliding with the atoms. Set the slider to zero: random motion, no net drift.',
      math: '\\mathbf{J}=\\sigma\\mathbf{E}',
      focus: ['cond'],
      view: { position: [0.7, -4.0, 1.4], target: [0, 0, 0] },
    },
    {
      title: 'Electrolytic current',
      text: 'An electrolyte is a liquid of low conductivity, usually a diluted salt solution, with highly conductive metal electrodes inserted. Positive ions move with $\\mathbf{E}$, negative ions against it — both contribute to a current along $\\mathbf{E}$. An electrolytic tank can model electrostatic boundary-value problems (Section 5-6).',
      focus: ['elec'],
      view: { position: [4.0, -4.0, 1.4], target: [3.3, 0, 0] },
    },
    {
      title: 'This chapter',
      extra: true,
      text: 'We concentrate on **conduction currents** governed by Ohm’s law: $\\mathbf{J}=\\sigma\\mathbf{E}$ → $V=IR$, emf and Kirchhoff’s voltage law, conservation of charge and Kirchhoff’s current law, Joule’s law, boundary conditions and resistance.',
      focus: ['cond'],
      view: { position: [0, -12.6, 4.2], target: [0, 0, -0.2] },
    },
  ],
};
