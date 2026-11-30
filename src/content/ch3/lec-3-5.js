// Lecture 3-5 — Electric potential: V of a point charge, path independence of the work,
// superposition of potentials, equipotentials ⟂ field lines, potential landscape.
import { COLORS } from '../../engine/colors.js';
import { V, pointChargesE, pointChargesV } from '../../engine/math.js';
import { cutSphere } from './_helpers.js';

const X = 0.85; // charges at x = ∓X on the x-axis
const sources = (p) => [{ q: 1, p: [-X, 0, 0] }, { q: p.q2, p: [X, 0, 0] }];
const LEVELS = [-4, -3, -2.5, -2, -1.6, -1.2, -0.8, -0.5, -0.3, -0.15, 0, 0.15, 0.3, 0.5, 0.8, 1.2, 1.6, 2, 2.5, 3, 4];

export default {
  section: '3-5',
  title: 'Electric Potential',
  statement: `Because $\\nabla\\times\\mathbf{E}=0$, $\\mathbf{E}$ can be written as the (negative) gradient of a scalar, the **electric potential** $V$. Scalars are easier to add than vectors: find $V$ first, then $\\mathbf{E}=-\\nabla V$.

$V_2-V_1$ is the work done against the field in moving a unit charge from $P_1$ to $P_2$. Set the second charge $q_2$ (in units of $q_1$) with the slider; $q_2=-1$ makes a dipole.`,
  keyEquations: [
    { tex: '\\mathbf{E}=-\\nabla V', note: '(3-43)' },
    { tex: 'V_2-V_1=-\\int_{P_1}^{P_2}\\mathbf{E}\\cdot d\\boldsymbol{\\ell}\\quad(\\mathrm{V})', note: 'potential difference (3-45)' },
    { tex: 'V=\\frac{q}{4\\pi\\epsilon_0R}', note: 'point charge, zero at infinity (3-47)' },
    { tex: 'V=\\frac{1}{4\\pi\\epsilon_0}\\sum_{k=1}^n\\frac{q_k}{|\\mathbf{R}-\\mathbf{R}\'_k|}', note: 'superposition (3-49)' },
    { tex: 'V=\\frac{\\mathbf{p}\\cdot\\mathbf{a}_R}{4\\pi\\epsilon_0R^2}', note: 'electric dipole (3-53b)' },
    { tex: 'V=\\frac{1}{4\\pi\\epsilon_0}\\int_{V\'}\\frac{\\rho}{R}dv\'', note: 'continuous charge (3-61); likewise $\\rho_s$, $\\rho_\\ell$' },
  ],
  params: [
    { id: 'q2', label: 'q_2/q_1', min: -2, max: 2, step: 0.05, value: -1 },
  ],
  camera: { position: [0.3, -7.4, 1.4], target: [0, 0, 0] },

  build(k, p) {
    const src = sources(p);
    const Ef = pointChargesE(src), Vf = pointChargesV(src);

    // 1. single charge with equipotential spheres (cut away)
    const radii = [0.45, 0.8, 1.3];
    const single = k.group(
      k.charge([0, 0, 0], 1, { r: 0.1 }),
      ...radii.map((R, i) => cutSphere(k, R, { color: COLORS.equip, opacity: 0.16 - 0.03 * i, depthWrite: false }, { phi0: -0.21 * Math.PI, phiLen: 1.6 * Math.PI })), // 72° gap faces the step-1 camera
      ...radii.map((R) => k.line(k.circle([0, 0, 0], R, [0, 1, 0], 100), { color: COLORS.equip, width: 2.5 })),
      ...radii.map((R, i) => k.label([R * 0.71, -0.02, R * 0.71], `V_${i + 1}`, { color: COLORS.equip })),
      k.label([0, 0, -1.6], 'V_1>V_2>V_3', { color: COLORS.equip }),
    );

    // 2. work from P1 to P2: radial P1 → P3, then along the circle P3 → P2 (no work there)
    const R1 = 0.55, R2 = 1.35, th2 = 0.9;
    const P1 = V(R1 * Math.cos(-0.35), 0, R1 * Math.sin(-0.35));
    const P3 = P1.clone().multiplyScalar(R2 / R1);
    const P2 = V(R2 * Math.cos(th2), 0, R2 * Math.sin(th2));
    const arc = k.curve((t) => [R2 * Math.cos(t), 0, R2 * Math.sin(t)], -0.35, th2, 50);
    const paths = k.group(
      k.charge([0, 0, 0], 1, { r: 0.1 }),
      k.line(k.circle([0, 0, 0], R1, [0, 1, 0], 90), { color: COLORS.equip, width: 1.6, dashed: true, dash: 0.06, gap: 0.05 }),
      k.line(k.circle([0, 0, 0], R2, [0, 1, 0], 120), { color: COLORS.equip, width: 1.6, dashed: true, dash: 0.06, gap: 0.05 }),
      k.line([P1, P3], { color: COLORS.amp, width: 4.5 }),
      k.line(arc, { color: COLORS.amp, width: 4.5 }),
      k.arrow(P1.clone().lerp(P3, 0.35), P3.clone().sub(P1).normalize().multiplyScalar(0.25), { color: COLORS.amp, head: 0.13, shaft: 0.02 }),
      k.line(k.curve((t) => [(R1 + (R2 - R1) * t) * Math.cos(-0.35 + (th2 + 0.35) * t), 0, (R1 + (R2 - R1) * t) * Math.sin(-0.35 + (th2 + 0.35) * t) + 0.6 * Math.sin(Math.PI * t)], 0, 1, 60), { color: '#888', width: 2.5, dashed: true, dash: 0.08, gap: 0.05 }),
      ...[[P1, 'P_1', [16, 10]], [P2, 'P_2', [-10, -18]], [P3, 'P_3', [18, 10]]].map(([pt, t, o]) => k.group(k.sphere(pt, 0.045, { color: '#222' }), k.label(pt, t, { color: '#222', offset: o }))),
      k.label([0.5 * R1, 0, -0.42], 'R_1', { color: '#555', size: 15 }),
      k.label([R2 * 0.55, 0, R2 * 0.92], 'R_2', { color: '#555', size: 15 }),
      k.label(arc[25].clone().multiplyScalar(1.12), 'd\\boldsymbol{\\ell}\\perp\\mathbf{E}', { color: COLORS.amp, offset: [30, 0] }),
    );

    // 3–5. two charges: colour map of V in the plane y = 0 with equipotential contours
    const charges = k.group(
      k.charge([-X, 0, 0], 1, { r: 0.1, label: 'q_1' }),
      Math.abs(p.q2) > 0.02 ? k.charge([X, 0, 0], p.q2, { r: 0.07 + 0.03 * Math.min(2, Math.abs(p.q2)), label: 'q_2' }) : null,
    );
    const map = k.scalarPlane((x) => Vf(x), {
      origin: [-2.6, 0.02, -1.7], u: [5.2, 0, 0], v: [0, 0, 3.4], n: [120, 80], map: 'diverging', range: [-1.6, 1.6],
      contours: LEVELS, contourColor: COLORS.equip, contourWidth: 2.2, opacity: 0.85,
    });
    // field lines in the plane
    const seeds = [];
    const n1 = 14;
    for (let i = 0; i < n1; i++) { const t = (2 * Math.PI * (i + 0.5)) / n1; seeds.push([-X + 0.12 * Math.cos(t), 0, 0.12 * Math.sin(t)]); }
    if (p.q2 > 0.05) {
      const n2 = Math.max(4, Math.round(n1 * p.q2));
      for (let i = 0; i < n2; i++) { const t = (2 * Math.PI * (i + 0.5)) / n2; seeds.push([X + 0.12 * Math.cos(t), 0, 0.12 * Math.sin(t)]); }
    }
    const q2p = V(X, 0, 0);
    const lines = k.fieldLines(Ef, seeds, { color: COLORS.E, width: 2.4, direction: 'forward', step: 0.025, maxSteps: 900, arrows: 2, bounds: [[-2.6, -0.5, -1.7], [2.6, 0.5, 1.7]], stop: (x) => p.q2 < 0 && x.distanceTo(q2p) < 0.09 });

    // landscape: V(x, y) over the plane z = 0, as height
    const land = k.group(
      k.surfacePlot((x, y) => Math.max(-1.6, Math.min(1.6, Vf(V(x, y, 0)))), { x: [-2.4, 2.4], y: [-1.6, 1.6], n: [96, 64], zScale: 0.6, map: 'diverging', range: [-1.6, 1.6], wire: true, opacity: 0.95 }),
      k.label([-X, 0, 1.12], 'q_1', { color: COLORS.pos }),
      k.label([X, 0, Math.sign(p.q2 || 1) * 1.12], 'q_2', { color: p.q2 >= 0 ? COLORS.pos : COLORS.neg }),
    );

    return { axes: k.axes({ length: 0.6, origin: [-2.5, 0.6, -1.6] }), single, paths, charges, map, lines, land };
  },

  steps: [
    {
      title: 'Potential of a point charge',
      text: 'Bring a unit charge from infinity (zero potential) to a distance $R$ against the field of $q$. Surfaces of constant $V$ are concentric spheres.',
      math: '\\begin{aligned}V&=-\\int_\\infty^R\\Big(\\mathbf{a}_R\\frac{q}{4\\pi\\epsilon_0R^2}\\Big)\\cdot(\\mathbf{a}_RdR)\\\\&=\\frac{q}{4\\pi\\epsilon_0R}\\end{aligned}',
      show: ['single'],
      view: { position: [1.6, -5.4, 1.6], target: [0, 0, 0] },
    },
    {
      title: 'The work does not depend on the path',
      text: 'From $P_1$ go radially to $P_3$, then along the circle to $P_2$: no work is done on the circular part, where $\\mathbf{E}\\perp d\\boldsymbol{\\ell}$. Any other path (grey) gives the same result.',
      math: 'V_{21}=V_{P_2}-V_{P_1}=\\frac{q}{4\\pi\\epsilon_0}\\Big(\\frac{1}{R_2}-\\frac{1}{R_1}\\Big)',
      show: ['paths'],
      view: { position: [0.2, -5.6, 0.3], target: [0.2, 0, 0.2] },
    },
    {
      title: 'Several charges: add the potentials',
      text: 'A scalar sum — no vectors. Colour: $V$ in the $xz$-plane (red $V>0$, blue $V<0$); purple curves: equipotentials.',
      math: 'V=\\frac{1}{4\\pi\\epsilon_0}\\sum_{k=1}^n\\frac{q_k}{|\\mathbf{R}-\\mathbf{R}\'_k|}',
      show: ['charges', 'map'],
      view: 'home',
    },
    {
      title: 'Field lines are perpendicular to equipotentials',
      text: '$\\mathbf{E}$ points in the direction of **decreasing** $V$, normal to the equipotential surfaces. Try $q_2=+1$ or $q_2=-2$.',
      math: '\\mathbf{E}=-\\nabla V',
      add: ['lines'],
    },
    {
      title: 'The potential landscape',
      text: 'Plot $V$ in the $xy$-plane as a height. A positive test charge "rolls downhill": $\\mathbf{E}$ is along the steepest descent. (Peaks are clipped.)',
      show: ['land'],
      view: { position: [3.4, -5.2, 3.6], target: [0, 0, 0] },
    },
    {
      title: 'The electric dipole',
      text: 'With $q_2=-q_1$ and $R\\gg d$, Eq. (3-49) reduces to the dipole potential; then $\\mathbf{E}=-\\nabla V$ gives Eq. (3-31) without manipulating vectors. See Example 3-8 for its equipotentials and field lines.',
      math: 'V=\\frac{qd\\cos\\theta}{4\\pi\\epsilon_0R^2}=\\frac{\\mathbf{p}\\cdot\\mathbf{a}_R}{4\\pi\\epsilon_0R^2}',
      show: ['charges', 'map', 'lines'],
      view: 'home',
    },
  ],

  results(p) {
    const Vf = pointChargesV(sources(p));
    return [
      { label: 'V(-0.5,0,0.6)', value: `${Vf(V(-0.5, 0, 0.6)).toFixed(3)}\\ \\tfrac{q_1}{4\\pi\\epsilon_0}` },
      { label: 'V(0.5,0,0.6)', value: `${Vf(V(0.5, 0, 0.6)).toFixed(3)}\\ \\tfrac{q_1}{4\\pi\\epsilon_0}` },
    ];
  },
};
