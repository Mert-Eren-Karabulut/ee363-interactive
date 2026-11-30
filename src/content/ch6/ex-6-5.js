// Example 6-5 (Cheng) — B at the centre of a square loop.
import { COLORS } from '../../engine/colors.js';
import { V, biotSavartPolyline, fmtSI, fmt, MU0 } from '../../engine/math.js';
import { COPPER, densify } from './_a-helpers.js';

const SC = 0.15; // scene units per cm
const SIDE_COLORS = ['#1971c2', '#4dabf7', '#1864ab', '#74c0fc'];

export default {
  id: '6-5',
  section: '6-4',
  title: 'Square loop: B at its centre',
  source: 'book',
  statement: `Find the magnetic flux density at the center of a square loop, with side $w$ carrying a direct current $I$.`,
  params: [
    { id: 'w', label: 'w', min: 4, max: 16, step: 0.1, value: 10, unit: '\\text{cm}' },
    { id: 'I', label: 'I', min: 1, max: 20, step: 1, value: 5, unit: '\\text{A}' },
  ],
  camera: { position: [2.8, -3.6, 2.6], target: [0, 0, 0.3] },

  build(k, p) {
    const h = (p.w * SC) / 2;
    const c = [[h, -h, 0], [h, h, 0], [-h, h, 0], [-h, -h, 0]].map((q) => V(...q)); // counter-clockwise from +z
    const sq = [...c, c[0]];
    const loop = k.group(
      k.wire(densify(sq, 30), { radius: 0.03, color: COPPER, I: 1, count: 16, closed: true, dotSize: 0.045 }),
      k.label(c[0].clone().lerp(c[1], 0.5), 'I', { color: COLORS.J, offset: [16, 0] }),
      k.dimension(c[3].clone().add(V(0, -0.15, 0)), c[0].clone().add(V(0, -0.15, 0)), 'w', { color: '#444' }),
      k.sphere([0, 0, 0], 0.035, { color: '#222' }),
      k.label([0, 0, 0], 'O', { offset: [-14, 12], bg: 'none' }),
    );
    // side 1 (x = h) highlighted, with its own Fig. 6-5 geometry: L = r = w/2
    const s1 = k.group(
      k.tube(densify([c[0], c[1]], 8), { radius: 0.045, color: SIDE_COLORS[0] }),
      k.line([[0, 0, 0], [h, 0, 0]], { color: '#444', width: 1.5, dashed: true, dash: 0.04, gap: 0.03 }),
      k.label([h / 2, 0, 0.06], 'r=\\tfrac{w}{2}', { color: '#444', size: 14 }),
      k.label([h, h / 2, 0.08], 'L=\\tfrac{w}{2}', { color: '#444', size: 14, offset: [30, 0] }),
    );
    const unit = 0.55; // drawn length of one side's contribution
    const stack = (n) => k.group(...Array.from({ length: n }, (_, i) => k.arrow([0, 0, i * unit], [0, 0, unit], { color: SIDE_COLORS[i], head: 0.14, shaft: 0.03 })));
    const one = k.group(stack(1), k.label([0, 0, unit * 0.6], '\\mathbf{B}_1', { color: COLORS.B, offset: [22, 0] }));
    const four = k.group(
      stack(4),
      ...[1, 2, 3].map((i) => k.tube(densify([c[i], c[(i + 1) % 4]], 8), { radius: 0.045, color: SIDE_COLORS[i] })),
      k.label([0, 0, 4 * unit + 0.15], '\\mathbf{B}=4\\mathbf{B}_1', { color: COLORS.B }),
    );
    const B = biotSavartPolyline(sq, 1, true);
    const seeds = [];
    for (const x of [-0.7, -0.35, 0, 0.35, 0.7]) seeds.push([x * h, 0, 0]);
    const lines = k.fieldLines(B, seeds, { color: COLORS.B, width: 2.4, arrows: 2, step: 0.03, maxSteps: 900, bounds: [[-4, -4, -3], [4, 4, 4]] });

    return { axes: k.axes({ length: [h + 0.6, h + 0.6, 0.9], labels: true }), loop, s1, one, four, lines };
  },

  steps: [
    {
      title: 'The square loop (Fig. 6-6)',
      text: 'The loop lies in the $xy$-plane with its centre $O$ at the origin; $I$ flows counter-clockwise seen from $+z$.',
      show: ['axes', 'loop'],
    },
    {
      title: 'One side',
      text: 'Each side is a straight wire of length $2L=w$, and $O$ is in its bisecting plane at distance $r=w/2$. Use Eq. (6-35) of Example 6-4 with $L=r=w/2$.',
      math: 'B_1=\\frac{\\mu_0IL}{2\\pi r\\sqrt{L^2+r^2}}\\bigg|_{L=r=w/2}=\\frac{\\mu_0I}{\\sqrt2\\,\\pi w}',
      add: ['s1', 'one'],
      style: { axes: { opacity: 0.3 } },
    },
    {
      title: 'All four sides add',
      text: 'By symmetry the four sides give equal contributions, all along $+\\mathbf{a}_z$ (right-hand rule).',
      math: '\\mathbf{B}=\\mathbf{a}_z\\frac{\\mu_0I}{\\sqrt2\\,\\pi w}\\times4=\\mathbf{a}_z\\frac{2\\sqrt2\\,\\mu_0I}{\\pi w}',
      hide: ['one'],
      add: ['four'],
      style: { axes: { opacity: 0.3 } },
      view: { position: [3.2, -4.4, 3.2], target: [0, 0, 1.0] },
    },
    {
      title: 'Flux lines of the loop',
      text: 'The flux lines pass through the loop along $+z$ and close around the wire. The direction of $\\mathbf{B}$ and of the current follow the right-hand rule.',
      show: ['axes', 'loop', 'lines'],
      style: { axes: { opacity: 0.3 } },
      view: { position: [0.6, -5.2, 1.4], target: [0, 0, 0.1] },
    },
  ],

  results(p) {
    const w = p.w * 1e-2;
    const B = (2 * Math.SQRT2 * MU0 * p.I) / (Math.PI * w);
    const Bc = (MU0 * p.I) / w; // circular loop of radius w/2: μ0I/(2b), b = w/2
    return [
      { label: 'B_1\\ (\\text{one side})', value: fmtSI(B / 4, 'T') },
      { label: 'B(O)', value: fmtSI(B, 'T') },
      { label: 'B/B_{\\text{circle},\\,b=w/2}=2\\sqrt2/\\pi', value: fmt(B / Bc, 3) },
    ];
  },

  answer: '$$\\mathbf{B}=\\mathbf{a}_z\\frac{2\\sqrt2\\,\\mu_0I}{\\pi w}$$',
};
