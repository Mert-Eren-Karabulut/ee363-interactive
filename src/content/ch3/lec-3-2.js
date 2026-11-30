// Lecture 3-2 — Fundamental postulates of electrostatics in free space.
// div E = ρ/ε0 (Gauss), curl E = 0 (path independence), shown on the field of two point charges.
import { COLORS } from '../../engine/colors.js';
import { V, pointChargesE } from '../../engine/math.js';
import { spherePoints } from './_helpers.js';

const Q = [{ q: 2, p: [-0.8, 0, 0] }, { q: -1, p: [0.9, 0, 0] }];
const Ef = pointChargesE(Q);
const P1 = V(-1.4, 0, -1.2), P2 = V(1.5, 0, 1.0);
const NP = V(-(P2.z - P1.z), 0, P2.x - P1.x).normalize(); // in-plane normal to P1P2
// paths from P1 to P2 (t ∈ [0, π]); C1 bulges to the upper left, C2 to the lower right
const bent = (b) => (t) => P1.clone().lerp(P2, t / Math.PI).addScaledVector(NP, b * Math.sin(t));
const c1 = (a) => bent(a);
const c2 = bent(-1.9);

function lineIntegral(f, n = 600) {
  let s = 0;
  for (let i = 0; i < n; i++) {
    const a = f((Math.PI * i) / n), b = f((Math.PI * (i + 1)) / n);
    const m = a.clone().add(b).multiplyScalar(0.5);
    s += Ef(m).dot(b.clone().sub(a));
  }
  return s;
}

function flux(Rs) {
  const c = V(...Q[0].p);
  const nt = 60, np = 120;
  let s = 0;
  for (let i = 0; i < nt; i++) {
    const th = (Math.PI * (i + 0.5)) / nt;
    for (let j = 0; j < np; j++) {
      const ph = (2 * Math.PI * (j + 0.5)) / np;
      const n = V(Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th));
      const x = c.clone().addScaledVector(n, Rs);
      s += Ef(x).dot(n) * Rs * Rs * Math.sin(th) * (Math.PI / nt) * ((2 * Math.PI) / np);
    }
  }
  return s;
}

export default {
  section: '3-2',
  title: 'Fundamental Postulates of Electrostatics in Free Space',
  statement: `Electrostatics in free space needs only one field, the electric field intensity $\\mathbf{E}$, and one constant, $\\epsilon_0$. Instead of starting from Coulomb's law, Cheng **postulates** the divergence and the curl of $\\mathbf{E}$; by Helmholtz's theorem these two specify the field.

The scene shows the field of $+2q$ and $-q$. Vary the Gaussian surface $S$ and the contour $C_1$ with the sliders.`,
  keyEquations: [
    { tex: '\\mathbf{E}=\\lim_{q\\to0}\\frac{\\mathbf{F}}{q}\\quad(\\mathrm{V/m}),\\qquad \\mathbf{F}=q\\mathbf{E}\\ (\\mathrm{N})', note: 'definition of $\\mathbf{E}$ (3-2, 3-3)' },
    { tex: '\\nabla\\cdot\\mathbf{E}=\\frac{\\rho}{\\epsilon_0}', note: 'divergence postulate (3-4)' },
    { tex: '\\nabla\\times\\mathbf{E}=0', note: 'static $\\mathbf{E}$ is irrotational (3-5)' },
    { tex: '\\oint_S\\mathbf{E}\\cdot d\\mathbf{s}=\\frac{Q}{\\epsilon_0}', note: "Gauss's law (3-7)" },
    { tex: '\\oint_C\\mathbf{E}\\cdot d\\boldsymbol{\\ell}=0', note: 'conservative field (3-8)' },
  ],
  params: [
    { id: 'Rs', label: 'R_S', min: 0.3, max: 2.4, step: 0.01, value: 0.7, hint: 'radius of S (centred on +2q)' },
    { id: 'a', label: 'C_1\\ \\text{bulge}', min: 1.0, max: 2.4, step: 0.01, value: 1.6 },
  ],
  camera: { position: [0.4, -7.6, 1.8], target: [0, 0, 0] },

  build(k, p) {
    const charges = k.group(
      k.charge(Q[0].p, 1, { r: 0.13, label: '+2q' }),
      k.charge(Q[1].p, -1, { r: 0.11, label: '-q' }),
    );
    // field lines in the plane y = 0, all leaving +2q
    const seeds = [];
    for (let i = 0; i < 16; i++) {
      const t = (2 * Math.PI * (i + 0.5)) / 16;
      seeds.push([Q[0].p[0] + 0.16 * Math.cos(t), 0, 0.16 * Math.sin(t)]);
    }
    const q2 = V(...Q[1].p);
    const lines = k.fieldLines(Ef, seeds, { color: COLORS.E, width: 2.4, direction: 'forward', step: 0.03, maxSteps: 700, arrows: 2, bounds: [[-3.6, -1, -2.4], [3.6, 1, 2.4]], stop: (x) => x.distanceTo(q2) < 0.1 });

    // test charge and force
    const T = V(-0.15, 0, 1.15);
    const Et = Ef(T);
    const test = k.group(
      k.sphere(T, 0.06, { color: COLORS.pos }),
      k.label(T.clone().add(V(-0.14, 0, 0.12)), 'q', { color: COLORS.pos, bg: 'none' }),
      k.arrow(T, Et.clone().normalize().multiplyScalar(0.75), { color: COLORS.F, glow: true, head: 0.16, label: '\\mathbf{F}=q\\mathbf{E}', labelOffset: [20, -16] }),
    );

    // Gaussian sphere around +2q with E arrows on it
    const c = V(...Q[0].p);
    const pts = spherePoints(46, p.Rs, c);
    const S = k.group(
      k.sphere(c, p.Rs, { color: COLORS.gauss, opacity: 0.18, depthWrite: false }),
      k.line(k.circle(c, p.Rs, [0, 1, 0], 120), { color: COLORS.gauss, width: 2.5 }),
      k.vectorField(Ef, pts, { color: COLORS.E, scale: 0.32, mode: 'log' }),
      k.label(c.clone().add(V(-p.Rs * 0.75, 0, -p.Rs * 0.75)), 'S', { color: COLORS.gauss, offset: [-14, 14] }),
    );

    // closed contour C = C1 (P1 → P2 via left) followed by C2 back (P2 → P1 via right)
    const C1 = k.curve(c1(p.a), 0, Math.PI, 120), C2 = k.curve(c2, 0, Math.PI, 120);
    const mid1 = c1(p.a)(Math.PI / 2 - 0.25), mid2 = c2(Math.PI / 2 + 0.25);
    const contour = k.group(
      k.line(C1, { color: COLORS.amp, width: 4 }),
      k.line(C2, { color: COLORS.amp, width: 4, dashed: true, dash: 0.1, gap: 0.06 }),
      k.arrow(mid1, c1(p.a)(Math.PI / 2 - 0.1).sub(mid1).normalize().multiplyScalar(0.4), { color: COLORS.amp, head: 0.2, shaft: 0.03 }),
      k.arrow(mid2, c2(Math.PI / 2 + 0.1).sub(mid2).normalize().multiplyScalar(-0.4), { color: COLORS.amp, head: 0.2, shaft: 0.03 }),
      k.label(c1(p.a)(Math.PI / 2 + 0.5), 'C_1', { color: COLORS.amp, offset: [-20, -14] }),
      k.label(c2(Math.PI / 2 - 0.5), 'C_2', { color: COLORS.amp, offset: [22, 14] }),
      k.sphere(P1, 0.06, { color: '#222' }), k.sphere(P2, 0.06, { color: '#222' }),
      k.label(P1, 'P_1', { color: '#222', offset: [0, 22] }),
      k.label(P2, 'P_2', { color: '#222', offset: [0, -22] }),
    );

    return { axes: k.axes({ length: 0.7, origin: [2.6, 0.6, -2.0] }), charges, lines, test, S, contour };
  },

  steps: [
    {
      title: 'Electric field intensity',
      text: 'The force per unit charge on a very small stationary test charge $q$. The test charge must be small enough not to disturb the sources.',
      math: '\\mathbf{E}=\\lim_{q\\to0}\\frac{\\mathbf{F}}{q}\\ (\\mathrm{V/m}),\\qquad\\mathbf{F}=q\\mathbf{E}\\ (\\mathrm{N})',
      show: ['axes', 'charges', 'test'],
    },
    {
      title: 'The field of the charges',
      text: 'Field lines start on positive charge and end on negative charge (or go to infinity). Here $+2q$ sends out twice as many lines as $-q$ receives.',
      add: ['lines'],
      focus: ['lines'], keep: ['axes', 'charges'],
    },
    {
      title: 'Divergence postulate',
      text: 'The sources of $\\mathbf{E}$ are the charges: $\\mathbf{E}$ is not solenoidal unless $\\rho=0$. This is a point relation, valid everywhere.',
      math: '\\nabla\\cdot\\mathbf{E}=\\frac{\\rho}{\\epsilon_0}',
      hide: ['test'],
    },
    {
      title: "Integral form: Gauss's law",
      text: 'Integrate over a volume and apply the divergence theorem. Grow $S$ with the slider: the flux stays $2q/\\epsilon_0$ until $S$ also swallows $-q$.',
      math: '\\oint_S\\mathbf{E}\\cdot d\\mathbf{s}=\\frac{Q}{\\epsilon_0}',
      add: ['S'],
      focus: ['S'], keep: ['axes', 'charges'],
    },
    {
      title: 'Curl postulate',
      text: 'Static electric fields are irrotational. Integrate over an open surface and apply Stokes\'s theorem: around **any** closed path $C$ (here $C_1$ then $C_2$ back) the circulation vanishes.',
      math: '\\nabla\\times\\mathbf{E}=0\\quad\\Rightarrow\\quad\\oint_C\\mathbf{E}\\cdot d\\boldsymbol{\\ell}=0',
      hide: ['S'],
      add: ['contour'],
      focus: ['contour'], keep: ['axes', 'charges'],
    },
    {
      title: 'Path independence',
      text: 'So the line integral from $P_1$ to $P_2$ is the same along $C_1$ and along $C_2$ — it depends only on the end points. Change the shape of $C_1$ and compare the live values. (Kirchhoff\'s voltage law is the circuit form of this.)',
      focus: ['contour'], keep: ['axes', 'charges'],
      math: '\\int_{P_1}^{P_2}\\mathbf{E}\\cdot d\\boldsymbol{\\ell}\\Big|_{C_1}=\\int_{P_1}^{P_2}\\mathbf{E}\\cdot d\\boldsymbol{\\ell}\\Big|_{C_2}',
    },
    {
      title: 'The two postulates',
      text: 'Everything else in electrostatics follows from these.',
      math: '\\begin{array}{c|c}\\text{Differential}&\\text{Integral}\\\\\\hline \\nabla\\cdot\\mathbf{E}=\\dfrac{\\rho}{\\epsilon_0}&\\oint_S\\mathbf{E}\\cdot d\\mathbf{s}=\\dfrac{Q}{\\epsilon_0}\\\\[8pt] \\nabla\\times\\mathbf{E}=0&\\oint_C\\mathbf{E}\\cdot d\\boldsymbol{\\ell}=0\\end{array}',
      show: ['axes', 'charges', 'lines', 'S', 'contour'],
      style: { lines: { opacity: 0.4 } },
    },
  ],

  results(p) {
    const enc = p.Rs > 1.7 ? 1 : 2;
    const f = flux(p.Rs) / (4 * Math.PI); // ε0 = 1/4π in these units (k = 1)
    const i1 = lineIntegral(c1(p.a)), i2 = lineIntegral(c2);
    return [
      { label: 'Q_{enc}', value: `${enc}q` },
      { label: '\\epsilon_0\\oint_S\\mathbf{E}\\cdot d\\mathbf{s}', value: `${f.toFixed(3)}\\,q` },
      { label: '\\int_{C_1}\\mathbf{E}\\cdot d\\boldsymbol{\\ell}', value: i1.toFixed(3) },
      { label: '\\int_{C_2}\\mathbf{E}\\cdot d\\boldsymbol{\\ell}', value: i2.toFixed(3) },
      { label: '\\oint_C\\mathbf{E}\\cdot d\\boldsymbol{\\ell}', value: (i1 - i2).toFixed(3) },
    ];
  },
};
