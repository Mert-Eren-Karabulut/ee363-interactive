// Lecture 2-11 — Two null identities: curl grad V ≡ 0 and div curl A ≡ 0.
import { COLORS } from '../../engine/colors.js';
import { V, fmt, linspace, biotSavartPolyline } from '../../engine/math.js';
import { paramSurface, pathArrows, lineIntegral, grid } from './_helpers.js';

const Vf = (x, y) => 1.2 * Math.exp(-((x - 0.55) ** 2 + (y - 0.35) ** 2) / 0.7) - 0.8 * Math.exp(-((x + 0.95) ** 2 + (y + 0.7) ** 2) / 0.45);
const gradV = (q, h = 1e-4) => V((Vf(q.x + h, q.y) - Vf(q.x - h, q.y)) / (2 * h), (Vf(q.x, q.y + h) - Vf(q.x, q.y - h)) / (2 * h), 0);
const Z0 = 1.3, ZS = 0.7;
const RS = 1.15; // sphere radius for identity II
const RL = 0.5; // current loop radius (source of B = ∇×A)

function loopC(n = 160) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = (2 * Math.PI * i) / n;
    out.push(V(0.1 + 0.95 * Math.cos(t) + 0.15 * Math.cos(2 * t), 0.05 + 0.75 * Math.sin(t), 0));
  }
  return out;
}

export default {
  section: '2-11',
  title: 'Two Null Identities',
  statement: `Two identities with repeated del operations hold for **any** (sufficiently smooth) fields, in any coordinate system:

$$\\nabla\\times(\\nabla V)\\equiv0,\\qquad \\nabla\\cdot(\\nabla\\times\\mathbf{A})\\equiv0.$$

Both follow from Stokes's theorem and the divergence theorem. Their converses are the basis of the scalar and vector potentials.`,
  keyEquations: [
    { tex: '\\nabla\\times(\\nabla V)\\equiv0', note: 'Identity I (2-145): the curl of the gradient of any scalar field is zero' },
    { tex: '\\nabla\\times\\mathbf{E}=0\\;\\Rightarrow\\;\\mathbf{E}=-\\nabla V', note: 'an irrotational field is the gradient of a scalar (2-148)' },
    { tex: '\\nabla\\cdot(\\nabla\\times\\mathbf{A})\\equiv0', note: 'Identity II (2-149): the divergence of the curl of any vector field is zero' },
    { tex: '\\nabla\\cdot\\mathbf{B}=0\\;\\Rightarrow\\;\\mathbf{B}=\\nabla\\times\\mathbf{A}', note: 'a solenoidal field is the curl of a vector (2-152)' },
  ],
  camera: { position: [3.6, -5.0, 4.6], target: [0, 0, 0.6] },

  build(k) {
    // ── Identity I ──
    const terrain = k.surfacePlot(Vf, { x: [-2, 2], y: [-2, 2], n: [60, 60], zScale: ZS, z0: Z0, map: 'diverging', range: [-1.25, 1.25], opacity: 0.6 });
    const plane = k.scalarPlane((q) => Vf(q.x, q.y), { origin: [-2, -2, 0], u: [4, 0, 0], v: [0, 4, 0], n: [80, 80], map: 'diverging', range: [-1.25, 1.25], contours: [-0.6, -0.3, 0, 0.3, 0.6, 0.9], contourWidth: 1.6, opacity: 0.9 });
    const grad = k.vectorField(gradV, grid(linspace(-1.8, 1.8, 11), linspace(-1.8, 1.8, 11), [0.02]), { color: '#212529', scale: 0.28, mode: 'log', max: 0.38, cutoff: 0.04 });
    const C = loopC();
    const Cup = C.map((q) => V(q.x, q.y, Z0 + ZS * Vf(q.x, q.y) + 0.02));
    const loop = k.group(
      k.line(C.map((q) => q.clone().setZ(0.03)), { color: COLORS.amp, width: 4 }),
      pathArrows(k, C.map((q) => q.clone().setZ(0.03)), [0.1, 0.35, 0.6, 0.85], { color: COLORS.amp, size: 0.14 }),
      k.label(C[20].clone().setZ(0.05), 'C', { color: COLORS.amp, offset: [18, -10] }),
    );
    const hike = k.group(
      k.line(Cup, { color: COLORS.amp, width: 5 }),
      pathArrows(k, Cup, [0.1, 0.35, 0.6, 0.85], { color: COLORS.amp, size: 0.14 }),
      k.sphere(Cup[0], 0.06, { color: '#222' }),
      k.label(Cup[0], '\\text{start = end}', { offset: [30, -14], size: 15 }),
      k.line([C[0].clone().setZ(0.03), Cup[0]], { color: '#666', width: 1.5, dashed: true, dash: 0.05, gap: 0.04 }),
    );

    // ── Identity II ──
    const half = (sgn, col) => paramSurface(k, (t, f) => V(sgn * RS * Math.sin(t) * Math.sin(f), RS * Math.cos(t), RS * Math.sin(t) * Math.cos(f)).applyAxisAngle(V(0, 0, 1), 0),
      [0, Math.PI], [0, Math.PI], [30, 30], { color: col, opacity: 0.28, depthWrite: false });
    // S1: x < 0 half,  S2: x > 0 half; common rim = circle x = 0
    const rimPts = k.circle([0, 0, 0], RS, [1, 0, 0], 120);
    const rimRev = [...rimPts].reverse();
    const off = (pts, dx) => pts.map((q) => q.clone().add(V(dx, 0, 0)));
    const split = k.group(
      half(-1, '#4dabf7'), half(1, '#ffa94d'),
      k.line(off(rimPts, 0.03), { color: COLORS.amp, width: 4 }), pathArrows(k, off(rimPts, 0.03), [0.15, 0.48, 0.82], { color: COLORS.amp, size: 0.13 }),
      k.line(off(rimRev, -0.03), { color: '#1864ab', width: 4 }), pathArrows(k, off(rimRev, -0.03), [0.15, 0.48, 0.82], { color: '#1864ab', size: 0.13 }),
      k.arrow(V(-RS, 0, 0), V(-0.55, 0, 0), { color: COLORS.normal, shaft: 0.02, head: 0.11, label: '\\mathbf{a}_{n1}' }),
      k.arrow(V(RS, 0, 0), V(0.55, 0, 0), { color: COLORS.normal, shaft: 0.02, head: 0.11, label: '\\mathbf{a}_{n2}' }),
      k.label(V(-0.85, -0.6, -0.45), 'S_1', { color: '#1864ab' }),
      k.label(V(0.85, -0.55, 0.5), 'S_2', { color: '#d9480f' }),
      k.label(V(0.03, 0, -RS), 'C_2', { color: COLORS.amp, offset: [26, 16] }),
      k.label(V(-0.03, 0, RS), 'C_1', { color: '#1864ab', offset: [-26, -16] }),
    );

    const ring = k.circle([0, 0, 0], RL, [0, 0, 1], 120);
    const B = biotSavartPolyline(ring, 1, false);
    const seeds = [];
    for (const f of [0, Math.PI / 2, Math.PI, 1.5 * Math.PI]) for (const r of [0.1, 0.25, 0.38]) seeds.push([r * Math.cos(f), r * Math.sin(f), 0]);
    const blines = k.group(
      k.fieldLines(B, seeds, { color: COLORS.B, width: 2.6, step: 0.025, maxSteps: 900, arrows: 2, bounds: [[-3, -3, -3], [3, 3, 3]] }),
      k.wire(ring, { radius: 0.025, I: 1, color: '#b08d57' }),
      k.label(V(0, 0, 1.75), '\\mathbf{B}=\\nabla\\times\\mathbf{A}', { color: COLORS.B }),
    );
    const sphere = k.group(
      k.sphere([0, 0, 0], RS, { color: COLORS.gauss, opacity: 0.18, depthWrite: false }),
      k.label(V(RS * 0.75, -RS * 0.75, -0.3), 'S', { color: COLORS.gauss }),
    );

    return { axes: k.axes({ length: 2.2 }), terrain, plane, grad, loop, hike, split, sphere, blines };
  },

  steps: [
    {
      title: 'Identity I: start from a gradient field',
      text: 'Take any scalar $V$ (here a terrain) and its gradient $\\nabla V$ (black arrows). Draw any closed contour $C$.',
      show: ['axes', 'plane', 'grad', 'loop'],
      view: { position: [0.2, -3.0, 5.0], target: [0, 0, 0] },
    },
    {
      title: 'Around a closed path, $\\oint dV=0$',
      text: 'Walking around $C$ on the terrain you climb and descend, but you return to the starting height. Since $(\\nabla V)\\cdot d\\boldsymbol{\\ell}=dV$:',
      math: '\\oint_C(\\nabla V)\\cdot d\\boldsymbol{\\ell}=\\oint_C dV=0',
      show: ['axes', 'terrain', 'plane', 'grad', 'loop', 'hike'],
      view: 'home',
      style: { plane: { opacity: 0.5 }, grad: { opacity: 0.4 } }, // the hike on the terrain is the topic
    },
    {
      title: 'Hence $\\nabla\\times(\\nabla V)\\equiv0$',
      style: { plane: { opacity: 0.5 }, grad: { opacity: 0.4 } },
      text: 'By Stokes’s theorem the flux of $\\nabla\\times(\\nabla V)$ through **every** surface bounded by **every** $C$ is zero — so the integrand itself must vanish. Conversely, a curl-free (irrotational, conservative) field is the gradient of a scalar: $\\mathbf{E}=-\\nabla V$.',
      math: '\\begin{gathered}\\int_S[\\nabla\\times(\\nabla V)]\\cdot d\\mathbf{s}=\\oint_C(\\nabla V)\\cdot d\\boldsymbol{\\ell}=0\\\\ \\Rightarrow\\;\\nabla\\times(\\nabla V)\\equiv0\\end{gathered}',
    },
    {
      title: 'Identity II: split a closed surface',
      text: 'A closed surface $S$ is cut by a common contour into two open surfaces $S_1$ and $S_2$. With *outward* normals, the right-hand rule makes $C_1$ and $C_2$ run along the same curve in **opposite** directions.',
      show: ['split'],
      view: { position: [3.4, -4.2, 2.2], target: [0, 0, 0] },
    },
    {
      title: 'Divergence theorem + Stokes',
      text: 'The two line integrals cancel, for any $\\mathbf{A}$ and any volume — so $\\nabla\\cdot(\\nabla\\times\\mathbf{A})\\equiv0$.',
      math: '\\begin{aligned}&\\int_V\\nabla\\cdot(\\nabla\\times\\mathbf{A})\\,dv\\\\&=\\oint_S(\\nabla\\times\\mathbf{A})\\cdot d\\mathbf{s}\\\\&=\\oint_{C_1}\\!\\mathbf{A}\\cdot d\\boldsymbol{\\ell}+\\oint_{C_2}\\!\\mathbf{A}\\cdot d\\boldsymbol{\\ell}=0\\end{aligned}',
    },
    {
      title: 'Solenoidal fields: lines close on themselves',
      text: 'Conversely, a divergence-free field is the curl of a vector, $\\mathbf{B}=\\nabla\\times\\mathbf{A}$. Its lines (here: the magnetic field of a small current loop) close on themselves: every line that enters $S$ leaves it, so the net flux is zero.',
      math: '\\oint_S\\mathbf{B}\\cdot d\\mathbf{s}=0',
      show: ['sphere', 'blines'],
      view: { position: [4.0, -4.4, 1.8], target: [0, 0, 0] },
    },
  ],

  results() {
    const C = loopC(800);
    return [{ label: '\\oint_C(\\nabla V)\\cdot d\\boldsymbol{\\ell}', value: fmt(Math.round(lineIntegral((q) => gradV(q), C) * 1e4) / 1e4 + 0) }];
  },
};
