// Example 6-19 (Cheng) — mutual inductance between a long straight wire and a triangular loop.
import * as THREE from 'three';
import { COLORS } from '../../engine/colors.js';
import { V, fmtSI, MU0, lineCurrentB } from '../../engine/math.js';

const S3 = Math.sqrt(3);
const L21 = (d, b) => ((S3 * MU0) / (2 * Math.PI)) * ((d + b) * Math.log(1 + b / d) - b);

export default {
  id: '6-19',
  section: '6-11',
  title: 'Mutual inductance: long wire and triangular loop',
  source: 'slides',
  statement: `Determine the mutual inductance between a conducting triangular loop and a very long straight wire.

The loop and the wire are coplanar. The side of the triangle parallel to the wire is at distance $d$; the base has length $b$ and makes a $60^\\circ$ angle with the hypotenuse.`,
  params: [
    { id: 'd', label: 'd', min: 0.1, max: 1.5, step: 0.01, value: 0.5, unit: '\\text{m}' },
    { id: 'b', label: 'b', min: 0.3, max: 1.6, step: 0.01, value: 1.0, unit: '\\text{m}' },
  ],
  camera: { position: [1.5, -6.0, 0.9], target: [0.8, 0, -0.05] },

  build(k, p) {
    const d = p.d, b = p.b, H = S3 * b, z0 = -H / 2;
    const top = Math.max(1.8, H / 2 + 0.6);
    const A = V(d, 0, z0), Bv = V(d + b, 0, z0), C = V(d, 0, z0 + H);
    const B2 = lineCurrentB(1); // a_phi / r
    const wire = k.group(
      k.cylinder([0, 0, -top], [0, 0, top], 0.035, { color: '#d39158' }),
      k.flow([[0, 0, -top], [0, 0, top]], { I: 1, count: 10, size: 0.05 }),
      k.label([0, 0, top - 0.25], 'I_2', { color: COLORS.J, offset: [-22, 0] }),
      k.label([0, 0, -top + 0.2], '\\text{circuit 2}', { color: '#555', size: 14, offset: [-50, 0] }),
    );
    const tg = new THREE.BufferGeometry();
    tg.setAttribute('position', new THREE.Float32BufferAttribute([A, Bv, C].flatMap((q) => [q.x, q.y, q.z]), 3));
    tg.computeVertexNormals();
    const tri = k.mesh(tg, { color: '#d9b38c', opacity: 0.25 });
    const loop = k.group(
      tri,
      k.line([A, Bv, C, A], { color: '#8a5a2b', width: 5 }),
      k.label(C.clone().lerp(Bv, 0.4), '\\text{circuit 1}', { color: '#8a5a2b', size: 14, offset: [54, 0] }),
      k.angleArc(Bv, [-1, 0, 0], C.clone().sub(Bv), 0.3, '60^\\circ', { color: '#8a5a2b' }),
    );
    const dims = k.group(
      k.dimension([0, 0, z0 - 0.25], [d, 0, z0 - 0.25], 'd', { color: '#444' }),
      k.dimension([0, 0, z0 - 0.55], [d + b, 0, z0 - 0.55], 'd+b', { color: '#444' }),
      k.dimension([d, 0, z0 - 0.12], [d + b, 0, z0 - 0.12], '', { color: '#999' }),
      k.label([d + b / 2, 0, z0 - 0.12], 'b', { color: '#666', size: 15, offset: [0, 12] }),
    );

    // B2: circles around the wire in a few horizontal planes, plus arrows through the loop
    const circles = k.group();
    for (const z of [z0 + 0.15, z0 + H * 0.55]) for (const r of [0.35, 0.8, 1.4]) {
      circles.add(k.line(k.circle([0, 0, z], r, [0, 0, 1], 120), { color: COLORS.B, width: 2.2, opacity: 0.8 }));
    }
    const samp = [];
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) {
      const r = d + (b * (i + 0.5)) / 6, zt = -S3 * (r - (d + b));
      const z = z0 + (zt * (j + 0.5)) / 6;
      samp.push(V(r, 0, z));
    }
    const Barrows = k.group(
      k.vectorField(B2, samp, { color: COLORS.B, scale: 0.3, mode: 'log', ref: 1 / (d + b / 2) }),
      k.label([d + b + 0.35, 0, z0 + H * 0.55], '\\mathbf{B}_2=\\mathbf{a}_\\phi\\dfrac{\\mu_0I_2}{2\\pi r}', { color: COLORS.B, offset: [50, 0] }),
    );

    // strip of width dr at r, height z(r)
    const rs = d + 0.38 * b, dr = 0.05, zs = -S3 * (rs + dr / 2 - (d + b));
    const strip = k.group(
      k.rect([rs, -0.01, z0], [dr, 0, 0], [0, 0, zs], { color: COLORS.diff, opacity: 0.8 }),
      k.label([rs + dr / 2, 0, z0 + zs + 0.12], 'dr', { color: COLORS.diff, size: 15 }),
      k.label([rs - 0.04, 0, z0 + zs / 2], 'z', { color: COLORS.diff, offset: [-12, 0] }),
      k.dimension([0, 0, z0 + zs + 0.3], [rs, 0, z0 + zs + 0.3], 'r', { color: COLORS.diff }),
      k.label([d + b + 0.55, -0.05, z0 + 0.3 * H], 'd\\mathbf{s}_1=\\mathbf{a}_\\phi\\,z\\,dr', { color: COLORS.diff }),
    );
    const hyp = k.group(
      k.line([C.clone().add(V(-0.25 / 2, 0, 0.25 * S3 / 2)), Bv.clone().add(V(0.2, 0, -0.2 * S3))], { color: COLORS.amp, width: 2.5, dashed: true, dash: 0.06, gap: 0.04 }),
      k.label(C.clone().lerp(Bv, 0.62), 'z=-\\sqrt3\\,[r-(d+b)]', { color: COLORS.amp, offset: [100, 10] }),
    );

    return {
      axes: k.axes({ length: [d + b + 0.6, 0.6, top + 0.2], labels: true }),
      wire, loop, dims, circles, Barrows, strip, hyp,
    };
  },

  steps: [
    {
      title: 'Geometry',
      text: 'Circuit 1: the triangular loop. Circuit 2: the long straight wire, along the $z$-axis, in the plane of the loop.',
      show: ['axes', 'wire', 'loop', 'dims'],
    },
    {
      title: 'Which current to assume?',
      text: 'A current $I_1$ in the triangle gives a $\\mathbf{B}_1$ that is hard to find everywhere, so $L_{12}=\\Lambda_{12}/I_1$ is difficult. Since $L_{12}=L_{21}$, assume instead a current $I_2$ in the wire and use Ampère’s law:',
      math: '\\mathbf{B}_2=\\mathbf{a}_\\phi\\frac{\\mu_0I_2}{2\\pi r}',
      add: ['circles', 'Barrows'],
      style: { circles: { opacity: 0.6 } },
      view: { position: [3.4, -4.6, 2.6], target: [0.7, 0, 0.1] },
    },
    {
      title: 'Flux linkage with the loop',
      text: 'In the plane of the loop $\\mathbf{a}_\\phi=\\mathbf{a}_y$ is normal to the loop. Take a vertical strip of width $dr$ and height $z$ at distance $r$.',
      math: '\\Lambda_{21}=\\Phi_{21}=\\int_{S_1}\\mathbf{B}_2\\cdot d\\mathbf{s}_1,\\qquad d\\mathbf{s}_1=\\mathbf{a}_\\phi\\,z\\,dr',
      show: ['axes', 'wire', 'loop', 'dims', 'Barrows', 'strip'],
      style: { Barrows: { opacity: 0.45 } },
      view: 'home',
    },
    {
      title: 'Height of the strip',
      text: 'The top of the strip lies on the hypotenuse, which makes $60^\\circ$ with the base:',
      math: 'z=-[r-(d+b)]\\tan60^\\circ=-\\sqrt3\\,[r-(d+b)]',
      add: ['hyp'],
      hide: ['Barrows'],
    },
    {
      title: 'Integrate from $r=d$ to $r=d+b$',
      math: '\\Lambda_{21}=-\\frac{\\sqrt3\\,\\mu_0I_2}{2\\pi}\\int_d^{d+b}\\frac1r\\,[r-(d+b)]\\,dr=\\frac{\\sqrt3\\,\\mu_0I_2}{2\\pi}\\Big[(d+b)\\ln\\Big(1+\\frac bd\\Big)-b\\Big]',
      text: 'The strips close to the wire see a strong field; the far ones are short.',
    },
    {
      title: 'Mutual inductance',
      math: 'L_{21}=\\frac{\\Lambda_{21}}{I_2}=\\frac{\\sqrt3\\,\\mu_0}{2\\pi}\\Big[(d+b)\\ln\\Big(1+\\frac bd\\Big)-b\\Big]\\quad(\\mathrm{H})',
      text: 'Move the loop closer with the $d$ slider: $L_{21}$ grows rapidly as $d\\to0$.',
      show: ['axes', 'wire', 'loop', 'dims', 'Barrows', 'circles'],
    },
  ],

  results(p) {
    const L = L21(p.d, p.b);
    return [
      { label: 'b/d', value: (p.b / p.d).toFixed(2) },
      { label: 'L_{12}=L_{21}', value: fmtSI(L, 'H') },
      { label: '\\Lambda_{21}\\ (I_2=1\\,\\text{A})', value: fmtSI(L, 'Wb') },
    ];
  },

  answer: '$$L_{12}=L_{21}=\\frac{\\sqrt3\\,\\mu_0}{2\\pi}\\Big[(d+b)\\ln\\Big(1+\\frac{b}{d}\\Big)-b\\Big]\\quad(\\mathrm{H})$$',
};
