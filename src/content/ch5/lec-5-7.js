// Lecture 5-7 — Resistance calculations: two conductors in a lossy dielectric, R = V/I, RC = ε/σ.
import { COLORS } from '../../engine/colors.js';
import { V, pointChargesE, fmtSI, EPS0 } from '../../engine/math.js';
import { battery, pow10 } from './_helpers.js';

const B = 0.42; // sphere radius in the scene

export default {
  section: '5-7',
  title: 'Resistance Calculations',
  statement: `Two conductors are embedded in a lossy dielectric (permittivity $\\epsilon$, small conductivity $\\sigma$). A battery keeps them at a potential difference $V$; a current $I$ flows from the positive to the negative conductor through the medium. Since $\\mathbf{J}=\\sigma\\mathbf{E}$, the streamlines of $\\mathbf{J}$ and $\\mathbf{E}$ coincide.

Capacitance and resistance use the **same** $L$ and $S$, so for a homogeneous medium $RC=\\epsilon/\\sigma$ whatever the geometry.`,
  keyEquations: [
    { tex: 'R=\\frac{V}{I}=\\frac{-\\int_L\\mathbf{E}\\cdot d\\boldsymbol{\\ell}}{\\oint_S\\mathbf{J}\\cdot d\\mathbf{s}}=\\frac{-\\int_L\\mathbf{E}\\cdot d\\boldsymbol{\\ell}}{\\oint_S\\sigma\\mathbf{E}\\cdot d\\mathbf{s}}', note: 'resistance between the conductors (Ω); $S$ encloses the positive conductor, $L$ runs from the negative to the positive one' },
    { tex: 'RC=\\frac{C}{G}=\\frac{\\epsilon}{\\sigma}', note: 'when $\\epsilon$ and $\\sigma$ have the same space dependence (e.g. homogeneous)' },
    { tex: 'R=\\frac{V_0}{I},\\qquad I=\\int_S\\sigma\\mathbf{E}\\cdot d\\mathbf{s}', note: 'the 5-step procedure: assume $V_0$, find $\\mathbf{E}$, then $I$' },
  ],
  params: [
    { id: 'db', label: 'd/b', min: 3, max: 8, step: 0.1, value: 5, hint: 'centre distance / radius' },
    { id: 'er', label: '\\epsilon/\\epsilon_0', min: 1, max: 10, step: 0.1, value: 4 },
    { id: 'ls', label: '\\sigma', min: -6, max: -1, step: 0.1, value: -3, format: pow10, unit: '\\text{S/m}' },
  ],
  camera: { position: [0.6, -7.2, 2.4], target: [0, 0, -0.3] },

  build(k, p) {
    const h = (p.db * B) / 2; // centres at x = ∓h
    const cp = V(-h, 0, 0), cn = V(h, 0, 0);
    const E = pointChargesE([{ q: 1, p: [-h, 0, 0] }, { q: -1, p: [h, 0, 0] }]);

    const conductors = k.group(
      k.sphere(cp, B, { color: '#f08c8c', rough: 0.4 }),
      k.sphere(cn, B, { color: '#8ca0f0', rough: 0.4 }),
      k.label(cp.clone().add(V(0, -B, B * 0.9)), '+Q', { color: COLORS.pos }),
      k.label(cn.clone().add(V(0, -B, B * 0.9)), '-Q', { color: COLORS.neg }),
      k.label([0, 0, 1.75], '\\text{lossy medium: }\\epsilon,\\ \\sigma', { color: '#495057' }),
    );

    // E (= J/σ) streamlines from the positive conductor to the negative one
    const seeds = [];
    for (const th of [20, 45, 72, 100]) {
      const t = (th * Math.PI) / 180;
      const nphi = th < 30 ? 4 : 6;
      for (let j = 0; j < nphi; j++) {
        const ph = (2 * Math.PI * (j + (th % 2 ? 0.5 : 0))) / nphi;
        seeds.push(cp.clone().add(V(Math.cos(t), Math.sin(t) * Math.cos(ph), Math.sin(t) * Math.sin(ph)).multiplyScalar(B * 1.01)));
      }
    }
    seeds.push(cp.clone().add(V(B * 1.01, 0, 0)));
    const lines = k.fieldLines(E, seeds, {
      color: COLORS.E, width: 2.4, step: 0.03, direction: 'forward', arrows: 1,
      bounds: [[-6, -5, -5], [6, 5, 5]], maxSteps: 1400, stop: (x) => x.distanceTo(cn) < B,
    });
    const field = k.group(lines, k.label([0, -0.15, 0.62 * h + 0.15], '\\mathbf{J}=\\sigma\\mathbf{E}', { color: COLORS.E }));

    // battery and leads underneath; current I leaves the + terminal towards the + conductor
    const zw = -1.75;
    const bat = battery(k, [0, 0, zw], { dir: [-1, 0, 0], perp: [0, 0, 1], label: 'V', labelOffset: [0, 0, -0.45], size: 0.42 });
    const pathPlus = [bat.plus, [-h, 0, zw], [-h, 0, -B]];
    const pathMinus = [[h, 0, -B], [h, 0, zw], bat.minus];
    const circuit = k.group(
      bat.group,
      k.line(pathPlus, { color: '#343a40', width: 3 }),
      k.line(pathMinus, { color: '#343a40', width: 3 }),
      k.flow(pathPlus, { color: COLORS.J, size: 0.04, speed: 0.4 }),
      k.flow(pathMinus, { color: COLORS.J, size: 0.04, speed: 0.4 }),
      k.label([-h - 0.2, 0, zw + 0.45], 'I', { color: '#b35900' }),
      k.label([h + 0.2, 0, zw + 0.45], 'I', { color: '#b35900' }),
    );

    // surface S around the + conductor, path L from − to +
    const rS = Math.min(1.75 * B, 0.85 * (2 * h - B));
    const S = k.group(
      k.sphere(cp, rS, { color: COLORS.gauss, opacity: 0.2 }),
      k.label(cp.clone().add(V(-rS * 0.7, 0, rS * 0.75)), 'S', { color: COLORS.gauss }),
    );
    const L = k.group(
      k.line([cn.clone().add(V(-B, 0, 0.0)), cp.clone().add(V(B, 0, 0))], { color: COLORS.amp, width: 4, dashed: true }),
      k.arrow(V(0.25 * h, 0, 0), V(-0.3, 0, 0), { color: COLORS.amp, head: 0.14, shaft: 0.02 }),
      k.label(V(0, 0, -0.2), 'L', { color: COLORS.amp }),
    );

    return { conductors, field, circuit, S, L };
  },

  steps: [
    {
      title: 'Two conductors in a lossy dielectric',
      text: 'The battery puts $+Q$ and $-Q$ on the conductors. Now the dielectric medium is lossy (small but nonzero conductivity), so a steady current $I$ flows from the positive to the negative conductor; the battery keeps it going. Ohm’s law $\\mathbf{J}=\\sigma\\mathbf{E}$ ensures that the streamlines of $\\mathbf{J}$ and $\\mathbf{E}$ are the same in an isotropic medium.',
      show: ['conductors', 'field', 'circuit'],
      view: { position: [0.6, -7.2, 2.4], target: [0, 0, -0.3] },
    },
    {
      title: 'Capacitance (Section 3-10)',
      text: '$S$ encloses the positive conductor; $L$ goes from the negative (lower-potential) conductor to the positive one.',
      math: 'C=\\frac{Q}{V}=\\frac{\\oint_S\\mathbf{D}\\cdot d\\mathbf{s}}{-\\int_L\\mathbf{E}\\cdot d\\boldsymbol{\\ell}}=\\frac{\\oint_S\\epsilon\\mathbf{E}\\cdot d\\mathbf{s}}{-\\int_L\\mathbf{E}\\cdot d\\boldsymbol{\\ell}}',
      add: ['S', 'L'],
      style: { field: { opacity: 0.45 } }, // S and L are the new things
    },
    {
      title: 'Resistance',
      text: 'The current leaving the positive conductor is the flux of $\\mathbf{J}=\\sigma\\mathbf{E}$ through the same $S$.',
      math: 'R=\\frac{V}{I}=\\frac{-\\int_L\\mathbf{E}\\cdot d\\boldsymbol{\\ell}}{\\oint_S\\mathbf{J}\\cdot d\\mathbf{s}}=\\frac{-\\int_L\\mathbf{E}\\cdot d\\boldsymbol{\\ell}}{\\oint_S\\sigma\\mathbf{E}\\cdot d\\mathbf{s}}',
    },
    {
      title: '$RC=\\epsilon/\\sigma$',
      text: 'Divide the two formulas. If $\\epsilon$ and $\\sigma$ have the same space dependence (or the medium is homogeneous), everything else cancels. Change $d/b$: $R$ and $C$ change, $RC$ does not.',
      math: 'RC=\\frac{C}{G}=\\frac{\\epsilon}{\\sigma}',
    },
    {
      title: 'Procedure for $R$',
      text: '1. Choose a coordinate system suited to the geometry.\n2. Assume a potential difference $V_0$ between the conductor terminals.\n3. Find $\\mathbf{E}$ in the conductor (homogeneous $\\sigma$: solve $\\nabla^2V=0$, then $\\mathbf{E}=-\\nabla V$).\n4. Find the total current $I=\\int_S\\mathbf{J}\\cdot d\\mathbf{s}=\\int_S\\sigma\\mathbf{E}\\cdot d\\mathbf{s}$, where $S$ is the cross-sectional area over which $I$ flows.\n5. $R=V_0/I$.',
      show: ['conductors', 'field', 'circuit'],
    },
    {
      title: 'Or start from $I$',
      extra: true,
      text: 'If the geometry makes $\\mathbf{J}$ easy to find from a total current $I$, assume $I$, get $\\mathbf{J}$ and $\\mathbf{E}=\\mathbf{J}/\\sigma$, then integrate from the low- to the high-potential terminal. The assumed $I$ cancels in $R=V_0/I$. (If $\\sigma$ varies in space, $\\nabla^2V=0$ does not hold.)',
      math: 'V_0=-\\int\\mathbf{E}\\cdot d\\boldsymbol{\\ell}',
    },
  ],

  results(p) {
    const b = 0.01, d = p.db * b; // b = 1 cm
    const eps = p.er * EPS0, sig = 10 ** p.ls;
    const g = 1 / b - 1 / d;
    const C = (2 * Math.PI * eps) / g, R = g / (2 * Math.PI * sig);
    return [
      { label: 'C\\approx \\dfrac{2\\pi\\epsilon}{1/b-1/d}\\ (b=1\\,\\text{cm})', value: fmtSI(C, 'F') },
      { label: 'R\\approx (\\tfrac1b-\\tfrac1d)/2\\pi\\sigma', value: fmtSI(R, '\\Omega') },
      { label: 'RC=\\epsilon/\\sigma', value: fmtSI(R * C, 's') },
    ];
  },
};
