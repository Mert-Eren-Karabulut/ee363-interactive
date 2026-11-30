// Lecture 2-3 — Products of vectors: dot, cross, scalar and vector triple products.
import { COLORS } from '../../engine/colors.js';
import { V, fmt } from '../../engine/math.js';
import { piped, pipedEdges, pathArrows, deg } from './_helpers.js';

const CA = COLORS.E, CB = COLORS.B, CC = COLORS.gauss, CX = COLORS.M;
const SC = 0.45; // drawing scale for A×B (its magnitude is an area)

function vecs(p) {
  const t = deg(p.th);
  const A = V(p.A, 0, 0);
  const B = V(p.B * Math.cos(t), p.B * Math.sin(t), 0);
  const C = V(0.35, 0.55, p.Cz);
  return { A, B, C, t };
}

export default {
  section: '2-3',
  title: 'Products of Vectors',
  statement: `Two different products of two vectors are defined. The **dot product** $\\mathbf{A}\\cdot\\mathbf{B}$ is a *scalar*; the **cross product** $\\mathbf{A}\\times\\mathbf{B}$ is a *vector* perpendicular to both. Combining them gives the scalar and vector triple products.

Change the angle $\\theta_{AB}$ and the magnitudes with the sliders and watch the live values.`,
  keyEquations: [
    { tex: '\\mathbf{A}\\cdot\\mathbf{B}\\triangleq AB\\cos\\theta_{AB}', note: 'dot product — a scalar (2-9)' },
    { tex: '\\mathbf{A}\\times\\mathbf{B}\\triangleq\\mathbf{a}_n\\left|AB\\sin\\theta_{AB}\\right|', note: 'cross product — right-hand rule (2-14)' },
    { tex: '\\mathbf{B}\\times\\mathbf{A}=-\\mathbf{A}\\times\\mathbf{B}', note: 'not commutative (2-15)' },
    { tex: '\\mathbf{A}\\cdot(\\mathbf{B}\\times\\mathbf{C})=\\mathbf{B}\\cdot(\\mathbf{C}\\times\\mathbf{A})=\\mathbf{C}\\cdot(\\mathbf{A}\\times\\mathbf{B})', note: 'scalar triple product = volume of the parallelepiped (2-18)' },
    { tex: '\\mathbf{A}\\times(\\mathbf{B}\\times\\mathbf{C})=\\mathbf{B}(\\mathbf{A}\\cdot\\mathbf{C})-\\mathbf{C}(\\mathbf{A}\\cdot\\mathbf{B})', note: '“back–cab” rule (2-20)' },
  ],
  params: [
    { id: 'th', label: '\\theta_{AB}', min: 5, max: 175, step: 1, value: 60, unit: '^\\circ' },
    { id: 'A', label: 'A', min: 0.8, max: 2.4, step: 0.05, value: 2.0 },
    { id: 'B', label: 'B', min: 0.8, max: 2.2, step: 0.05, value: 1.6 },
    { id: 'Cz', label: 'C_z', min: 0.3, max: 1.6, step: 0.05, value: 1.0, hint: 'height of C (triple products)' },
  ],
  camera: { position: [2.7, -5.8, 3.7], target: [0.6, 0.6, 0.95] },

  build(k, p) {
    const { A, B, C, t } = vecs(p);
    const AxB = A.clone().cross(B);
    const O = V(0, 0, 0);

    const arrows = k.group(
      k.arrow(O, A, { color: CA, label: '\\mathbf{A}', shaft: 0.03 }),
      k.arrow(O, B, { color: CB, label: '\\mathbf{B}', shaft: 0.03 }),
      k.angleArc(O, A, B, 0.45, '\\theta_{AB}', { color: '#444' }),
    );

    // projection of B on A
    const bc = p.B * Math.cos(t);
    const proj = k.group(
      k.line([B, V(bc, 0, 0)], { color: '#666', width: 2, dashed: true, dash: 0.06, gap: 0.05 }),
      k.line([V(0, 0, 0.004), V(bc, 0, 0.004)], { color: COLORS.diff, width: 7 }),
      k.label(V(bc / 2, -0.22, 0), 'B\\cos\\theta_{AB}', { color: COLORS.diff }),
    );

    // parallelogram and A×B
    const para = k.group(
      k.rect(O, A, B, { color: CX, opacity: 0.18 }),
      k.line([A, A.clone().add(B), B], { color: CX, width: 2, dashed: true, dash: 0.07, gap: 0.05 }),
      k.label(A.clone().add(B).multiplyScalar(0.5), '\\text{area}=AB\\sin\\theta_{AB}', { color: CX, size: 15 }),
    );
    const cross = k.group(
      k.arrow(O, AxB.clone().multiplyScalar(SC), { color: CX, label: '\\mathbf{A}\\times\\mathbf{B}', shaft: 0.035 }),
    );

    // right-hand rule: fingers sweep from A to B, thumb along A×B
    const sweep = [];
    for (let i = 0; i <= 40; i++) {
      const a = (t * i) / 40;
      sweep.push(V(0.85 * Math.cos(a), 0.85 * Math.sin(a), 0.02));
    }
    const curl = k.circle([0, 0, Math.max(0.5, AxB.length() * SC * 0.6)], 0.28, [0, 0, 1], 60).slice(0, 50);
    const rhr = k.group(
      k.line(sweep, { color: '#222', width: 3 }), pathArrows(k, sweep, [0.98], { color: '#222', size: 0.14 }),
      k.line(curl, { color: CX, width: 3 }), pathArrows(k, curl, [0.99], { color: CX, size: 0.12 }),
      k.arrow(O, AxB.clone().multiplyScalar(-SC), { color: CX, opacity: 0.35, label: '\\mathbf{B}\\times\\mathbf{A}', shaft: 0.025 }),
    );

    // scalar triple product: parallelepiped on A, B with third edge C
    const triple = k.group(
      piped(k, O, A, B, C, { color: CC, opacity: 0.1, depthWrite: false }),
      pipedEdges(k, O, A, B, C, { color: CC, width: 1.6 }),
      k.arrow(O, C, { color: CC, label: '\\mathbf{C}', shaft: 0.03 }),
      k.line([C, V(C.x, C.y, 0)], { color: '#666', width: 1.6, dashed: true, dash: 0.05, gap: 0.04 }),
      k.label(V(C.x + 0.12, C.y, C.z / 2), 'h', { color: '#555' }),
    );

    // back-cab: A×(B×C) lies in the plane of B and C
    const BxC = B.clone().cross(C);
    const D = A.clone().cross(BxC);
    const Dd = D.clone().multiplyScalar(0.75); // drawing scale
    const backcab = k.group(
      k.rect(B.clone().multiplyScalar(-0.6).addScaledVector(C, -0.6), B.clone().multiplyScalar(1.9), C.clone().multiplyScalar(1.9), { color: '#adb5bd', opacity: 0.22, depthWrite: false }),
      k.arrow(O, BxC.clone().multiplyScalar(0.6), { color: '#868e96', label: '\\mathbf{B}\\times\\mathbf{C}', shaft: 0.025, opacity: 0.7 }),
      k.arrow(O, Dd, { color: COLORS.F, label: '\\mathbf{A}\\times(\\mathbf{B}\\times\\mathbf{C})', shaft: 0.035 }),
      k.arrow(O, C, { color: CC, label: '\\mathbf{C}', shaft: 0.03 }),
    );

    return { axes: k.axes({ length: 2.6, negative: false }), arrows, proj, para, cross, rhr, triple, backcab };
  },

  steps: [
    {
      title: 'Two vectors and the angle between them',
      text: '$\\theta_{AB}$ is the *smaller* angle between $\\mathbf{A}$ and $\\mathbf{B}$ ($0\\le\\theta_{AB}\\le\\pi$). Here both lie in the $xy$-plane.',
      show: ['axes', 'arrows'],
    },
    {
      title: 'Dot product = $A$ × projection of $\\mathbf{B}$ on $\\mathbf{A}$',
      text: 'The result is a scalar. It is positive for $\\theta_{AB}<90^\\circ$, negative beyond, and zero when $\\mathbf{A}\\perp\\mathbf{B}$. Try the slider. In components, $\\mathbf{A}\\cdot\\mathbf{B}=A_xB_x+A_yB_y+A_zB_z$.',
      math: '\\mathbf{A}\\cdot\\mathbf{B}=AB\\cos\\theta_{AB}',
      add: ['proj'],
      view: 'top',
    },
    {
      title: 'Cross product: magnitude = area of the parallelogram',
      text: '$\\mathbf{A}\\times\\mathbf{B}$ is perpendicular to the plane containing $\\mathbf{A}$ and $\\mathbf{B}$; its length is the area $AB\\sin\\theta_{AB}$ of the parallelogram they span (drawn at 0.45 scale).',
      math: '\\mathbf{A}\\times\\mathbf{B}=\\mathbf{a}_n\\left|AB\\sin\\theta_{AB}\\right|',
      hide: ['proj'],
      add: ['para', 'cross'],
      view: 'home',
    },
    {
      title: 'Right-hand rule',
      text: 'Curl the fingers from $\\mathbf{A}$ toward $\\mathbf{B}$ through $\\theta_{AB}$: the thumb gives $\\mathbf{a}_n$. Reversing the order reverses the direction, so the cross product is **not** commutative.',
      math: '\\mathbf{B}\\times\\mathbf{A}=-\\mathbf{A}\\times\\mathbf{B}',
      add: ['rhr'],
    },
    {
      title: 'Scalar triple product = volume',
      text: 'Base area $|\\mathbf{A}\\times\\mathbf{B}|$ times height $h=\\mathbf{C}\\cdot\\mathbf{a}_n$. Cyclic permutation of $\\mathbf{A},\\mathbf{B},\\mathbf{C}$ does not change it.',
      math: '\\begin{aligned}\\mathbf{A}\\cdot(\\mathbf{B}\\times\\mathbf{C})&=\\mathbf{B}\\cdot(\\mathbf{C}\\times\\mathbf{A})\\\\&=\\mathbf{C}\\cdot(\\mathbf{A}\\times\\mathbf{B})\\end{aligned}',
      hide: ['rhr', 'cross'],
      add: ['triple'],
      view: { position: [2.6, -5.0, 3.6], target: [1.0, 0.8, 0.5] },
    },
    {
      title: 'Vector triple product: the back–cab rule',
      text: '$\\mathbf{B}\\times\\mathbf{C}$ is normal to the plane of $\\mathbf{B}$ and $\\mathbf{C}$ (grey), so $\\mathbf{A}\\times(\\mathbf{B}\\times\\mathbf{C})$ lies back **in** that plane — a combination of $\\mathbf{B}$ and $\\mathbf{C}$. The parentheses matter: $\\mathbf{A}\\times(\\mathbf{B}\\times\\mathbf{C})\\ne(\\mathbf{A}\\times\\mathbf{B})\\times\\mathbf{C}$.',
      math: '\\mathbf{A}\\times(\\mathbf{B}\\times\\mathbf{C})=\\mathbf{B}(\\mathbf{A}\\cdot\\mathbf{C})-\\mathbf{C}(\\mathbf{A}\\cdot\\mathbf{B})',
      show: ['axes', 'arrows', 'backcab'],
      view: { position: [2.2, -4.2, 1.9], target: [0.5, 0.4, 0.1] },
    },
  ],

  results(p) {
    const { A, B, C } = vecs(p);
    const AxB = A.clone().cross(B);
    return [
      { label: '\\mathbf{A}\\cdot\\mathbf{B}', value: fmt(A.dot(B)) },
      { label: '|\\mathbf{A}\\times\\mathbf{B}|', value: fmt(AxB.length()) },
      { label: '\\mathbf{C}', value: `(${fmt(C.x)},\\,${fmt(C.y)},\\,${fmt(C.z)})` },
      { label: '\\mathbf{A}\\cdot(\\mathbf{B}\\times\\mathbf{C})', value: fmt(A.dot(B.clone().cross(C))) },
    ];
  },
};
