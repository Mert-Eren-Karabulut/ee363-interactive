// Lecture 2-9 — Curl: circulation per unit area, paddle wheel.
import { COLORS } from '../../engine/colors.js';
import { V, fmt, linspace } from '../../engine/math.js';
import { numCurl, lineIntegral, paddleWheel, pathArrows, squareLoop, grid, deg } from './_helpers.js';

const FIELDS = {
  swirl: { f: (q) => V(-q.y, q.x, 0), tex: '-\\mathbf{a}_xy+\\mathbf{a}_yx', curl: '2\\mathbf{a}_z' },
  shear: { f: (q) => V(0.9 + 0.6 * q.y, 0, 0), tex: '\\mathbf{a}_x(0.9+0.6y)', curl: '-0.6\\,\\mathbf{a}_z' },
  vortex: { f: (q) => { const r2 = q.x * q.x + q.y * q.y; return r2 < 1e-6 ? V() : V(-q.y / r2, q.x / r2, 0); }, tex: '\\mathbf{a}_\\phi\\,\\frac{1}{r}', curl: '0\\ (r\\neq0)' },
};
const HALF = 0.32; // half side of the small contour

function geom(p) {
  const P = V(p.xP, 0.6, 0);
  const b = deg(p.tilt);
  const n = V(0, -Math.sin(b), Math.cos(b));
  const e1 = V(1, 0, 0), e2 = n.clone().cross(e1);
  return { P, n, e1, e2 };
}

export default {
  section: '2-9',
  title: 'Curl of a Vector Field',
  statement: `A *flow source* makes a field diverge; a **vortex source** makes it circulate. The **circulation** of $\\mathbf{A}$ around a closed path $C$ is $\\oint_C\\mathbf{A}\\cdot d\\boldsymbol{\\ell}$.

The **curl** of $\\mathbf{A}$ is a vector whose magnitude is the *maximum* net circulation of $\\mathbf{A}$ per unit area as the area shrinks to zero, and whose direction is the normal of the area when it is oriented for that maximum.

Choose a field, move the contour with $x_P$ and tilt it with $\\beta$. A small paddle wheel at $P$ turns at a rate proportional to the curl component along its axis.`,
  keyEquations: [
    { tex: '\\nabla\\times\\mathbf{A}\\triangleq\\lim_{\\Delta s\\to0}\\frac{1}{\\Delta s}\\Big[\\mathbf{a}_n\\oint_C\\mathbf{A}\\cdot d\\boldsymbol{\\ell}\\Big]_{\\max}', note: 'definition (2-125)' },
    { tex: '\\begin{aligned}(\\nabla\\times\\mathbf{A})_u&=\\mathbf{a}_u\\cdot(\\nabla\\times\\mathbf{A})\\\\&=\\lim_{\\Delta s_u\\to0}\\frac{1}{\\Delta s_u}\\oint_{C_u}\\mathbf{A}\\cdot d\\boldsymbol{\\ell}\\end{aligned}', note: 'component along $\\mathbf{a}_u$ (2-126)' },
    { tex: '\\nabla\\times\\mathbf{A}=\\begin{vmatrix}\\mathbf{a}_x&\\mathbf{a}_y&\\mathbf{a}_z\\\\ \\frac{\\partial}{\\partial x}&\\frac{\\partial}{\\partial y}&\\frac{\\partial}{\\partial z}\\\\ A_x&A_y&A_z\\end{vmatrix}', note: 'Cartesian (2-136)' },
    { tex: '\\nabla\\times\\mathbf{A}=\\frac{1}{h_1h_2h_3}\\begin{vmatrix}\\mathbf{a}_{u_1}h_1&\\mathbf{a}_{u_2}h_2&\\mathbf{a}_{u_3}h_3\\\\ \\frac{\\partial}{\\partial u_1}&\\frac{\\partial}{\\partial u_2}&\\frac{\\partial}{\\partial u_3}\\\\ h_1A_1&h_2A_2&h_3A_3\\end{vmatrix}', note: 'general orthogonal coordinates (2-137)' },
    { tex: '\\nabla\\times\\mathbf{A}=0', note: 'curl-free = **irrotational** (conservative) field' },
  ],
  params: [
    { id: 'field', type: 'select', title: 'Field', value: 'swirl', options: [
      { value: 'swirl', label: 'Swirl' }, { value: 'shear', label: 'Shear flow' }, { value: 'vortex', label: 'a_φ / r' },
    ] },
    { id: 'xP', label: 'x_P', min: -1.4, max: 1.4, step: 0.01, value: 0.7, hint: 'P = (x_P, 0.6, 0)' },
    { id: 'tilt', label: '\\beta', min: 0, max: 90, step: 1, value: 0, unit: '^\\circ', hint: 'tilt of the contour' },
  ],
  camera: { position: [2.4, -4.6, 3.8], target: [0.2, 0.4, 0] },

  build(k, p) {
    const F = FIELDS[p.field].f;
    const { P, n, e1, e2 } = geom(p);
    const pts = grid(linspace(-1.8, 1.8, 11), linspace(-1.5, 2.1, 11), [0]).filter((q) => !(Math.abs(q.x - P.x) < 0.4 && Math.abs(q.y - P.y) < 0.4));
    const field = k.vectorField(F, pts, { color: COLORS.H, scale: 0.3, mode: 'log', max: 0.5, opacity: 0.85 });

    const loopPts = squareLoop(P, e1, e2, HALF);
    const dense = [];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 20; j++) dense.push(loopPts[i].clone().lerp(loopPts[i + 1], j / 20));
    dense.push(loopPts[0].clone());
    // sample A·a_l on each side (arrows of the tangential component)
    const tang = [];
    for (let i = 0; i < 4; i++) {
      const a = loopPts[i], b = loopPts[i + 1];
      const t = b.clone().sub(a).normalize();
      for (const u of [0.25, 0.75]) {
        const q = a.clone().lerp(b, u);
        const At = F(q).dot(t);
        if (Math.abs(At) > 0.03) tang.push(k.arrow(q, t.clone().multiplyScalar(Math.max(-0.4, Math.min(0.4, 0.25 * At))), { color: At > 0 ? COLORS.pos : COLORS.neg, shaft: 0.02, head: 0.09 }));
      }
    }
    const loop = k.group(
      k.rect(loopPts[0], e1.clone().multiplyScalar(2 * HALF), e2.clone().multiplyScalar(2 * HALF), { color: COLORS.amp, opacity: 0.15, depthWrite: false }),
      k.line(dense, { color: COLORS.amp, width: 4 }),
      pathArrows(k, dense, [0.125, 0.375, 0.625, 0.875], { color: COLORS.amp, size: 0.12 }),
      k.arrow(P, n.clone().multiplyScalar(0.55), { color: COLORS.normal, shaft: 0.02, head: 0.11, label: '\\mathbf{a}_n' }),
      k.label(loopPts[1], 'C', { color: COLORS.amp, offset: [18, 12] }),
      k.label(P.clone().addScaledVector(e1, -HALF * 0.5).addScaledVector(e2, -HALF * 0.55), '\\Delta s', { color: COLORS.amp, size: 14 }),
    );
    const tangential = k.group(...tang);

    const curl = numCurl(F, P);
    const cl = curl.length();
    const curlv = k.group(
      cl > 1e-3 ? k.arrow(P, curl.clone().multiplyScalar(0.45 / Math.max(0.6, Math.sqrt(cl))), { color: COLORS.M, shaft: 0.035, label: '\\nabla\\times\\mathbf{A}', labelOffset: [56, 0] }) : k.label(P.clone().add(V(0, 0, 0.35)), '\\nabla\\times\\mathbf{A}=0', { color: COLORS.M }),
    );

    const { group: wheel, spinner } = paddleWheel(k, P, n, { radius: 0.42, height: 0.18 });
    const w = curl.dot(n);
    k.tick((dt) => { spinner.rotation.z += dt * 0.9 * w; });
    const P0 = k.group(k.sphere(P, 0.03, { color: '#222' }), k.label(P, 'P', { offset: [-18, 18] }));

    return { axes: k.axes({ length: 1.9 }), field, loop, tangential, curlv, wheel, P0 };
  },

  steps: [
    {
      title: 'A field that circulates',
      text: 'Start with *Swirl*, $\\mathbf{A}=-\\mathbf{a}_xy+\\mathbf{a}_yx$, drawn in the $xy$-plane.',
      show: ['axes', 'field', 'P0'],
      view: 'home',
    },
    {
      title: 'Circulation around a small contour',
      text: 'Go around the small square $C$ (area $\\Delta s$) with $\\mathbf{a}_n$ by the right-hand rule. The arrows on the sides show $\\mathbf{A}\\cdot\\mathbf{a}_\\ell$: red helps the circulation, blue opposes it.',
      math: '\\text{circulation}=\\oint_C\\mathbf{A}\\cdot d\\boldsymbol{\\ell}',
      add: ['loop', 'tangential'],
      style: { field: { opacity: 0.4 } }, // the loop and the tangential components are the topic
      view: { position: [1.6, -2.4, 2.6], target: [0.6, 0.6, 0] },
    },
    {
      title: 'Circulation per unit area',
      style: { field: { opacity: 0.4 } },
      text: 'Divide by $\\Delta s$ and let $\\Delta s\\to0$: this gives the component of the curl along $\\mathbf{a}_n$. Tilt the contour with $\\beta$ — the circulation is largest for $\\beta=0$ and vanishes at $90^\\circ$.',
      math: '\\mathbf{a}_n\\cdot(\\nabla\\times\\mathbf{A})=\\lim_{\\Delta s\\to0}\\frac{1}{\\Delta s}\\oint_C\\mathbf{A}\\cdot d\\boldsymbol{\\ell}',
    },
    {
      title: 'The curl vector',
      text: 'The curl points along the normal that makes the circulation per area **maximum**; its magnitude is that maximum.',
      math: '\\nabla\\times\\mathbf{A}=\\begin{vmatrix}\\mathbf{a}_x&\\mathbf{a}_y&\\mathbf{a}_z\\\\ \\frac{\\partial}{\\partial x}&\\frac{\\partial}{\\partial y}&\\frac{\\partial}{\\partial z}\\\\ A_x&A_y&A_z\\end{vmatrix}',
      hide: ['tangential'],
      add: ['curlv'],
      style: { field: { opacity: 0.4 } },
    },
    {
      title: 'Paddle wheel',
      text: 'Put a small paddle wheel at $P$ with its axis along $\\mathbf{a}_n$. If the field were a fluid velocity, the wheel would turn at a rate proportional to $\\mathbf{a}_n\\cdot(\\nabla\\times\\mathbf{A})$. Tilt it with $\\beta$ and watch it slow down.',
      show: ['axes', 'field', 'wheel', 'curlv', 'P0'],
      view: { position: [1.6, -2.6, 2.4], target: [0.6, 0.6, 0] },
    },
    {
      title: 'Straight lines with curl, curved lines without',
      text: '- *Shear flow* $\\mathbf{a}_x(0.9+0.6y)$: the lines are straight, yet the wheel turns (clockwise) — the flow is faster on one side.\n- $\\mathbf{a}_\\phi/r$: the lines are circles, yet the wheel does **not** turn anywhere except on the axis (Example 2-21). It is irrotational for $r\\ne0$.',
      show: ['axes', 'field', 'wheel', 'curlv', 'P0'],
      view: 'home',
    },
  ],

  results(p) {
    const F = FIELDS[p.field].f;
    const { P, n, e1, e2 } = geom(p);
    const loopPts = squareLoop(P, e1, e2, HALF);
    const dense = [];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 60; j++) dense.push(loopPts[i].clone().lerp(loopPts[i + 1], j / 60));
    dense.push(loopPts[0].clone());
    const circ = lineIntegral(F, dense);
    const ds = (2 * HALF) ** 2;
    const curl = numCurl(F, P);
    return [
      { label: '\\mathbf{A}', value: FIELDS[p.field].tex },
      { label: '\\nabla\\times\\mathbf{A}', value: FIELDS[p.field].curl },
      { label: '\\oint_C\\mathbf{A}\\cdot d\\boldsymbol{\\ell}', value: fmt(circ) },
      { label: '\\frac{1}{\\Delta s}\\oint_C\\mathbf{A}\\cdot d\\boldsymbol{\\ell}', value: fmt(circ / ds) },
      { label: '\\mathbf{a}_n\\cdot(\\nabla\\times\\mathbf{A})', value: fmt(curl.dot(n)) },
    ];
  },
};
