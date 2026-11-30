// Example 2-22 (Cheng) — verify Stokes's theorem for F = a_x xy − a_y 2x over a quarter disk of radius 3.
import { COLORS } from '../../engine/colors.js';
import { V, fmt, linspace } from '../../engine/math.js';
import { paramSurface, pathArrows, grid } from './_helpers.js';

const SC = 0.5; // scene units per metre
const Fs = (q) => { const x = q.x / SC, y = q.y / SC; return V(x * y, -2 * x, 0); };

export default {
  id: '2-22',
  section: '2-10',
  title: "Stokes's theorem on a quarter disk",
  source: 'book',
  bookPage: 60,
  statement: `Given $\\mathbf{F}=\\mathbf{a}_xxy-\\mathbf{a}_y2x$, verify Stokes's theorem over a quarter-circular disk with a radius 3 in the first quadrant (the region bounded by the path of Example 2-14 and the two axes).`,
  params: [
    { id: 'b', label: 'b', min: 1, max: 4, step: 0.1, value: 3, unit: '\\text{m}', hint: 'radius (book: 3)' },
  ],
  camera: { position: [3.0, -3.2, 3.0], target: [0.75, 0.75, -0.1] },

  build(k, p) {
    const b = p.b, B = b * SC;
    const surface = paramSurface(k, (r, f) => V(r * Math.cos(f), r * Math.sin(f), 0), [0.001, B], [0, Math.PI / 2], [20, 30], {
      map: 'diverging', range: [-6, 6], colorFn: (q) => -(2 + q.x / SC), opacity: 0.85, depthWrite: false,
    });
    k.legend('diverging', [-6, 6], '(\\nabla\\times\\mathbf{F})_z', { layer: 'surface' });
    const arc = k.curve((f) => V(B * Math.cos(f), B * Math.sin(f), 0.01), 0, Math.PI / 2, 80);
    const BO = [V(0, B, 0.01), V(0, 0, 0.01)], OA = [V(0, 0, 0.01), V(B, 0, 0.01)];
    const contour = k.group(
      k.line(arc, { color: COLORS.amp, width: 5 }), pathArrows(k, arc, [0.5], { color: COLORS.amp, size: 0.14 }),
      k.line(BO, { color: COLORS.amp, width: 5 }), pathArrows(k, BO, [0.5], { color: COLORS.amp, size: 0.14 }),
      k.line(OA, { color: COLORS.amp, width: 5 }), pathArrows(k, OA, [0.5], { color: COLORS.amp, size: 0.14 }),
      k.label(V(B, 0, 0), 'A', { offset: [16, 14] }), k.label(V(0, B, 0), 'B', { offset: [-16, -10] }), k.label(V(0, 0, 0), 'O', { offset: [-14, 14] }),
      k.arrow(V(B * 0.3, B * 0.72, 0.01), V(0, 0, 0.6), { color: COLORS.normal, shaft: 0.02, head: 0.1, label: 'd\\mathbf{s}=\\mathbf{a}_z\\,dx\\,dy' }),
    );
    const field = k.vectorField(Fs, grid(linspace(0.12, B * 1.1, 8), linspace(0.12, B * 1.1, 8), [0.02]), { color: COLORS.E, scale: 0.2, mode: 'log', max: 0.3, opacity: 0.5 });

    const ca = [];
    for (const [r, f] of [[0.3, 0.8], [0.7, 0.3], [0.7, 1.2], [0.92, 0.75]]) {
      const q = V(B * r * Math.cos(f), B * r * Math.sin(f), 0);
      const cz = -(2 + q.x / SC);
      ca.push(k.arrow(q, V(0, 0, 0.12 * cz), { color: COLORS.M, shaft: 0.022, head: 0.1 }));
    }
    const curl = k.group(...ca, k.label(V(B * 0.92 * Math.cos(0.75), B * 0.92 * Math.sin(0.75), -0.55), '\\nabla\\times\\mathbf{F}=-\\mathbf{a}_z(2+x)', { color: COLORS.M, size: 15, offset: [40, 0] }));

    // integration strip at height y, x from 0 to √(b² − y²)
    const ys = 0.45 * B, xe = Math.sqrt(B * B - ys * ys), dy = 0.09;
    const strip = k.group(
      k.rect(V(0, ys, 0.015), V(xe, 0, 0), V(0, dy, 0), { color: '#ffd43b', opacity: 0.85, edges: '#e67700' }),
      k.label(V(xe / 2, ys + dy, 0.02), `x:\\ 0\\to\\sqrt{${fmt(b * b)}-y^2}`, { size: 15, offset: [0, -16] }),
      k.label(V(-0.05, ys, 0), 'y', { offset: [-14, 0] }),
      k.line([V(B + 0.05, 0, 0), V(B + 0.05, B, 0), V(0, B, 0)], { color: '#868e96', width: 1.5, dashed: true, dash: 0.06, gap: 0.05 }),
      k.label(V(B + 0.05, B, 0), '\\text{not this square!}', { size: 13, color: '#868e96', offset: [30, -10] }),
    );

    return { axes: k.axes({ length: B + 0.5 }), surface, contour, field, curl, strip };
  },

  steps: [
    {
      title: 'The surface and its contour',
      text: 'The contour $ABOA$ is traversed counter-clockwise (seen from $+z$), so by the right-hand rule $d\\mathbf{s}=\\mathbf{a}_z\\,dx\\,dy$.',
      show: ['axes', 'surface', 'contour', 'field'],
    },
    {
      title: 'The curl of $\\mathbf{F}$',
      text: 'From the determinant (2-136). It points in $-\\mathbf{a}_z$ and grows with $x$ (colour on the disk).',
      math: '\\nabla\\times\\mathbf{F}=\\begin{vmatrix}\\mathbf{a}_x&\\mathbf{a}_y&\\mathbf{a}_z\\\\ \\frac{\\partial}{\\partial x}&\\frac{\\partial}{\\partial y}&\\frac{\\partial}{\\partial z}\\\\ xy&-2x&0\\end{vmatrix}=-\\mathbf{a}_z(2+x)',
      show: ['axes', 'surface', 'contour', 'curl'],
    },
    {
      title: 'Surface integral — mind the limits',
      text: 'Integrate a strip at height $y$ from $x=0$ to the arc, $x=\\sqrt{9-y^2}$, then $y$ from $0$ to $3$. Using $0$ to $3$ for both $x$ and $y$ would integrate over the whole square instead.',
      math: '\\begin{aligned}&\\int_S(\\nabla\\times\\mathbf{F})\\cdot d\\mathbf{s}\\\\&\\quad=\\int_0^3\\Big[\\int_0^{\\sqrt{9-y^2}}\\!-(2+x)\\,dx\\Big]dy\\\\&\\quad=-\\int_0^3\\Big[2\\sqrt{9-y^2}+\\tfrac12(9-y^2)\\Big]dy\\\\&\\quad=-9\\Big(1+\\frac{\\pi}{2}\\Big)\\end{aligned}',
      show: ['axes', 'surface', 'contour', 'strip'],
      view: { position: [0.8, -1.4, 3.6], target: [0.75, 0.75, 0] },
    },
    {
      title: 'Line integral around $ABOA$',
      text: 'The arc $A\\to B$ was done in Example 2-14. On $BO$ ($x=0$): $\\mathbf{F}\\cdot d\\boldsymbol{\\ell}=2x\\,dy=0$. On $OA$ ($y=0$): $\\mathbf{F}\\cdot d\\boldsymbol{\\ell}=xy\\,dx=0$.',
      math: '\\begin{aligned}\\oint_{ABOA}\\mathbf{F}\\cdot d\\boldsymbol{\\ell}&=\\int_A^B\\mathbf{F}\\cdot d\\boldsymbol{\\ell}+0+0\\\\&=-9\\Big(1+\\frac{\\pi}{2}\\Big)\\end{aligned}',
      show: ['axes', 'contour', 'field'],
      view: 'home',
    },
    {
      title: 'Stokes’s theorem verified',
      text: 'Change the radius $b$: both sides stay equal, $-(\\pi b^2/2+b^3/3)$.',
      math: '\\begin{gathered}\\int_S(\\nabla\\times\\mathbf{F})\\cdot d\\mathbf{s}=\\oint_{ABOA}\\mathbf{F}\\cdot d\\boldsymbol{\\ell}\\\\=-9\\Big(1+\\frac{\\pi}{2}\\Big)\\end{gathered}',
      show: ['axes', 'surface', 'contour', 'curl'],
    },
  ],

  results(p) {
    const b = p.b;
    // surface: −∫∫(2 + x) over the quarter disk = −(2·πb²/4 + b³/3)
    const surf = -(Math.PI * b * b / 2 + b ** 3 / 3);
    // line: arc ∫0^{π/2} −(b³ sin²φ cosφ + 2b² cos²φ) dφ, other two sides zero
    let line = 0; const n = 2000;
    for (let i = 0; i < n; i++) { const f = ((i + 0.5) * Math.PI) / 2 / n; line += -(b ** 3 * Math.sin(f) ** 2 * Math.cos(f) + 2 * b * b * Math.cos(f) ** 2) * (Math.PI / 2 / n); }
    return [
      { label: '\\int_S(\\nabla\\times\\mathbf{F})\\cdot d\\mathbf{s}', value: fmt(surf, 4) },
      { label: '\\oint_{ABOA}\\mathbf{F}\\cdot d\\boldsymbol{\\ell}', value: fmt(line, 4) },
      { label: '-9(1+\\pi/2)', value: fmt(-9 * (1 + Math.PI / 2), 4) },
    ];
  },

  answer: '$$\\int_S(\\nabla\\times\\mathbf{F})\\cdot d\\mathbf{s}=\\oint_{ABOA}\\mathbf{F}\\cdot d\\boldsymbol{\\ell}$$ $$=-9\\Big(1+\\frac{\\pi}{2}\\Big)\\approx-23.1,$$ so Stokes’s theorem is verified.',
};
