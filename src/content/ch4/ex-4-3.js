// Example 4-3 (Cheng) — point charge between two grounded perpendicular half-planes: force on Q.
// Cheng's Fig. 4-4 is in the xy-plane with y up; scene mapping cy(x, y, z) → (x, −z, y).
import { COLORS } from '../../engine/colors.js';
import { V, pointChargesE, fmtSI, EPS0 } from '../../engine/math.js';
import { cy, chengAxes, imageCharge, halfPlate, occludeLabels } from './_helpers.js';

const RP = 2.6, ZP = 1.2;

function forces(d1, d2) {
  // in units of Q²/(4πε0)
  const F1 = [0, -1 / (4 * d2 * d2)];
  const F2 = [-1 / (4 * d1 * d1), 0];
  const s = Math.pow(4 * d1 * d1 + 4 * d2 * d2, 1.5);
  const F3 = [(2 * d1) / s, (2 * d2) / s];
  return { F1, F2, F3, F: [F1[0] + F2[0] + F3[0], F1[1] + F2[1] + F3[1]] };
}

export default {
  id: '4-3',
  section: '4-4.1',
  title: 'Point charge near two perpendicular grounded planes',
  source: 'book',
  bookPage: 161,
  statement: `A positive point charge $Q$ is located at distances $d_1$ and $d_2$, respectively, from two grounded perpendicular conducting half-planes (Fig. 4-4a). Determine the force on $Q$ caused by the charges induced on the planes.`,

  params: [
    { id: 'd1', label: 'd_1', min: 0.4, max: 2, step: 0.01, value: 1.0, unit: '\\text{cm}', hint: 'distance from the vertical plane' },
    { id: 'd2', label: 'd_2', min: 0.4, max: 2, step: 0.01, value: 0.7, unit: '\\text{cm}', hint: 'distance from the horizontal plane' },
    { id: 'Q', label: 'Q', min: 0.1, max: 5, step: 0.1, value: 1, unit: '\\text{nC}' },
  ],
  camera: { position: [0.4, -9.2, 1.2], target: [0, 0, 0] },

  build(k, p) {
    const d1 = p.d1, d2 = p.d2;
    const pos = { Q: cy(d1, d2), A: cy(d1, -d2), B: cy(-d1, d2), C: cy(-d1, -d2) };
    // solid plates (thickness 0.06) outside the first quadrant, faces exactly on y = 0 and x = 0
    const planes = k.group(
      halfPlate(k, 0, { len: RP, depth: ZP, side: -1, edges: '#6c757d' }),
      halfPlate(k, Math.PI / 2, { len: RP, depth: ZP, side: +1, edges: '#6c757d' }),
      k.label(cy(RP - 0.3, -0.25, ZP), 'V=0', { color: '#333', occlude: true }),
      k.label(cy(-0.35, RP - 0.3, ZP), 'V=0', { color: '#333', occlude: true }),
    );
    const ghost = k.group(
      k.line([cy(0, 0), cy(RP, 0)], { color: '#888', width: 2 }),
      k.line([cy(0, 0), cy(0, RP)], { color: '#888', width: 2 }),
      k.line([cy(-RP, 0), cy(0, 0)], { color: '#aaa', width: 1.5, dashed: true, dash: 0.08, gap: 0.06 }),
      k.line([cy(0, -RP), cy(0, 0)], { color: '#aaa', width: 1.5, dashed: true, dash: 0.08, gap: 0.06 }),
    );
    const real = k.group(k.charge(pos.Q, 1, { r: 0.1 }), k.label(V(...pos.Q).add(V(-0.24, 0, 0.18)), 'Q', { color: COLORS.pos, occlude: true }));
    const dims = occludeLabels(k.group(
      k.dimension(cy(0, d2 + 0.35), cy(d1, d2 + 0.35), 'd_1', { color: '#333' }),
      k.dimension(cy(d1 + 0.35, 0), cy(d1 + 0.35, d2), 'd_2', { color: '#333' }),
    ));
    const imgA = imageCharge(k, pos.A, -1, { r: 0.1, label: '-Q' });
    const imgB = imageCharge(k, pos.B, -1, { r: 0.1, label: '-Q' });
    const imgC = imageCharge(k, pos.C, +1, { r: 0.1, label: '+Q' });
    const square = k.line([pos.Q, pos.A, pos.C, pos.B, pos.Q], { color: '#999', width: 1.2, dashed: true, dash: 0.05, gap: 0.05 });

    // potential on the Cheng xy-plane (z = 0), coloured; V = 0 along both axes
    const set = (names) => names.map((nm) => ({ q: nm === 'Q' || nm === 'C' ? 1 : -1, p: pos[nm] }));
    const Vof = (cs) => (pt) => cs.reduce((s, c) => s + c.q / Math.max(0.06, pt.distanceTo(V(...c.p))), 0);
    const plane = (fn, opacity = 0.75) => k.scalarPlane(fn, {
      origin: [-RP, 0.004, -RP], u: [2 * RP, 0, 0], v: [0, 0, 2 * RP], n: [130, 130], map: 'diverging', range: [-2.5, 2.5], opacity,
      contours: [-1.6, -0.9, -0.5, -0.25, 0, 0.25, 0.5, 0.9, 1.6], contourColor: COLORS.equip, contourWidth: 1.8,
    });
    const VA = plane(Vof(set(['Q', 'A'])));
    const VB = plane(Vof(set(['Q', 'B'])));
    const VAll = plane(Vof(set(['Q', 'A', 'B', 'C'])));
    for (const layer of ['VA', 'VB', 'VAll']) k.legend('diverging', [-2.5, 2.5], 'V\\ (\\text{arb.})', { layer });

    // field lines in the first quadrant
    const E = pointChargesE(set(['Q', 'A', 'B', 'C']));
    const seeds = [];
    for (let i = 0; i < 18; i++) {
      const t = (2 * Math.PI * (i + 0.5)) / 18;
      seeds.push(V(...pos.Q).add(V(0.1 * Math.cos(t), 0, 0.1 * Math.sin(t))));
    }
    const lines = k.fieldLines(E, seeds, { color: COLORS.E, width: 2.6, direction: 'forward', step: 0.02, maxSteps: 900, arrows: 1, bounds: [[-0.001, -1, -0.001], [3.4, 1, 3.4]], stop: (x) => x.x < 0 || x.z < 0 });

    // forces on Q (Fig. 4-4c), drawn in the plane, arrows scaled
    const { F1, F2, F3, F } = forces(d1, d2);
    const mags = [F1, F2, F3, F].map((f) => Math.hypot(f[0], f[1]));
    const sc = 0.62 / Math.max(...mags);
    const arr = (f, color, label, off, opacity) => k.arrow(pos.Q, cy(f[0] * sc, f[1] * sc), { color, head: 0.13, shaft: 0.024, label, labelOffset: off, opacity });
    const Fparts = k.group(
      arr(F1, COLORS.F, '\\mathbf{F}_1', [16, 0]),
      arr(F2, COLORS.F, '\\mathbf{F}_2', [-8, 18]),
      arr(F3, COLORS.F, '\\mathbf{F}_3', [18, 8]),
    );
    const FpartsFaint = k.group(arr(F1, COLORS.F, '', null, 0.3), arr(F2, COLORS.F, '', null, 0.3), arr(F3, COLORS.F, '', null, 0.3));
    const Fnet = arr(F, COLORS.T, '\\mathbf{F}', [-18, 10]);

    return {
      axes: chengAxes(k, { origin: [0, 0, 0], length: [RP + 0.3, RP + 0.3, 1.0] }),
      planes, ghost, real, dims, imgA, imgB, imgC, square, VA, VB, VAll, lines, Fparts, FpartsFaint, Fnet,
    };
  },

  steps: [
    {
      title: 'Physical arrangement (Fig. 4-4a)',
      text: 'Two grounded half-planes meet at a right angle: $y=0,\\,x>0$ and $x=0,\\,y>0$. The charge $Q$ is at $(d_1,d_2)$. Solving Poisson’s equation with these boundaries directly would be quite difficult.',
      show: ['axes', 'planes', 'real', 'dims'],
      // a little from the side and above, so the two half-planes read as solid plates
      view: { position: [3.4, -8.4, 3.2], target: [0.7, 0, 0.7] },
    },
    {
      title: 'Image in the fourth quadrant',
      text: 'An image $-Q$ at $(d_1,-d_2)$ makes the potential of the horizontal half-plane zero — but not that of the vertical one (the $V=0$ contour is only the $x$-axis).',
      show: ['axes', 'ghost', 'real', 'imgA', 'VA'],
      view: 'home',
    },
    {
      title: 'Image in the second quadrant',
      text: 'Similarly, $-Q$ at $(-d_1,d_2)$ alone makes the vertical half-plane zero, but not the horizontal one.',
      show: ['axes', 'ghost', 'real', 'imgB', 'VB'],
    },
    {
      title: 'Third image: $+Q$ in the third quadrant',
      text: 'With all three images (Fig. 4-4b) both half-planes are at zero potential, so this four-charge system is electrically equivalent to the original problem in the first quadrant.',
      show: ['axes', 'ghost', 'real', 'imgA', 'imgB', 'imgC', 'square', 'VAll'],
    },
    {
      title: 'Field in the first quadrant',
      text: 'Negative charge is induced on both half-planes; the field lines from $Q$ end on them at right angles.',
      show: ['axes', 'planes', 'real', 'lines'],
    },
    {
      title: 'Forces from the three images (Fig. 4-4c)',
      text: 'The effect of the induced charges on $Q$ equals that of the image charges.',
      math: '\\begin{aligned}\\mathbf{F}_1&=-\\mathbf{a}_y\\frac{Q^2}{4\\pi\\epsilon_0(2d_2)^2}\\\\ \\mathbf{F}_2&=-\\mathbf{a}_x\\frac{Q^2}{4\\pi\\epsilon_0(2d_1)^2}\\\\ \\mathbf{F}_3&=\\frac{Q^2(\\mathbf{a}_x2d_1+\\mathbf{a}_y2d_2)}{4\\pi\\epsilon_0[(2d_1)^2+(2d_2)^2]^{3/2}}\\end{aligned}',
      show: ['axes', 'ghost', 'real', 'imgA', 'imgB', 'imgC', 'square', 'Fparts'],
      // closer: the force arrows are short
      view: { position: [0.5, -5.6, 0.5], target: [0.25, 0, 0.15] },
    },
    {
      title: 'Net force on $Q$',
      text: '$\\mathbf{F}=\\mathbf{F}_1+\\mathbf{F}_2+\\mathbf{F}_3$ pulls $Q$ toward the corner region (both components negative). Change $d_1$ and $d_2$.',
      hide: ['Fparts'],
      math: '\\begin{aligned}\\mathbf{F}=\\frac{Q^2}{16\\pi\\epsilon_0}\\Big\\{&\\mathbf{a}_x\\Big[\\frac{d_1}{(d_1^2+d_2^2)^{3/2}}-\\frac{1}{d_1^2}\\Big]\\\\ +&\\mathbf{a}_y\\Big[\\frac{d_2}{(d_1^2+d_2^2)^{3/2}}-\\frac{1}{d_2^2}\\Big]\\Big\\}\\end{aligned}',
      add: ['FpartsFaint', 'Fnet'],
    },
  ],

  results(p) {
    const d1 = p.d1 * 1e-2, d2 = p.d2 * 1e-2, Q = p.Q * 1e-9;
    const c = (Q * Q) / (16 * Math.PI * EPS0);
    const s = Math.pow(d1 * d1 + d2 * d2, 1.5);
    const Fx = c * (d1 / s - 1 / (d1 * d1)), Fy = c * (d2 / s - 1 / (d2 * d2));
    return [
      { label: 'F_x', value: fmtSI(Fx, 'N') },
      { label: 'F_y', value: fmtSI(Fy, 'N') },
      { label: '|\\mathbf{F}|', value: fmtSI(Math.hypot(Fx, Fy), 'N') },
    ];
  },

  answer: '$$\\mathbf{F}=\\frac{Q^2}{16\\pi\\epsilon_0}\\Big\\{\\mathbf{a}_x\\Big[\\frac{d_1}{(d_1^2+d_2^2)^{3/2}}-\\frac{1}{d_1^2}\\Big]+\\mathbf{a}_y\\Big[\\frac{d_2}{(d_1^2+d_2^2)^{3/2}}-\\frac{1}{d_2^2}\\Big]\\Big\\}$$',
};
