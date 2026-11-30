// Example 2-19 (Cheng) — verify the divergence theorem for A = a_x x² + a_y xy + a_z yz over the unit cube.
import { COLORS } from '../../engine/colors.js';
import { V, linspace } from '../../engine/math.js';
import { boxEdges, grid } from './_helpers.js';

const SC = 1.5; // scene units per metre (cube side 1 → 1.5)
const A = (x, y, z) => V(x * x, x * y, y * z);
const As = (q) => A(q.x / SC, q.y / SC, q.z / SC);

// faces: name, fixed axis, value, outward normal, flux, ds tex
const FACES = [
  { id: 'front', ax: 0, at: 1, n: V(1, 0, 0), flux: '1', ds: 'd\\mathbf{s}=\\mathbf{a}_x\\,dy\\,dz' },
  { id: 'back', ax: 0, at: 0, n: V(-1, 0, 0), flux: '0', ds: 'd\\mathbf{s}=-\\mathbf{a}_x\\,dy\\,dz' },
  { id: 'right', ax: 1, at: 1, n: V(0, 1, 0), flux: '\\tfrac12', ds: 'd\\mathbf{s}=\\mathbf{a}_y\\,dx\\,dz' },
  { id: 'left', ax: 1, at: 0, n: V(0, -1, 0), flux: '0', ds: 'd\\mathbf{s}=-\\mathbf{a}_y\\,dx\\,dz' },
  { id: 'top', ax: 2, at: 1, n: V(0, 0, 1), flux: '\\tfrac12', ds: 'd\\mathbf{s}=\\mathbf{a}_z\\,dx\\,dy' },
  { id: 'bottom', ax: 2, at: 0, n: V(0, 0, -1), flux: '0', ds: 'd\\mathbf{s}=-\\mathbf{a}_z\\,dx\\,dy' },
];

export default {
  id: '2-19',
  section: '2-8',
  title: 'Divergence theorem over a unit cube',
  source: 'book',
  bookPage: 52,
  statement: `Given $\\mathbf{A}=\\mathbf{a}_xx^2+\\mathbf{a}_yxy+\\mathbf{a}_zyz$, verify the divergence theorem over a cube one unit on each side. The cube is situated in the first octant of the Cartesian coordinate system with one corner at the origin.`,
  camera: { position: [4.4, -2.8, 2.8], target: [0.75, 0.75, 0.6] },

  build(k) {
    const L = SC;
    const cube = k.group(
      k.box([0, 0, 0], [L, L, L], { color: COLORS.gauss, opacity: 0.08, depthWrite: false }),
      boxEdges(k, [0, 0, 0], [L, L, L], { color: COLORS.gauss, width: 2.5 }),
      k.label(V(L, 0, -0.08), '1', { size: 14, color: '#555', offset: [0, 14] }),
      k.label(V(0, L, -0.08), '1', { size: 14, color: '#555', offset: [0, 14] }),
      k.label(V(-0.08, 0, L), '1', { size: 14, color: '#555', offset: [-14, 0] }),
    );
    const field = k.vectorField(As, grid(linspace(0.2, 1.3, 4), linspace(0.2, 1.3, 4), linspace(0.2, 1.3, 4)), { color: COLORS.E, scale: 0.28, mode: 'log', max: 0.4, opacity: 0.6 });

    const faceLayers = {};
    for (const F of FACES) {
      const objs = [];
      const u = [0, 1, 2].filter((i) => i !== F.ax);
      const o = V(); o.setComponent(F.ax, F.at * L);
      const U = V(); U.setComponent(u[0], L);
      const W = V(); W.setComponent(u[1], L);
      objs.push(k.rect(o, U, W, { color: '#ffd43b', opacity: 0.45, depthWrite: false }));
      // arrows of A·a_n on a 3×3 grid of the face
      let any = false;
      for (const s of [1 / 6, 1 / 2, 5 / 6]) for (const t of [1 / 6, 1 / 2, 5 / 6]) {
        const q = o.clone().addScaledVector(U, s).addScaledVector(W, t);
        const An = As(q).dot(F.n);
        const len = 0.5 * An;
        if (Math.abs(len) < 0.02) continue;
        any = true;
        objs.push(k.arrow(len > 0 ? q : q.clone().addScaledVector(F.n, -len), F.n.clone().multiplyScalar(Math.abs(len) * Math.sign(len)), { color: len > 0 ? COLORS.pos : COLORS.neg, shaft: 0.02, head: Math.min(0.1, Math.abs(len) * 0.5) }));
      }
      const c = o.clone().addScaledVector(U, 0.5).addScaledVector(W, 0.5).addScaledVector(F.n, any ? 0.65 : 0.12);
      objs.push(k.label(c, `\\int_{\\text{${F.id}}}=${F.flux}`, { size: 15 }));
      faceLayers[F.id] = k.group(...objs);
    }

    // divergence 3x + y on three horizontal slices
    const slices = [0.15, 0.5, 0.85].map((zz) => k.scalarPlane((q) => 3 * (q.x / SC) + q.y / SC, {
      origin: [0, 0, zz * L], u: [L, 0, 0], v: [0, L, 0], n: [30, 30], map: 'heat', range: [0, 4], contours: [1, 2, 3], contourWidth: 1.2, opacity: 0.6,
    }));
    k.legend('heat', [0, 4], '\\nabla\\cdot\\mathbf{A}=3x+y', { layer: 'div' });
    const div = k.group(...slices);

    return { axes: k.axes({ length: 2.1 }), cube, field, ...faceLayers, div };
  },

  steps: [
    {
      title: 'The cube and the field',
      text: 'We evaluate both sides of $\\int_V\\nabla\\cdot\\mathbf{A}\\,dv=\\oint_S\\mathbf{A}\\cdot d\\mathbf{s}$ for the unit cube. First the surface integral, face by face (red arrows: $\\mathbf{A}\\cdot\\mathbf{a}_n>0$, outflow).',
      show: ['axes', 'cube', 'field'],
    },
    {
      title: 'Front face $x=1$ and back face $x=0$',
      text: 'On the front face $A_x=x^2=1$. On the back face $A_x=0$, so nothing crosses it.',
      math: '\\begin{gathered}\\int_{\\text{front}}\\mathbf{A}\\cdot d\\mathbf{s}=\\int_0^1\\!\\!\\int_0^1 dy\\,dz=1\\\\ \\int_{\\text{back}}\\mathbf{A}\\cdot d\\mathbf{s}=0\\end{gathered}',
      show: ['axes', 'cube', 'front', 'back'],
    },
    {
      title: 'Right face $y=1$ and left face $y=0$',
      text: 'On the right face $A_y=xy=x$; on the left face $A_y=0$.',
      math: '\\begin{gathered}\\int_{\\text{right}}\\mathbf{A}\\cdot d\\mathbf{s}=\\int_0^1\\!\\!\\int_0^1 x\\,dx\\,dz=\\tfrac12\\\\ \\int_{\\text{left}}\\mathbf{A}\\cdot d\\mathbf{s}=0\\end{gathered}',
      show: ['axes', 'cube', 'right', 'left'],
      view: { position: [2.6, 4.6, 2.6], target: [0.75, 0.75, 0.6] },
    },
    {
      title: 'Top face $z=1$ and bottom face $z=0$',
      text: 'On the top face $A_z=yz=y$; on the bottom face $A_z=0$.',
      math: '\\begin{gathered}\\int_{\\text{top}}\\mathbf{A}\\cdot d\\mathbf{s}=\\int_0^1\\!\\!\\int_0^1 y\\,dx\\,dy=\\tfrac12\\\\ \\int_{\\text{bottom}}\\mathbf{A}\\cdot d\\mathbf{s}=0\\end{gathered}',
      show: ['axes', 'cube', 'top', 'bottom'],
      view: 'home',
    },
    {
      title: 'Total outward flux',
      text: 'Adding the six faces:',
      math: '\\oint_S\\mathbf{A}\\cdot d\\mathbf{s}=1+0+0+\\tfrac12+\\tfrac12+0=2',
      show: ['axes', 'cube', 'front', 'right', 'top'],
    },
    {
      title: 'Volume integral of the divergence',
      text: 'The colour on the slices is $\\nabla\\cdot\\mathbf{A}=3x+y$: strongest near the front-right edge, where most of the flux leaves.',
      math: '\\begin{aligned}\\nabla\\cdot\\mathbf{A}&=\\frac{\\partial(x^2)}{\\partial x}+\\frac{\\partial(xy)}{\\partial y}+\\frac{\\partial(yz)}{\\partial z}\\\\&=3x+y\\\\ &\\int_V\\nabla\\cdot\\mathbf{A}\\,dv\\\\&=\\int_0^1\\!\\!\\int_0^1\\!\\!\\int_0^1(3x+y)\\,dx\\,dy\\,dz\\\\&=\\tfrac32+\\tfrac12=2\\end{aligned}',
      show: ['axes', 'cube', 'div'],
    },
  ],

  answer: 'Both sides equal **2**: $$\\oint_S\\mathbf{A}\\cdot d\\mathbf{s}=2=\\int_V\\nabla\\cdot\\mathbf{A}\\,dv,$$ so the divergence theorem is verified.',
};
