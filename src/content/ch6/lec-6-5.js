// Lecture 6-5 — The magnetic dipole; 6-5.1 scalar magnetic potential.
import { COLORS } from '../../engine/colors.js';
import { V, pointChargesE, fmt } from '../../engine/math.js';
import { loopField, COPPER } from './_a-helpers.js';

const XE = -1.75, XM = 1.75; // centres of the electric and the magnetic dipole
const ZB = 1.9; // half-height of the drawing region

/** Ideal-dipole flux line R = Rm sin²θ in the plane y = 0 around (cx, 0, 0), right (s=+1) or left (s=−1) half. */
function dipLine(k, cx, Rm, s) {
  return k.curve((th) => {
    const R = Rm * Math.sin(th) ** 2;
    return [cx + s * R * Math.sin(th), 0, R * Math.cos(th)];
  }, 0.02, Math.PI - 0.02, 120);
}

export default {
  section: '6-5',
  title: 'The Magnetic Dipole',
  statement: `A small current loop is a **magnetic dipole**. At distances $R\\gg b$ its vector potential and flux density have exactly the form of the scalar potential and the field of an electric dipole: replace $\\mathbf{p}$ by $\\mathbf{m}$ and $\\epsilon_0$ by $1/\\mu_0$.

Near the sources the two differ: flux lines of the magnetic dipole are continuous, while electric field lines start and end on the charges. In a current-free region, $\\mathbf{B}$ can also be found from a **scalar magnetic potential** $V_m$.`,
  keyEquations: [
    { tex: '\\mathbf{m}=\\mathbf{a}_zI\\pi b^2=\\mathbf{a}_zIS\\quad(\\mathrm{A\\cdot m^2})', note: 'magnetic dipole moment (right-hand rule)' },
    { tex: '\\mathbf{A}=\\frac{\\mu_0\\mathbf{m}\\times\\mathbf{a}_R}{4\\pi R^2}\\quad(\\mathrm{Wb/m})', note: 'compare $V=\\mathbf{p}\\cdot\\mathbf{a}_R/4\\pi\\epsilon_0R^2$' },
    { tex: '\\mathbf{B}=\\frac{\\mu_0 m}{4\\pi R^3}(\\mathbf{a}_R2\\cos\\theta+\\mathbf{a}_\\theta\\sin\\theta)\\quad(\\mathrm{T})', note: 'far field of a magnetic dipole' },
    { tex: '\\begin{gathered}\\mathbf{B}=-\\mu_0\\nabla V_m, \\\\[4pt] V_{m2}-V_{m1}=-\\int_{P_1}^{P_2}\\frac{1}{\\mu_0}\\mathbf{B}\\cdot d\\boldsymbol{\\ell}\\end{gathered}', note: 'scalar magnetic potential (A), only where $\\mathbf{J}=0$' },
    { tex: '\\mathbf{m}=q_m\\mathbf{d},\\qquad V_m=\\frac{\\mathbf{m}\\cdot\\mathbf{a}_R}{4\\pi R^2}\\quad(\\mathrm{A})', note: 'fictitious magnetic charges $\\pm q_m$ of a bar magnet' },
  ],
  params: [
    { id: 'b', label: 'b', min: 0.12, max: 0.6, step: 0.01, value: 0.3, unit: '\\text{m}', hint: 'loop radius' },
    { id: 'd', label: 'd', min: 0.12, max: 0.8, step: 0.01, value: 0.4, unit: '\\text{m}', hint: 'charge separation' },
  ],
  camera: { position: [0, -8.6, 1.3], target: [0, 0, 0] },

  build(k, p) {
    const b = p.b, d = p.d;
    // ── electric dipole (left) ──
    const qs = [{ q: 1, p: [XE, 0, d / 2] }, { q: -1, p: [XE, 0, -d / 2] }];
    const E = pointChargesE(qs);
    const boundsL = [[-3.6, -0.1, -ZB], [-0.05, 0.1, ZB]];
    const RMS = [0.45, 0.75, 1.1, 1.5];
    const seedsE = RMS.flatMap((R) => [[XE + R, 0, 0], [XE - R, 0, 0]]);
    for (const t of [0.3, -0.3]) seedsE.push([XE + 0.07 * Math.sin(t), 0, d / 2 + 0.07 * Math.cos(t)]);
    const nearNeg = (x) => x.distanceTo(V(XE, 0, -d / 2)) < 0.06;
    const nearPos = (x) => x.distanceTo(V(XE, 0, d / 2)) < 0.06;
    const elec = k.group(
      k.charge([XE, 0, d / 2], 1, { r: 0.07 }),
      k.charge([XE, 0, -d / 2], -1, { r: 0.07 }),
      k.fieldLines(E, seedsE, { color: COLORS.E, width: 2.4, arrows: 2, step: 0.02, maxSteps: 1400, stop: (x) => nearNeg(x) || nearPos(x), bounds: boundsL }),
      k.label([XE, 0, ZB], '\\text{Electric dipole } \\mathbf{p}=q\\mathbf{d}', { color: COLORS.E }),
      k.arrow([XE - 0.3, 0, -0.18], [0, 0, 0.36], { color: COLORS.E, head: 0.1, shaft: 0.015, label: '\\mathbf{p}' }),
    );

    // ── magnetic dipole (right): small loop in the plane z = 0 ──
    const Bl = loopField(b);
    const B = (x) => Bl(V(x.x - XM, x.y, x.z));
    const boundsR = [[0.05, -0.1, -ZB], [3.6, 0.1, ZB]];
    const seedsM = [];
    for (const R of RMS) { seedsM.push([XM + R, 0, 0]); seedsM.push([XM - R, 0, 0]); }
    for (const f of [0.3, -0.3]) seedsM.push([XM + f * b, 0, 0]);
    const loopPts = k.circle([XM, 0, 0], b, [0, 0, 1], 96);
    const magn = k.group(
      k.wire(loopPts, { radius: 0.025, color: COPPER, I: 1, count: 10, closed: true, dotSize: 0.04 }),
      k.fieldLines(B, seedsM, { color: COLORS.B, width: 2.4, arrows: 2, step: 0.02, maxSteps: 1400, bounds: boundsR }),
      k.label([XM, 0, ZB], '\\text{Magnetic dipole } \\mathbf{m}=\\mathbf{a}_zI\\pi b^2', { color: COLORS.B }),
      k.arrow([XM + b + 0.25, 0, -0.18], [0, 0, 0.36], { color: COLORS.B, head: 0.1, shaft: 0.015, label: '\\mathbf{m}' }),
    );

    // far-field (ideal dipole) lines, dashed
    const dash = { color: '#666', width: 1.6, dashed: true, dash: 0.06, gap: 0.05 };
    const farOf = (cx) => k.group(...RMS.flatMap((Rm) => [k.line(dipLine(k, cx, Rm, 1), dash), k.line(dipLine(k, cx, Rm, -1), dash)]));
    const farE = farOf(XE), farM = farOf(XM);
    farE.add(k.label([XE, 0, -1.2], '\\text{dashed: ideal dipole}', { color: '#555', size: 14 }));
    farM.add(k.label([XM, 0, -1.2], '\\text{dashed: ideal dipole } R=c\\sin^2\\theta', { color: '#555', size: 14 }));

    // V_m equipotentials of the ideal dipole: R² = c |cosθ|, plus the bar-magnet picture
    const eq = k.group();
    for (const c of [0.25, 0.5, 0.9, 1.6]) {
      for (const sgn of [1, -1]) {
        const pts = k.curve((th) => {
          const R = Math.sqrt(c * Math.abs(Math.cos(th)));
          return [XM + R * Math.sin(th), 0, sgn * R * Math.cos(th)];
        }, -Math.PI / 2 + 0.01, Math.PI / 2 - 0.01, 120);
        eq.add(k.line(pts, { color: COLORS.equip, width: 2.2 }));
      }
    }
    eq.add(k.label([XM - 1.25, 0, 1.3], 'V_m=\\frac{m\\cos\\theta}{4\\pi R^2}', { color: COLORS.equip }));
    eq.add(k.label([XM, 0, 1.0], 'V_m>0', { color: COLORS.equip, size: 14, bg: 'none' }));
    eq.add(k.label([XM, 0, -1.0], 'V_m<0', { color: COLORS.equip, size: 14, bg: 'none' }));

    const hb = Math.max(0.12, d / 2);
    const bar = k.group(
      k.box([XM - 0.09, -0.09, 0], [XM + 0.09, 0.09, hb], { color: COLORS.pos }),
      k.box([XM - 0.09, -0.09, -hb], [XM + 0.09, 0.09, 0], { color: COLORS.neg }),
      k.label([XM, 0, hb + 0.14], '+q_m', { color: COLORS.pos, offset: [26, 0] }),
      k.label([XM, 0, -hb - 0.14], '-q_m', { color: COLORS.neg, offset: [26, 0] }),
      k.label([XM, 0, ZB], '\\text{Bar magnet } \\mathbf{m}=q_m\\mathbf{d}', { color: COLORS.M }),
    );

    return { elec, magn, farE, farM, eq, bar };
  },

  steps: [
    {
      title: 'A small current loop (Example 6-7)',
      text: 'A loop of radius $b$ in the $xy$-plane carries $I$. Its moment $\\mathbf{m}$ has magnitude $I\\times$area and the direction of the thumb when the fingers follow $I$.',
      math: '\\begin{gathered}\\mathbf{m}=\\mathbf{a}_zI\\pi b^2, \\\\[4pt] \\mathbf{A}=\\mathbf{a}_\\phi\\frac{\\mu_0Ib^2}{4R^2}\\sin\\theta=\\frac{\\mu_0\\mathbf{m}\\times\\mathbf{a}_R}{4\\pi R^2}\\end{gathered}',
      show: ['magn'],
      view: { position: [XM, -5.6, 0.8], target: [XM, 0, 0.1] },
    },
    {
      title: 'Far field of the magnetic dipole',
      text: '$\\mathbf{B}=\\nabla\\times\\mathbf{A}$ gives Eq. (6-48). Dashed: the ideal-dipole lines $R=c\\sin^2\\theta$. Far from the loop the exact lines follow them.',
      math: '\\mathbf{B}=\\frac{\\mu_0m}{4\\pi R^3}(\\mathbf{a}_R2\\cos\\theta+\\mathbf{a}_\\theta\\sin\\theta)',
      add: ['farM'],
      view: { position: [XM, -5.6, 0.8], target: [XM, 0, 0.1] },
    },
    {
      title: 'Compare with the electric dipole (Fig. 6-9)',
      text: 'Far away the two patterns are identical: $V=\\mathbf{p}\\cdot\\mathbf{a}_R/4\\pi\\epsilon_0R^2$ corresponds to $\\mathbf{A}=\\mu_0\\mathbf{m}\\times\\mathbf{a}_R/4\\pi R^2$, and $\\mathbf{E}$ to $\\mathbf{B}$ with $\\mathbf{p}\\to\\mathbf{m}$, $\\epsilon_0\\to1/\\mu_0$.',
      math: '\\mathbf{E}=\\frac{p}{4\\pi\\epsilon_0R^3}(\\mathbf{a}_R2\\cos\\theta+\\mathbf{a}_\\theta\\sin\\theta)',
      show: ['elec', 'magn', 'farE', 'farM'],
      view: 'home',
    },
    {
      title: 'Near field: the difference',
      text: 'Between the charges $\\mathbf{E}$ points from $+q$ to $-q$, *against* $\\mathbf{p}$, and every line ends on a charge. Inside the loop $\\mathbf{B}$ points *along* $\\mathbf{m}$ and every line closes on itself. Change $b$ and $d$ to see the near fields change while the far fields stay alike.',
      show: ['elec', 'magn'],
      view: 'home',
    },
    {
      title: 'Scalar magnetic potential $V_m$',
      text: 'Where $\\mathbf{J}=0$, $\\nabla\\times\\mathbf{B}=0$ and $\\mathbf{B}=-\\mu_0\\nabla V_m$. The equipotentials of $V_m$ (violet) cross the flux lines at right angles. Around a current $V_m$ is not single-valued, so it is used only in current-free regions.',
      math: 'V_{m2}-V_{m1}=-\\int_{P_1}^{P_2}\\frac1{\\mu_0}\\mathbf{B}\\cdot d\\boldsymbol{\\ell}',
      show: ['magn', 'farM', 'eq'],
      style: { magn: { opacity: 0.45 } },
      view: { position: [XM, -5.6, 0.8], target: [XM, 0, 0.1] },
    },
    {
      title: 'Fictitious magnetic charges',
      text: 'Traditionally the ends of a bar magnet carry magnetic charges $+q_m$ (N) and $-q_m$ (S), separated by $d$: an equivalent dipole $\\mathbf{m}=q_m\\mathbf{d}$ with the same far field. Isolated magnetic charges have never been observed — Cheng therefore uses the Ampèrian-current picture (Section 6-6).',
      math: 'V_m=\\frac{\\mathbf{m}\\cdot\\mathbf{a}_R}{4\\pi R^2},\\qquad \\mathbf{m}=q_m\\mathbf{d}=\\mathbf{a}_nIS',
      show: ['bar', 'farM', 'eq'],
      view: { position: [XM, -5.6, 0.8], target: [XM, 0, 0.1] },
    },
  ],

  results(p) {
    return [
      { label: 'm/I=\\pi b^2', value: fmt(Math.PI * p.b * p.b, 3) + '\\,\\text{m}^2' },
      { label: 'p/q=d', value: fmt(p.d, 3) + '\\,\\text{m}' },
    ];
  },
};
