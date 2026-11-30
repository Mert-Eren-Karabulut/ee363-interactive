// Example 2-15 (Cheng) — flux of F = a_r k1/r + a_z k2 z out of a closed cylinder.
import { COLORS } from '../../engine/colors.js';
import { V, fmt, fromCyl } from '../../engine/math.js';

const SC = 0.4; // scene units per metre (r = 2 → 0.8, z = ±3 → ±1.2)
const RA = 2, ZH = 3;

export default {
  id: '2-15',
  section: '2-5',
  title: 'Outward flux through a closed cylinder',
  source: 'book',
  bookPage: 41,
  statement: `Given $\\mathbf{F}=\\mathbf{a}_r\\,\\dfrac{k_1}{r}+\\mathbf{a}_zk_2z$, evaluate the scalar surface integral
$$\\oint_S\\mathbf{F}\\cdot d\\mathbf{s}$$
over the surface of a closed cylinder about the $z$-axis specified by $z=\\pm3$ and $r=2$.`,
  params: [
    { id: 'k1', label: 'k_1', min: -2, max: 2, step: 0.1, value: 1 },
    { id: 'k2', label: 'k_2', min: -2, max: 2, step: 0.1, value: 1 },
  ],
  camera: { position: [3.4, -3.8, 2.4], target: [0, 0, 0] },

  build(k, p) {
    const R = RA * SC, H = ZH * SC;
    const F = (q) => { const r = Math.hypot(q.x, q.y) / SC, z = q.z / SC; return fromCyl(q, p.k1 / Math.max(r, 0.05), 0, p.k2 * z); };
    const can = k.group(
      k.cylinder([0, 0, -H], [0, 0, H], R, { open: true, color: COLORS.gauss, opacity: 0.16, depthWrite: false, segments: 72 }),
      k.disk([0, 0, H], R, [0, 0, 1], { color: COLORS.gauss, opacity: 0.16, depthWrite: false }),
      k.disk([0, 0, -H], R, [0, 0, 1], { color: COLORS.gauss, opacity: 0.16, depthWrite: false }),
      k.line(k.circle([0, 0, H], R), { color: COLORS.gauss, width: 2 }),
      k.line(k.circle([0, 0, -H], R), { color: COLORS.gauss, width: 2 }),
      k.dimension([0, 0, H + 0.08], [R, 0, H + 0.08], '2', { color: '#444' }),
      k.dimension([R + 0.15, 0, 0], [R + 0.15, 0, H], '3', { color: '#444' }),
      k.dimension([R + 0.15, 0, -H], [R + 0.15, 0, 0], '3', { color: '#444' }),
    );

    // field: a few arrows inside and around
    const pts = [];
    for (const z of [-0.9, 0, 0.9]) for (const r of [0.35, 0.75, 1.15]) for (let i = 0; i < 6; i++) {
      const f = (2 * Math.PI * (i + 0.5 * (r > 0.5))) / 6;
      pts.push(V(r * Math.cos(f), r * Math.sin(f), z));
    }
    const field = k.vectorField(F, pts, { color: COLORS.E, scale: 0.25, mode: 'log', max: 0.4, opacity: 0.8 });

    const fluxArrow = (q, n, Fn) => {
      const L = Math.min(0.55, 0.22 * Math.sqrt(Math.abs(Fn)));
      if (L < 0.01) return null;
      const col = Fn >= 0 ? COLORS.pos : COLORS.neg;
      return k.arrow(Fn >= 0 ? q : q.clone().addScaledVector(n, L), n.clone().multiplyScalar(Fn >= 0 ? L : -L), { color: col, shaft: 0.02, head: Math.min(0.11, L * 0.5) });
    };
    const capArrows = (z, n, Fn) => {
      const out = [];
      for (const r of [0, 0.45, 0.72]) {
        const m = r === 0 ? 1 : r < 0.5 ? 5 : 9;
        for (let i = 0; i < m; i++) { const f = (2 * Math.PI * i) / m + 0.3; out.push(fluxArrow(V(r * Math.cos(f), r * Math.sin(f), z), n, Fn)); }
      }
      return out;
    };
    const hl = { color: '#ffd43b', opacity: 0.4, depthWrite: false };
    const top = k.group(k.disk([0, 0, H + 0.002], R, [0, 0, 1], hl), ...capArrows(H, V(0, 0, 1), p.k2 * ZH),
      k.label(V(-R * 0.7, -R * 0.7, H + 0.05), '\\mathbf{a}_n=\\mathbf{a}_z', { size: 15 }));
    const bottom = k.group(k.disk([0, 0, -H - 0.002], R, [0, 0, 1], hl), ...capArrows(-H, V(0, 0, -1), p.k2 * ZH),
      k.label(V(-R * 0.7, -R * 0.7, -H - 0.1), '\\mathbf{a}_n=-\\mathbf{a}_z', { size: 15 }));
    const sideA = [];
    for (const z of [-0.8, 0, 0.8]) for (let i = 0; i < 10; i++) {
      const f = (2 * Math.PI * i) / 10;
      const n = V(Math.cos(f), Math.sin(f), 0);
      sideA.push(fluxArrow(n.clone().multiplyScalar(R).setZ(z), n, p.k1 / RA));
    }
    const side = k.group(k.cylinder([0, 0, -H], [0, 0, H], R * 1.003, { open: true, ...hl, segments: 72 }), ...sideA,
      k.label(V(R * Math.cos(-0.9), R * Math.sin(-0.9), H * 0.55), '\\mathbf{a}_n=\\mathbf{a}_r', { size: 15, offset: [40, 0] }));

    return { axes: k.axes({ length: 1.7 }), can, field, top, bottom, side };
  },

  steps: [
    {
      title: 'The closed surface and the field',
      text: 'The closed cylinder has three parts: top face, bottom face and side wall. $\\mathbf{a}_n$ is the **outward** unit normal on each. (Drawn at 0.4 scale.)',
      math: '\\begin{aligned}\\oint_S\\mathbf{F}\\cdot d\\mathbf{s}=\\Big[&\\int_{\\text{top}}+\\int_{\\text{bottom}}\\\\&+\\int_{\\text{side}}\\Big]\\mathbf{F}\\cdot\\mathbf{a}_n\\,ds\\end{aligned}',
      show: ['axes', 'can', 'field'],
    },
    {
      title: 'Top face: $z=3$, $\\mathbf{a}_n=\\mathbf{a}_z$',
      text: '$\\mathbf{F}\\cdot\\mathbf{a}_n=k_2z=3k_2$, and $ds=r\\,dr\\,d\\phi$ (Eq. 2-53c).',
      math: '\\begin{aligned}\\int_{\\text{top}}\\mathbf{F}\\cdot\\mathbf{a}_n\\,ds&=\\int_0^{2\\pi}\\!\\!\\int_0^2 3k_2\\,r\\,dr\\,d\\phi\\\\&=12\\pi k_2\\end{aligned}',
      show: ['axes', 'can', 'top'],
    },
    {
      title: 'Bottom face: $z=-3$, $\\mathbf{a}_n=-\\mathbf{a}_z$',
      text: 'Both $z$ and $\\mathbf{a}_n$ change sign: $\\mathbf{F}\\cdot\\mathbf{a}_n=-k_2z=3k_2$ again — the flux also leaves through the bottom.',
      math: '\\int_{\\text{bottom}}\\mathbf{F}\\cdot\\mathbf{a}_n\\,ds=12\\pi k_2',
      show: ['axes', 'can', 'bottom'],
    },
    {
      title: 'Side wall: $r=2$, $\\mathbf{a}_n=\\mathbf{a}_r$',
      text: '$\\mathbf{F}\\cdot\\mathbf{a}_n=k_1/r=k_1/2$, and $ds=r\\,d\\phi\\,dz=2\\,d\\phi\\,dz$ (Eq. 2-53a).',
      math: '\\begin{aligned}\\int_{\\text{side}}\\mathbf{F}\\cdot\\mathbf{a}_n\\,ds&=\\int_{-3}^{3}\\!\\int_0^{2\\pi}\\frac{k_1}{2}\\,2\\,d\\phi\\,dz\\\\&=12\\pi k_1\\end{aligned}',
      show: ['axes', 'can', 'side'],
    },
    {
      title: 'Net outward flux',
      text: 'Add the three parts. Change $k_1$ and $k_2$: red arrows leave the volume, blue arrows enter it (arrow length grows with $\\mathbf{F}\\cdot\\mathbf{a}_n$).',
      math: '\\begin{aligned}\\oint_S\\mathbf{F}\\cdot d\\mathbf{s}&=12\\pi k_2+12\\pi k_2+12\\pi k_1\\\\&=12\\pi(k_1+2k_2)\\end{aligned}',
      show: ['axes', 'can', 'top', 'bottom', 'side'],
    },
  ],

  results(p) {
    return [
      { label: '\\int_{\\text{top}}=\\int_{\\text{bottom}}', value: `12\\pi(${fmt(p.k2)})=${fmt(12 * Math.PI * p.k2)}` },
      { label: '\\int_{\\text{side}}', value: `12\\pi(${fmt(p.k1)})=${fmt(12 * Math.PI * p.k1)}` },
      { label: '\\oint_S\\mathbf{F}\\cdot d\\mathbf{s}', value: fmt(12 * Math.PI * (p.k1 + 2 * p.k2)) },
    ];
  },

  answer: '$$\\oint_S\\mathbf{F}\\cdot d\\mathbf{s}=12\\pi(k_1+2k_2).$$ A look ahead (Section 2-8): $\\nabla\\cdot\\mathbf{F}=k_2$ for $r\\neq0$, whose volume integral gives only $24\\pi k_2$. The $12\\pi k_1$ comes from the $z$-axis, where $\\mathbf{a}_rk_1/r$ is singular — it is the field of a line source.',
};
