// Example 5-3 (Cheng) — refraction of current density at the interface of two conducting media.
import { COLORS } from '../../engine/colors.js';
import { V } from '../../engine/math.js';
import { refract, twoMedia, pow10 } from './_helpers.js';

const L1 = 1.15; // length of the J1 arrow in the scene
const deg = (r) => (r * 180) / Math.PI;

export default {
  id: '5-3',
  section: '5-6',
  title: 'Refraction of current lines at an interface',
  source: 'book',
  bookPage: 212,
  statement: `Two conducting media with conductivities $\\sigma_1$ and $\\sigma_2$ are separated by an interface. The steady current density in medium 1 at point $P_1$ has a magnitude $J_1$ and makes an angle $\\alpha_1$ with the normal.

Determine the magnitude and direction of the current density at point $P_2$ in medium 2.`,

  params: [
    { id: 'lr', label: '\\sigma_2/\\sigma_1', min: -2, max: 2, step: 0.05, value: 0.5, format: pow10 },
    { id: 'a1', label: '\\alpha_1', min: 0, max: 80, step: 1, value: 35, unit: '^\\circ' },
  ],
  camera: { position: [0.5, -7.8, 1.2], target: [0.3, 0, -0.1] },

  build(k, p) {
    const r = 10 ** p.lr;
    const a1 = (p.a1 * Math.PI) / 180;
    const { a2, J2 } = refract(a1, r);
    const d1 = V(Math.sin(a1), 0, -Math.cos(a1));
    const d2 = V(Math.sin(a2), 0, -Math.cos(a2));
    const L2 = Math.min(2.6, L1 * J2);
    const media = twoMedia(k, { Lx: 2.2, Ly: 1.2, h1: 1.5, h2: 1.5, label1: '\\text{medium 1: }\\sigma_1', label2: '\\text{medium 2: }\\sigma_2' });

    const normal = k.group(
      k.line([[0, 0, -1.45], [0, 0, 1.45]], { color: COLORS.normal, width: 1.6, dashed: true }),
      k.arrow([-1.7, 0, 0], [0, 0, 0.55], { color: COLORS.normal, label: '\\mathbf{a}_{n2}', head: 0.12, shaft: 0.014 }),
    );

    // the two vectors meet at the interface (P1 just above, P2 just below)
    const P1 = d1.clone().multiplyScalar(-L1);
    const vecs = k.group(
      k.arrow(P1, d1.clone().multiplyScalar(L1 - 0.02), { color: COLORS.J, head: 0.2, shaft: 0.04 }),
      k.arrow([0, 0, -0.01], d2.clone().multiplyScalar(L2), { color: '#e67700', head: 0.2, shaft: 0.04 }),
      k.label(P1.clone().add(V(-0.22, 0, 0.12)), '\\mathbf{J}_1', { color: '#b35900' }),
      k.label(d2.clone().multiplyScalar(L2 * 0.6).add(V(0.12, 0, 0.22)), '\\mathbf{J}_2', { color: '#b35900' }),
      k.label([-0.22, 0, 0.13], 'P_1', { color: '#333', bg: 'none' }),
      k.label([-0.22, 0, -0.15], 'P_2', { color: '#333', bg: 'none' }),
    );
    const angles = k.group(
      a1 > 0.02 ? k.angleArc([0, 0, 0], [0, 0, 1], d1.clone().negate(), 0.55, '\\alpha_1', { color: '#1864ab' }) : null,
      a2 > 0.02 ? k.angleArc([0, 0, 0], [0, 0, -1], d2, 0.55, '\\alpha_2', { color: '#d9480f' }) : null,
    );

    // normal and tangential components (thin)
    const c1n = Math.cos(a1) * L1, c1t = Math.sin(a1) * L1;
    const c2n = Math.cos(a2) * L2, c2t = Math.sin(a2) * L2;
    const comp = (o, v, label, off) => k.group(
      k.arrow(o, v, { color: '#7048e8', head: 0.12, shaft: 0.016 }),
      k.label(V(...(Array.isArray(o) ? o : [o.x, o.y, o.z])).addScaledVector(V(...v), 0.5).add(V(...off)), label, { color: '#7048e8' }),
    );
    const normals = k.group(
      comp(P1, [0, 0, -c1n], 'J_{1n}', [-0.25, 0, 0]),
      comp([0, 0, 0], [0, 0, -c2n], 'J_{2n}', [-0.25, 0, 0]),
      k.line([P1.clone().add(V(0, 0, -c1n)), [0, 0, 0]], { color: '#adb5bd', width: 1.2, dashed: true }),
      k.line([[0, 0, -c2n], d2.clone().multiplyScalar(L2)], { color: '#adb5bd', width: 1.2, dashed: true }),
    );
    const tangents = k.group(
      c1t > 0.02 ? comp(P1, [c1t, 0, 0], 'J_{1t}', [0, 0, 0.16]) : null,
      c2t > 0.02 ? comp([0, 0, -c2n], [c2t, 0, 0], 'J_{2t}', [0, 0, -0.16]) : null,
    );

    // a sheaf of refracted current lines with moving charges (speed ∝ |J|)
    const lines = [];
    for (const y of [-0.8, 0.8]) for (const x0 of [-1.0, -0.3, 0.4]) {
      const s1 = Math.min(1.45 / Math.max(Math.cos(a1), 0.05), 3);
      const s2 = Math.min(1.45 / Math.max(Math.cos(a2), 0.05), 3);
      const enter = V(x0, y, 0);
      const top = enter.clone().addScaledVector(d1, -s1);
      const bot = enter.clone().addScaledVector(d2, s2);
      lines.push(k.line([top, enter, bot], { color: COLORS.J, width: 2, opacity: 0.55 }));
      lines.push(k.flow([top, enter], { color: '#e67700', size: 0.03, speed: 0.4, count: 4 }));
      lines.push(k.flow([enter, bot], { color: '#e67700', size: 0.03, speed: 0.4 * J2, count: Math.max(2, Math.round((4 * s2) / s1)) }));
    }
    const sheaf = k.group(...lines);

    return { media, normal, sheaf, vecs, normals, tangents, angles };
  },

  steps: [
    {
      title: 'Setup',
      text: '$\\mathbf{J}_1$ arrives at the interface making the angle $\\alpha_1$ with the normal. Find the magnitude $J_2$ and the angle $\\alpha_2$ on the other side.',
      show: ['media', 'normal', 'vecs', 'sheaf'],
      view: { position: [0.5, -7.8, 1.2], target: [0.3, 0, -0.1] },
    },
    {
      title: 'Normal components: $\\nabla\\cdot\\mathbf{J}=0$',
      text: 'The normal component of a divergenceless field is continuous, Eq. (5-58): $J_{1n}=J_{2n}$.',
      math: 'J_1\\cos\\alpha_1=J_2\\cos\\alpha_2',
      hide: ['sheaf'],
      add: ['normals'],
      style: { media: { opacity: 0.5 } }, // thinner media: the component arrows inside read clearly
    },
    {
      title: 'Tangential components: $\\nabla\\times(\\mathbf{J}/\\sigma)=0$',
      text: 'The tangential component of the curl-free field $\\mathbf{E}=\\mathbf{J}/\\sigma$ is continuous, Eq. (5-59): $J_{1t}/J_{2t}=\\sigma_1/\\sigma_2$.',
      math: '\\sigma_2J_1\\sin\\alpha_1=\\sigma_1J_2\\sin\\alpha_2',
      hide: ['normals'],
      add: ['tangents'],
      style: { media: { opacity: 0.5 } }, // thinner media: the component arrows inside read clearly
    },
    {
      title: 'Direction',
      text: 'Divide the two equations.',
      math: '\\frac{\\tan\\alpha_2}{\\tan\\alpha_1}=\\frac{\\sigma_2}{\\sigma_1}',
      hide: ['tangents'],
      add: ['angles'],
      style: { media: { opacity: 0.5 } }, // thinner media: the component arrows inside read clearly
    },
    {
      title: 'Magnitude',
      text: 'Combine the components, $J_2=\\sqrt{J_{2t}^2+J_{2n}^2}$:',
      math: 'J_2=J_1\\Big[\\Big(\\frac{\\sigma_2}{\\sigma_1}\\sin\\alpha_1\\Big)^2+\\cos^2\\alpha_1\\Big]^{1/2}',
      add: ['normals', 'tangents'],
      style: { media: { opacity: 0.5 } }, // thinner media: the component arrows inside read clearly
    },
    {
      title: 'Good conductor next to a poor one',
      text: 'If medium 1 is a much better conductor ($\\sigma_2/\\sigma_1\\to0$; set the slider to $10^{-2}$), $\\alpha_2\\to0$: the current leaves the good conductor almost **normal** to its surface. In general the lines make the larger angle with the normal in the better conductor.',
      math: '\\frac{\\sigma_2}{\\sigma_1}\\to0\\;\\Rightarrow\\;\\alpha_2\\to0',
      show: ['media', 'normal', 'vecs', 'angles', 'sheaf'],
    },
  ],

  results(p) {
    const r = 10 ** p.lr;
    const a1 = (p.a1 * Math.PI) / 180;
    const { a2, J2 } = refract(a1, r);
    return [
      { label: '\\sigma_2/\\sigma_1', value: r < 0.1 || r > 10 ? r.toPrecision(2) : r.toFixed(2) },
      { label: '\\alpha_2', value: `${deg(a2).toFixed(1)}^\\circ` },
      { label: 'J_2/J_1', value: J2.toFixed(3) },
    ];
  },

  answer: '$$\\tan\\alpha_2=\\frac{\\sigma_2}{\\sigma_1}\\tan\\alpha_1,\\qquad J_2=J_1\\Big[\\Big(\\frac{\\sigma_2}{\\sigma_1}\\sin\\alpha_1\\Big)^2+\\cos^2\\alpha_1\\Big]^{1/2}$$',
};
