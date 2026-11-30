// Example 2-20 (Cheng) — divergence theorem for F = a_R kR over a spherical shell R1 ≤ R ≤ R2.
import { COLORS } from '../../engine/colors.js';
import { V, fmt } from '../../engine/math.js';
import { paramSurface } from './_helpers.js';

const CUT0 = -1.9, CUT1 = 0.1; // cut-away wedge in φ
const S = (R, t, f) => V(R * Math.sin(t) * Math.cos(f), R * Math.sin(t) * Math.sin(f), R * Math.cos(t));

export default {
  id: '2-20',
  section: '2-8',
  title: 'Divergence theorem for a spherical shell',
  source: 'book',
  bookPage: 53,
  statement: `Given $\\mathbf{F}=\\mathbf{a}_RkR$, determine whether the divergence theorem holds for the shell region enclosed by spherical surfaces at $R=R_1$ and $R=R_2$ $(R_2>R_1)$ centred at the origin.`,
  params: [
    { id: 'R1', label: 'R_1', min: 0.2, max: 1.3, step: 0.05, value: 0.6 },
    { id: 'R2', label: 'R_2', min: 0.6, max: 1.8, step: 0.05, value: 1.4 },
    { id: 'k', label: 'k', min: 0.2, max: 2, step: 0.1, value: 1 },
  ],
  camera: { position: [4.2, -4.9, 3.0], target: [0, 0, 0.1] },

  build(k, p) {
    const R1 = p.R1, R2 = Math.max(p.R2, p.R1 + 0.15);
    const mat = (c, o) => ({ color: c, opacity: o, depthWrite: false });
    const outer = paramSurface(k, (t, f) => S(R2, t, f), [0, Math.PI], [CUT1, CUT0 + 2 * Math.PI], [36, 72], mat(COLORS.gauss, 0.22));
    const inner = paramSurface(k, (t, f) => S(R1, t, f), [0, Math.PI], [0, 2 * Math.PI], [24, 48], mat('#4dabf7', 0.35));
    const cut = (f) => paramSurface(k, (R, t) => S(R, t, f), [R1, R2], [0, Math.PI], [4, 36], mat(COLORS.gauss, 0.35));
    const shell = k.group(outer, inner, cut(CUT0), cut(CUT1),
      k.label(S(R2, 0.6, 2.2), 'R_2', { color: COLORS.gauss }), k.label(S(R1, 0.7, CUT0 + 1), 'R_1', { color: '#1c7ed6' }));

    const dirs = [];
    for (const t of [0.5, 1.1, 1.6, 2.1, 2.7]) for (let i = 0; i < 8; i++) {
      const f = (2 * Math.PI * i) / 8 + 0.3 * t;
      if (f % (2 * Math.PI) > CUT0 + 2 * Math.PI || f % (2 * Math.PI) < CUT1) continue;
      dirs.push([t, f]);
    }
    const sc = 0.25;
    const outFlux = k.group(...dirs.map(([t, f]) => k.arrow(S(R2, t, f), S(1, t, f).multiplyScalar(sc * p.k * R2), { color: COLORS.pos, shaft: 0.018, head: 0.08 })),
      k.label(S(R2 + sc * p.k * R2 + 0.15, 0.5, 2.4), 'd\\mathbf{s}=\\mathbf{a}_RR_2^2\\sin\\theta\\,d\\theta\\,d\\phi', { color: COLORS.pos, size: 15 }));
    const innerDirs = [[0.6, 0.9], [0.6, 3.1], [1.57, 0.4], [1.57, 1.9], [1.57, 3.4], [2.5, 1.2], [2.5, 3.6], [1.0, 4.2]];
    const inFlux = k.group(...innerDirs.map(([t, f]) => {
      const L = sc * p.k * R1;
      return k.arrow(S(R1, t, f), S(1, t, f).multiplyScalar(L), { color: COLORS.neg, shaft: 0.018, head: Math.min(0.08, L * 0.5) });
    }), k.arrow(S(R1, 1.57, CUT0 + 0.5), S(1, 1.57, CUT0 + 0.5).multiplyScalar(-0.35), { color: COLORS.normal, shaft: 0.015, head: 0.07, label: '\\mathbf{a}_n=-\\mathbf{a}_R', labelOffset: [-36, -20] }));

    // field F = a_R kR inside the shell
    const fpts = [];
    for (const R of [R1 + 0.3 * (R2 - R1), R1 + 0.7 * (R2 - R1)]) for (const [t, f] of [[1.0, -1.2], [1.57, -0.8], [2.1, -1.4], [1.3, -0.3], [1.9, -1.7]]) fpts.push([R, t, f]);
    const field = k.group(...fpts.map(([R, t, f]) => k.arrow(S(R, t, f), S(1, t, f).multiplyScalar(0.18 * p.k * R), { color: COLORS.E, shaft: 0.015, head: 0.06 })));

    return { axes: k.axes({ length: 2.2 }), shell, field, outFlux, inFlux };
  },

  steps: [
    {
      title: 'A region with a hole',
      text: 'The shell is bounded by **two** spherical surfaces. On each, $\\mathbf{a}_n$ points *out of the region*: $+\\mathbf{a}_R$ on the outer sphere, $-\\mathbf{a}_R$ on the inner one.',
      show: ['axes', 'shell', 'field'],
    },
    {
      title: 'Outer surface $R=R_2$',
      text: 'The integrand does not depend on $\\theta$ or $\\phi$: it is a constant times the area $4\\pi R_2^2$.',
      math: '\\begin{aligned}&\\int_{\\text{outer}}\\mathbf{F}\\cdot d\\mathbf{s}\\\\&=\\int_0^{2\\pi}\\!\\!\\int_0^{\\pi}(kR_2)R_2^2\\sin\\theta\\,d\\theta\\,d\\phi\\\\&=4\\pi kR_2^3\\end{aligned}',
      show: ['axes', 'shell', 'outFlux'],
    },
    {
      title: 'Inner surface $R=R_1$',
      text: 'Here $d\\mathbf{s}=-\\mathbf{a}_RR_1^2\\sin\\theta\\,d\\theta\\,d\\phi$: the flux of $\\mathbf{F}$ *enters* the region (blue).',
      math: '\\begin{gathered}\\int_{\\text{inner}}\\mathbf{F}\\cdot d\\mathbf{s}=-4\\pi kR_1^3\\\\ \\oint_S\\mathbf{F}\\cdot d\\mathbf{s}=4\\pi k(R_2^3-R_1^3)\\end{gathered}',
      show: ['axes', 'shell', 'outFlux', 'inFlux'],
      style: { outFlux: { opacity: 0.3 } }, // the inner surface is the topic
    },
    {
      title: 'Volume integral of the divergence',
      text: '$\\mathbf{F}$ has only an $R$-component, so by Eq. (2-113) its divergence is a constant; multiply by the shell volume $\\tfrac{4\\pi}{3}(R_2^3-R_1^3)$.',
      math: '\\begin{gathered}\\nabla\\cdot\\mathbf{F}=\\frac{1}{R^2}\\frac{\\partial}{\\partial R}(R^2\\,kR)=3k\\\\ \\int_V\\nabla\\cdot\\mathbf{F}\\,dv=3k\\cdot\\frac{4\\pi}{3}(R_2^3-R_1^3)\\\\=4\\pi k(R_2^3-R_1^3)\\end{gathered}',
      show: ['axes', 'shell', 'field'],
    },
    {
      title: 'The theorem holds',
      text: 'Both sides agree for any $R_1$, $R_2$, $k$ (see the live values): the divergence theorem holds even for a volume with a hole, i.e. one enclosed by a *multiply connected* surface.',
      show: ['axes', 'shell', 'outFlux', 'inFlux', 'field'],
    },
  ],

  results(p) {
    const R1 = p.R1, R2 = Math.max(p.R2, p.R1 + 0.15);
    return [
      { label: '4\\pi kR_2^3', value: fmt(4 * Math.PI * p.k * R2 ** 3) },
      { label: '-4\\pi kR_1^3', value: fmt(-4 * Math.PI * p.k * R1 ** 3) },
      { label: '\\oint_S\\mathbf{F}\\cdot d\\mathbf{s}', value: fmt(4 * Math.PI * p.k * (R2 ** 3 - R1 ** 3)) },
      { label: '\\int_V\\nabla\\cdot\\mathbf{F}\\,dv', value: fmt(3 * p.k * (4 * Math.PI / 3) * (R2 ** 3 - R1 ** 3)) },
    ];
  },

  answer: 'Yes: $$\\oint_S\\mathbf{F}\\cdot d\\mathbf{s}=4\\pi k(R_2^3-R_1^3)=\\int_V\\nabla\\cdot\\mathbf{F}\\,dv.$$ The divergence theorem holds even when the volume has holes inside.',
};
