// Example 2-14 (Cheng) — scalar line integral of F = a_x xy − a_y 2x along a quarter circle.
import { COLORS } from '../../engine/colors.js';
import { V, fmt, linspace } from '../../engine/math.js';
import { pathArrows, grid, deg } from './_helpers.js';

const SC = 0.5; // scene units per metre (radius 3 → 1.5)
const Fm = (x, y) => V(x * y, -2 * x, 0); // F in metres
const Fs = (q) => Fm(q.x / SC, q.y / SC); // F at a scene point
const partial = (pe) => -9 * Math.sin(pe) ** 3 - 9 * (pe + Math.sin(pe) * Math.cos(pe));

export default {
  id: '2-14',
  section: '2-5',
  title: 'Line integral along a quarter circle',
  source: 'book',
  bookPage: 38,
  statement: `Given $\\mathbf{F}=\\mathbf{a}_xxy-\\mathbf{a}_y2x$, evaluate the scalar line integral
$$\\int_A^B\\mathbf{F}\\cdot d\\boldsymbol{\\ell}$$
along the quarter circle of radius 3 in the first quadrant, from $A(3,0)$ to $B(0,3)$. Solve it in Cartesian and in cylindrical coordinates.`,
  params: [
    { id: 'pe', label: '\\phi_{\\text{end}}', min: 0, max: 90, step: 1, value: 90, unit: '^\\circ', hint: 'integrate from A up to this angle' },
  ],
  camera: { position: [0.9, -2.2, 4.6], target: [0.8, 0.8, 0] },

  build(k, p) {
    const field = k.group(
      k.vectorField(Fs, grid(linspace(0.15, 1.95, 9), linspace(0.15, 1.95, 9), [0]), { color: COLORS.E, scale: 0.22, mode: 'log', max: 0.32, opacity: 0.6 }),
      k.label(V(2.1, 2.05, 0), '\\mathbf{F}=\\mathbf{a}_xxy-\\mathbf{a}_y2x', { color: COLORS.E, size: 15 }),
    );
    const arcPts = k.curve((f) => V(1.5 * Math.cos(f), 1.5 * Math.sin(f), 0), 0, Math.PI / 2, 90);
    const A = V(1.5, 0, 0), B = V(0, 1.5, 0);
    const path = k.group(
      k.line(arcPts, { color: COLORS.amp, width: 5 }), pathArrows(k, arcPts, [0.3, 0.7], { color: COLORS.amp, size: 0.13 }),
      k.sphere(A, 0.045, { color: '#222' }), k.sphere(B, 0.045, { color: '#222' }),
      k.label(A, 'A(3,0)', { offset: [24, 18] }), k.label(B, 'B(0,3)', { offset: [-30, -12] }),
      k.label(V(0, 0, 0), 'O', { offset: [-14, 14] }),
      k.line([V(0, 0, 0), V(1.5 * Math.cos(0.5), 1.5 * Math.sin(0.5), 0)], { color: '#666', width: 1.5 }),
      k.label(V(0.75 * Math.cos(0.5), 0.75 * Math.sin(0.5), 0), 'r=3', { color: '#555', size: 15, offset: [0, -16] }),
    );

    // F and dℓ at points of the path
    const s = [];
    for (const f of [0.2, 0.55, 0.95, 1.35]) {
      const q = V(1.5 * Math.cos(f), 1.5 * Math.sin(f), 0);
      const t = V(-Math.sin(f), Math.cos(f), 0);
      const Fv = Fs(q);
      s.push(
        k.arrow(q, Fv.clone().multiplyScalar(0.12), { color: COLORS.E, shaft: 0.02, head: 0.09 }),
        k.arrow(q, t.clone().multiplyScalar(0.3), { color: COLORS.diff, shaft: 0.018, head: 0.08 }),
      );
    }
    s.push(k.label(V(1.5 * Math.cos(0.55), 1.5 * Math.sin(0.55), 0).add(V(-0.3, 0.2, 0)), 'd\\boldsymbol{\\ell}', { color: COLORS.diff }));
    const dl = k.group(...s);

    // Cartesian picture: the path as y = √(9 − x²); strips dx and dy
    const cart = k.group(
      k.line([V(1.5, -0.12, 0), V(0, -0.12, 0)], { color: COLORS.ax.x, width: 3 }), pathArrows(k, [V(1.5, -0.12, 0), V(0, -0.12, 0)], [0.6], { color: COLORS.ax.x, size: 0.1 }),
      k.label(V(0.75, -0.3, 0), 'x:\\ 3\\to0', { color: COLORS.ax.x, size: 15 }),
      k.line([V(-0.12, 0, 0), V(-0.12, 1.5, 0)], { color: COLORS.ax.y, width: 3 }), pathArrows(k, [V(-0.12, 0, 0), V(-0.12, 1.5, 0)], [0.6], { color: COLORS.ax.y, size: 0.1 }),
      k.label(V(-0.42, 0.75, 0), 'y:\\ 0\\to3', { color: COLORS.ax.y, size: 15 }),
    );

    // cylindrical components at one point
    const f0 = 1.25, q0 = V(1.5 * Math.cos(f0), 1.5 * Math.sin(f0), 0);
    const x0 = 3 * Math.cos(f0), y0 = 3 * Math.sin(f0);
    const Fr = x0 * y0 * Math.cos(f0) - 2 * x0 * Math.sin(f0), Fphi = -(x0 * y0 * Math.sin(f0) + 2 * x0 * Math.cos(f0));
    const ar = V(Math.cos(f0), Math.sin(f0), 0), aphi = V(-Math.sin(f0), Math.cos(f0), 0);
    const cyl = k.group(
      k.arrow(q0, Fs(q0).multiplyScalar(0.2), { color: COLORS.E, shaft: 0.025, head: 0.1, label: '\\mathbf{F}', labelOffset: [-20, 0] }),
      k.arrow(q0, ar.clone().multiplyScalar(Fr * 0.2), { color: '#7048e8', shaft: 0.02, head: 0.08, label: 'F_r\\mathbf{a}_r', labelOffset: [20, 0] }),
      k.arrow(q0, aphi.clone().multiplyScalar(Fphi * 0.2), { color: COLORS.H, shaft: 0.02, head: 0.08, label: 'F_\\phi\\mathbf{a}_\\phi', labelOffset: [20, 10] }),
      k.angleArc(V(0, 0, 0), V(1, 0, 0), ar, 0.4, '\\phi', { color: '#444' }),
      k.line([V(0, 0, 0), q0], { color: '#666', width: 1.5 }),
    );

    // progress of the integral up to φ_end
    const pe = deg(p.pe);
    const sub = k.curve((f) => V(1.5 * Math.cos(f), 1.5 * Math.sin(f), 0.005), 0, Math.max(pe, 1e-3), 60);
    const Pe = V(1.5 * Math.cos(pe), 1.5 * Math.sin(pe), 0);
    const progress = k.group(k.line(sub, { color: '#212529', width: 8, opacity: 0.6 }), k.sphere(Pe, 0.06, { color: '#212529' }));

    return { axes: k.axes({ length: 2.1 }), field, path, dl, cart, cyl, progress };
  },

  steps: [
    {
      title: 'The field and the path',
      text: 'The quarter circle of radius 3 runs counter-clockwise from $A$ to $B$. (Drawn at 1/2 scale.)',
      show: ['axes', 'field', 'path'],
    },
    {
      title: '(a) Cartesian: $\\mathbf{F}\\cdot d\\boldsymbol{\\ell}$',
      text: 'With $d\\boldsymbol{\\ell}=\\mathbf{a}_xdx+\\mathbf{a}_ydy+\\mathbf{a}_zdz$ (Eq. 2-44), and the path $x^2+y^2=9$:',
      math: '\\mathbf{F}\\cdot d\\boldsymbol{\\ell}=xy\\,dx-2x\\,dy',
      add: ['dl'],
      style: { field: { opacity: 0.35 } },
    },
    {
      title: '(a) Cartesian: the two integrals',
      text: 'Along the path $x$ goes from $3$ to $0$ while $y$ goes from $0$ to $3$. Eliminate $y$ in the first term and $x$ in the second:',
      math: '\\begin{aligned}\\int_A^B\\mathbf{F}\\cdot d\\boldsymbol{\\ell}&=\\int_3^0x\\sqrt{9-x^2}\\,dx\\\\&\\quad-2\\int_0^3\\sqrt{9-y^2}\\,dy\\\\&=-9-\\frac{9\\pi}{2}=-9\\Big(1+\\frac{\\pi}{2}\\Big)\\end{aligned}',
      hide: ['dl'],
      add: ['cart'],
    },
    {
      title: '(b) Cylindrical: transform $\\mathbf{F}$',
      text: 'Invert the transformation (2-61), i.e. multiply by its transpose (Eq. 2-84):',
      math: '\\begin{aligned}\\mathbf{F}=\\;&\\mathbf{a}_r(xy\\cos\\phi-2x\\sin\\phi)\\\\-&\\mathbf{a}_\\phi(xy\\sin\\phi+2x\\cos\\phi)\\end{aligned}',
      show: ['axes', 'path', 'cyl'],
    },
    {
      title: '(b) Cylindrical: integrate over $\\phi$',
      text: 'On the circle $dr=dz=0$, so $d\\boldsymbol{\\ell}=\\mathbf{a}_\\phi3\\,d\\phi$ and only $F_\\phi$ matters. With $x=3\\cos\\phi$, $y=3\\sin\\phi$:',
      math: '\\begin{gathered}\\int_0^{\\pi/2}-3\\big(9\\sin^2\\!\\phi\\cos\\phi+6\\cos^2\\!\\phi\\big)d\\phi\\\\=-9\\Big(1+\\frac{\\pi}{2}\\Big)\\end{gathered}',
      add: ['progress'],
    },
    {
      title: 'Running value',
      text: 'Drag $\\phi_{\\text{end}}$ to watch the integral build up along the path. $\\mathbf{F}$ opposes the motion everywhere on the arc, so the integral keeps decreasing.',
      show: ['axes', 'field', 'path', 'dl', 'progress'],
      style: { field: { opacity: 0.35 } },
    },
  ],

  results(p) {
    const pe = deg(p.pe);
    return [
      { label: '\\int_A^{\\phi_{\\text{end}}}\\mathbf{F}\\cdot d\\boldsymbol{\\ell}', value: fmt(partial(pe), 4) },
      { label: '-9(1+\\pi/2)', value: fmt(-9 * (1 + Math.PI / 2), 4) },
    ];
  },

  answer: '$$\\int_A^B\\mathbf{F}\\cdot d\\boldsymbol{\\ell}=-9\\Big(1+\\frac{\\pi}{2}\\Big)\\approx-23.1$$ in both coordinate systems. (F is given in Cartesian form and the path is circular, so neither system has a decisive advantage here.)',
};
