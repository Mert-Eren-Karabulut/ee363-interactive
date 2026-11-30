// Lecture 2-7 — Divergence: net outward flux per unit volume of a small box shrinking to a point.
import { COLORS } from '../../engine/colors.js';
import { V, fmt, linspace } from '../../engine/math.js';
import { rectFlux, numDiv, boxEdges, grid } from './_helpers.js';

const P0 = V(0.6, 0.5, 0.4);
const pointOf = (field) => (field === 'source' || field === 'sink' ? V(0, 0, 0) : P0.clone());

const FIELDS = {
  source: { f: (q) => V(q.x, q.y, q.z), tex: '\\mathbf{A}=\\mathbf{a}_xx+\\mathbf{a}_yy+\\mathbf{a}_zz', div: '3' },
  sink: { f: (q) => V(-q.x, -q.y, -q.z), tex: '\\mathbf{A}=-(\\mathbf{a}_xx+\\mathbf{a}_yy+\\mathbf{a}_zz)', div: '-3' },
  swirl: { f: (q) => V(-q.y, q.x, 0), tex: '\\mathbf{A}=-\\mathbf{a}_xy+\\mathbf{a}_yx', div: '0' },
  cheng: { f: (q) => V(q.x * q.x, q.x * q.y, q.y * q.z), tex: '\\mathbf{A}=\\mathbf{a}_xx^2+\\mathbf{a}_yxy+\\mathbf{a}_zyz', div: '3x+y' },
  wavy: { f: (q) => V(Math.sin(3 * q.x), Math.cos(3 * q.y), 0), tex: '\\mathbf{A}=\\mathbf{a}_x\\sin3x+\\mathbf{a}_y\\cos3y', div: '3\\cos3x-3\\sin3y' },
};

function faces(P, d) {
  const h = d / 2;
  // [name, origin, u, v, outward normal, axis]
  return [
    ['front', V(P.x + h, P.y - h, P.z - h), V(0, d, 0), V(0, 0, d), V(1, 0, 0), 'x'],
    ['back', V(P.x - h, P.y - h, P.z - h), V(0, d, 0), V(0, 0, d), V(-1, 0, 0), 'x'],
    ['right', V(P.x - h, P.y + h, P.z - h), V(d, 0, 0), V(0, 0, d), V(0, 1, 0), 'y'],
    ['left', V(P.x - h, P.y - h, P.z - h), V(d, 0, 0), V(0, 0, d), V(0, -1, 0), 'y'],
    ['top', V(P.x - h, P.y - h, P.z + h), V(d, 0, 0), V(0, d, 0), V(0, 0, 1), 'z'],
    ['bottom', V(P.x - h, P.y - h, P.z - h), V(d, 0, 0), V(0, d, 0), V(0, 0, -1), 'z'],
  ];
}

export default {
  section: '2-7',
  title: 'Divergence of a Vector Field',
  statement: `The **divergence** of $\\mathbf{A}$ at a point is the **net outward flux of $\\mathbf{A}$ per unit volume** as the volume about the point shrinks to zero. It is a scalar that measures the strength of the *flow source* at the point.

Pick a field, then shrink the box around the point $P$ with the slider $\\Delta$. Red arrows: flux leaving a face; blue: flux entering.`,
  keyEquations: [
    { tex: '\\operatorname{div}\\mathbf{A}\\triangleq\\lim_{\\Delta v\\to0}\\frac{\\oint_S\\mathbf{A}\\cdot d\\mathbf{s}}{\\Delta v}', note: 'definition (2-98)' },
    { tex: '\\nabla\\cdot\\mathbf{A}=\\frac{\\partial A_x}{\\partial x}+\\frac{\\partial A_y}{\\partial y}+\\frac{\\partial A_z}{\\partial z}', note: 'Cartesian (2-108)' },
    { tex: '\\begin{aligned}\\nabla\\cdot\\mathbf{A}=\\frac{1}{h_1h_2h_3}\\Big[&\\frac{\\partial(h_2h_3A_1)}{\\partial u_1}+\\frac{\\partial(h_1h_3A_2)}{\\partial u_2}\\\\&+\\frac{\\partial(h_1h_2A_3)}{\\partial u_3}\\Big]\\end{aligned}', note: 'general orthogonal coordinates (2-110)' },
    { tex: '\\nabla\\cdot\\mathbf{A}=\\frac{1}{r}\\frac{\\partial(rA_r)}{\\partial r}+\\frac{1}{r}\\frac{\\partial A_\\phi}{\\partial\\phi}+\\frac{\\partial A_z}{\\partial z}', note: 'cylindrical (2-114)' },
    { tex: '\\begin{aligned}\\nabla\\cdot\\mathbf{A}=\\;&\\frac{1}{R^2}\\frac{\\partial(R^2A_R)}{\\partial R}+\\frac{1}{R\\sin\\theta}\\frac{\\partial(A_\\theta\\sin\\theta)}{\\partial\\theta}\\\\&+\\frac{1}{R\\sin\\theta}\\frac{\\partial A_\\phi}{\\partial\\phi}\\end{aligned}', note: 'spherical (2-113)' },
    { tex: '\\nabla\\cdot\\mathbf{B}=0', note: 'divergenceless = **solenoidal** field' },
  ],
  params: [
    { id: 'field', type: 'select', title: 'Field', value: 'source', options: [
      { value: 'source', label: 'Source' }, { value: 'sink', label: 'Sink' }, { value: 'swirl', label: 'Swirl' }, { value: 'cheng', label: 'Mixed' }, { value: 'wavy', label: 'Wavy' },
    ] },
    { id: 'd', label: '\\Delta', min: 0.08, max: 0.9, step: 0.01, value: 0.7, hint: 'box side Δx = Δy = Δz' },
  ],
  camera: { position: [4.4, -3.6, 3.0], target: [0.4, 0.4, 0.3] },

  build(k, p) {
    const F = FIELDS[p.field].f;
    const pts = grid(linspace(-1.2, 1.6, 6), linspace(-1.2, 1.6, 6), linspace(-1.0, 1.4, 5));
    const field = k.group(
      k.vectorField(F, pts, { color: COLORS.E, scale: 0.3, mode: 'log', opacity: 0.55 }),
    );
    const d = p.d;
    const P = pointOf(p.field);
    const fs = faces(P, d);
    const fluxes = fs.map(([, o, u, v, n]) => rectFlux(F, o, u, v, n));
    const maxF = Math.max(1e-6, ...fluxes.map(Math.abs));
    const faceLayer = { x: [], y: [], z: [] };
    fs.forEach(([name, o, u, v, n, ax], i) => {
      const fl = fluxes[i];
      const dens = fl / (d * d); // average A·a_n on the face
      const col = fl >= 0 ? COLORS.pos : COLORS.neg;
      const c = o.clone().addScaledVector(u, 0.5).addScaledVector(v, 0.5);
      const L = 0.55 * Math.abs(fl) / maxF;
      const g = k.group(k.rect(o, u, v, { color: col, opacity: 0.12 + 0.3 * Math.abs(fl) / maxF, depthWrite: false }));
      if (L > 0.02) {
        // outflow: arrow leaves the face; inflow: arrow points into the face from outside
        const start = fl >= 0 ? c : c.clone().addScaledVector(n, L);
        const dir = n.clone().multiplyScalar(fl >= 0 ? L : -L);
        g.add(k.arrow(start, dir, { color: col, shaft: 0.025, head: Math.min(0.14, L * 0.5) }));
      }
      void dens; void name;
      faceLayer[ax].push(g);
    });
    const box = k.group(
      boxEdges(k, P.clone().addScalar(-d / 2), P.clone().addScalar(d / 2), { color: '#333', width: 2 }),
      k.sphere(P, 0.035, { color: '#222' }),
      k.label(P.clone().add(V(-d / 2, -d / 2, d / 2)), 'P', { offset: [-18, -12] }),
    );
    const dims = k.group(
      k.dimension(V(P.x - d / 2, P.y - d / 2, P.z - d / 2), V(P.x + d / 2, P.y - d / 2, P.z - d / 2), '\\Delta x', { offset: [0, -0.12, -0.05] }),
      k.dimension(V(P.x + d / 2, P.y - d / 2, P.z - d / 2), V(P.x + d / 2, P.y + d / 2, P.z - d / 2), '\\Delta y', { offset: [0.12, 0, -0.05] }),
      k.dimension(V(P.x + d / 2, P.y - d / 2, P.z - d / 2), V(P.x + d / 2, P.y - d / 2, P.z + d / 2), '\\Delta z', { offset: [0.1, -0.1, 0] }),
    );
    return {
      axes: k.axes({ length: 1.8 }), field, box, dims,
      facesX: k.group(...faceLayer.x), facesY: k.group(...faceLayer.y), facesZ: k.group(...faceLayer.z),
    };
  },

  steps: [
    {
      title: 'Flux lines of a vector field',
      text: 'Choose a field in the panel (its formula is shown under *Live values*):\n- *Source* $\\mathbf{a}_xx+\\mathbf{a}_yy+\\mathbf{a}_zz$, *Sink* (its negative)\n- *Swirl* $-\\mathbf{a}_xy+\\mathbf{a}_yx$\n- *Mixed* $\\mathbf{a}_xx^2+\\mathbf{a}_yxy+\\mathbf{a}_zyz$ (Example 2-19)\n- *Wavy* $\\mathbf{a}_x\\sin3x+\\mathbf{a}_y\\cos3y$',
      show: ['axes', 'field'],
      view: 'home',
    },
    {
      title: 'A small box about $P$',
      text: 'Enclose $P(x_0,y_0,z_0)$ in a box with sides $\\Delta x,\\Delta y,\\Delta z$ and add up the outward flux through its six faces.',
      math: '\\oint_S\\mathbf{A}\\cdot d\\mathbf{s}=\\sum_{\\text{6 faces}}\\int_{\\text{face}}\\mathbf{A}\\cdot d\\mathbf{s}',
      add: ['box', 'dims', 'facesX', 'facesY', 'facesZ'],
      style: { field: { opacity: 0.35 } }, // the box and its face fluxes are the topic
      view: { position: [2.6, -2.6, 2.0], target: [0.3, 0.25, 0.2] },
    },
    {
      title: 'Front and back faces',
      text: 'On the front face $d\\mathbf{s}=\\mathbf{a}_x\\Delta y\\Delta z$, on the back face $-\\mathbf{a}_x\\Delta y\\Delta z$. Only the *change* of $A_x$ across the box survives.',
      math: '\\Big[\\int_{\\text{front}}+\\int_{\\text{back}}\\Big]\\mathbf{A}\\cdot d\\mathbf{s}\\approx\\frac{\\partial A_x}{\\partial x}\\,\\Delta x\\,\\Delta y\\,\\Delta z',
      hide: ['facesY', 'facesZ', 'field'],
    },
    {
      title: 'All six faces',
      text: 'The same holds for the other two pairs. Divide by the volume $\\Delta v=\\Delta x\\Delta y\\Delta z$:',
      math: '\\frac{\\oint_S\\mathbf{A}\\cdot d\\mathbf{s}}{\\Delta v}\\approx\\frac{\\partial A_x}{\\partial x}+\\frac{\\partial A_y}{\\partial y}+\\frac{\\partial A_z}{\\partial z}',
      add: ['facesY', 'facesZ'],
    },
    {
      title: 'Shrink the box to the point',
      style: { field: { opacity: 0.45 } },
      text: 'Choose the field $\\mathbf{a}_x\\sin3x+\\mathbf{a}_y\\cos3y$ and drag $\\Delta$ to small values: the ratio in the live panel tends to $\\nabla\\cdot\\mathbf{A}$ at $P$. (For the other fields the ratio happens to be exact for any box size, because their components are at most quadratic.)',
      math: '\\nabla\\cdot\\mathbf{A}\\triangleq\\lim_{\\Delta v\\to0}\\frac{\\oint_S\\mathbf{A}\\cdot d\\mathbf{s}}{\\Delta v}',
      add: ['field'],
    },
    {
      title: 'Source, sink, solenoidal',
      text: '- $\\nabla\\cdot\\mathbf{A}>0$: net outflow — a **source** (*Source*: all red).\n- $\\nabla\\cdot\\mathbf{A}<0$: net inflow — a **sink** (*Sink*: all blue).\n- $\\nabla\\cdot\\mathbf{A}=0$: what flows in flows out — a **solenoidal** field, even though its lines curve (*Swirl*).\n\nSwitch the field to compare.',
      show: ['axes', 'field', 'box', 'facesX', 'facesY', 'facesZ'],
      view: 'home',
    },
  ],

  results(p) {
    const F = FIELDS[p.field].f;
    const P = pointOf(p.field);
    const fl = faces(P, p.d).reduce((s, [, o, u, v, n]) => s + rectFlux(F, o, u, v, n), 0);
    const dv = p.d ** 3;
    return [
      { label: '\\mathbf{A}', value: FIELDS[p.field].tex.replace('\\mathbf{A}=', '') },
      { label: 'P', value: `(${fmt(P.x)},\\,${fmt(P.y)},\\,${fmt(P.z)})` },
      { label: '\\Delta v', value: fmt(dv) },
      { label: '\\oint_S\\mathbf{A}\\cdot d\\mathbf{s}', value: fmt(fl) },
      { label: '\\oint_S\\mathbf{A}\\cdot d\\mathbf{s}\\,/\\,\\Delta v', value: fmt(fl / dv) },
      { label: '\\nabla\\cdot\\mathbf{A}\\,\\big|_P', value: `${FIELDS[p.field].div}${['cheng', 'wavy'].includes(p.field) ? '=' + fmt(numDiv(F, P)) : ''}` },
    ];
  },
};
