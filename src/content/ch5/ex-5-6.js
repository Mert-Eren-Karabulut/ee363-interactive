// Example 5-6 (Cheng) — resistance of a quarter of a flat circular washer between its end faces.
import { COLORS } from '../../engine/colors.js';
import { V, cyl, fmtSI } from '../../engine/math.js';

const SC = 0.8; // scene units per cm
const SIGMA_CU = 5.8e7;

const geom = (p) => {
  const a = p.a, b = Math.max(p.b, p.a + 0.3);
  return { a, b, h: p.h, A: a * SC, B: b * SC, H: p.h * SC };
};

export default {
  id: '5-6',
  section: '5-7',
  title: 'Resistance of a quarter circular washer',
  source: 'slides',
  bookPage: 218,
  statement: `A conducting material of uniform thickness $h$ and conductivity $\\sigma$ has the shape of a quarter of a flat circular washer, with inner radius $a$ and outer radius $b$ (Fig. 5-8).

Determine the resistance between the end faces.`,

  params: [
    { id: 'a', label: 'a', min: 0.5, max: 2, step: 0.05, value: 1, unit: '\\text{cm}' },
    { id: 'b', label: 'b', min: 1.2, max: 4, step: 0.05, value: 2.5, unit: '\\text{cm}' },
    { id: 'h', label: 'h', min: 0.2, max: 1, step: 0.05, value: 0.5, unit: '\\text{cm}' },
  ],
  camera: { position: [3.6, -2.8, 3.5], target: [1.0, 1.0, 0.15] },

  build(k, p) {
    const { A, B, H } = geom(p);
    const top = H + 0.012;
    const Vphi = (phi) => (2 / Math.PI) * Math.min(Math.PI / 2, Math.max(0, phi)); // V/V0

    // the washer, plain and coloured by potential
    const plain = k.shell({ a: A, b: B, phi0: 0, phi1: Math.PI / 2, z0: 0, z1: H, n: 96 }, { color: '#c8834a', metal: true, rough: 0.45 });
    const colored = k.shell({ a: A, b: B, phi0: 0, phi1: Math.PI / 2, z0: 0, z1: H, n: 96 }, { color: '#ffffff', rough: 0.7 });
    k.colorMesh(colored, (w) => Vphi(Math.atan2(w.y, w.x)), { map: 'potential', range: [0, 1] });

    // electrodes on the end faces
    const t = 0.05;
    const face0 = k.box([A, -t, -0.02], [B, 0, H + 0.02], { color: COLORS.conductor, metal: true });
    const face1 = k.box([-t, A, -0.02], [0, B, H + 0.02], { color: '#e8590c', metal: true, opacity: 0.9 });
    const ends = k.group(face0, face1);
    const endLabels = k.group(
      k.label([B + 0.1, -0.1, H + 0.3], 'V=0\\ \\ (\\phi=0)', { color: '#343a40' }),
      k.label([-0.15, (A + B) / 2, H + 0.3], 'V=V_0\\ \\ (\\phi=\\pi/2)', { color: '#c2410c' }),
    );

    // dimensions
    const dims = k.group(
      k.dimension([0, 0, 0], [A, 0, 0], 'a', { offset: [0, -0.3, 0], color: '#444' }),
      k.dimension([0, 0, 0], [B, 0, 0], 'b', { offset: [0, -0.62, 0], color: '#444' }),
      k.dimension([B, 0, 0], [B, 0, H], 'h', { offset: [0.18, -0.18, 0], color: '#444' }),
      k.line([[0, 0, 0], cyl(B * 0.55, Math.PI / 4, 0)], { color: '#868e96', width: 1.5, dashed: true }),
      k.angleArc([0, 0, 0], [1, 0, 0], [1, 1, 0], 0.45, '\\phi', { color: '#444' }),
      k.label([-0.12, -0.12, 0], 'O', { color: '#444', bg: 'none' }),
    );

    // equipotentials: radial lines on the top face, V = const
    const eq = [];
    for (let i = 1; i < 6; i++) {
      const phi = (i * Math.PI) / 12;
      eq.push(k.line([cyl(A, phi, top), cyl(B, phi, top)], { color: COLORS.equip, width: 2.5 }));
    }
    const equip = k.group(...eq, k.label(cyl(B + 0.22, Math.PI / 4, top), 'V=\\tfrac{2V_0}{\\pi}\\phi', { color: COLORS.equip }));

    // current lines: arcs along −a_φ, drawn on the top face, dots faster near the inner radius
    const arcs = [];
    const rs = [0.12, 0.35, 0.6, 0.85].map((f) => A + f * (B - A));
    for (const r of rs) {
      const pts = k.curve((u) => cyl(r, Math.PI / 2 - u * (Math.PI / 2), top), 0, 1, 60);
      arcs.push(k.line(pts, { color: COLORS.J, width: 3 }));
      arcs.push(k.flow(pts, { color: '#e67700', size: 0.035, speed: 0.55 * (A / r) * 1.6, count: Math.round(6 * r / A) }));
    }
    // J arrows ∝ 1/r
    const arrowPts = [];
    for (const r of [A + 0.08 * (B - A), A + 0.5 * (B - A), A + 0.92 * (B - A)]) for (const phi of [0.35, 0.8, 1.22]) arrowPts.push(cyl(r, phi, H * 0.5 + top * 0.5 + 0.05));
    const J = (x) => {
      const r = Math.hypot(x.x, x.y), phi = Math.atan2(x.y, x.x);
      return V(Math.sin(phi), -Math.cos(phi), 0).multiplyScalar(1 / r); // −a_φ / r
    };
    const current = k.group(
      ...arcs,
      k.vectorField(J, arrowPts, { color: COLORS.J, scale: 0.42, ref: 1 / A, max: 0.6, min: 0.08, thickness: 0.3 }),
    );
    const Jlabel = k.label(cyl(B + 0.35, 0.5, top), '\\mathbf{J}=-\\mathbf{a}_\\phi\\dfrac{2\\sigma V_0}{\\pi r}', { color: '#b35900' });

    // surface of integration: the face φ = π/2 with a strip dr
    const rr = A + 0.55 * (B - A), dr = 0.08;
    const surf = k.group(
      k.rect([-0.065, A, 0], [0, B - A, 0], [0, 0, H], { color: COLORS.gauss, opacity: 0.4, edges: COLORS.gauss }),
      k.rect([-0.07, rr, 0], [0, dr, 0], [0, 0, H], { color: COLORS.diff, opacity: 0.85 }),
      k.arrow([-0.07, rr + dr / 2, H + 0.04], [0.55, 0, 0], { color: COLORS.diff, label: 'd\\mathbf{s}=-\\mathbf{a}_\\phi h\\,dr', head: 0.12, shaft: 0.018, labelOffset: [40, -14] }),
      k.label([-0.1, rr + dr / 2, H + 0.14], 'dr', { color: COLORS.diff, offset: [-14, 0] }),
    );

    k.legend('potential', [0, 1], 'V/V_0', { layer: 'colored' });
    const axes = k.axes({ length: [B + 0.6, B + 0.6, 1.1], labels: true });
    return { axes, plain, colored, ends, endLabels, dims, equip, current, Jlabel, surf };
  },

  steps: [
    {
      title: 'Geometry',
      text: 'A quarter washer, $a\\le r\\le b$, $0\\le\\phi\\le\\pi/2$, thickness $h$. Current is to flow between the two end faces. The obvious choice is **cylindrical coordinates**.',
      show: ['axes', 'plain', 'dims'],
      view: { position: [3.6, -2.8, 3.5], target: [1.0, 1.0, 0.15] },
    },
    {
      title: 'Assume $V_0$ between the end faces',
      text: 'Put electrodes on the end faces. $V$ depends on $\\phi$ only.',
      math: 'V=0\\ \\text{ at }\\ \\phi=0,\\qquad V=V_0\\ \\text{ at }\\ \\phi=\\frac{\\pi}{2}',
      add: ['ends', 'endLabels'],
    },
    {
      title: 'Laplace’s equation',
      text: 'With $V=V(\\phi)$, $\\nabla^2V=0$ in cylindrical coordinates reduces to $\\dfrac{1}{r^2}\\dfrac{d^2V}{d\\phi^2}=0$. The equipotentials are the radial planes $\\phi=$ const.',
      math: '\\begin{gathered}\\frac{d^2V}{d\\phi^2}=0\\;\\Rightarrow\\;V=c_1\\phi+c_2\\\\[4pt] V=\\frac{2V_0}{\\pi}\\,\\phi\\end{gathered}',
      hide: ['plain'],
      add: ['colored', 'equip'],
      view: { position: [1.3, -0.2, 5.2], target: [1.1, 1.1, 0] },
    },
    {
      title: 'Current density',
      text: 'The current lines are arcs along $-\\mathbf{a}_\\phi$, from the $V_0$ face to the grounded face. $J$ is largest at the inner radius: the path is shorter there.',
      math: '\\begin{aligned}\\mathbf{J}&=\\sigma\\mathbf{E}=-\\sigma\\nabla V=-\\mathbf{a}_\\phi\\,\\sigma\\frac{\\partial V}{r\\,\\partial\\phi}\\\\ &=-\\mathbf{a}_\\phi\\frac{2\\sigma V_0}{\\pi r}\\end{aligned}',
      add: ['current', 'Jlabel'],
      view: { position: [2.6, -1.4, 3.6], target: [1.0, 1.0, 0.1] },
    },
    {
      title: 'Total current through the end face',
      text: 'Integrate $\\mathbf{J}$ over the face $\\phi=\\pi/2$, where $d\\mathbf{s}=-\\mathbf{a}_\\phi\\,h\\,dr$.',
      math: '\\begin{aligned}I&=\\int_S\\mathbf{J}\\cdot d\\mathbf{s}=\\frac{2\\sigma V_0}{\\pi}\\,h\\int_a^b\\frac{dr}{r}\\\\ &=\\frac{2\\sigma hV_0}{\\pi}\\ln\\frac{b}{a}\\end{aligned}',
      hide: ['equip', 'Jlabel', 'endLabels'],
      add: ['surf'],
      view: { position: [-2.7, -1.5, 2.3], target: [0.6, 1.3, 0.2] },
    },
    {
      title: 'Resistance',
      text: 'The assumed $V_0$ cancels. Here it is *not* convenient to start from an assumed $I$: we do not know beforehand how $J$ varies with $r$.',
      math: 'R=\\frac{V_0}{I}=\\frac{\\pi}{2\\sigma h\\ln(b/a)}\\quad(\\Omega)',
      show: ['axes', 'colored', 'ends', 'endLabels', 'current', 'Jlabel', 'dims'],
      view: { position: [3.6, -2.8, 3.5], target: [1.0, 1.0, 0.15] },
    },
  ],

  results(p) {
    const { a, b, h } = geom(p);
    const R = Math.PI / (2 * SIGMA_CU * h * 1e-2 * Math.log(b / a));
    return [
      { label: 'b/a', value: (b / a).toFixed(2) },
      { label: '\\sigma h R=\\dfrac{\\pi}{2\\ln(b/a)}', value: (Math.PI / (2 * Math.log(b / a))).toFixed(3) },
      { label: 'R\\ (\\text{copper})', value: fmtSI(R, '\\Omega') },
    ];
  },

  answer: '$$R=\\frac{\\pi}{2\\sigma h\\ln(b/a)}\\ \\ (\\Omega)$$ with $V=\\dfrac{2V_0}{\\pi}\\phi$ and $\\mathbf{J}=-\\mathbf{a}_\\phi\\,\\dfrac{2\\sigma V_0}{\\pi r}$.',
};
