// Lecture 2-8 — Divergence theorem: subdivide the volume, interior fluxes cancel.
import { COLORS } from '../../engine/colors.js';
import { colormap } from '../../engine/colormap.js';
import { V, fmt, linspace } from '../../engine/math.js';
import { rectFlux, boxEdges, grid } from './_helpers.js';

const H = 0.8; // the volume is the cube −H ≤ x, y, z ≤ H
const A = (q) => V(q.x * q.x + q.x, q.y * q.y, -0.5 * q.z * q.z);
const divA = (q) => 2 * q.x + 1 + 2 * q.y - q.z;

// six faces of the box [a,b] with outward normals
function boxFaces(a, b) {
  const s = b.clone().sub(a);
  return [
    [V(b.x, a.y, a.z), V(0, s.y, 0), V(0, 0, s.z), V(1, 0, 0)],
    [V(a.x, a.y, a.z), V(0, s.y, 0), V(0, 0, s.z), V(-1, 0, 0)],
    [V(a.x, b.y, a.z), V(s.x, 0, 0), V(0, 0, s.z), V(0, 1, 0)],
    [V(a.x, a.y, a.z), V(s.x, 0, 0), V(0, 0, s.z), V(0, -1, 0)],
    [V(a.x, a.y, b.z), V(s.x, 0, 0), V(0, s.y, 0), V(0, 0, 1)],
    [V(a.x, a.y, a.z), V(s.x, 0, 0), V(0, s.y, 0), V(0, 0, -1)],
  ];
}
const boxFlux = (a, b) => boxFaces(a, b).reduce((s, [o, u, v, n]) => s + rectFlux(A, o, u, v, n), 0);

export default {
  section: '2-8',
  title: 'Divergence Theorem',
  statement: `The volume integral of the divergence of a vector field equals the total **outward** flux of the vector through the surface that bounds the volume:

$$\\int_V\\nabla\\cdot\\mathbf{A}\\,dv=\\oint_S\\mathbf{A}\\cdot d\\mathbf{s}.$$

Here $V$ is the cube $|x|,|y|,|z|\\le 0.8$ and $\\mathbf{A}=\\mathbf{a}_x(x^2+x)+\\mathbf{a}_yy^2-\\mathbf{a}_z\\tfrac12z^2$, so $\\nabla\\cdot\\mathbf{A}=2x+1+2y-z$. Change the number of cells $N$ and pull them apart with *gap*.`,
  keyEquations: [
    { tex: '\\int_V\\nabla\\cdot\\mathbf{A}\\,dv=\\oint_S\\mathbf{A}\\cdot d\\mathbf{s}', note: 'divergence theorem (Gauss’s theorem) (2-115)' },
    { tex: '(\\nabla\\cdot\\mathbf{A})_j\\,\\Delta v_j=\\oint_{s_j}\\mathbf{A}\\cdot d\\mathbf{s}', note: 'one small cell (2-116)' },
    { tex: '\\lim_{\\Delta v_j\\to0}\\sum_{j=1}^N\\oint_{s_j}\\mathbf{A}\\cdot d\\mathbf{s}=\\oint_S\\mathbf{A}\\cdot d\\mathbf{s}', note: 'interior faces cancel (2-119)' },
  ],
  params: [
    { id: 'N', label: 'N', min: 1, max: 4, step: 1, value: 3, hint: 'cells per edge' },
    { id: 'gap', label: '\\text{gap}', min: 0, max: 0.35, step: 0.01, value: 0.18 },
  ],
  camera: { position: [4.6, -4.0, 3.2], target: [0, 0, 0] },

  build(k, p) {
    const N = Math.round(p.N), g = p.gap;
    const fieldPts = grid(linspace(-1.4, 1.4, 6), linspace(-1.4, 1.4, 6), linspace(-1.4, 1.4, 6));
    const field = k.vectorField(A, fieldPts, { color: COLORS.E, scale: 0.28, mode: 'log', opacity: 0.6 });

    const lo = V(-H, -H, -H), hi = V(H, H, H);
    const region = k.group(
      k.box(lo, hi, { color: COLORS.gauss, opacity: 0.12, depthWrite: false }),
      boxEdges(k, lo, hi, { color: COLORS.gauss, width: 2.5 }),
      k.label(V(H, -H, H + 0.15), 'S', { color: COLORS.gauss }),
      k.label(V(0.1, -0.2, -0.2), 'V', { color: COLORS.gauss }),
    );

    // cells, exploded about the centre, coloured by their net outward flux
    const c = (2 * H) / N;
    const cellFlux = [];
    let maxAbs = 1e-9;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let l = 0; l < N; l++) {
      const a = V(-H + i * c, -H + j * c, -H + l * c), b = a.clone().addScalar(c);
      const f = boxFlux(a, b) / (c * c * c); // ≈ ∇·A at the cell
      cellFlux.push([a, b, f]);
      maxAbs = Math.max(maxAbs, Math.abs(f));
    }
    const cellObjs = [];
    const shift = (q, i, j, l) => q.clone().add(V((i - (N - 1) / 2) * g, (j - (N - 1) / 2) * g, (l - (N - 1) / 2) * g));
    cellFlux.forEach(([a, b, f], idx) => {
      const i = Math.floor(idx / (N * N)), j = Math.floor(idx / N) % N, l = idx % N;
      const col = '#' + colormap('diverging', 0.5 + 0.5 * f / 5).getHexString();
      const A2 = shift(a, i, j, l).addScalar(0.01), B2 = shift(b, i, j, l).addScalar(-0.01);
      cellObjs.push(k.box(A2, B2, { color: col, opacity: 0.55, depthWrite: false }), boxEdges(k, A2, B2, { color: '#555', width: 1 }));
    });
    k.legend('diverging', [-5, 5], '\\nabla\\cdot\\mathbf{A}', { layer: 'cells' });
    const cells = k.group(...cellObjs);

    // two neighbouring cells and their common face
    let shared = k.group();
    if (N >= 2) {
      const i = N - 2, j = 0, l = N - 1;
      const a1 = V(-H + i * c, -H + j * c, -H + l * c), b1 = a1.clone().addScalar(c);
      const xf = b1.x; // common face x = xf
      const fc = V(xf, a1.y + c / 2, a1.z + c / 2);
      const s1 = shift(fc, i, j, l), s2 = shift(fc, i + 1, j, l);
      const Fx = rectFlux(A, V(xf, a1.y, a1.z), V(0, c, 0), V(0, 0, c), V(1, 0, 0));
      shared = k.group(
        k.rect(shift(V(xf, a1.y, a1.z), i, j, l), V(0, c, 0), V(0, 0, c), { color: '#ffd43b', opacity: 0.85 }),
        k.rect(shift(V(xf, a1.y, a1.z), i + 1, j, l), V(0, c, 0), V(0, 0, c), { color: '#ffd43b', opacity: 0.85 }),
        k.arrow(s1, V(0.34, 0, 0), { color: COLORS.normal, shaft: 0.02, head: 0.11, label: '\\mathbf{a}_{n1}', labelOffset: [10, -16] }),
        k.arrow(s2, V(-0.34, 0, 0), { color: COLORS.normal, shaft: 0.02, head: 0.11, label: '\\mathbf{a}_{n2}', labelOffset: [-10, 16] }),
        k.label(s1.clone().add(V(-0.1, 0, c / 2 + 0.12)), `\\text{cell 1: }${Fx >= 0 ? '+' : '-'}${fmt(Math.abs(Fx))}`, { color: Fx >= 0 ? COLORS.pos : COLORS.neg, size: 15 }),
        k.label(s2.clone().add(V(0.1, 0, -c / 2 - 0.12)), `\\text{cell 2: }${Fx >= 0 ? '-' : '+'}${fmt(Math.abs(Fx))}`, { color: Fx >= 0 ? COLORS.neg : COLORS.pos, size: 15 }),
      );
    }

    // outer surface: flux arrows on a grid of patches
    const outerObjs = [];
    const M = 3, cc = (2 * H) / M;
    for (const [o, u, v, n] of boxFaces(lo, hi)) {
      for (let a = 0; a < M; a++) for (let b = 0; b < M; b++) {
        const po = o.clone().addScaledVector(u, a / M).addScaledVector(v, b / M);
        const pu = u.clone().multiplyScalar(1 / M), pv = v.clone().multiplyScalar(1 / M);
        const fl = rectFlux(A, po, pu, pv, n, 1) / (cc * cc);
        const ctr = po.clone().addScaledVector(pu, 0.5).addScaledVector(pv, 0.5);
        const L = Math.min(0.5, 0.22 * Math.abs(fl));
        if (L < 0.02) continue;
        const col = fl >= 0 ? COLORS.pos : COLORS.neg;
        outerObjs.push(k.arrow(fl >= 0 ? ctr : ctr.clone().addScaledVector(n, L), n.clone().multiplyScalar(fl >= 0 ? L : -L), { color: col, shaft: 0.02, head: Math.min(0.12, L * 0.5) }));
      }
    }
    const outer = k.group(...outerObjs);

    return { axes: k.axes({ length: 1.6, labels: true }), field, region, cells, shared, outer };
  },

  steps: [
    {
      title: 'A volume $V$ bounded by a closed surface $S$',
      text: 'We want to relate what happens *inside* $V$ (the divergence) to what crosses its *boundary* $S$ (the flux).',
      show: ['axes', 'field', 'region'],
      view: 'home',
    },
    {
      title: 'Subdivide into small cells',
      text: 'For each small cell, by the definition of divergence, the net outward flux is $(\\nabla\\cdot\\mathbf{A})_j\\Delta v_j$. The colour of each cell shows its $\\nabla\\cdot\\mathbf{A}$ (red: source, blue: sink).',
      math: '(\\nabla\\cdot\\mathbf{A})_j\\,\\Delta v_j=\\oint_{s_j}\\mathbf{A}\\cdot d\\mathbf{s}',
      show: ['axes', 'cells'],
    },
    {
      title: 'Common faces cancel',
      text: 'Two neighbouring cells share a face (yellow). Their outward normals are **opposite**, so the flux leaving one cell through that face *enters* the other: the two contributions cancel exactly.',
      math: '\\begin{gathered}\\mathbf{a}_{n2}=-\\mathbf{a}_{n1}\\\\ \\Rightarrow\\;\\int_{\\text{common}}\\mathbf{A}\\cdot(\\mathbf{a}_{n1}+\\mathbf{a}_{n2})\\,ds=0\\end{gathered}',
      add: ['shared'],
      style: { cells: { opacity: 0.4 } }, // the two shared faces are the topic
      view: { position: [3.0, -4.6, 3.0], target: [0.2, -0.3, 0.4] },
    },
    {
      title: 'Only the outer surface remains',
      text: 'Summing over all cells, every interior face cancels; what is left is the flux through the outer surface $S$. Set *gap* = 0 to put the cells back together.',
      math: '\\sum_j\\oint_{s_j}\\mathbf{A}\\cdot d\\mathbf{s}=\\oint_S\\mathbf{A}\\cdot d\\mathbf{s}',
      show: ['axes', 'region', 'outer'],
      view: 'home',
    },
    {
      title: 'The divergence theorem',
      text: 'As $\\Delta v_j\\to0$ the sum becomes the volume integral. The live values agree for any $N$. The theorem converts a volume integral of $\\nabla\\cdot\\mathbf{A}$ into a closed-surface integral of $\\mathbf{A}$, and vice versa.',
      math: '\\int_V\\nabla\\cdot\\mathbf{A}\\,dv=\\oint_S\\mathbf{A}\\cdot d\\mathbf{s}',
      show: ['axes', 'region', 'outer', 'cells'],
      style: { cells: { opacity: 0.45 } }, // keep the outer-surface flux arrows readable
    },
  ],

  results(p) {
    const N = Math.round(p.N);
    const c = (2 * H) / N;
    let sumCells = 0, sumDiv = 0;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let l = 0; l < N; l++) {
      const a = V(-H + i * c, -H + j * c, -H + l * c);
      sumCells += boxFlux(a, a.clone().addScalar(c));
      sumDiv += divA(a.clone().addScalar(c / 2)) * c * c * c;
    }
    const outer = boxFlux(V(-H, -H, -H), V(H, H, H));
    return [
      { label: '\\sum_j(\\nabla\\cdot\\mathbf{A})_j\\Delta v_j', value: fmt(sumDiv, 4) },
      { label: '\\sum_j\\oint_{s_j}\\mathbf{A}\\cdot d\\mathbf{s}', value: fmt(sumCells, 4) },
      { label: '\\oint_S\\mathbf{A}\\cdot d\\mathbf{s}', value: fmt(outer, 4) },
      { label: '\\int_V\\nabla\\cdot\\mathbf{A}\\,dv=(1.6)^3', value: fmt(1.6 ** 3, 4) },
    ];
  },
};
