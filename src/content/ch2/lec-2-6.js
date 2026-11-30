// Lecture 2-6 — Gradient of a scalar field.
import { COLORS } from '../../engine/colors.js';
import { V, fmt, linspace } from '../../engine/math.js';
import { paramSurface, grid, deg } from './_helpers.js';

// a smooth "terrain": a hill and a hollow
const Vf = (x, y) => 1.2 * Math.exp(-((x - 0.55) ** 2 + (y - 0.35) ** 2) / 0.7) - 0.8 * Math.exp(-((x + 0.95) ** 2 + (y + 0.7) ** 2) / 0.45);
const gradV = (x, y, h = 1e-4) => V((Vf(x + h, y) - Vf(x - h, y)) / (2 * h), (Vf(x, y + h) - Vf(x, y - h)) / (2 * h), 0);
const Z0 = 1.3, ZS = 0.7; // terrain drawn at height Z0 + ZS·V
const PX = -0.25, PY = -0.15; // the point P

export default {
  section: '2-6',
  title: 'Gradient of a Scalar Field',
  statement: `A scalar field $V(u_1,u_2,u_3)$ — temperature, altitude, potential — changes at different rates in different directions. The **gradient** $\\nabla V$ is the vector that gives both the *magnitude* and the *direction* of the **maximum** space rate of increase of $V$.

Here $V(x,y)$ is drawn twice: as the height of a terrain and as colours with level lines on the $xy$-plane.`,
  keyEquations: [
    { tex: '\\nabla V\\triangleq\\mathbf{a}_n\\frac{dV}{dn}', note: 'definition: $\\mathbf{a}_n$ normal to the surface $V=$ const (2-86)' },
    { tex: '\\frac{dV}{d\\ell}=(\\nabla V)\\cdot\\mathbf{a}_\\ell,\\qquad dV=(\\nabla V)\\cdot d\\boldsymbol{\\ell}', note: 'directional derivative (2-87, 2-88)' },
    { tex: '\\nabla V=\\mathbf{a}_x\\frac{\\partial V}{\\partial x}+\\mathbf{a}_y\\frac{\\partial V}{\\partial y}+\\mathbf{a}_z\\frac{\\partial V}{\\partial z}', note: 'Cartesian (2-94)' },
    { tex: '\\nabla V=\\mathbf{a}_{u_1}\\frac{\\partial V}{h_1\\partial u_1}+\\mathbf{a}_{u_2}\\frac{\\partial V}{h_2\\partial u_2}+\\mathbf{a}_{u_3}\\frac{\\partial V}{h_3\\partial u_3}', note: 'general orthogonal coordinates (2-93)' },
    { tex: '\\nabla V=\\mathbf{a}_r\\frac{\\partial V}{\\partial r}+\\mathbf{a}_\\phi\\frac{\\partial V}{r\\,\\partial\\phi}+\\mathbf{a}_z\\frac{\\partial V}{\\partial z}', note: 'cylindrical' },
    { tex: '\\nabla V=\\mathbf{a}_R\\frac{\\partial V}{\\partial R}+\\mathbf{a}_\\theta\\frac{\\partial V}{R\\,\\partial\\theta}+\\mathbf{a}_\\phi\\frac{\\partial V}{R\\sin\\theta\\,\\partial\\phi}', note: 'spherical' },
  ],
  params: [
    { id: 'al', label: '\\alpha', min: 0, max: 180, step: 1, value: 50, unit: '^\\circ', hint: 'angle between dℓ and ∇V' },
  ],
  camera: { position: [3.6, -5.0, 4.6], target: [0, 0, 0.6] },

  build(k, p) {
    const range = [-0.85, 1.25];
    const terrain = k.group(
      k.surfacePlot(Vf, { x: [-2, 2], y: [-2, 2], n: [70, 70], zScale: ZS, z0: Z0, map: 'diverging', range: [-1.25, 1.25], opacity: 0.92 }),
      k.label(V(0.55, 0.35, Z0 + ZS * 1.2 + 0.25), '\\text{hill}', { size: 15 }),
    );
    const levels = [-0.6, -0.4, -0.2, 0.0, 0.2, 0.4, 0.6, 0.8, 1.0];
    const plane = k.scalarPlane((q) => Vf(q.x, q.y), { origin: [-2, -2, 0], u: [4, 0, 0], v: [0, 4, 0], n: [90, 90], map: 'diverging', range: [-1.25, 1.25], contours: levels, contourWidth: 2, opacity: 0.95 });
    k.legend('diverging', [-1.25, 1.25], 'V', { layer: 'plane' });
    const contours = k.group(
      k.label(V(1.75, -1.8, 0.05), 'V=\\text{const}', { size: 14 }),
    );


    const pts = grid(linspace(-1.8, 1.8, 13), linspace(-1.8, 1.8, 13), [0.02]);
    const grad = k.vectorField((q) => gradV(q.x, q.y), pts, { color: '#212529', scale: 0.3, mode: 'log', max: 0.4, cutoff: 0.04 });

    // directional derivative at P
    const P = V(PX, PY, 0.03);
    const g = gradV(PX, PY);
    const an = g.clone().normalize();
    const a = deg(p.al);
    const al = an.clone().applyAxisAngle(V(0, 0, 1), a);
    const dirDeriv = k.group(
      k.sphere(P, 0.05, { color: '#222' }), k.label(P, 'P', { offset: [-20, 18] }),
      k.arrow(P, an.clone().multiplyScalar(0.9), { color: '#212529', label: '\\nabla V', shaft: 0.03 }),
      k.arrow(P, al.clone().multiplyScalar(0.75), { color: COLORS.diff, label: '\\mathbf{a}_\\ell', shaft: 0.03 }),
      k.angleArc(P, an, al, 0.32, '\\alpha', { color: COLORS.diff }),
      k.line([P.clone().add(al.clone().multiplyScalar(0.75)), P.clone().add(an.clone().multiplyScalar(0.75 * Math.cos(a)))], { color: '#888', width: 1.5, dashed: true, dash: 0.04, gap: 0.03 }),
    );

    // P on the terrain and its steepest-ascent direction there
    const Pz = V(PX, PY, Z0 + ZS * Vf(PX, PY));
    const up = V(an.x, an.y, ZS * g.length()).normalize();
    const onTerrain = k.group(
      k.sphere(Pz, 0.05, { color: '#222' }), k.sphere(P, 0.05, { color: '#222' }), k.label(P, 'P', { offset: [-20, 18] }),
      k.line([P, Pz], { color: '#666', width: 1.5, dashed: true, dash: 0.06, gap: 0.05 }),
      k.arrow(Pz, up.multiplyScalar(0.7), { color: '#212529', shaft: 0.03, label: '\\text{uphill}', labelSize: 14 }),
    );

    // 3D level surfaces (Fig. 2-24 idea): pieces of the spheres V = 1/R = const, seen from the side
    const R1 = 2.6, R2 = 2.05;
    const S = (R, t, f) => V(R * Math.sin(t) * Math.cos(f), R * Math.sin(t) * Math.sin(f), R * Math.cos(t));
    const cap = (R, col) => paramSurface(k, (t, f) => S(R, t, f), [Math.PI / 2 - 0.36, Math.PI / 2 + 0.36], [-0.5, 0.5], [16, 20], { color: col, opacity: 0.4, depthWrite: false });
    const P1 = S(R1, Math.PI / 2, 0), P2 = S(R2, Math.PI / 2, 0), P3 = S(R2, Math.PI / 2 - 0.16, 0.3);
    const surfaces = k.group(
      cap(R1, '#7aa6e8'), cap(R2, '#f08c6c'),
      k.sphere(P1, 0.045, { color: '#222' }), k.sphere(P2, 0.045, { color: '#222' }), k.sphere(P3, 0.045, { color: '#222' }),
      k.label(P1, 'P_1', { offset: [24, 0] }), k.label(P2, 'P_2', { offset: [-10, 22] }), k.label(P3, 'P_3', { offset: [-24, -6] }),
      k.arrow(P1, P2.clone().sub(P1), { color: '#212529', shaft: 0.02, head: 0.1 }),
      k.label(P1.clone().lerp(P2, 0.6), 'dn', { offset: [0, 24] }),
      k.arrow(P1, P3.clone().sub(P1), { color: COLORS.diff, shaft: 0.02, head: 0.1 }),
      k.label(P1.clone().lerp(P3, 0.72), 'd\\boldsymbol{\\ell}', { color: COLORS.diff, offset: [26, 0] }),
      k.arrow(P2, V(-0.6, 0, 0), { color: '#212529', shaft: 0.03, label: '\\mathbf{a}_n' }),
      k.angleArc(P1, V(-1, 0, 0), P3.clone().sub(P1), 0.3, '\\alpha', { color: COLORS.diff }),
      k.label(S(R1, Math.PI / 2 + 0.3, -0.45), 'V_1', { color: '#2b59c3' }),
      k.label(S(R2, Math.PI / 2 + 0.3, -0.45), 'V_1+dV', { color: '#c92a2a' }),
    );

    return { axes: k.axes({ length: 2.3 }), terrain, plane, contours, grad, dirDeriv, onTerrain, surfaces };
  },

  steps: [
    {
      title: 'A scalar field',
      text: 'Above: $V(x,y)$ as altitude. Below: the same $V$ as colour (red high, blue low).',
      show: ['axes', 'terrain', 'plane'],
      view: 'home',
      style: { terrain: { opacity: 0.68 } }, // let the contour plane under the terrain show through
    },
    {
      title: 'Level lines: $V=$ const',
      text: 'Seen from above. Along a level line $V$ does not change. Where the lines crowd together, $V$ changes fast.',
      show: ['plane', 'contours'],
      view: 'top',
    },
    {
      title: 'Gradient: steepest ascent',
      text: 'The arrows show $\\nabla V$. They are **perpendicular to the level lines**, point **uphill**, and are longest where the terrain is steepest.',
      math: '\\nabla V=\\mathbf{a}_x\\frac{\\partial V}{\\partial x}+\\mathbf{a}_y\\frac{\\partial V}{\\partial y}+\\mathbf{a}_z\\frac{\\partial V}{\\partial z}',
      add: ['grad'],
    },
    {
      title: 'Directional derivative',
      text: 'The rate of change of $V$ in an arbitrary direction $\\mathbf{a}_\\ell$ is the projection of $\\nabla V$ on that direction. Turn $\\mathbf{a}_\\ell$ with the slider: the rate is largest for $\\alpha=0$ and zero along a level line ($\\alpha=90^\\circ$).',
      math: '\\frac{dV}{d\\ell}=\\frac{dV}{dn}\\cos\\alpha=(\\nabla V)\\cdot\\mathbf{a}_\\ell',
      show: ['plane', 'contours', 'dirDeriv'],
      view: { position: [-0.2, -1.6, 4.4], target: [-0.2, -0.1, 0] },
    },
    {
      title: 'Back on the terrain',
      text: 'At the point of the terrain above $P$, $\\nabla V$ is the direction of steepest climb.',
      show: ['axes', 'terrain', 'plane', 'grad', 'onTerrain'],
      view: 'home',
      style: { terrain: { opacity: 0.68 } }, // let the contour plane under the terrain show through
    },
    {
      title: 'In three dimensions: level surfaces',
      text: 'For $V(x,y,z)$ the sets $V=$ const are surfaces. Between $V_1$ and $V_1+dV$ the shortest step is $dn$ along the normal; any other step $d\\boldsymbol{\\ell}$ is longer, so $dV/d\\ell\\le dV/dn$. (Here $V=1/R$: nested spheres.)',
      math: '\\nabla V\\triangleq\\mathbf{a}_n\\frac{dV}{dn},\\qquad dV=(\\nabla V)\\cdot d\\boldsymbol{\\ell}',
      show: ['surfaces'],
      view: { position: [3.6, -3.6, 1.6], target: [2.3, 0, 0] },
    },
  ],

  results(p) {
    const g = gradV(PX, PY);
    return [
      { label: '|\\nabla V|_P=dV/dn', value: fmt(g.length()) },
      { label: '\\cos\\alpha', value: fmt(Math.cos(deg(p.al))) },
      { label: 'dV/d\\ell=(\\nabla V)\\cdot\\mathbf{a}_\\ell', value: fmt(g.length() * Math.cos(deg(p.al))) },
    ];
  },
};
