// Example 2-16 (Cheng) — E = −∇V for V = V0 e^{−x} sin(πy/4) and for V = E0 R cos θ.
import { COLORS } from '../../engine/colors.js';
import { V, fmt, linspace } from '../../engine/math.js';
import { grid, deg } from './_helpers.js';

const SC = 0.5; // scene units per metre for part (a)
const Vf = (x, y) => Math.exp(-x) * Math.sin((Math.PI * y) / 4); // V / V0
const Ef = (x, y) => V(Math.exp(-x) * Math.sin((Math.PI * y) / 4), -(Math.PI / 4) * Math.exp(-x) * Math.cos((Math.PI * y) / 4), 0); // E / V0
const Z0 = 1.1, ZS = 0.9;

export default {
  id: '2-16',
  section: '2-6',
  title: 'Electric field as the negative gradient of a potential',
  source: 'book',
  bookPage: 45,
  statement: `The electrostatic field intensity $\\mathbf{E}$ is derivable as the negative gradient of a scalar electric potential $V$; that is, $\\mathbf{E}=-\\nabla V$. Determine $\\mathbf{E}$ at the point $(1,1,0)$ if

(a) $V=V_0e^{-x}\\sin\\dfrac{\\pi y}{4}$,

(b) $V=E_0R\\cos\\theta$.`,
  params: [
    { id: 'px', label: 'x_P', min: 0, max: 3, step: 0.05, value: 1, hint: 'part (a): point P' },
    { id: 'py', label: 'y_P', min: 0, max: 4, step: 0.05, value: 1 },
  ],
  camera: { position: [3.9, -3.2, 3.5], target: [0.75, 1.0, 0.9] },

  build(k, p) {
    // ── part (a) ──
    const terrain = k.surfacePlot((x, y) => Vf(x / SC, y / SC), { x: [0, 3 * SC], y: [0, 4 * SC], n: [50, 60], zScale: ZS, z0: Z0, map: 'potential', range: [0, 1], opacity: 0.85 });
    const plane = k.scalarPlane((q) => Vf(q.x / SC, q.y / SC), { origin: [0, 0, 0], u: [3 * SC, 0, 0], v: [0, 4 * SC, 0], n: [60, 80], map: 'potential', range: [0, 1], contours: [0.1, 0.2, 0.35, 0.5, 0.7, 0.9], contourWidth: 1.8 });
    k.legend('potential', [0, 1], 'V/V_0', { layer: 'plane' });
    const aLabels = k.group(
      k.label(V(3 * SC + 0.1, 0, 0), 'x=3', { size: 14, color: '#555' }),
      k.label(V(0, 4 * SC + 0.1, 0), 'y=4', { size: 14, color: '#555' }),
    );
    const Efield = k.vectorField((q) => Ef(q.x / SC, q.y / SC), grid(linspace(0.08, 1.42, 8), linspace(0.1, 1.9, 10), [0.02]), { color: COLORS.E, scale: 0.2, mode: 'log', max: 0.3 });

    const P = V(p.px * SC, p.py * SC, 0.03);
    const E = Ef(p.px, p.py);
    const S = 1.6; // drawing scale for E/V0 at P
    const atP = k.group(
      k.sphere(P, 0.04, { color: '#222' }), k.label(P, `P(${fmt(p.px)},${fmt(p.py)},0)`, { offset: [-40, 18], size: 15 }),
      k.arrow(P, E.clone().multiplyScalar(S), { color: COLORS.E, shaft: 0.03, head: 0.1, label: '\\mathbf{E}' }),
      k.arrow(P, V(E.x * S, 0, 0), { color: COLORS.ax.x, shaft: 0.015, head: 0.07, opacity: 0.8 }),
      k.arrow(P.clone().add(V(E.x * S, 0, 0)), V(0, E.y * S, 0), { color: COLORS.ax.y, shaft: 0.015, head: 0.07, opacity: 0.8 }),
    );

    // ── part (b): V = E0 R cos θ = E0 z ──
    const planes = [];
    for (const z of [-0.4, 0.4, 1.2]) {
      planes.push(k.rect(V(-1.2, -1.4, z), V(2.4, 0, 0), V(0, 2.8, 0), { color: '#7aa6e8', opacity: 0.12, depthWrite: false, edges: '#4c6ef5', edgeWidth: 1 }));
    }
    planes.push(k.label(V(1.2, 1.4, 1.2), 'V=E_0z=\\text{const}', { size: 14, color: '#4c6ef5' }));
    const uni = k.vectorField(() => V(0, 0, -1), grid([-0.8, 0, 0.8], [0.5, 1.1], [0.9]), { color: COLORS.E, scale: 0.4, mode: 'unit', opacity: 0.6 });
    const levels = k.group(...planes, uni);
    const th = deg(50), ph = deg(-60), R = 1.4;
    const Q = V(R * Math.sin(th) * Math.cos(ph), R * Math.sin(th) * Math.sin(ph), R * Math.cos(th));
    const aR = Q.clone().normalize(), aT = V(Math.cos(th) * Math.cos(ph), Math.cos(th) * Math.sin(ph), -Math.sin(th));
    const L = 1.0;
    const cR = aR.clone().multiplyScalar(-Math.cos(th) * L), cT = aT.clone().multiplyScalar(Math.sin(th) * L);
    const sphParts = k.group(
      k.line([V(0, 0, 0), Q], { color: '#444', width: 1.6 }),
      k.angleArc(V(0, 0, 0), V(0, 0, 1), Q, 0.35, '\\theta', { color: '#444' }),
      k.sphere(Q, 0.04, { color: '#222' }),
      k.arrow(Q, cR, { color: COLORS.ax.x, shaft: 0.02, head: 0.09, label: '-E_0\\cos\\theta\\,\\mathbf{a}_R', labelOffset: [-50, 6] }),
      k.arrow(Q, cT, { color: COLORS.ax.y, shaft: 0.02, head: 0.09, label: 'E_0\\sin\\theta\\,\\mathbf{a}_\\theta', labelOffset: [60, -6] }),
      k.line([Q.clone().add(cR), Q.clone().add(cR).add(cT), Q.clone().add(cT)], { color: '#888', width: 1.4, dashed: true, dash: 0.04, gap: 0.03 }),
      k.arrow(Q, cR.clone().add(cT), { color: COLORS.E, shaft: 0.03, head: 0.11, label: '\\mathbf{E}=-\\mathbf{a}_zE_0', labelOffset: [-70, -24] }),
    );

    return { axes: k.axes({ length: 1.6 }), terrain, plane, aLabels, Efield, atP, levels, sphParts };
  },

  steps: [
    {
      title: '(a) The potential $V=V_0e^{-x}\\sin(\\pi y/4)$',
      text: 'Above: $V$ as height (shown for $0\\le x\\le3$, $0\\le y\\le4$). Below: equipotential lines in the $xy$-plane.',
      show: ['axes', 'terrain', 'plane', 'aLabels'],
      style: { terrain: { opacity: 0.75 } }, // the equipotential plane below stays visible
    },
    {
      title: '(a) Gradient in Cartesian coordinates',
      text: '$\\mathbf{E}$ points **downhill**, perpendicular to the equipotential lines.',
      math: '\\begin{aligned}\\mathbf{E}&=-\\Big[\\mathbf{a}_x\\frac{\\partial}{\\partial x}+\\mathbf{a}_y\\frac{\\partial}{\\partial y}+\\mathbf{a}_z\\frac{\\partial}{\\partial z}\\Big]\\\\&\\qquad V_0e^{-x}\\sin\\frac{\\pi y}{4}\\\\&=\\Big(\\mathbf{a}_x\\sin\\frac{\\pi y}{4}-\\mathbf{a}_y\\frac{\\pi}{4}\\cos\\frac{\\pi y}{4}\\Big)V_0e^{-x}\\end{aligned}',
      show: ['axes', 'plane', 'Efield', 'aLabels'],
      view: { position: [0.75, -0.6, 3.6], target: [0.75, 1.0, 0] },
    },
    {
      title: '(a) The field at $(1,1,0)$',
      text: 'With $\\sin(\\pi/4)=\\cos(\\pi/4)=1/\\sqrt2$. (Move $P$ with the sliders to see $\\mathbf{E}$ elsewhere.)',
      math: '\\begin{gathered}\\mathbf{E}(1,1,0)=\\Big(\\mathbf{a}_x-\\mathbf{a}_y\\frac{\\pi}{4}\\Big)\\frac{V_0}{\\sqrt2\\,e}=\\mathbf{a}_EE\\\\ E=\\frac{V_0}{e}\\sqrt{\\tfrac12\\Big(1+\\tfrac{\\pi^2}{16}\\Big)}\\\\ \\mathbf{a}_E=\\frac{1}{\\sqrt{1+\\pi^2/16}}\\Big(\\mathbf{a}_x-\\mathbf{a}_y\\frac{\\pi}{4}\\Big)\\end{gathered}',
      show: ['axes', 'plane', 'Efield', 'atP'],
      view: { position: [0.75, -1.0, 3.2], target: [0.7, 0.8, 0] },
    },
    {
      title: '(b) $V=E_0R\\cos\\theta$ in spherical coordinates',
      text: 'Use the spherical gradient. $V$ does not depend on $\\phi$.',
      math: '\\begin{aligned}\\mathbf{E}&=-\\Big[\\mathbf{a}_R\\frac{\\partial}{\\partial R}+\\mathbf{a}_\\theta\\frac{\\partial}{R\\,\\partial\\theta}+\\mathbf{a}_\\phi\\frac{\\partial}{R\\sin\\theta\\,\\partial\\phi}\\Big]\\\\&\\qquad E_0R\\cos\\theta\\\\&=-(\\mathbf{a}_R\\cos\\theta-\\mathbf{a}_\\theta\\sin\\theta)E_0\\end{aligned}',
      show: ['axes', 'sphParts'],
      view: { position: [3.4, -3.4, 1.6], target: [0.3, -0.4, 0.4] },
    },
    {
      title: '(b) It is a uniform field',
      text: 'The two spherical components add up to a constant vector (Eq. 2-77). No surprise: $E_0R\\cos\\theta=E_0z$, so the equipotentials are the planes $z=$ const and',
      math: '\\mathbf{E}=-\\nabla V=-\\mathbf{a}_z\\frac{\\partial}{\\partial z}(E_0z)=-\\mathbf{a}_zE_0',
      show: ['axes', 'sphParts', 'levels'],
      view: { position: [3.8, -3.6, 1.8], target: [0.3, -0.4, 0.4] },
    },
  ],

  results(p) {
    const E = Ef(p.px, p.py);
    return [
      { label: 'E_x/V_0', value: fmt(E.x) },
      { label: 'E_y/V_0', value: fmt(E.y) },
      { label: '|\\mathbf{E}|/V_0', value: fmt(E.length()) },
    ];
  },

  answer: '(a) $\\mathbf{E}(1,1,0)=\\Big(\\mathbf{a}_x-\\mathbf{a}_y\\dfrac{\\pi}{4}\\Big)\\dfrac{V_0}{\\sqrt2\\,e}\\approx(0.260\\,\\mathbf{a}_x-0.204\\,\\mathbf{a}_y)V_0$.\n\n(b) $\\mathbf{E}=-(\\mathbf{a}_R\\cos\\theta-\\mathbf{a}_\\theta\\sin\\theta)E_0=-\\mathbf{a}_zE_0$ everywhere, including $(1,1,0)$.\n\n*Note:* the printed solution in Cheng writes the amplitude of (a) as $E_0$ and drops the factor $e^{-1}$ from $e^{-x}$ at $x=1$; the result above keeps it.',
};
